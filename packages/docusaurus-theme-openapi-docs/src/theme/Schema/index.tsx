/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React, { useCallback, useMemo, useState } from "react";

import { usePluralForm } from "@docusaurus/theme-common";
import { translate } from "@docusaurus/Translate";
import { setSchemaSelection } from "@theme/ApiExplorer/SchemaSelection/slice";
import { useTypedDispatch } from "@theme/ApiItem/hooks";
import { ClosingArrayBracket, OpeningArrayBracket } from "@theme/ArrayBrackets";
import Details from "@theme/Details";
import DiscriminatorTabs from "@theme/DiscriminatorTabs";
import Markdown from "@theme/Markdown";
import {
  findPropertyDeep,
  foldSiblingsIntoBranches,
  getDiscriminator,
  isCircularMarker,
  mergeAllOf,
  normalizeSchema,
} from "@theme/Schema/normalize";
import {
  SchemaDepthProvider,
  useSchemaDepth,
  useSchemaExpansion,
} from "@theme/SchemaExpansion";
import SchemaItem from "@theme/SchemaItem";
import SchemaTabs from "@theme/SchemaTabs";
import TabItem from "@theme/TabItem";
import {
  FieldAnchorLink,
  FieldAnchorScope,
  PLACEHOLDER_NAME,
  useFieldAnchor,
} from "@theme/utils/fieldAnchors";
import {
  ParentPrefix,
  SchemaFieldRows,
  SchemaParentsProvider,
} from "@theme/utils/schemaParents";
import clsx from "clsx";
import isEqual from "lodash/isEqual";

import { circularName } from "../../markdown/circular";
import { getQualifierMessage, getSchemaName } from "../../markdown/schema";
import type { SchemaObject } from "../../types.d";

interface MarkdownProps {
  text: string | undefined;
}

// Renders string as markdown, useful for descriptions and qualifiers
const MarkdownWrapper: React.FC<MarkdownProps> = ({ text }) => {
  return (
    <div style={{ marginTop: ".5rem", marginBottom: ".5rem" }}>
      <Markdown>{text}</Markdown>
    </div>
  );
};

interface NodeHeaderProps {
  name: string;
  schemaName: string | undefined;
  schema: {
    deprecated?: boolean;
    nullable?: boolean;
  };
  required?: boolean | string[];
  anchorId?: string;
}

const NodeHeader: React.FC<NodeHeaderProps> = ({
  name,
  schemaName,
  schema,
  required,
  anchorId,
}) => {
  const { deprecated, nullable } = schema;

  const isRequired = Array.isArray(required)
    ? required.includes(name)
    : required === true;

  return (
    <span className="openapi-schema__container">
      <strong
        className={clsx("openapi-schema__property", {
          "openapi-schema__strikethrough": deprecated,
        })}
      >
        <ParentPrefix name={name} />
        {name}
      </strong>
      <FieldAnchorLink id={anchorId} name={name} />
      <span className="openapi-schema__name"> {schemaName}</span>
      {(isRequired || deprecated || nullable) && (
        <span className="openapi-schema__divider" />
      )}
      {nullable && (
        <span className="openapi-schema__nullable">
          {translate({
            id: "theme.openapi.schemaItem.nullable",
            message: "nullable",
          })}
        </span>
      )}
      {isRequired && (
        <span className="openapi-schema__required">
          {translate({
            id: "theme.openapi.schemaItem.required",
            message: "required",
          })}
        </span>
      )}
      {deprecated && (
        <span className="openapi-schema__deprecated">
          {translate({
            id: "theme.openapi.schemaItem.deprecated",
            message: "deprecated",
          })}
        </span>
      )}
    </span>
  );
};

// Common props interface
interface SchemaProps {
  schema: SchemaObject;
  schemaType: "request" | "response";
  /**
   * Optional path identifier for tracking anyOf/oneOf selections.
   * When provided, tab selections will be dispatched to Redux state
   * to enable dynamic body example updates.
   */
  schemaPath?: string;
}

/** True for a schema that describes an object, not a primitive value. */
function isObjectLike(schema: any): boolean {
  const { type } = schema;
  if (type === undefined) {
    return (
      schema.properties !== undefined ||
      (schema.enum === undefined && schema.const === undefined)
    );
  }
  return (
    type === "object" ||
    (Array.isArray(type) && type.includes("object")) ||
    schema.properties !== undefined
  );
}

/**
 * True for an object member with a discriminator mapping that no other
 * AnyOneOf block renders as a discriminator.
 */
function needsDiscriminator(member: any): boolean {
  if (
    !member ||
    typeof member !== "object" ||
    !member.discriminator ||
    member.items ||
    member.allOf ||
    member.oneOf ||
    member.anyOf ||
    member.const !== undefined ||
    member.enum !== undefined ||
    isPrimitive(member) ||
    !isObjectLike(member)
  ) {
    return false;
  }
  if (member.properties) {
    return member.type !== undefined && member.type !== "object";
  }
  return Object.keys(member.discriminator.mapping ?? {}).length > 0;
}

function choiceKey(member: any): "oneOf" | "anyOf" | undefined {
  if (!member || typeof member !== "object" || getDiscriminator(member)) {
    return undefined;
  }
  if (Array.isArray(member.oneOf)) return "oneOf";
  if (Array.isArray(member.anyOf)) return "anyOf";
  return undefined;
}

/** The schema name of a mapping value or an option: its title, path or circular name. */
function refName(value: any): string | undefined {
  if (typeof value === "string") {
    return circularName(value) ?? value.split("/").pop();
  }
  return value && typeof value === "object" ? value.title : undefined;
}

const SHAPE_KEYS = [
  "type",
  "properties",
  "additionalProperties",
  "patternProperties",
  "items",
  "prefixItems",
  "allOf",
  "oneOf",
  "anyOf",
  "const",
  "enum",
];

/** False for an option that only adds constraints, such as `required`. */
function hasShape(option: any): boolean {
  return (
    typeof option === "string" ||
    (Boolean(option) &&
      typeof option === "object" &&
      SHAPE_KEYS.some((key) => option[key] !== undefined))
  );
}

