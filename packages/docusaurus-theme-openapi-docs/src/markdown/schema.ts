/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import { translate } from "@docusaurus/Translate";

import { SchemaObject } from "../types";
import { circularName } from "./circular";

/**
 * Extracts enum values from a schema, including when wrapped in allOf.
 */
function getEnumFromSchema(schema: SchemaObject): any[] | undefined {
  if (schema.enum) {
    return schema.enum;
  }

  if (schema.allOf && Array.isArray(schema.allOf)) {
    for (const item of schema.allOf) {
      if (item.enum) {
        return item.enum;
      }
    }
  }

  return undefined;
}

/**
 * Extracts the type from a schema, including when wrapped in allOf.
 */
function getTypeFromSchema(schema: SchemaObject): string | undefined {
  if (schema.type) {
    return schema.type as string;
  }

  if (schema.allOf && Array.isArray(schema.allOf)) {
    for (const item of schema.allOf) {
      if (item.type) {
        return item.type as string;
      }
    }
  }

  return undefined;
}

// OpenAPI 3.1 / JSON Schema 2020-12 allows `type` to be an array of type names
// (e.g. `["string", "null"]`). Normalize to a single name and a pretty-printed
// union form joined with ` | `.
function normalizeType(type: unknown): {
  single?: string;
  pretty?: string;
  isUnion: boolean;
} {
  if (Array.isArray(type)) {
    const filtered = type.filter((t): t is string => typeof t === "string");
    if (filtered.length === 0) return { isUnion: false };
    if (filtered.length === 1) return { single: filtered[0], isUnion: false };
    return { pretty: filtered.join(" | "), isUnion: true };
  }
  if (typeof type === "string") return { single: type, isUnion: false };
  return { isUnion: false };
}

function prettyName(schema: SchemaObject, circular?: boolean) {
  // Handle enum-only schemas (valid in JSON Schema)
  // When enum is present without explicit type, treat as string
  if (schema.enum && !schema.type) {
    return "string";
  }

  const t = normalizeType(schema.type);

  if (schema.format) {
    if (t.single) {
      return `${t.single}<${schema.format}>`;
    }
    if (t.isUnion) {
      return `(${t.pretty})<${schema.format}>`;
    }
    return schema.format;
  }

  if (schema.allOf) {
    const allOfName = circularName(schema.allOf[0]);
    if (allOfName !== undefined) {
      return allOfName || "object";
    }
    // Check if allOf contains an enum - if so, return the type from allOf
    const enumFromAllOf = getEnumFromSchema(schema);
    if (enumFromAllOf) {
      const typeFromAllOf = getTypeFromSchema(schema);
      return typeFromAllOf ?? "string";
    }
    return "object";
  }

  const members = (schema.oneOf ?? schema.anyOf) as SchemaObject[] | undefined;
  if (members) {
    // One type or null, such as `anyOf: [{ type: "string" }, { type: "null" }]`
    const types = members.filter((member) => member.type !== "null");
    return members.length === 2 && types.length === 1
      ? `${getSchemaName(types[0]) || "object"} | null`
      : "object";
  }

  if (t.single === "object") {
    return schema.xml?.name ?? t.single;
  }

  if (t.single === "array") {
    return schema.xml?.name ?? t.single;
  }

  if (t.isUnion) {
    return t.pretty;
  }

  return schema.title ?? t.single;
}

export function getSchemaName(
  schema: SchemaObject,
  circular?: boolean
): string {
  const name = circularName(schema);
  if (name !== undefined) {
    return name || "object";
  }

  if (schema.items) {
    const items = schema.items as SchemaObject;
    const inner = getSchemaName(items, circular);
    const isUnion = items.oneOf || items.anyOf || Array.isArray(items.type);
    const needsParens = isUnion && inner.includes(" | ");
    return needsParens ? `(${inner})[]` : `${inner}[]`;
  }

  return prettyName(schema, circular) ?? "";
}

function enumValue(value: unknown): string {
  return codeSpan(value);
}

/** Strings that would read as another JSON type without quotes. */
const LITERAL_LIKE = /^(null|true|false|-?\d+(\.\d+)?([eE][+-]?\d+)?)$/;

