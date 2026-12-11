/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React, { useEffect, useId, useMemo, useRef, useState } from "react";

import { translate } from "@docusaurus/Translate";
import CompactSelect from "@theme/ApiExplorer/CompactSelect";
import useMimeSelection from "@theme/ApiExplorer/useMimeSelection";
import CodeBlock from "@theme/CodeBlock";
import ExternalExample, { externalOnlyValue } from "@theme/ExternalExample";
import { json2xml } from "@theme/ResponseExamples";
import clsx from "clsx";
import { sampleResponseFromSchema } from "docusaurus-plugin-openapi-docs/lib/openapi/createResponseExample";
import format from "xml-formatter";

import { revealTab } from "./revealTab";

interface PreviewExample {
  key: string;
  label: string;
  value?: any;
  schema?: any;
  externalValue?: string;
}

interface PreviewMedia {
  mimeType: string;
  examples: PreviewExample[];
}

interface PreviewEntry {
  code: string;
  description?: string;
  media: PreviewMedia[];
}

function toXml(value: any): string {
  const options = {
    indentation: "  ",
    lineSeparator: "\n",
    collapseContent: true,
  };
  const clean = JSON.parse(JSON.stringify(value));
  try {
    return format(json2xml(clean, ""), options);
  } catch {
    try {
      return format(json2xml({ root: clean }, ""), options);
    } catch {
      return json2xml(clean, "");
    }
  }
}

interface PreviewText {
  text: string;
  language: string;
}

function serialize(value: any, mimeType: string): PreviewText {
  if (typeof value === "string") {
    const language = mimeType.includes("xml")
      ? "xml"
      : mimeType.includes("json")
        ? "json"
        : mimeType.includes("yaml")
          ? "yaml"
          : mimeType.includes("html")
            ? "html"
            : "text";
    return { text: value, language };
  }
  try {
    if (mimeType.includes("xml") && typeof value === "object") {
      return { text: toXml(value), language: "xml" };
    }
  } catch {
    // Fall back to JSON below.
  }
  try {
    return { text: JSON.stringify(value, null, 2), language: "json" };
  } catch {
    return { text: String(value), language: "text" };
  }
}

function exampleText(
  example: PreviewExample | undefined,
  mimeType: string
): PreviewText | undefined {
  if (!example) return undefined;
  let value = example.value;
  if (example.schema) {
    try {
      value = sampleResponseFromSchema(example.schema);
    } catch {
      value = undefined;
    }
  }
  return value === undefined ? undefined : serialize(value, mimeType);
}

function buildMedia(mimeType: string, media: any): PreviewMedia {
  const examples: PreviewExample[] = [];
  if (media?.example != null) {
    examples.push({
      key: "#example",
      label: translate({
        id: "theme.openapi.responseExamples.example",
        message: "Example",
      }),
      value: media.example,
    });
  }
  if (media?.examples && typeof media.examples === "object") {
    for (const [key, example] of Object.entries<any>(media.examples)) {
      const externalValue = externalOnlyValue(example);
      if (example?.value === undefined && !externalValue) continue;
      examples.push({
        key: `named:${key}`,
        label: example.summary ?? key,
        value: example.value,
        externalValue,
      });
    }
  }
  const hasInlineExample = examples.some((e) => e.externalValue === undefined);
  if (!hasInlineExample && media?.schema) {
    examples.unshift({
      key: "#schema",
      label: translate({
        id: "theme.openapi.responseExamples.autoExample",
        message: "Example (auto)",
      }),
      schema: media.schema,
    });
  }
  return { mimeType, examples };
}

function buildEntry(code: string, response: any): PreviewEntry {
  const content = response?.content ?? {};
  return {
    code,
    description: response?.description?.split("\n")[0],
    media: Object.keys(content).map((type) => buildMedia(type, content[type])),
  };
}

export interface Props {
  responses?: Record<string, any>;
}