/** allOf members whose oneOf/anyOf is a choice next to the discriminator, not its variants. */
function separateChoices(schema: any, discriminator: any): number[] {
  const members = (schema.allOf ?? []) as any[];
  const options = (index: number): any[] =>
    members[index][choiceKey(members[index])!];
  const groups = members.flatMap((member, index) =>
    choiceKey(member) && options(index).some(hasShape) ? [index] : []
  );
  const definesProperty = (option: any) =>
    Boolean(findPropertyDeep(option, discriminator.propertyName));
  const mapped = Object.values(discriminator.mapping ?? {});
  if (mapped.length > 0) {
    const names = new Set(mapped.map(refName).filter(Boolean));
    const isVariant = (option: any, depth = 0): boolean =>
      mapped.some((value) => value === option || isEqual(value, option)) ||
      names.has(refName(option)) ||
      (depth < 3 &&
        Array.isArray(option?.allOf) &&
        option.allOf.some((member: any) => isVariant(member, depth + 1)));
    return groups.filter((index) => !options(index).some((o) => isVariant(o)));
  }
  const hasVariants =
    schema.oneOf ||
    schema.anyOf ||
    members.some(
      (member) => getDiscriminator(member) && (member.oneOf || member.anyOf)
    );
  const source = hasVariants
    ? undefined
    : (groups.find((index) => options(index).some(definesProperty)) ??
      (groups.length === 1 ? groups[0] : undefined));
  return groups.filter((index) => index !== source);
}

/** True when SchemaNode, not a merge, must render the allOf choices. */
function hasSeparateChoices(schema: any): boolean {
  if (!schema || typeof schema !== "object" || !Array.isArray(schema.allOf)) {
    return false;
  }
  const discriminator = getDiscriminator(schema);
  if (!discriminator) {
    return (
      schema.allOf.filter((item: any) => item?.oneOf || item?.anyOf).length > 1
    );
  }
  return separateChoices(schema, discriminator).length > 0;
}

/** The merged header of a schema whose allOf choices SchemaNode renders. */
function withSeparateChoices(schema: any, merged: any): any {
  const {
    oneOf: _oneOf,
    anyOf: _anyOf,
    properties: _properties,
    required: _required,
    discriminator: _discriminator,
    ...header
  } = merged;
  return { ...header, ...schema };
}

function withoutChoice(member: any): any {
  const { [choiceKey(member)!]: _choice, ...rest } = member;
  return rest;
}

/** The oneOf/anyOf groups of an allOf at the given indexes, as tabs each. */
const AllOfChoices: React.FC<SchemaProps & { indexes: number[] }> = ({
  schema,
  schemaType,
  schemaPath,
  indexes,
}) => (
  <>
    {indexes.map((index) => (
      <div key={index}>
        <AnyOneOf
          schema={schema.allOf![index]}
          schemaType={schemaType}
          schemaPath={schemaPath ? `${schemaPath}.allOf.${index}` : undefined}
        />
      </div>
    ))}
  </>
);

const CircularMarker: React.FC<{ marker: string }> = ({ marker }) => (
  <SchemaItem
    collapsible={false}
    name={undefined}
    schemaName={marker}
    schema={marker as any}
    discriminator={false}
    children={null}
  />
);

const AnyOneOf: React.FC<SchemaProps> = ({
  schema,
  schemaType,
  schemaPath,
}) => {
  const key = schema.oneOf ? "oneOf" : "anyOf";
  const schemaArray = schema[key];

  const type = schema.oneOf
    ? translate({ id: "theme.openapi.schemaItem.oneOf", message: "oneOf" })
    : translate({ id: "theme.openapi.schemaItem.anyOf", message: "anyOf" });

  // Try to get Redux dispatch - will be undefined if not inside a Provider
  let dispatch: ReturnType<typeof useTypedDispatch> | undefined;
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    dispatch = useTypedDispatch();
  } catch {
    // Not inside a Redux Provider, which is fine for response schemas
    dispatch = undefined;
  }

  // Handle tab change - dispatch to Redux if schemaPath is provided
  const handleTabChange = useCallback(
    (index: number) => {
      if (schemaPath && dispatch) {
        dispatch(setSchemaSelection({ path: schemaPath, index }));
      }
    },
    [schemaPath, dispatch]
  );

  // Empty oneOf/anyOf arrays are valid in OpenAPI specs but would cause the
  // Tabs component to throw "requires at least one TabItem". Return null instead.
  if (!schemaArray || !Array.isArray(schemaArray) || schemaArray.length === 0) {
    return null;
  }

  return (
    <>
      <span className="badge badge--info" style={{ marginBottom: "1rem" }}>
        {type}
      </span>
      <SchemaTabs lazy onChange={handleTabChange}>
        {schema[key]?.map((anyOneSchema: any, index: number) => {
          // Use getSchemaName to include format info (e.g., "string<date-time>")
          const computedSchemaName = getSchemaName(anyOneSchema);

          // Determine label for the tab
          // Prefer explicit title, then computed schema name, then raw type
          let label =
            anyOneSchema.title || computedSchemaName || anyOneSchema.type;
          if (!label) {
            if (anyOneSchema.oneOf) {
              label = translate({
                id: "theme.openapi.schemaItem.oneOf",
                message: "oneOf",
              });
            } else if (anyOneSchema.anyOf) {
              label = translate({
                id: "theme.openapi.schemaItem.anyOf",
                message: "anyOf",
              });
            } else {
              label = `Option ${index + 1}`;
            }
          }

          // Build the nested schemaPath for child anyOf/oneOf
          const childSchemaPath = schemaPath
            ? `${schemaPath}.${index}`
            : undefined;
          const discriminatorOnly = needsDiscriminator(anyOneSchema);

          return (
            // @ts-ignore
            <TabItem key={index} label={label} value={`${index}-item`}>
              {anyOneSchema.description && (
                <div style={{ marginLeft: "1rem" }}>
                  <MarkdownWrapper text={anyOneSchema.description} />
                </div>
              )}
              {/* Handle primitive types directly */}
              {(isPrimitive(anyOneSchema) ||
                anyOneSchema.const !== undefined) && (
                <SchemaItem
                  collapsible={false}
                  name={undefined}
                  schemaName={computedSchemaName}
                  schema={anyOneSchema}
                  discriminator={false}
                  children={null}
                />
              )}

              {/* A cut cycle shows its marker */}
              {isCircularMarker(anyOneSchema) && (
                <CircularMarker marker={anyOneSchema} />
              )}

              {/* An object member that the blocks below cannot show renders its discriminator */}
              {discriminatorOnly && (
                <SchemaNode
                  schema={anyOneSchema}
                  schemaType={schemaType}
                  schemaPath={childSchemaPath}
                />
              )}

              {/* Handle empty object as a primitive type */}
              {anyOneSchema.type === "object" &&
                anyOneSchema.const === undefined &&
                !discriminatorOnly &&
                !anyOneSchema.properties &&
                !anyOneSchema.additionalProperties &&
                !anyOneSchema.allOf &&
                !anyOneSchema.oneOf &&
                !anyOneSchema.anyOf && (
                  <SchemaItem
                    collapsible={false}
                    name={undefined}
                    schemaName={computedSchemaName}
                    schema={anyOneSchema}
                    discriminator={false}
                    children={null}
                  />
                )}

              {/* Handle actual object types with properties or nested schemas */}
              {/* Note: In OpenAPI, properties implies type: object even if not explicitly set */}
              {/* When the branch also has a nested oneOf/anyOf/allOf, skip
                  Properties here and delegate to SchemaNode below —
                  foldSiblingsIntoBranches will merge these properties into
                  each inner variant, so rendering them inline as well would
                  duplicate them per variant tab. See #1548. */}
              {(anyOneSchema.type === "object" || !anyOneSchema.type) &&
                anyOneSchema.properties &&
                !anyOneSchema.oneOf &&
                !anyOneSchema.anyOf &&
                !anyOneSchema.allOf && (
                  <Properties
                    schema={anyOneSchema}
                    schemaType={schemaType}
                    schemaPath={childSchemaPath}
                  />
                )}
              {/* Render a map variant's `additionalProperties` */}
              {(anyOneSchema.type === "object" || !anyOneSchema.type) &&
                anyOneSchema.additionalProperties &&
                !anyOneSchema.oneOf &&
                !anyOneSchema.anyOf &&
                !anyOneSchema.allOf && (
                  <AdditionalProperties
                    schema={anyOneSchema}
                    schemaType={schemaType}
                  />
                )}
              {(anyOneSchema.allOf ||
                anyOneSchema.oneOf ||
                anyOneSchema.anyOf) && (
                <SchemaNode
                  schema={anyOneSchema}
                  schemaType={schemaType}
                  schemaPath={childSchemaPath}
                />
              )}
              {anyOneSchema.items && (
                <Items
                  schema={anyOneSchema}
                  schemaType={schemaType}
                  schemaPath={childSchemaPath}
                />
              )}
            </TabItem>
          );
        })}
      </SchemaTabs>
    </>
  );
};

