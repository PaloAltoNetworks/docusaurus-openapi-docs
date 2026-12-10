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

  if (schema.oneOf) {
    return "object";
  }

  if (schema.anyOf) {
    return "object";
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
    const needsParens =
      Array.isArray((items as any).type) && (items as any).type.length > 1;
    return needsParens ? `(${inner})[]` : `${inner}[]`;
  }

  return prettyName(schema, circular) ?? "";
}

function enumValue(value: unknown): string {
  return value === "" ? '`""`' : `\`${value}\``;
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
          { id: "theme.openapi.schemaItem.between", message: "{min} - {max}" },
          { min, max }
        );
  }
  if (min != null) {
    return translate(
      { id: "theme.openapi.schemaItem.atLeast", message: "at least {min}" },
      { min }
    );
  }
  if (max != null) {
    return translate(
      { id: "theme.openapi.schemaItem.atMost", message: "at most {max}" },
      { max }
    );
  }
  return undefined;
}

function numberRangeText(schema: SchemaObject): string | undefined {
  const exclusiveMinimum =
    typeof schema.exclusiveMinimum === "number"
      ? schema.exclusiveMinimum
      : schema.exclusiveMinimum === true
        ? schema.minimum
        : undefined;
  const exclusiveMaximum =
    typeof schema.exclusiveMaximum === "number"
      ? schema.exclusiveMaximum
      : schema.exclusiveMaximum === true
        ? schema.maximum
        : undefined;
  if (exclusiveMinimum == null && exclusiveMaximum == null) {
    return rangeText(schema.minimum, schema.maximum);
  }
  const lower =
    exclusiveMinimum != null
      ? translate(
          {
            id: "theme.openapi.schemaItem.greaterThan",
            message: "greater than {min}",
          },
          { min: exclusiveMinimum }
        )
      : rangeText(schema.minimum, undefined);
  const upper =
    exclusiveMaximum != null
      ? translate(
          {
            id: "theme.openapi.schemaItem.lessThan",
            message: "less than {max}",
          },
          { max: exclusiveMaximum }
        )
      : rangeText(undefined, schema.maximum);
  return [lower, upper].filter(Boolean).join(", ");
}

function constraintLines(schema: SchemaObject, depth = 0): string[] {
  if (!schema || typeof schema !== "object" || depth > 5) {
    return [];
  }
  const lines: string[] = [];
  const line = (id: string, message: string, value: string | undefined) => {
    if (value) {
      lines.push(`**${translate({ id, message })}** ${value}`);
    }
  };

  const mapping = (schema as any).mapping;
  const values =
    getEnumFromSchema(schema) ?? (mapping ? Object.keys(mapping) : undefined);
  line(
    "theme.openapi.schemaItem.possibleValues",
    "Possible values:",
    values?.map(enumValue).join(", ")
  );
  line(
    "theme.openapi.schemaItem.stringLength",
    "String length:",
    rangeText(schema.minLength, schema.maxLength)
  );
  line("theme.openapi.schemaItem.range", "Range:", numberRangeText(schema));
  line(
    "theme.openapi.schemaItem.multipleOf",
    "Multiple of:",
    schema.multipleOf != null ? `${schema.multipleOf}` : undefined
  );
  line(
    "theme.openapi.schemaItem.pattern",
    "Pattern:",
    schema.pattern ? `\`${schema.pattern}\`` : undefined
  );

  const arrayLength = rangeText(schema.minItems, schema.maxItems);
  if (arrayLength) {
    const unique = schema.uniqueItems
      ? translate({
          id: "theme.openapi.schemaItem.uniqueItems",
          message: "unique items",
        })
      : undefined;
    line(
      "theme.openapi.schemaItem.arrayLength",
      "Array length:",
      [arrayLength, unique].filter(Boolean).join(", ")
    );
  } else if (schema.uniqueItems) {
    line(
      "theme.openapi.schemaItem.arrayItems",
      "Array items:",
      translate({ id: "theme.openapi.schemaItem.unique", message: "unique" })
    );
  }
  line(
    "theme.openapi.schemaItem.propertyCount",
    "Number of properties:",
    rangeText(schema.minProperties, schema.maxProperties)
  );

  if (schema.items && typeof schema.items === "object") {
    lines.push(...constraintLines(schema.items as SchemaObject, depth + 1));
  }
  return lines;
}

/**
 * The constraints of `schema` for the modern layout: one labeled line per
 * kind, with plain ranges. Array rows also show the constraints of their
 * items.
 */
export function getConstraintMessage(
  schema?: SchemaObject
): string | undefined {
  const lines = schema ? constraintLines(schema) : [];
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
