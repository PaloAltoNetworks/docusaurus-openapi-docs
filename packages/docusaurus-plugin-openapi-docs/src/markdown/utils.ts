/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import type { Nodes, Root } from "mdast";

export type MarkdownParser = (value: string) => Root;
type LoadedParser = MarkdownParser & { summary(value: string): string };

let markdownParserPromise: Promise<LoadedParser | undefined> | undefined;

/** Load the ESM parser on the asynchronous generation path, without a transpiler. */
export function loadMarkdownParser(): Promise<LoadedParser | undefined> {
  if (!markdownParserPromise) {
    // CommonJS TypeScript output rewrites import() to require(). Keep native
    // imports here; all module specifiers are fixed, never supplied by users.
    markdownParserPromise = Promise.resolve()
      .then(() => {
        // eslint-disable-next-line no-new-func
        const load = new Function(
          `return Promise.all([
        import("mdast-util-from-markdown"),
        import("micromark-extension-gfm"),
        import("mdast-util-gfm")
      ])`
        ) as () => Promise<
          [
            typeof import("mdast-util-from-markdown"),
            typeof import("micromark-extension-gfm"),
            typeof import("mdast-util-gfm"),
          ]
        >;
        return load();
      })
      .then(([{ fromMarkdown }, { gfm }, { gfmFromMarkdown }]) => {
        const options = (disabled: string[]) => ({
          extensions: [gfm(), { disable: { null: disabled } }],
          mdastExtensions: [gfmFromMarkdown()],
        });
        // The MDX cleaner needs source offsets inside alt text. Summaries need
        // the image node itself so the parser can supply its text alternative.
        const mdx = ["htmlFlow", "codeIndented"];
        const body = options([...mdx, "labelStartImage"]);
        const summary = options(mdx);
        return Object.assign((value: string) => fromMarkdown(value, body), {
          summary: (value: string) =>
            descriptionSummary(fromMarkdown(value, summary)),
        });
      })
      .catch(() => {
        // Restricted VM contexts may not support native imports. Keep generation
        // working with the legacy cleaner, and allow a later watch run to retry.
        markdownParserPromise = undefined;
        return undefined;
      });
  }
  return markdownParserPromise;
}

/** Create an AST-based cleaner while keeping each description's rendering synchronous. */
export async function createMarkdownCleaner() {
  const parseMarkdown = await loadMarkdownParser();
  return (value: string | undefined) => clean(value, parseMarkdown);
}

/**
 * Represents an external JSON file to be written alongside the MDX.
 */
export interface ExternalFile {
  /** The filename for the JSON file (relative to outputDir) */
  filename: string;
  /** The JSON content to write */
  content: string;
}

/**
 * Result of running MDX generation with externalization.
 */
export interface ExternalizationResult<T> {
  /** The result of the generation function */
  result: T;
  /** External JSON files to write */
  files: ExternalFile[];
}

/**
 * Context for externalization during MDX generation.
 */
interface ExternalizationContext {
  /** Base filename for external files (e.g., "add-pet" for "add-pet.api.mdx") */
  baseFilename: string;
  /** Counter for generating unique filenames per component type */
  componentCounters: Record<string, number>;
  /** Collected external files during generation */
  files: ExternalFile[];
}

/**
 * Module-level externalization context.
 * Note: AsyncLocalStorage would be cleaner but isn't available in browser bundles.
 */
let externalizationContext: ExternalizationContext | null = null;

/**
 * Components whose props should be externalized to separate JSON files.
 * These are the components that typically receive large JSON objects.
 * Exported so that clean-api-docs deletes exactly these files.
 */
export const EXTERNALIZABLE_COMPONENTS = new Set([
  "StatusCodes",
  "ParamsDetails",
  "RequestSchema",
  "Schema",
  "SchemaItem",
]);

/**
 * Runs a function with externalization enabled.
 * Any calls to create() within the function will externalize eligible component props.
 *
 * @param baseFilename - Base filename for the MDX file (without extension)
 * @param fn - Function to run with externalization enabled
 * @returns The function result and any external files that were collected
 *
 * @example
 * const { result: mdx, files } = runWithExternalization("add-pet", () => {
 *   return createApiPageMD(item);
 * });
 */