const Properties: React.FC<SchemaProps> = ({
  schema,
  schemaType,
  schemaPath,
}) => {
  if (schema.discriminator) {
    return (
      <DiscriminatorNode
        discriminator={schema.discriminator}
        schema={schema}
        schemaType={schemaType}
        schemaPath={schemaPath}
      />
    );
  }
  if (Object.keys(schema.properties as {}).length === 0) {
    return (
      <SchemaItem
        collapsible={false}
        name=""
        required={false}
        schemaName="object"
        schema={{}}
      />
    );
  }

  return (
    <SchemaFieldRows>
      {Object.entries(schema.properties as {}).map(
        ([key, val]: [string, any]) => (
          <SchemaEdge
            key={key}
            name={key}
            schema={val}
            required={
              Array.isArray(schema.required)
                ? schema.required.includes(key)
                : false
            }
            schemaType={schemaType}
            schemaPath={schemaPath ? `${schemaPath}.${key}` : undefined}
          />
        )
      )}
    </SchemaFieldRows>
  );
};

interface DiscriminatorVariant {
  key: string;
  schema: any;
  description?: string;
}

interface DiscriminatorRowProps {
  name: string;
  schemaName?: string;
  description?: string;
  discriminator: any;
  variants: DiscriminatorVariant[];
  schemaType: "request" | "response";
  required?: boolean;
}

const DiscriminatorRow: React.FC<DiscriminatorRowProps> = ({
  name,
  schemaName,
  description,
  discriminator,
  variants,
  schemaType,
  required,
}) => {
  const anchorId = useFieldAnchor(name);
  const qualifier = getQualifierMessage({
    ...discriminator,
    mapping: variants.length
      ? Object.fromEntries(
          variants.map((variant) => [variant.key, variant.schema])
        )
      : undefined,
  });

  return (
    <div
      className="openapi-discriminator__item openapi-schema__list-item"
      id={anchorId}
    >
      <div>
        <span className="openapi-schema__container">
          <strong className="openapi-discriminator__name openapi-schema__property">
            <ParentPrefix name={name} />
            {name}
          </strong>
          <FieldAnchorLink id={anchorId} name={name} />
          {schemaName && (
            <span className="openapi-schema__name"> {schemaName}</span>
          )}
          {required && <span className="openapi-schema__divider"></span>}
          {required && (
            <span className="openapi-schema__required">
              {translate({
                id: "theme.openapi.schemaItem.required",
                message: "required",
              })}
            </span>
          )}
        </span>
        <div style={{ marginLeft: "1rem" }}>
          {description && <MarkdownWrapper text={description} />}
          {qualifier && <MarkdownWrapper text={qualifier} />}
        </div>
        <DiscriminatorTabs className="openapi-tabs__discriminator">
          {variants.map((variant, index) => (
            // @ts-ignore
            <TabItem
              key={index}
              label={variant.key}
              value={`${index}-item-discriminator`}
            >
              {variant.description && (
                <div style={{ marginLeft: "1rem" }}>
                  <MarkdownWrapper text={variant.description} />
                </div>
              )}
              {hasVariantFields(variant.schema) && (
                <FieldAnchorScope name={variant.key}>
                  <SchemaFieldRows field={false}>
                    <SchemaNode
                      schema={variant.schema}
                      schemaType={schemaType}
                    />
                  </SchemaFieldRows>
                </FieldAnchorScope>
              )}
            </TabItem>
          ))}
        </DiscriminatorTabs>
      </div>
    </div>
  );
};

