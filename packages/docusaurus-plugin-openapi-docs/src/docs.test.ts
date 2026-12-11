/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import path from "path";

import ts from "typescript";

import { OptionsSchema } from "./options";

const root = path.resolve(__dirname, "../../..");
const { readText, renderDocs, toAdmonitions } = require(
  path.join(root, "scripts/sync-docs.js")
);

const readme: string = readText(path.join(root, "README.md"));

/** Option names in the first column of the first table after `marker`. */
function tableOptions(marker: string): string[] {
  const lines = readme.split("\n");
  const start = lines.indexOf(marker);
  expect({ marker, found: start > -1 }).toEqual({ marker, found: true });
  const names: string[] = [];
  let inTable = false;
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith("|")) {
      inTable = true;
      const name = /^\|\s*`([^`]+)`/.exec(line)?.[1];
      if (name) names.push(name);
    } else if (inTable) {
      break;
    }
  }
  return names;
}

function undocumented(keys: string[], marker: string): string[] {
  const documented = tableOptions(marker);
  return keys.filter((name) => !documented.includes(name));
}

/** The keys of `ThemeConfig.api` in the theme's types. */
function themeApiOptions(): string[] {
  const file = path.join(
    root,
    "packages/docusaurus-theme-openapi-docs/src/types.d.ts"
  );
  const source = ts.createSourceFile(
    file,
    readText(file),
    ts.ScriptTarget.Latest
  );
  const names: string[] = [];
  source.forEachChild((node) => {
    if (!ts.isInterfaceDeclaration(node) || node.name.text !== "ThemeConfig") {
      return;
    }
    for (const member of node.members) {
      if (
        ts.isPropertySignature(member) &&
        member.name.getText(source) === "api" &&
        member.type &&
        ts.isTypeLiteralNode(member.type)
      ) {
        for (const option of member.type.members) {
          if (option.name) names.push(option.name.getText(source));
        }
      }
    }
  });
  return names;
}

describe("docs", () => {
  it("keeps the plugin README and the demo overview in sync with README.md", () => {
    for (const [file, content] of Object.entries(
      renderDocs() as Record<string, string>
    )) {
      expect({
        file,
        upToDate: readText(path.join(root, file)) === content,
      }).toEqual({ file, upToDate: true });
    }
  });

  it("documents every plugin and theme option", () => {
    const config = OptionsSchema.describe().keys.config.patterns[0].rule.keys;
    const sidebarOptions = config.sidebarOptions.keys;
    const tables: [string[], string][] = [
      [
        Object.keys(config),
        "`config` can be configured with the following options:",
      ],
      [
        Object.keys(sidebarOptions),
        "`sidebarOptions` can be configured with the following options:",
      ],
      [
        Object.keys(config.versions.patterns[0].rule.keys),
        "`versions` can be configured with the following options:",
      ],
      [
        Object.keys(config.markdownGenerators.keys),
        "`markdownGenerators` can be configured with the following options:",
      ],
      [
        Object.keys(sidebarOptions.sidebarGenerators.keys),
        "`sidebarGenerators` can be configured with the following options:",
      ],
      [
        themeApiOptions(),
        "The `docusaurus-theme-openapi-docs` theme can be configured with the following options in `themeConfig.api`:",
      ],
    ];
    expect(Object.keys(config).length).toBeGreaterThan(10);
    expect(themeApiOptions().length).toBeGreaterThan(5);
    for (const [keys, marker] of tables) {
      expect({ marker, missing: undocumented(keys, marker) }).toEqual({
        marker,
        missing: [],
      });
    }
  });

  it("keeps blockquotes in tilde and longer fences", () => {
    const markdown = [
      "~~~",
      "> code",
      "~~~",
      "````md",
      "```",
      "> code",
      "````",
    ].join("\n");
    expect(toAdmonitions(markdown)).toBe(markdown);
  });

  it("keeps notes apart from the text around them", () => {
    expect(toAdmonitions(["Text", "> quote", "", "more"].join("\n"))).toBe(
      ["Text", "", ":::note", "quote", ":::", "", "more"].join("\n")
    );
  });

  it("keeps lazy continuation lines in the note", () => {
    expect(toAdmonitions(["> quote", "more", "", "after"].join("\n"))).toBe(
      [":::note", "quote", "more", ":::", "", "after"].join("\n")
    );
  });

  it("ignores backticks in indented code", () => {
    const markdown = ["    ```", "> quote"].join("\n");
    expect(toAdmonitions(markdown)).toBe(
      ["    ```", "", ":::note", "quote", ":::"].join("\n")
    );
  });

  it("turns blockquotes into notes, except in code fences", () => {
    expect(
      toAdmonitions(
        ["> Note: First", "> second", "", "```", "> code", "```"].join("\n")
      )
    ).toBe(
      [":::note", "First", "second", ":::", "", "```", "> code", "```"].join(
        "\n"
      )
    );
  });
});