function codeSpan(value: unknown): string {
  let text: string;
  if (typeof value === "string") {
    text =
      value === "" || LITERAL_LIKE.test(value)
        ? JSON.stringify(value)
        : value.replace(/\r?\n/g, "\\n");
  } else {
    text = JSON.stringify(value) ?? String(value);
  }
  const longestRun = Math.max(
    0,
    ...(text.match(/`+/g) ?? []).map((run) => run.length)
  );
  const marker = "`".repeat(longestRun + 1);
  return longestRun > 0 || /^\s|\s$/.test(text)
    ? `${marker} ${text} ${marker}`
    : `${marker}${text}${marker}`;
}

function atLeast(min: number): string {
  return translate(
    { id: "theme.openapi.schemaItem.atLeast", message: "at least {min}" },
    { min }
  );
}

function atMost(max: number): string {
  return translate(
    { id: "theme.openapi.schemaItem.atMost", message: "at most {max}" },
    { max }
  );
}

function rangeText(min?: number, max?: number): string | undefined {
  if (min != null && max != null) {
    return min === max
      ? translate(
          {
            id: "theme.openapi.schemaItem.exactly",
            message: "exactly {count}",
          },
          { count: min }
        )
      : translate(
          { id: "theme.openapi.schemaItem.between", message: "{min} to {max}" },
          { min, max }
        );
  }
  if (min != null) return atLeast(min);
  if (max != null) return atMost(max);
  return undefined;
}

/** A length or count lower bound; 0 adds nothing. */
function countMin(min?: number): number | undefined {
  return min ? min : undefined;
}

interface Bound {
  value: number;
  exclusive: boolean;
}

/** The stricter of an inclusive and an exclusive bound. */
function stricterBound(
  inclusive: number | undefined,
  exclusive: number | boolean | undefined,
  lower: boolean
): Bound | undefined {
  if (exclusive === true) {
    return inclusive != null
      ? { value: inclusive, exclusive: true }
      : undefined;
  }
  if (typeof exclusive !== "number") {
    return inclusive != null
      ? { value: inclusive, exclusive: false }
      : undefined;
  }
  const inclusiveIsStricter =
    inclusive != null &&
    (lower ? inclusive > exclusive : inclusive < exclusive);
  return inclusiveIsStricter
    ? { value: inclusive, exclusive: false }
    : { value: exclusive, exclusive: true };
}

function numberRangeText(schema: SchemaObject): string | undefined {
  const lower = stricterBound(schema.minimum, schema.exclusiveMinimum, true);
  const upper = stricterBound(schema.maximum, schema.exclusiveMaximum, false);
  if (!lower?.exclusive && !upper?.exclusive) {
    return rangeText(lower?.value, upper?.value);
  }
  const lowerText = lower
    ? lower.exclusive
      ? translate(
          {
            id: "theme.openapi.schemaItem.greaterThan",
            message: "greater than {min}",
          },
          { min: lower.value }
        )
      : atLeast(lower.value)
    : undefined;
  const upperText = upper
    ? upper.exclusive
      ? translate(
          {
            id: "theme.openapi.schemaItem.lessThan",
            message: "less than {max}",
          },
          { max: upper.value }
        )
      : atMost(upper.value)
    : undefined;
  return [lowerText, upperText].filter(Boolean).join(", ");
}

export interface ConstraintOptions {
  /** Add the constraints of the array items; false when they get a row. */
  includeItems?: boolean;
}

function constraintLines(
  schema: SchemaObject | undefined,
  includeItems: boolean,
  isItem = false
): string[] {
  if (!schema || typeof schema !== "object") {
    return [];
  }
  const lines: string[] = [];
  const line = (label: () => string, value: string | undefined) => {
    if (value) {
      lines.push(`**${label()}** ${value}`);
    }
  };

  const mapping = (schema as any).mapping;
  const values =
    getEnumFromSchema(schema) ?? (mapping ? Object.keys(mapping) : undefined);
  line(
    () =>
      translate({
        id: "theme.openapi.schemaItem.possibleValues",
        message: "Possible values:",
      }),
    values?.map(codeSpan).join(", ")
  );
  line(
    () =>
      translate({
        id: "theme.openapi.schemaItem.stringLength",
        message: "String length:",
      }),
    rangeText(countMin(schema.minLength), schema.maxLength)
  );
  line(
    () =>
      translate({ id: "theme.openapi.schemaItem.range", message: "Range:" }),
    numberRangeText(schema)
  );
  line(
    () =>
      translate({
        id: "theme.openapi.schemaItem.multipleOf",
        message: "Multiple of:",
      }),
    schema.multipleOf != null ? `${schema.multipleOf}` : undefined
  );
  line(
    () =>
      translate({
        id: "theme.openapi.schemaItem.pattern",
        message: "Pattern:",
      }),
    schema.pattern ? codeSpan(schema.pattern) : undefined
  );

  const arrayLength = rangeText(countMin(schema.minItems), schema.maxItems);
  if (arrayLength) {
    const unique = schema.uniqueItems
      ? translate({
          id: "theme.openapi.schemaItem.uniqueItems",
          message: "unique items",
        })
      : undefined;
    line(
      () =>
        isItem
          ? translate({
              id: "theme.openapi.schemaItem.itemArrayLength",
              message: "Item array length:",
            })
          : translate({
              id: "theme.openapi.schemaItem.arrayLength",
              message: "Array length:",
            }),
      [arrayLength, unique].filter(Boolean).join(", ")
    );
  } else if (schema.uniqueItems) {
    line(
      () =>
        isItem
          ? translate({
              id: "theme.openapi.schemaItem.itemArrayItems",
              message: "Item array items:",
            })
          : translate({
              id: "theme.openapi.schemaItem.arrayItems",
              message: "Array items:",
            }),
      translate({ id: "theme.openapi.schemaItem.unique", message: "unique" })
    );
  }
  line(
    () =>
      isItem
        ? translate({
            id: "theme.openapi.schemaItem.itemProperties",
            message: "Item properties:",
          })
        : translate({
            id: "theme.openapi.schemaItem.propertyCount",
            message: "Number of properties:",
          }),
    rangeText(countMin(schema.minProperties), schema.maxProperties)
  );

  if (includeItems && !isItem && schema.items) {
    lines.push(...constraintLines(schema.items as SchemaObject, false, true));
  }
  return lines;
}

/**
 * The constraints of `schema` for the modern layout: one labeled line per
 * kind, with plain ranges. Unless the items get a row of their own, array
 * rows also show the constraints of their items.
 */
export function getConstraintMessage(
  schema?: SchemaObject,
  { includeItems = true }: ConstraintOptions = {}
): string | undefined {
  const lines = constraintLines(schema, includeItems);
  return lines.length > 0 ? lines.join("  \n") : undefined;
}

export function getQualifierMessage(schema?: SchemaObject): string | undefined {
  // TODO:
  // - uniqueItems
  // - maxProperties
  // - minProperties
  // - multipleOf
  if (!schema) {
    return undefined;
  }

  if (
    schema.items &&
    schema.minItems === undefined &&
    schema.maxItems === undefined
  ) {
    return getQualifierMessage(schema.items);
  }

  let message = `**${translate({
    id: "theme.openapi.schemaItem.possibleValues",
    message: "Possible values:",
  })}** `;

  let qualifierGroups = [];

  // Check for enum in array items (directly or inside allOf)
  if (schema.items) {
    const itemsEnum = getEnumFromSchema(schema.items as SchemaObject);
    if (itemsEnum) {
      qualifierGroups.push(`[${itemsEnum.map(enumValue).join(", ")}]`);
    }
  }

  if (schema.minLength || schema.maxLength) {
    let lengthQualifier = "";
    let minLength;
    let maxLength;
    const charactersMessage = translate({
      id: "theme.openapi.schemaItem.characters",
      message: "characters",
    });
    const nonEmptyMessage = translate({
      id: "theme.openapi.schemaItem.nonEmpty",
      message: "non-empty",
    });
    if (schema.minLength && schema.minLength > 1) {
      minLength = `\`>= ${schema.minLength} ${charactersMessage}\``;
    }
    if (schema.minLength && schema.minLength === 1) {
      minLength = `\`${nonEmptyMessage}\``;
    }
    if (schema.maxLength) {
      maxLength = `\`<= ${schema.maxLength} ${charactersMessage}\``;
    }

    if (minLength && !maxLength) {
      lengthQualifier += minLength;
    }
    if (maxLength && !minLength) {
      lengthQualifier += maxLength;
    }
    if (minLength && maxLength) {
      lengthQualifier += `${minLength} and ${maxLength}`;
    }

    qualifierGroups.push(lengthQualifier);
  }

  if (
    schema.minimum != null ||
    schema.maximum != null ||
    typeof schema.exclusiveMinimum === "number" ||
    typeof schema.exclusiveMaximum === "number"
  ) {
    let minmaxQualifier = "";
    let minimum;
    let maximum;
    if (typeof schema.exclusiveMinimum === "number") {
      minimum = `\`> ${schema.exclusiveMinimum}\``;
    } else if (schema.minimum != null && !schema.exclusiveMinimum) {
      minimum = `\`>= ${schema.minimum}\``;
    } else if (schema.minimum != null && schema.exclusiveMinimum === true) {
      minimum = `\`> ${schema.minimum}\``;
    }
    if (typeof schema.exclusiveMaximum === "number") {
      maximum = `\`< ${schema.exclusiveMaximum}\``;
    } else if (schema.maximum != null && !schema.exclusiveMaximum) {
      maximum = `\`<= ${schema.maximum}\``;
    } else if (schema.maximum != null && schema.exclusiveMaximum === true) {
      maximum = `\`< ${schema.maximum}\``;
    }

    if (minimum && !maximum) {
      minmaxQualifier += minimum;
    }
    if (maximum && !minimum) {
      minmaxQualifier += maximum;
    }
    if (minimum && maximum) {
      minmaxQualifier += `${minimum} and ${maximum}`;
    }

    qualifierGroups.push(minmaxQualifier);
  }

  if (schema.pattern) {
    const expressionMessage = translate({
      id: "theme.openapi.schemaItem.expression",
      message: "Value must match regular expression",
    });
    qualifierGroups.push(`${expressionMessage} \`${schema.pattern}\``);
  }

  // Check if discriminator mapping
  const discriminator = schema as any;
  if (discriminator.mapping) {
    const values = Object.keys(discriminator.mapping);
    qualifierGroups.push(`[${values.map((e) => `\`${e}\``).join(", ")}]`);
  }

  // Check for enum directly on schema or inside allOf
  const schemaEnum = getEnumFromSchema(schema);
  if (schemaEnum) {
    qualifierGroups.push(`[${schemaEnum.map(enumValue).join(", ")}]`);
  }

  if (schema.minItems) {
    qualifierGroups.push(`\`>= ${schema.minItems}\``);
  }

  if (schema.maxItems) {
    qualifierGroups.push(`\`<= ${schema.maxItems}\``);
  }

  if (qualifierGroups.length === 0) {
    return undefined;
  }

  return message + qualifierGroups.join(", ");
}