/** False for an object variant that adds nothing to the host fields. */
function hasVariantFields(variant: any): boolean {
  if (!variant || typeof variant !== "object") {
    return variant !== undefined;
  }
  const { additionalProperties } = variant;
  if (
    Object.keys(variant.properties ?? {}).length > 0 ||
    variant.items !== undefined ||
    variant.oneOf !== undefined ||
    variant.anyOf !== undefined ||
    variant.allOf !== undefined ||
    additionalProperties === true ||
    (additionalProperties && typeof additionalProperties === "object")
  ) {
    return true;
  }
  const objectLike =
    variant.type === undefined ||
    variant.type === "object" ||
    variant.properties !== undefined;
  return (
    !objectLike || variant.enum !== undefined || variant.const !== undefined
  );
}

/** A field definition to compare, with its allOf merged when it has one. */
function fieldForm(definition: any): any {
  if (
    !definition ||
    typeof definition !== "object" ||
    !JSON.stringify(definition).includes('"allOf"')
  ) {
    return definition;
  }
  const merged = mergeAllOf(definition);
  return Object.keys(merged).length > 0 ? merged : definition;
}

function sameField(a: any, b: any): boolean {
  if (typeof a === "string" || typeof b === "string") {
    return a === b && Boolean(circularName(a));
  }
  return isEqual(a, b);
}

/** True when the variant's own discriminator would show the host tabs again. */
function repeatsHostTabs(own: any, discriminator: any, variant: any): boolean {
  if (!own || own.propertyName !== discriminator.propertyName) {
    return false;
  }
  if (own.mapping) {
    return (
      Boolean(discriminator.mapping) &&
      isEqual(
        Object.keys(own.mapping).sort(),
        Object.keys(discriminator.mapping).sort()
      )
    );
  }
  return !(variant.oneOf ?? variant.anyOf)?.length;
}

interface DiscriminatorModel {
  variants: DiscriminatorVariant[];
  property: any;
  isRequired: (name: string) => boolean;
}

/**
 * The variants of a discriminator. A variant field that the host shows with
 * the same definition is removed, so that each field shows one time.
 */
function discriminatorModel(
  host: SchemaObject,
  discriminator: any
): DiscriminatorModel {
  const name = discriminator.propertyName;
  const hostProperties: Record<string, any> = host.properties ?? {};
  const listed: [string, any][] = discriminator.mapping
    ? Object.entries(discriminator.mapping)
    : ((host.oneOf ?? host.anyOf ?? []) as any[]).map((variant, index) => [
        variant?.title ?? `PROP${index}`,
        variant,
      ]);
  const merged = listed.map(([key, variant]): [string, any] => [
    key,
    variant && typeof variant === "object" && variant.allOf
      ? mergeAllOf(variant)
      : variant,
  ]);
  const objects = merged
    .map(([, variant]) => variant)
    .filter((variant) => variant && typeof variant === "object");
  const hostRequired = Array.isArray(host.required) ? host.required : [];
  const isRequired = (field: string) =>
    hostRequired.includes(field) ||
    (objects.length > 0 &&
      objects.length === merged.length &&
      objects.every(
        (variant) =>
          Array.isArray(variant.required) && variant.required.includes(field)
      ));
  const hostForms = new Map<string, any>();
  const hostForm = (field: string) => {
    if (!hostForms.has(field)) {
      hostForms.set(field, fieldForm(hostProperties[field]));
    }
    return hostForms.get(field);
  };

  const variants = merged.map(([key, variant], index): DiscriminatorVariant => {
    const description = listed[index][1]?.description;
    if (!variant || typeof variant !== "object") {
      return { key, schema: variant, description };
    }
    const { discriminator: own, description: _merged, ...rest } = variant;
    const view = repeatsHostTabs(own, discriminator, variant)
      ? rest
      : own
        ? { ...rest, discriminator: own }
        : rest;
    if (!view.properties) {
      return { key, schema: view, description };
    }
    const required: string[] = Array.isArray(view.required)
      ? view.required
      : [];
    const properties = Object.fromEntries(
      Object.entries(view.properties).filter(
        ([field, definition]) =>
          field !== name &&
          !(
            field in hostProperties &&
            sameField(fieldForm(definition), hostForm(field)) &&
            !(required.includes(field) && !isRequired(field))
          )
      )
    );
    return {
      key,
      description,
      schema: {
        ...view,
        properties,
        required: Array.isArray(view.required)
          ? view.required.filter((field: string) => field in properties)
          : view.required,
      },
    };
  });

  const asObject = (value: any) =>
    value && typeof value === "object" ? value : undefined;
  const hostProperty = asObject(
    hostProperties[name] ?? findPropertyDeep(host, name)
  );
  const variantProperty = asObject(
    objects.find((variant) => variant.properties?.[name])?.properties[name]
  );
  return {
    variants,
    property:
      hostProperty || variantProperty
        ? { ...variantProperty, ...hostProperty }
        : undefined,
    isRequired,
  };
}

interface DiscriminatorNodeProps {
  discriminator: any;
  schema: SchemaObject;
  schemaType: "request" | "response";
  schemaPath?: string;
}

/**
 * Shows the host fields one time, in order, with the discriminator field at
 * its own position. Its tabs show the fields of the selected variant that
 * the host does not show.
 */
const DiscriminatorNode: React.FC<DiscriminatorNodeProps> = ({
  discriminator,
  schema,
  schemaType,
  schemaPath,
}) => {
  const name = discriminator.propertyName;
  const model = useMemo(
    () => discriminatorModel(schema, discriminator),
    [schema, discriminator]
  );

  const row = (
    <DiscriminatorRow
      key={name}
      name={name}
      schemaName={getSchemaName(model.property ?? {})}
      description={model.property?.description}
      discriminator={discriminator}
      variants={model.variants}
      schemaType={schemaType}
      required={model.isRequired(name)}
    />
  );

  return (
    <SchemaFieldRows>
      {!schema.properties?.[name] && row}
      {Object.entries(schema.properties ?? {}).map(
        ([key, value]: [string, any]) =>
          key === name ? (
            row
          ) : (
            <SchemaEdge
              key={key}
              name={key}
              schema={value}
              required={model.isRequired(key)}
              schemaType={schemaType}
              schemaPath={schemaPath ? `${schemaPath}.${key}` : undefined}
            />
          )
      )}
    </SchemaFieldRows>
  );
};

const AdditionalProperties: React.FC<SchemaProps> = (props) => (
  <SchemaFieldRows>
    <AdditionalPropertiesRow {...props} />
  </SchemaFieldRows>
);