export function runWithExternalization<T>(
  baseFilename: string,
  fn: () => T
): ExternalizationResult<T> {
  // Set up context
  externalizationContext = {
    baseFilename,
    componentCounters: {},
    files: [],
  };

  try {
    const result = fn();
    const files = externalizationContext.files;
    return { result, files };
  } finally {
    // Always clear context
    externalizationContext = null;
  }
}

/**
 * Children in the plugin does not accept DOM elements, when compared with Children in the theme.
 * It is designed for rendering HTML as strings.
 */
export type Children = string | undefined | (string | string[] | undefined)[];

export type Props = Record<string, any> & { children?: Children };

export type Options = { inline?: boolean };

/**
 * Creates a JSX component string with the given tag, props, and options.
 * When called within runWithExternalization(), props for eligible
 * components are externalized to a single JSON file and spread.
 */
export function create(
  tag: string,
  props: Props,
  options: Options = {}
): string {
  const { children, ...rest } = props;

  let propString = "";

  // Check if this component's props should be externalized
  if (shouldExternalizeComponent(tag, rest)) {
    const filename = generateExternalFilename(tag);
    const content = JSON.stringify(rest);

    // Add to external files
    externalizationContext!.files.push({
      filename,
      content,
    });

    // Use spread syntax with require
    propString = `\n  {...require("./${filename}")}`;
  } else {
    // Inline props as usual
    for (const [key, value] of Object.entries(rest)) {
      if (value !== undefined) {
        propString += `\n  ${key}={${JSON.stringify(value)}}`;
      }
    }
  }

  let indentedChildren = render(children).replace(/^/gm, "  ");

  if (options.inline) {
    propString += `\n  children={${JSON.stringify(children)}}`;
    indentedChildren = "";
  }

  propString += propString ? "\n" : "";
  indentedChildren += indentedChildren ? "\n" : "";
  return `<${tag}${propString}>\n${indentedChildren}</${tag}>`;
}

/**
 * Determines if a component's props should be externalized.
 */
function shouldExternalizeComponent(
  tag: string,
  props: Record<string, any>
): boolean {
  // No context means externalization is not enabled
  if (!externalizationContext) {
    return false;
  }

  if (!EXTERNALIZABLE_COMPONENTS.has(tag)) {
    return false;
  }

  // Don't externalize if props are empty or only contain undefined/null
  const hasContent = Object.values(props).some(
    (v) => v !== undefined && v !== null
  );
  if (!hasContent) {
    return false;
  }

  return true;
}

/**
 * Generates a unique filename for an externalized component's props.
 */
function generateExternalFilename(componentName: string): string {
  if (!externalizationContext) {
    throw new Error("Externalization context not set");
  }

  const count =
    (externalizationContext.componentCounters[componentName] ?? 0) + 1;
  externalizationContext.componentCounters[componentName] = count;

  const suffix = count > 1 ? `.${count}` : "";
  return `${externalizationContext.baseFilename}.${componentName}${suffix}.json`;
}

export function guard<T>(
  value: T | undefined,
  cb: (value: T) => Children
): string {
  if (!!value || value === 0) {
    const children = cb(value);
    return render(children);
  }
  return "";
}

export function render(children: Children): string {
  if (Array.isArray(children)) {
    const filteredChildren = children.filter((c) => c !== undefined);
    return filteredChildren
      .map((i: any) => (Array.isArray(i) ? i.join("") : i))
      .join("");
  }
  return children ?? "";
}

const htmlTagNames =
  "button|code|details|summary|hr|br|span|strong|small|table|thead|tbody|td|tr|th|h1|h2|h3|h4|h5|h6|title|p|em|b|i|u|strike|bold|a|li|ol|ul|img|svg|div|center";
const allowedHtmlTag = new RegExp(`^<\\/?(?:${htmlTagNames})(?=[\\s/>])`, "u");

