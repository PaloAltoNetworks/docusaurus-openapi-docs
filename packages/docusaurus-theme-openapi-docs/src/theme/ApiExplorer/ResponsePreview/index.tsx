/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React, { useId, useMemo, useState } from "react";

import { translate } from "@docusaurus/Translate";
import { setAccept } from "@theme/ApiExplorer/Accept/slice";
import CompactSelect from "@theme/ApiExplorer/CompactSelect";
import { statusTone } from "@theme/ApiExplorer/utils/endpoint";
import { useTypedDispatch, useTypedSelector } from "@theme/ApiItem/hooks";
import CodeBlock from "@theme/CodeBlock";
import { json2xml } from "@theme/ResponseExamples";
import clsx from "clsx";
import { sampleResponseFromSchema } from "docusaurus-plugin-openapi-docs/lib/openapi/createResponseExample";
import format from "xml-formatter";

interface PreviewExample {
  key: string;
  label: string;
  value?: any;
  schema?: any;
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
  if (media?.examples && typeof media.examples === "object") {
    for (const [key, example] of Object.entries<any>(media.examples)) {
      if (example?.value == null) continue;
      examples.push({
        key,
        label: example.summary ?? key,
        value: example.value,
      });
    }
  }
  if (examples.length === 0 && media?.example != null) {
    examples.push({
      key: "example",
      label: translate({
        id: "theme.openapi.responseExamples.example",
        message: "Example",
      }),
      value: media.example,
    });
  }
  if (examples.length === 0 && media?.schema) {
    examples.push({
      key: "schema",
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
  const [localMime, setLocalMime] = useState<string | undefined>();
  const accept = useTypedSelector((state: any) => state.accept?.value);
  const acceptOptions: string[] = useTypedSelector(
    (state: any) => state.accept?.options ?? []
  );
  const dispatch = useTypedDispatch();
  const baseId = useId();

  const current = entries[Math.min(selected, entries.length - 1)];
  const media =
    current?.media.find((m) => m.mimeType === localMime) ??
    current?.media.find((m) => m.mimeType === accept) ??
    current?.media[0];
  const example =
    media?.examples.find((e) => e.key === exampleKey) ?? media?.examples[0];
  const preview = useMemo(
    () => (media ? exampleText(example, media.mimeType) : undefined),
    [example, media]
  );

  if (!current) return null;

  const selectStatus = (index: number) => {
    setSelected(index);
    setExampleKey(undefined);
    setLocalMime(undefined);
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
          className="openapi-response-preview__tabs"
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
              className={clsx(
                "openapi-response-preview__tab",
                `openapi-response-preview__tab--${statusTone(entry.code)}`,
                { "openapi-response-preview__tab--active": i === selected }
              )}
              onClick={() => selectStatus(i)}
              onKeyDown={(e) => {
                if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                e.preventDefault();
                const next =
                  (i + (e.key === "ArrowRight" ? 1 : -1) + entries.length) %
                  entries.length;
                selectStatus(next);
                document.getElementById(`${baseId}-tab-${next}`)?.focus();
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
                  if (acceptOptions.includes(value)) {
                    dispatch(setAccept(value));
                    setLocalMime(undefined);
                  } else {
                    setLocalMime(value);
                  }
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