const AdditionalPropertiesRow: React.FC<SchemaProps> = ({
  schema,
  schemaType,
}) => {
  const additionalProperties = schema.additionalProperties;

  if (!additionalProperties) return null;

  if (isCircularMarker(additionalProperties)) {
    return (
      <SchemaItem
        name={PLACEHOLDER_NAME}
        required={false}
        schemaName={additionalProperties}
        schema={additionalProperties}
        collapsible={false}
        discriminator={false}
        children={null}
      />
    );
  }

  // Handle free-form objects
  if (
    additionalProperties === true ||
    Object.keys(additionalProperties).length === 0
  ) {
    return (
      <SchemaItem
        name={PLACEHOLDER_NAME}
        required={false}
        schemaName="any"
        schema={schema}
        collapsible={false}
        discriminator={false}
      />
    );
  }

  // Handle objects, arrays, complex schemas
  if (
    additionalProperties.properties ||
    additionalProperties.items ||
    additionalProperties.allOf ||
    additionalProperties.additionalProperties ||
    additionalProperties.oneOf ||
    additionalProperties.anyOf
  ) {
    const title =
      additionalProperties.title || getSchemaName(additionalProperties);
    const required = schema.required || false;
    return (
      <SchemaNodeDetails
        name={PLACEHOLDER_NAME}
        schemaName={title}
        required={required}
        nullable={schema.nullable}
        schema={additionalProperties}
        schemaType={schemaType}
      />
    );
  }

  // Handle primitive types
  if (
    additionalProperties.type === "string" ||
    additionalProperties.type === "boolean" ||
    additionalProperties.type === "integer" ||
    additionalProperties.type === "number" ||
    additionalProperties.type === "object"
  ) {
    const schemaName = getSchemaName(additionalProperties);
    return (
      <SchemaItem
        name={PLACEHOLDER_NAME}
        required={false}
        schemaName={schemaName}
        schema={additionalProperties}
        collapsible={false}
        discriminator={false}
        children={null}
      />
    );
  }

  // Unknown type
  return null;
};

/** True when `node` is read-only in a request or write-only in a response. */
function hiddenFor(node: any, schemaType: "request" | "response"): boolean {
  return Boolean(
    (schemaType === "request" && node?.readOnly) ||
    (schemaType === "response" && node?.writeOnly)
  );
}

/** True when SchemaEdge renders nothing for the field `schema`. */
function edgeHidden(
  schema: any,
  schemaType: "request" | "response",
  merge: () => any = () => mergeAllOf(schema)
): boolean {
  if (hiddenFor(schema, schemaType)) return true;
  if (
    isCircularMarker(schema) ||
    schema.oneOf ||
    schema.anyOf ||
    schema.properties ||
    schema.additionalProperties ||
    schema.items?.properties ||
    schema.items?.anyOf ||
    schema.items?.oneOf ||
    schema.items?.allOf ||
    isCircularMarker(schema.items) ||
    !schema.allOf ||
    (schema.allOf.length === 1 && typeof schema.allOf[0] === "string")
  ) {
    return false;
  }
  return hiddenFor(merge(), schemaType);
}

/**
 * How many rows or options a collapsed node shows when it opens, or
 * undefined when it mixes option groups with other rows.
 */
function nodeChildCount(
  schema: any,
  schemaType: "request" | "response"
): number | undefined {
  const visible = (properties: Record<string, any> = {}, skip?: string) =>
    Object.entries(properties).filter(
      ([key, value]) => key !== skip && !edgeHidden(value, schemaType)
    ).length;
  const mapRow = (value: any) =>
    value === true ||
    isCircularMarker(value) ||
    (Boolean(value) &&
      typeof value === "object" &&
      (Object.keys(value).length === 0 ||
        [
          "properties",
          "items",
          "allOf",
          "additionalProperties",
          "oneOf",
          "anyOf",
        ].some((key) => value[key]) ||
        ["string", "boolean", "integer", "number", "object"].includes(
          value.type
        )));
  const rows = (raw: any, items: boolean): number | undefined => {
    if (!raw) return 0;
    if (
      typeof raw !== "object" ||
      isCircularMarker(raw) ||
      hasSeparateChoices(raw)
    ) {
      return undefined;
    }
    const node = raw.allOf ? mergeAllOf(raw) : raw;
    const discriminator = items ? node.discriminator : getDiscriminator(raw);
    if (discriminator && !items) {
      return visible(node.properties, discriminator.propertyName) + 1;
    }
    const map =
      (items || !raw.allOf) && mapRow(node.additionalProperties) ? 1 : 0;
    if (node.oneOf || node.anyOf) {
      return (node.oneOf && node.anyOf) || map
        ? undefined
        : (node.oneOf ?? node.anyOf).length;
    }
    if (discriminator && node.properties) {
      return visible(node.properties, discriminator.propertyName) + 1 + map;
    }
    if (node.properties && Object.keys(node.properties).length === 0) {
      return undefined;
    }
    return visible(node.properties) + map;
  };
  const host = schema?.allOf ? mergeAllOf(schema) : schema;
  if (hiddenFor(schema, schemaType) || hiddenFor(host, schemaType)) return 0;
  const own = rows(schema, false);
  if (own !== 0 || !host?.items) return own;
  return rows(host.items, true) || undefined;
}

/** The Details that hold the children of a node, labeled by its state. */
const ChildrenDetails: React.FC<{
  name: string;
  defaultOpen: boolean;
  showLabel: string;
  hideLabel: string;
  children: React.ReactNode;
}> = ({ name, defaultOpen, showLabel, hideLabel, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Details
      className="openapi-markdown__details openapi-schema__children"
      open={defaultOpen}
      onToggle={(event: React.SyntheticEvent<HTMLDetailsElement>) => {
        if (event.target === event.currentTarget) {
          setOpen(event.currentTarget.open);
        }
      }}
      summary={
        <summary>
          {open ? (
            hideLabel
          ) : (
            <>
              {showLabel}
              <span className="openapi-explorer__sr-only">{` (${name})`}</span>
            </>
          )}
        </summary>
      }
    >
      {children}
    </Details>
  );
};