function ResponsePreview({ responses }: Props) {
  const entries = useMemo(
    () =>
      Object.entries(responses ?? {})
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([code, response]) => buildEntry(code, response)),
    [responses]
  );
  const [selected, setSelected] = useState(0);
  const [exampleKey, setExampleKey] = useState<string | undefined>();
  const baseId = useId();

  const current = entries[Math.min(selected, entries.length - 1)];
  const [mimeType, selectMime] = useMimeSelection(
    current?.media.map((m) => m.mimeType) ?? [],
    "response"
  );
  const media = current?.media.find((m) => m.mimeType === mimeType);
  const example =
    media?.examples.find((e) => e.key === exampleKey) ?? media?.examples[0];
  const preview = useMemo(
    () => (media ? exampleText(example, media.mimeType) : undefined),
    [example, media]
  );
  const tabsRef = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState({ start: false, end: false });

  useEffect(() => {
    const tabs = tabsRef.current;
    const first = tabs?.firstElementChild;
    const last = tabs?.lastElementChild;
    if (!tabs || !first || !last || typeof IntersectionObserver === "undefined")
      return;
    const observer = new IntersectionObserver(
      (records) => {
        setHidden((prev) => {
          const next = { ...prev };
          for (const record of records) {
            const isHidden = record.intersectionRatio < 0.99;
            if (record.target === first) next.start = isHidden;
            if (record.target === last) next.end = isHidden;
          }
          return next.start === prev.start && next.end === prev.end
            ? prev
            : next;
        });
      },
      { root: tabs, rootMargin: "0px 2px", threshold: [0.99] }
    );
    observer.observe(first);
    observer.observe(last);
    return () => observer.disconnect();
  }, [entries]);

  if (!current) return null;

  const selectStatus = (index: number) => {
    setSelected(index);
    setExampleKey(undefined);
  };

  return (
    <div className="openapi-response-preview">
      <div className="openapi-response-preview__header">
        <span className="openapi-response-preview__title">
          {translate({
            id: "theme.openapi.responsePreview.title",
            message: "Response",
          })}
        </span>
        <div
          ref={tabsRef}
          className={clsx("openapi-response-preview__tabs", {
            "openapi-response-preview__tabs--fade-start": hidden.start,
            "openapi-response-preview__tabs--fade-end": hidden.end,
          })}
          role="tablist"
          aria-label={translate({
            id: "theme.openapi.responsePreview.statusCodes",
            message: "Status codes",
          })}
        >
          {entries.map((entry, i) => (
            <button
              key={entry.code}
              type="button"
              role="tab"
              id={`${baseId}-tab-${i}`}
              title={entry.description}
              aria-selected={i === selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={i === selected ? 0 : -1}
              className={clsx("openapi-response-preview__tab", {
                "openapi-response-preview__tab--active": i === selected,
              })}
              onClick={(e) => {
                selectStatus(i);
                if (tabsRef.current)
                  revealTab(tabsRef.current, e.currentTarget);
              }}
              onKeyDown={(e) => {
                if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                e.preventDefault();
                const next =
                  (i + (e.key === "ArrowRight" ? 1 : -1) + entries.length) %
                  entries.length;
                selectStatus(next);
                const tab = document.getElementById(`${baseId}-tab-${next}`);
                tab?.focus({ preventScroll: true });
                if (tab && tabsRef.current) revealTab(tabsRef.current, tab);
              }}
            >
              {entry.code}
            </button>
          ))}
        </div>
        {media && (
          <div className="openapi-response-preview__meta">
            {current.media.length > 1 ? (
              <CompactSelect
                selectClassName="openapi-response-preview__mime"
                label={translate({
                  id: "theme.openapi.responsePreview.contentType",
                  message: "Content type",
                })}
                value={media.mimeType}
                options={current.media.map((m) => ({
                  value: m.mimeType,
                  label: m.mimeType,
                }))}
                onChange={(value) => {
                  selectMime(value);
                  setExampleKey(undefined);
                }}
              />
            ) : (
              <span className="openapi-response-preview__mime">
                {media.mimeType}
              </span>
            )}
            {media.examples.length > 1 && example && (
              <CompactSelect
                selectClassName="openapi-response-preview__example"
                label={translate({
                  id: "theme.openapi.responsePreview.example",
                  message: "Example",
                })}
                value={example.key}
                options={media.examples.map((e) => ({
                  value: e.key,
                  label: e.label,
                }))}
                onChange={setExampleKey}
              />
            )}
          </div>
        )}
      </div>
      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${selected}`}
        className="openapi-response-preview__body"
      >
        {current.description && (
          <p className="openapi-response-preview__description">
            {current.description}
          </p>
        )}
        {preview?.text ? (
          <CodeBlock
            language={preview.language}
            className="openapi-response-preview__code"
          >
            {preview.text}
          </CodeBlock>
        ) : example?.externalValue ? (
          <ExternalExample url={example.externalValue} />
        ) : (
          <p className="openapi-response-preview__empty">
            {translate({
              id: "theme.openapi.responsePreview.noBody",
              message: "No response body",
            })}
          </p>
        )}
      </div>
    </div>
  );
}

export default ResponsePreview;
