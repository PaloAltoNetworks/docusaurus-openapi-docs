/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React, { useEffect, useRef, useState } from "react";

import { translate } from "@docusaurus/Translate";
import { setAccept } from "@theme/ApiExplorer/Accept/slice";
import { Select } from "@theme/ApiExplorer/CodeSnippets/CodeCard";
import { setContentType } from "@theme/ApiExplorer/ContentType/slice";
import { useTypedDispatch, useTypedSelector } from "@theme/ApiItem/hooks";
import Markdown from "@theme/Markdown";
import {
  ExampleFromSchema,
  ResponseExample,
  ResponseExamples,
} from "@theme/ResponseExamples";
import SchemaNode from "@theme/Schema";
import SchemaExpansionControl from "@theme/SchemaExpansion";
import SchemaTabs from "@theme/SchemaTabs";
import type { MediaTypeObject } from "docusaurus-plugin-openapi-docs/src/openapi/types";

export interface Props {
  title: string;
  body: {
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
export default function ModernRequestSchema({
  title,
  body,
  style,
  schemaType = "request",
}: Props): React.JSX.Element | null {
  const isRequest = schemaType === "request";
  const content = body.content ?? {};
  const allTypes = Object.keys(content);
  const mimeTypes =
    isRequest && allTypes.length > 1
      ? allTypes.filter((type) => hasSchema(content[type]))
      : allTypes;

  const dispatch = useTypedDispatch();
  const contentType = useTypedSelector((state: any) =>
    isRequest ? state.contentType?.value : state.accept?.value
  );
  const [selected, setSelected] = useState<string | undefined>(() =>
    mimeTypes.includes(contentType) ? contentType : mimeTypes[0]
  );
  const synced = useRef(false);

  useEffect(() => {
    if (mimeTypes.includes(contentType)) {
      setSelected(contentType);
    } else if (isRequest && selected && !synced.current) {
      dispatch(setContentType(selected));
    }
    synced.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contentType]);

  if (!selected) return null;

  const media = content[selected];
  const schema = isRequest
    ? (media?.schema ?? (allTypes.length === 1 ? media : undefined))
    : hasSchema(media)
      ? media.schema
      : undefined;
  if (schema === undefined && isRequest) return null;

  const exampleTabs: React.ReactNode[] = [];
  if (media?.examples && Object.keys(media.examples).length > 0) {
    const tabs: any = ResponseExamples({
      responseExamples: media.examples,
      mimeType: selected,
    });
    exampleTabs.push(...(Array.isArray(tabs) ? tabs : [tabs]));
  }
  if (media?.example !== undefined) {
    exampleTabs.push(
      ResponseExample({
        responseExample: media.example,
        mimeType: selected,
      }) as React.ReactNode
    );
  }
  if (exampleTabs.filter(Boolean).length === 0 && schema !== undefined) {
    exampleTabs.push(
      ExampleFromSchema({ schema, mimeType: selected }) as React.ReactNode
    );
  }
  const visibleExampleTabs = exampleTabs.filter(Boolean);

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
          {body.required === true && (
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
            <Select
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
              onChange={(value) => {
                setSelected(value);
                dispatch(isRequest ? setContentType(value) : setAccept(value));
              }}
            />
          ) : (
            <span className="openapi-body__mime">{selected}</span>
          )}
          {schema !== undefined && <SchemaExpansionControl />}
        </div>
      </div>
      {body.description && (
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
      {visibleExampleTabs.length > 0 && (
        <details className="openapi-body__examples">
          <summary>
            {translate({
              id: "theme.openapi.request.body.examples",
              message: "Examples",
            })}
          </summary>
          <SchemaTabs className="openapi-tabs__schema">
            {visibleExampleTabs}
          </SchemaTabs>
        </details>
      )}
    </section>
  );
}