const SchemaNodeDetails: React.FC<SchemaEdgeProps> = ({
  name,
  schemaName,
  schema,
  required,
  schemaType,
  schemaPath,
}) => {
  const depth = useSchemaDepth();
  const { level } = useSchemaExpansion();
  const defaultOpen = depth < level;
  const anchorId = useFieldAnchor(name);
  const qualifierMessage = getQualifierMessage(schema);
  const { selectMessage } = usePluralForm();
  const childCount = useMemo(
    () => nodeChildCount(schema, schemaType),
    [schema, schemaType]
  );
  const showLabel =
    childCount === undefined
      ? translate({
          id: "theme.openapi.schemaItem.children.showDetails",
          message: "Show details",
        })
      : selectMessage(
          childCount,
          translate(
            {
              id: "theme.openapi.schemaItem.children.show",
              message: "Show {count} child|Show {count} children",
              description:
                "Toggle that opens the fields of a collapsed schema node (pluralized: one|many)",
            },
            { count: childCount }
          )
        );
  const hideLabel = translate(
    { id: "theme.openapi.schemaItem.children.hide", message: "Hide {name}" },
    { name }
  );
  return (
    <SchemaItem collapsible={true} anchorId={anchorId}>
      <div className="openapi-schema__node">
        <NodeHeader
          name={name}
          schemaName={schemaName}
          schema={schema}
          required={required}
          anchorId={anchorId}
        />
        {schema.description && <Markdown>{schema.description}</Markdown>}
        {qualifierMessage && <Markdown>{qualifierMessage}</Markdown>}
        {childCount !== 0 && (
          <ChildrenDetails
            key={`level-${level}`}
            name={name}
            defaultOpen={defaultOpen}
            showLabel={showLabel}
            hideLabel={hideLabel}
          >
            <div style={{ marginLeft: "1rem" }}>
              <SchemaDepthProvider depth={depth + 1}>
                <FieldAnchorScope name={name}>
                  <SchemaParentsProvider name={name}>
                    <SchemaNode
                      schema={schema}
                      schemaType={schemaType}
                      schemaPath={schemaPath}
                    />
                  </SchemaParentsProvider>
                </FieldAnchorScope>
              </SchemaDepthProvider>
            </div>
          </ChildrenDetails>
        )}
      </div>
    </SchemaItem>
  );
};

const Items: React.FC<{
  schema: any;
  schemaType: "request" | "response";
  schemaPath?: string;
}> = ({ schema, schemaType, schemaPath }) => {
  if (isCircularMarker(schema.items)) {
    return (
      <div style={{ marginLeft: ".5rem" }}>
        <OpeningArrayBracket />
        <SchemaItem
          collapsible={false}
          name=""
          schemaName={schema.items}
          schema={schema.items}
          discriminator={false}
          children={null}
        />
        <ClosingArrayBracket />
      </div>
    );
  }

  if (hasSeparateChoices(schema.items)) {
    const host = mergeAllOf(schema.items) as SchemaObject;
    if (hiddenFor(schema.items, schemaType) || hiddenFor(host, schemaType)) {
      return null;
    }
    return (
      <>
        <OpeningArrayBracket />
        <SchemaNode
          schema={schema.items}
          schemaType={schemaType}
          schemaPath={schemaPath ? `${schemaPath}.items` : undefined}
        />
        <ClosingArrayBracket />
      </>
    );
  }

  // Process schema.items to handle allOf merging
  let itemsSchema = schema.items;
  if (schema.items?.allOf) {
    itemsSchema = mergeAllOf(schema.items) as SchemaObject;
  }

  // Handle complex schemas with multiple schema types
  const hasOneOfAnyOf = itemsSchema?.oneOf || itemsSchema?.anyOf;
  const hasProperties = itemsSchema?.properties;
  const hasAdditionalProperties = itemsSchema?.additionalProperties;

  // Build the items schema path
  const itemsSchemaPath = schemaPath ? `${schemaPath}.items` : undefined;

  if (hasOneOfAnyOf || hasProperties || hasAdditionalProperties) {
    // Fold sibling properties into each oneOf/anyOf branch to avoid duplicate
    // property rendering. See issue #1218.
    const renderSchema =
      hasOneOfAnyOf && hasProperties
        ? foldSiblingsIntoBranches(itemsSchema)
        : itemsSchema;
    const renderHasProperties =
      hasOneOfAnyOf && hasProperties ? false : hasProperties;
    return (
      <>
        <OpeningArrayBracket />
        {hasOneOfAnyOf && (
          <AnyOneOf
            schema={renderSchema}
            schemaType={schemaType}
            schemaPath={itemsSchemaPath}
          />
        )}
        {renderHasProperties && (
          <Properties
            schema={itemsSchema}
            schemaType={schemaType}
            schemaPath={itemsSchemaPath}
          />
        )}
        {hasAdditionalProperties && (
          <AdditionalProperties schema={itemsSchema} schemaType={schemaType} />
        )}
        <ClosingArrayBracket />
      </>
    );
  }

  // Handles basic types (string, number, integer, boolean, object)
  if (
    itemsSchema?.type === "string" ||
    itemsSchema?.type === "number" ||
    itemsSchema?.type === "integer" ||
    itemsSchema?.type === "boolean" ||
    itemsSchema?.type === "object"
  ) {
    return (
      <div style={{ marginLeft: ".5rem" }}>
        <OpeningArrayBracket />
        <SchemaItem
          collapsible={false}
          name="" // No name for array items
          schemaName={getSchemaName(itemsSchema)}
          schema={itemsSchema}
          discriminator={false}
          children={null}
        />
        <ClosingArrayBracket />
      </div>
    );
  }

  // Handles fallback case (use createEdges logic)
  return (
    <>
      <OpeningArrayBracket />
      {Object.entries(itemsSchema || {}).map(([key, val]: [string, any]) => (
        <SchemaEdge
          key={key}
          name={key}
          schema={val}
          schemaType={schemaType}
          required={
            Array.isArray(schema.required)
              ? schema.required.includes(key)
              : false
          }
        />
      ))}
      <ClosingArrayBracket />
    </>
  );
};

interface SchemaEdgeProps {
  name: string;
  schemaName?: string;
  schema: SchemaObject;
  required?: boolean | string[];
  nullable?: boolean | undefined;
  schemaType: "request" | "response";
  schemaPath?: string;
}