/** Get the first visible line, resolving references against the full description. */
function descriptionSummary(root: Root): string {
  const text = (node: Nodes): string => {
    if (node.type === "footnoteDefinition") return "";
    if (node.type === "break") return "\n";
    if (node.type === "html") {
      if (/^<br[\s/>]/i.test(node.value)) return " ";
      if (/^<\/(?:p|div|li|h[1-6])\s*>/i.test(node.value)) return "\n";
      if (
        allowedHtmlTag.test(node.value.toLowerCase()) ||
        node.value.startsWith("<!--")
      )
        return "";
    }
    if ("alt" in node) return (node.alt ?? "").replace(/\r?\n/g, " ");
    if ("value" in node) return node.value;
    if (!("children" in node)) return "";
    const block = /^(root|list|listItem|blockquote|table)$/.test(node.type);
    const separator = block ? "\n" : node.type === "tableRow" ? " " : "";
    const content = node.children.map(text).join(separator);
    return node.type === "link" || node.type === "linkReference"
      ? content.replace(/\r?\n/g, " ")
      : content;
  };
  return (
    text(root)
      .split(/\r\n?|\n/)
      .find((line) => line.trim())
      ?.trim() ?? ""
  );
}

// Match the whole HTML tag name, without consuming a comparison's equals sign.
export const lessThan = new RegExp(
  `<(?!\\/?(?:${htmlTagNames})(?=[\\s/>]))`,
  "gu"
);
export const greaterThan =
  /(?<!(button|code|details|summary|hr|br|span|strong|small|table|thead|tbody|td|tr|th|h1|h2|h3|h4|h5|h6|title|p|em|b|i|u|strike|bold|a|li|ol|ul|img|svg|div|center|\/|\s|"|'))>/gu;
/** @deprecated Use the Markdown parser to identify code instead. */
export const codeFence = /`{1,3}[\s\S]*?`{1,3}/g;
export const curlyBrackets = /([{}])/g;
/** @deprecated Use the Markdown parser to identify code instead. */
export const codeBlock = /(^```.*[\s\S]*?```$|`[^`].+?`)/gm;

const textToClean = new RegExp(
  String.raw`\\[\\{}<>]|${lessThan.source}|${greaterThan.source}|${curlyBrackets.source}`,
  "gu"
);

function escapeText(match: string): string {
  if (match.startsWith("\\")) return match;
  if (match.startsWith("<")) return "&lt;";
  if (match === ">") return "&gt;";
  return `\\${match}`;
}

function cleanText(value: string): string {
  return value.replace(textToClean, escapeText);
}

function cleanProse(value: string): string {
  return value.replace(/\\[\\{}<>]|[<>{}]/gu, escapeText);
}

/**
 * Escape description prose while leaving Markdown code unchanged.
 * @deprecated The one-argument form retains the legacy regex behavior. Use
 * createMarkdownCleaner(), or pass a parser from loadMarkdownParser(), for GFM
 * footnotes, tables and complete code-fence handling.
 */
export function clean(
  value: string | undefined,
  parseMarkdown?: MarkdownParser
): string {
  if (!value) {
    return "";
  }
  if (!/[{}<>]/.test(value)) {
    return value;
  }
  if (!parseMarkdown) {
    return value
      .split(codeBlock)
      .map((section) =>
        section.startsWith("`") ? section : cleanText(section)
      )
      .join("");
  }

  let result = "";
  let cursor = 0;
  const visit = (node: Nodes): void => {
    const autolink =
      node.type === "link" && value[node.position!.start.offset!] === "<";
    if (node.type === "text" || node.type === "html" || autolink) {
      const start = node.position!.start.offset!;
      const end = node.position!.end.offset!;
      result += value.slice(cursor, start);
      // Use source offsets so entities, escapes, and line endings stay intact.
      const source = value.slice(start, end);
      result +=
        node.type === "html" && allowedHtmlTag.test(source)
          ? source
          : autolink
            ? `&lt;${cleanProse(value.slice(start + 1, end - 1))}&gt;`
            : cleanProse(source);
      cursor = end;
    } else if ("children" in node) {
      node.children.forEach(visit);
    }
  };

  visit(parseMarkdown(value));
  return result + value.slice(cursor);
}
