/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React, { useId, useMemo, useState } from "react";

import { translate } from "@docusaurus/Translate";
import { statusTone } from "@theme/ApiExplorer/utils/endpoint";
import CodeBlock from "@theme/CodeBlock";
import { json2xml } from "@theme/ResponseExamples";
import clsx from "clsx";
import { sampleResponseFromSchema } from "docusaurus-plugin-openapi-docs/lib/openapi/createResponseExample";
import format from "xml-formatter";

interface PreviewExample {
  key: string;
  label: string;
  value?: string;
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

function orderMimeTypes(content: Record<string, any>): string[] {
  const types = Object.keys(content);
  const preferred =
    types.find((t) => t.includes("json")) ??
    types.find((t) => t.includes("xml")) ??
    types[0];
  return preferred
    ? [preferred, ...types.filter((t) => t !== preferred)]
    : types;
}

function toXml(value: any): string {
  try {
    return format(json2xml(value, ""), {
      indentation: "  ",
      lineSeparator: "\n",
      collapseContent: true,
    });
  } catch {
    return json2xml({ root: value }, "");
  }
}

function serialize(value: any, mimeType: string): string {
  if (typeof value === "string") return value;
  if (mimeType.includes("xml") && typeof value === "object") {
    return toXml(value);
  }
  return JSON.stringify(value, null, 2);
}

function buildMedia(mimeType: string, media: any): PreviewMedia {
  const examples: PreviewExample[] = [];
  if (media?.examples && typeof media.examples === "object") {
    for (const [key, example] of Object.entries<any>(media.examples)) {
      if (example?.value === undefined) continue;
      examples.push({
        key,
        label: example.summary ?? key,
        value: serialize(example.value, mimeType),
      });
    }
  }
  if (examples.length === 0 && media?.example !== undefined) {
    examples.push({
      key: "example",
      label: "Example",
      value: serialize(media.example, mimeType),
    });
  }
  if (examples.length === 0 && media?.schema) {
    let value: any;
    try {
      value = sampleResponseFromSchema(media.schema);
    } catch {
      value = undefined;
    }
    if (value !== undefined) {
      examples.push({
        key: "schema",
        label: "Example (auto)",
        value: serialize(value, mimeType),
      });
    }
  }
  return { mimeType, examples };
}

function buildEntry(code: string, response: any): PreviewEntry {
  const content = response?.content ?? {};
  return {
    code,
    description: response?.description?.split("\n")[0],
    media: orderMimeTypes(content).map((type) =>
      buildMedia(type, content[type])
    ),
  };
}

export interface Props {
  responses?: Record<string, any>;
}

function PreviewSelect({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  className?: string;
}) {
  const id = useId();
  return (
    <>
      <label htmlFor={id} className="openapi-code-card__sr-only">
        {label}
      </label>
      <select
        id={id}
        className={clsx("openapi-code-card__select", className)}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </>
  );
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
  const [mimeType, setMimeType] = useState<string | undefined>();
  const [exampleKey, setExampleKey] = useState<string | undefined>();
  const baseId = useId();

  if (entries.length === 0) return null;

  const current = entries[Math.min(selected, entries.length - 1)];
  const media =
    current.media.find((m) => m.mimeType === mimeType) ?? current.media[0];
  const example =
    media?.examples.find((e) => e.key === exampleKey) ?? media?.examples[0];
  const language = media?.mimeType.includes("xml") ? "xml" : "json";

  const selectStatus = (index: number) => {
    setSelected(index);
    setMimeType(undefined);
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
              <PreviewSelect
                className="openapi-response-preview__mime"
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
                  setMimeType(value);
                  setExampleKey(undefined);
                }}
              />
            ) : (
              <span className="openapi-response-preview__mime">
                {media.mimeType}
              </span>
            )}
            {media.examples.length > 1 && example && (
              <PreviewSelect
                className="openapi-response-preview__example"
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
        {example?.value ? (
          <CodeBlock
            language={language}
            className="openapi-response-preview__code"
          >
            {example.value}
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