const SchemaEdge: React.FC<SchemaEdgeProps> = ({
  name,
  schema,
  required,
  schemaType,
  schemaPath,
}) => {
  let merged: SchemaObject | undefined;
  const mergeOnce = () => (merged ??= mergeAllOf(schema) as SchemaObject);
  if (edgeHidden(schema, schemaType, mergeOnce)) {
    return null;
  }

  if (isCircularMarker(schema)) {
    return (
      <SchemaItem
        collapsible={false}
        name={name}
        required={Array.isArray(required) ? required.includes(name) : required}
        schemaName={schema}
        schema={schema}
        discriminator={false}
        children={null}
      />
    );
  }

  const schemaName = getSchemaName(schema);

  if (schema.oneOf || schema.anyOf) {
    // return <AnyOneOf schema={schema} schemaType={schemaType} />;
    return (
      <SchemaNodeDetails
        name={name}
        schemaName={schemaName}
        schemaType={schemaType}
        required={required}
        schema={schema}
        nullable={schema.nullable}
        schemaPath={schemaPath}
      />
    );
  }

  if (schema.properties) {
    return (
      <SchemaNodeDetails
        name={name}
        schemaName={schemaName}
        schemaType={schemaType}
        required={required}
        schema={schema}
        nullable={schema.nullable}
        schemaPath={schemaPath}
      />
    );
  }

  if (schema.additionalProperties) {
    return (
      <SchemaNodeDetails
        name={name}
        schemaName={schemaName}
        schemaType={schemaType}
        required={required}
        schema={schema}
        nullable={schema.nullable}
        schemaPath={schemaPath}
      />
    );
  }

  if (schema.items?.properties) {
    return (
      <SchemaNodeDetails
        name={name}
        schemaName={schemaName}
        required={required}
        nullable={schema.nullable}
        schema={schema}
        schemaType={schemaType}
        schemaPath={schemaPath}
      />
    );
  }

  if (schema.items?.anyOf || schema.items?.oneOf || schema.items?.allOf) {
    return (
      <SchemaNodeDetails
        name={name}
        schemaName={schemaName}
        required={required}
        nullable={schema.nullable}
        schema={schema}
        schemaType={schemaType}
        schemaPath={schemaPath}
      />
    );
  }

  if (isCircularMarker(schema.items)) {
    return (
      <SchemaNodeDetails
        name={name}
        schemaName={schemaName}
        required={required}
        nullable={schema.nullable}
        schema={schema}
        schemaType={schemaType}
        schemaPath={schemaPath}
      />
    );
  }

  if (schema.allOf) {
    // handle circular properties
    if (
      schema.allOf &&
      schema.allOf.length &&
      schema.allOf.length === 1 &&
      typeof schema.allOf[0] === "string"
    ) {
      return (
        <SchemaItem
          collapsible={false}
          name={name}
          required={
            Array.isArray(required) ? required.includes(name) : required
          }
          schemaName={schema.allOf[0]}
          schema={schema.allOf[0]}
          discriminator={false}
          children={null}
        />
      );
    }
    const mergedSchemas = mergeOnce();
    const mergedSchemaName = getSchemaName(mergedSchemas);

    if (mergedSchemas.oneOf || mergedSchemas.anyOf) {
      return (
        <SchemaNodeDetails
          name={name}
          schemaName={mergedSchemaName}
          required={
            Array.isArray(required) ? required.includes(name) : required
          }
          nullable={mergedSchemas.nullable}
          schema={
            hasSeparateChoices(schema)
              ? withSeparateChoices(schema, mergedSchemas)
              : mergedSchemas
          }
          schemaType={schemaType}
          schemaPath={schemaPath}
        />
      );
    }

    if (mergedSchemas.properties !== undefined) {
      return (
        <SchemaNodeDetails
          name={name}
          schemaName={mergedSchemaName}
          required={
            Array.isArray(required) ? required.includes(name) : required
          }
          nullable={mergedSchemas.nullable}
          schema={mergedSchemas}
          schemaType={schemaType}
          schemaPath={schemaPath}
        />
      );
    }

    if (mergedSchemas.items?.properties) {
      return (
        <SchemaNodeDetails
          name={name}
          schemaName={mergedSchemaName}
          required={
            Array.isArray(required) ? required.includes(name) : required
          }
          nullable={mergedSchemas.nullable}
          schema={mergedSchemas}
          schemaType={schemaType}
          schemaPath={schemaPath}
        />
      );
    }

    return (
      <SchemaItem
        collapsible={false}
        name={name}
        required={Array.isArray(required) ? required.includes(name) : required}
        schemaName={mergedSchemaName}
        schema={mergedSchemas}
        discriminator={false}
        children={null}
      />
    );
  }

  return (
    <SchemaItem
      collapsible={false}
      name={name}
      required={Array.isArray(required) ? required.includes(name) : required}
      schemaName={schemaName}
      schema={schema}
      discriminator={false}
      children={null}
    />
  );
};

function renderChildren(
  schema: SchemaObject,
  schemaType: "request" | "response",
  schemaPath?: string
) {
  // Fold sibling properties into each oneOf/anyOf branch to avoid duplicate
  // property rendering. See issue #1218.
  const hasOneOfAnyOf = !!(schema.oneOf || schema.anyOf);
  const hasProperties = !!schema.properties;
  const folded =
    hasOneOfAnyOf && hasProperties ? foldSiblingsIntoBranches(schema) : schema;
  const renderProperties =
    hasOneOfAnyOf && hasProperties ? false : hasProperties;
  return (
    <>
      {folded.oneOf && (
        <AnyOneOf
          schema={folded}
          schemaType={schemaType}
          schemaPath={schemaPath}
        />
      )}
      {folded.anyOf && (
        <AnyOneOf
          schema={folded}
          schemaType={schemaType}
          schemaPath={schemaPath}
        />
      )}
      {renderProperties && (
        <Properties
          schema={schema}
          schemaType={schemaType}
          schemaPath={schemaPath}
        />
      )}
      {schema.additionalProperties && (
        <AdditionalProperties schema={schema} schemaType={schemaType} />
      )}
      {schema.items && (
        <Items
          schema={schema}
          schemaType={schemaType}
          schemaPath={schemaPath}
        />
      )}
    </>
  );
}

