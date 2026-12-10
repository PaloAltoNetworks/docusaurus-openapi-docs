/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React from "react";

import { translate } from "@docusaurus/Translate";
import useApiLayout from "@theme/ApiExplorer/useApiLayout";
import { Example } from "@theme/Example";
import Markdown from "@theme/Markdown";
import { FieldAnchorLink, useFieldAnchor } from "@theme/utils/fieldAnchors";
import { qualifierMessageFor } from "@theme/utils/qualifierMessage";
/* eslint-disable import/no-extraneous-dependencies*/
import clsx from "clsx";

import { getSchemaName } from "../../markdown/schema";
import { guard } from "../../markdown/utils";

export interface ExampleObject {
  summary?: string;
  description?: string;
  value?: any;
  externalValue?: string;
}

export interface Props {
  className: string;
  param: {
    description: string;
    example: any;
    examples: Record<string, ExampleObject> | undefined;
    name: string;
    required: boolean;
    deprecated: boolean;
    schema: any;
    enumDescriptions?: [string, string][];
  };
}

const getEnumDescriptionMarkdown = (enumDescriptions?: [string, string][]) => {
  if (enumDescriptions?.length) {
    const enumValue = translate({
      id: "theme.openapi.schemaItem.enumValue",
      message: "Enum Value",
    });
    const description = translate({
      id: "theme.openapi.schemaItem.enumDescription",
      message: "Description",
    });
    return `| ${enumValue} | ${description} |
| ---- | ----- |
${enumDescriptions
  .map((desc) => {
    return `| ${desc[0]} | ${desc[1]} | `.replaceAll("\n", "<br/>");
  })
  .join("\n")}
    `;
  }

  return "";
};

function ParamsItem({ param, ...rest }: Props) {
  const { description, name, required, deprecated, enumDescriptions } = param;
  const anchorId = useFieldAnchor(name);

  let schema = param.schema;
  let defaultValue: string | undefined;

  let examples = param.examples ?? (schema?.examples as any[] | undefined);
  let example = param.example ?? schema?.example;

  if (!schema) {
    schema = { type: "any" };
  }

  if (!schema.type) {
    schema.type = "any";
  }

  if (schema) {
    if (schema.items) {
      defaultValue = schema.items.default;
    } else {
      defaultValue = schema.default;
    }
  }

  const renderSchemaName = guard(schema, (schema) => (
    <span className="openapi-schema__type"> {getSchemaName(schema)}</span>
  ));

  const renderSchemaRequired = guard(required, () => (
    <span className="openapi-schema__required">
      {translate({
        id: "theme.openapi.schemaItem.required",
        message: "required",
      })}
    </span>
  ));

  const renderDeprecated = guard(deprecated, () => (
    <span className="openapi-schema__deprecated">
      {translate({
        id: "theme.openapi.schemaItem.deprecated",
        message: "deprecated",
      })}
    </span>
  ));

  const constValue = schema?.const;

  const layout = useApiLayout();
  const isModern = layout === "modern";
  const buildQualifierMessage = qualifierMessageFor(layout);
  const renderQualifier = guard(buildQualifierMessage(schema), (qualifier) => (
    <Markdown>{qualifier}</Markdown>
  ));

  function renderConstValue() {
    if (constValue === undefined) {
      return undefined;
    }
    const label = translate({
      id: "theme.openapi.schemaItem.constantValue",
      message: "Constant value:",
    });
    return (
      <div>
        <strong>{label} </strong>
        <span>
          <code>
            {typeof constValue === "string" && constValue !== ""
              ? constValue
              : JSON.stringify(constValue)}
          </code>
        </span>
      </div>
    );
  }

  const renderDescription = guard(description, (description) => (
    <Markdown>{description}</Markdown>
  ));

  const renderEnumDescriptions = guard(
    getEnumDescriptionMarkdown(enumDescriptions),
    (value) => {
      return (
        <div style={{ marginTop: ".5rem" }}>
          <Markdown>{value}</Markdown>
        </div>
      );
    }
  );

  function renderDefaultValue() {
    if (defaultValue !== undefined) {
      if (typeof defaultValue === "string" && defaultValue !== "") {
        return (
          <div>
            <strong>
              {translate({
                id: "theme.openapi.schemaItem.defaultValue",
                message: "Default value:",
              })}{" "}
            </strong>
            <span>
              <code>{defaultValue}</code>
            </span>
          </div>
        );
      }
      return (
        <div>
          <strong>
            {translate({
              id: "theme.openapi.schemaItem.defaultValue",
              message: "Default value:",
            })}{" "}
          </strong>
          <span>
            <code>{JSON.stringify(defaultValue)}</code>
          </span>
        </div>
      );
    }
    return undefined;
  }

  return (
    <div className="openapi-params__list-item" id={anchorId}>
      <span className="openapi-schema__container">
        <strong
          className={clsx("openapi-schema__property", {
            "openapi-schema__strikethrough": deprecated,
          })}
        >
          {name}
        </strong>
        <FieldAnchorLink id={anchorId} name={name} />
        {renderSchemaName}
        {(required || deprecated) && (
          <span className="openapi-schema__divider"></span>
        )}
        {renderSchemaRequired}
        {renderDeprecated}
      </span>
      {!isModern && renderQualifier}
      {!isModern && renderConstValue()}
      {renderDescription}
      {renderEnumDescriptions}
      {isModern && renderQualifier}
      {isModern && renderConstValue()}
      {renderDefaultValue()}
      <Example example={example} />
      <Example examples={examples} />
    </div>
  );
}

export default ParamsItem;
