/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React, { useContext, useMemo, useState } from "react";

import { translate } from "@docusaurus/Translate";
import CompactSelect from "@theme/ApiExplorer/CompactSelect";
import useMimeSelection from "@theme/ApiExplorer/useMimeSelection";
import Details from "@theme/Details";
import { externalOnlyValue, hasInlineExample } from "@theme/ExternalExample";
import Markdown from "@theme/Markdown";
import {
  ExampleFromSchema,
  ResponseExample,
  ResponseExamples,
} from "@theme/ResponseExamples";
import SchemaNode from "@theme/Schema";
import SchemaExpansionControl from "@theme/SchemaExpansion";
import SchemaTabs from "@theme/SchemaTabs";
import { InCallbackContext } from "@theme/utils/tabsUtils";
import type { MediaTypeObject } from "docusaurus-plugin-openapi-docs/src/openapi/types";

export interface Props {
  title: string;
  body?: {
    content?: {
      [key: string]: MediaTypeObject;
    };
    description?: string;
    required?: string[] | boolean;
  };
  style?: React.CSSProperties;
  schemaType?: "request" | "response";
}

function hasSchema(media: MediaTypeObject | undefined): boolean {
  const schema = media?.schema;
  if (schema === undefined) return false;
  return !(schema.properties && Object.keys(schema.properties).length === 0);
}

/**
 * Request or response body for the modern layout: a section heading with the
 * media type beside it, followed by the fields. Changing the media type
 * updates the Try it form, like the classic MIME tabs.
 */
export default function BodySchema({
  title,
  body,
  style,
  schemaType = "request",
}: Props): React.JSX.Element | null {
  const isRequest = schemaType === "request";
  const content = body?.content ?? {};
  const mimeTypes = Object.keys(content);

  const inCallback = useContext(InCallbackContext);
  const [selected, selectMime] = useMimeSelection(mimeTypes, schemaType, {
    followStore: !inCallback,
  });
  const [examplesOpen, setExamplesOpen] = useState(false);

  const media = (selected && content[selected]) || undefined;
  const schema =
    isRequest && mimeTypes.length === 1
      ? (media?.schema ?? media)
      : hasSchema(media)
        ? media?.schema
        : undefined;

  const hasExamples =
    media !== undefined &&
    (Object.values(media.examples ?? {}).some(
      (example: any) =>
        example?.value !== undefined ||
        externalOnlyValue(example) !== undefined ||
        example?.summary
    ) ||
      media.example != null ||
      (schema !== undefined &&
        Object.keys(schema).length > 0 &&
        !["integer", "number", "boolean"].includes((schema as any).type)));

  const exampleTabs = useMemo(() => {
    if (!examplesOpen || !selected || !media) return undefined;
    const namedTabs = media.examples
      ? (ResponseExamples({
          responseExamples: media.examples,
          mimeType: selected,
        }) as React.ReactNode)
      : null;
    const named = Array.isArray(namedTabs)
      ? namedTabs.length > 0
        ? namedTabs
        : null
      : (namedTabs ?? null);
    const single =
      media.example != null
        ? (ResponseExample({
            responseExample: media.example,
            mimeType: selected,
          }) as React.ReactNode)
        : null;
    let auto: React.ReactNode = null;
    if (
      schema !== undefined &&
      (!isRequest || (!hasInlineExample(media.examples) && !single))
    ) {
      try {
        auto = ExampleFromSchema({
          schema,
          mimeType: selected,
        }) as React.ReactNode;
      } catch {
        auto = null;
      }
    }
    return named || single || auto ? { named, single, auto } : undefined;
  }, [examplesOpen, isRequest, media, schema, selected]);

  if (!selected) return null;

  const required =
    isRequest && mimeTypes.length === 1
      ? Boolean(body?.required)
      : body?.required === true;

  return (
    <section className="openapi-body" style={style}>
      <div className="openapi-body__header">
        <h3 className="openapi-body__title">
          {isRequest
            ? translate({
                id: "theme.openapi.request.body.title",
                message: title,
              })
            : title}
          {(schema as any)?.type === "array" && (
            <span className="openapi-schema__name">array</span>
          )}
          {required && (
            <span className="openapi-schema__required">
              {translate({
                id: "theme.openapi.schemaItem.required",
                message: "required",
              })}
            </span>
          )}
        </h3>
        <div className="openapi-body__meta">
          {mimeTypes.length > 1 ? (
            <CompactSelect
              selectClassName="openapi-body__mime-select"
              label={
                isRequest
                  ? translate({
                      id: "theme.openapi.request.body.contentType",
                      message: "Content type",
                    })
                  : translate({
                      id: "theme.openapi.response.body.contentType",
                      message: "Response content type",
                    })
              }
              value={selected}
              options={mimeTypes.map((type) => ({ value: type, label: type }))}
              onChange={selectMime}
            />
          ) : (
            <span className="openapi-body__mime">{selected}</span>
          )}
          {schema !== undefined && <SchemaExpansionControl />}
        </div>
      </div>
      {body?.description && (
        <div className="openapi-body__description">
          <Markdown>{body.description}</Markdown>
        </div>
      )}
      {schema === undefined ? (
        <p className="openapi-body__empty">
          {translate({
            id: "theme.openapi.schema.noSchema",
            message: "No schema",
          })}
        </p>
      ) : (
        <ul className="openapi-body__fields">
          <SchemaNode
            schema={schema}
            schemaType={schemaType}
            {...(isRequest ? { schemaPath: "requestBody" } : {})}
          />
        </ul>
      )}
      {hasExamples && (
        <Details
          className="openapi-body__examples"
          onPointerDown={() => setExamplesOpen(true)}
          onKeyDown={() => setExamplesOpen(true)}
          onToggle={(event: React.SyntheticEvent<HTMLDetailsElement>) => {
            if (event.currentTarget.open) setExamplesOpen(true);
          }}
          summary={
            <summary>
              {translate({
                id: "theme.openapi.request.body.examples",
                message: "Examples",
              })}
            </summary>
          }
        >
          {exampleTabs ? (
            <SchemaTabs key={selected} className="openapi-tabs__schema">
              {exampleTabs.auto}
              {exampleTabs.named}
              {exampleTabs.single}
            </SchemaTabs>
          ) : (
            examplesOpen && (
              <p className="openapi-body__empty">
                {translate({
                  id: "theme.openapi.request.body.noExamples",
                  message: "No examples",
                })}
              </p>
            )
          )}
        </Details>
      )}
    </section>
  );
}