const SchemaNode: React.FC<SchemaProps> = ({
  schema: rawSchema,
  schemaType,
  schemaPath,
}) => {
  const schema = useMemo(() => normalizeSchema(rawSchema), [rawSchema]);
  // Resolve the discriminator through allOf members, so a schema that extends
  // a base still renders discriminator tabs. Cached via getDiscriminator so per-
  // render cost is O(1) amortized (see #1525). The host merges its allOf, so
  // the fields of every member show.
  const discriminatorView = useMemo(() => {
    const discriminator = getDiscriminator(schema);
    if (!discriminator) {
      return undefined;
    }
    const choices = separateChoices(schema, discriminator);
    let host = { ...schema } as SchemaObject;
    if (schema.allOf) {
      const merged = mergeAllOf(
        choices.length
          ? {
              ...schema,
              allOf: schema.allOf.map((member: any, index: number) =>
                choices.includes(index) ? withoutChoice(member) : member
              ),
            }
          : schema
      ) as SchemaObject;
      const dropped = Object.entries(
        (schema.properties ?? {}) as Record<string, SchemaObject>
      ).filter(([key]) => !merged.properties?.[key]);
      if (Object.keys(merged).length > 0) {
        host = dropped.length
          ? {
              ...merged,
              properties: {
                ...merged.properties,
                ...Object.fromEntries(dropped),
              },
            }
          : merged;
      }
    }
    return {
      host: { ...host, discriminator: host.discriminator ?? discriminator },
      choices,
    };
  }, [schema]);

  if (isCircularMarker(schema)) {
    return <CircularMarker marker={schema} />;
  }

  if (hiddenFor(schema, schemaType)) {
    return null;
  }

  if (discriminatorView) {
    const { host, choices } = discriminatorView;
    if (hiddenFor(host, schemaType)) {
      return null;
    }
    return (
      <>
        <AllOfChoices
          schema={schema}
          schemaType={schemaType}
          schemaPath={schemaPath}
          indexes={choices}
        />
        <DiscriminatorNode
          discriminator={host.discriminator}
          schema={host}
          schemaType={schemaType}
          schemaPath={schema.allOf ? undefined : schemaPath}
        />
      </>
    );
  }

  // Handle allOf, oneOf, anyOf without discriminators
  if (schema.allOf) {
    // Check if allOf contains multiple oneOf/anyOf items that should be rendered separately
    const oneOfItems = schema.allOf.filter(
      (item: any) => item.oneOf || item.anyOf
    );
    const hasMultipleChoices = oneOfItems.length > 1;

    if (hasMultipleChoices) {
      // Render each oneOf/anyOf constraint first, then shared properties
      const mergedSchemas = mergeAllOf(schema) as SchemaObject;

      if (hiddenFor(mergedSchemas, schemaType)) {
        return null;
      }

      return (
        <div>
          {/* Render all oneOf/anyOf constraints first */}
          <AllOfChoices
            schema={schema}
            schemaType={schemaType}
            schemaPath={schemaPath}
            indexes={schema.allOf.flatMap((item: any, index: number) =>
              item.oneOf || item.anyOf ? [index] : []
            )}
          />
          {/* Then render shared properties from the merge */}
          {mergedSchemas.properties && (
            <Properties
              schema={mergedSchemas}
              schemaType={schemaType}
              schemaPath={schemaPath}
            />
          )}
          {mergedSchemas.additionalProperties && (
            <AdditionalProperties
              schema={mergedSchemas}
              schemaType={schemaType}
            />
          )}
          {mergedSchemas.items && (
            <Items
              schema={mergedSchemas}
              schemaType={schemaType}
              schemaPath={schemaPath}
            />
          )}
        </div>
      );
    }

    // For other allOf cases, use standard merge behavior
    const mergedSchemas = mergeAllOf(schema) as SchemaObject;

    if (hiddenFor(mergedSchemas, schemaType)) {
      return null;
    }

    // Fold sibling properties into each oneOf/anyOf branch to avoid duplicate
    // property rendering. See issue #1218.
    const hasOneOfAnyOf = !!(mergedSchemas.oneOf || mergedSchemas.anyOf);
    const hasProperties = !!mergedSchemas.properties;
    const folded =
      hasOneOfAnyOf && hasProperties
        ? foldSiblingsIntoBranches(mergedSchemas)
        : mergedSchemas;
    const renderProperties =
      hasOneOfAnyOf && hasProperties ? false : hasProperties;

    return (
      <div>
        {folded.oneOf && (
          <AnyOneOf
            schema={folded}
            schemaType={schemaType}
            schemaPath={schemaPath}
          />
        )}
        {folded.anyOf && (
          <AnyOneOf
            schema={folded}
            schemaType={schemaType}
            schemaPath={schemaPath}
          />
        )}
        {renderProperties && (
          <Properties
            schema={mergedSchemas}
            schemaType={schemaType}
            schemaPath={schemaPath}
          />
        )}
        {mergedSchemas.items && (
          <Items
            schema={mergedSchemas}
            schemaType={schemaType}
            schemaPath={schemaPath}
          />
        )}
      </div>
    );
  }

  // Handle primitives
  if (
    schema.type &&
    !schema.oneOf &&
    !schema.anyOf &&
    !schema.properties &&
    !schema.allOf &&
    !schema.items &&
    !schema.additionalProperties
  ) {
    const schemaName = getSchemaName(schema);
    return (
      <FieldAnchorScope disabled>
        <SchemaItem
          collapsible={false}
          name={schema.type}
          required={Boolean(schema.required)}
          schemaName={schemaName}
          schema={schema}
          discriminator={false}
          children={null}
        />
      </FieldAnchorScope>
    );
  }

  return renderChildren(schema, schemaType, schemaPath);
};

export default SchemaNode;

type PrimitiveSchemaType =
  Exclude<NonNullable<SchemaObject["type"]>, "object" | "array"> | "null";

const PRIMITIVE_TYPES: Record<PrimitiveSchemaType, true> = {
  string: true,
  number: true,
  integer: true,
  boolean: true,
  null: true,
} as const;

const isPrimitive = (schema: SchemaObject) => {
  // Enum-only schemas (without explicit type) should be treated as primitives
  // This is valid JSON Schema where enum values define the constraints
  if (schema.enum && !schema.type) {
    return true;
  }
  return PRIMITIVE_TYPES[schema.type as PrimitiveSchemaType];
};
