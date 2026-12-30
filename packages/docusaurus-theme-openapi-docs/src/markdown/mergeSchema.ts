/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import { jsonSchemaMergeRules, last, merge } from "allof-merge";

import { circularName } from "./circular";

const CIRCULAR_KEY = "x-openapi-docs-circular";

const SCHEMA_KEYS = [
  "items",
  "additionalProperties",
  "additionalItems",
  "not",
  "contains",
  "propertyNames",
  "if",
  "then",
  "else",
];
const SCHEMA_LIST_KEYS = ["oneOf", "anyOf", "prefixItems"];
const SCHEMA_MAP_KEYS = ["properties", "patternProperties"];

// Docs show the last format when members disagree, not an impossible schema.
const RULES = jsonSchemaMergeRules("draft-06", { "/format": { $: last } });

function isObject(value: unknown): value is Record<string, any> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function withoutUndefined(value: Record<string, any>): Record<string, any> {
  return Object.fromEntries(
    Object.entries(value).filter(([, entry]) => entry !== undefined)
  );
}

/**
 * Copies `node` with `fn` applied to each direct subschema except allOf.
 * Undefined keys are removed, because the merge reads them as a conflict.
 */
function mapSubschemas(node: any, fn: (schema: any) => any): any {
  const result = withoutUndefined(node);
  for (const key of SCHEMA_KEYS) {
    if (Array.isArray(result[key])) {
      result[key] = result[key].map(fn);
    } else if (result[key] !== undefined) {
      result[key] = fn(result[key]);
    }
  }
  for (const key of SCHEMA_LIST_KEYS) {
    if (Array.isArray(result[key])) {
      result[key] = result[key].map(fn);
    }
  }
  for (const key of SCHEMA_MAP_KEYS) {
    if (isObject(result[key])) {
      result[key] = Object.fromEntries(
        Object.entries(withoutUndefined(result[key])).map(([name, value]) => [
          name,
          fn(value),
        ])
      );
    }
  }
  return result;
}

/**
 * Replaces "circular(Name)" strings with objects, because the merge ignores
 * a schema that is a string. An allOf member that is a marker adds no fields
 * to the merged schema, so it is removed.
 */
function protectCircular(schema: any): any {
  if (circularName(schema) !== undefined) {
    return { [CIRCULAR_KEY]: schema };
  }
  if (!isObject(schema)) return schema;
  const node = mapSubschemas(schema, protectCircular);
  if (Array.isArray(node.allOf)) {
    node.allOf = node.allOf
      .filter((member: any) => circularName(member) === undefined)
      .map(protectCircular);
  }
  return node;
}

function restoreCircular(schema: any): any {
  if (!isObject(schema)) return schema;
  const { [CIRCULAR_KEY]: marker, ...rest } = schema;
  if (marker !== undefined && Object.keys(rest).length === 0) {
    return marker;
  }
  const node = mapSubschemas(rest, restoreCircular);
  if (Array.isArray(node.allOf)) {
    node.allOf = node.allOf.map(restoreCircular);
  }
  return node;
}

/** The schema and its nested allOf members, in the order they apply. */
function flattenMembers(schema: any): any[] {
  if (!isObject(schema)) return [];
  return [
    ...(Array.isArray(schema.allOf) ? schema.allOf : []).flatMap(
      flattenMembers
    ),
    schema,
  ];
}

/**
 * The merge writes `false` for a field that no value can satisfy. Shows the
 * last definition of the field instead, or removes the field when the spec
 * itself sets it to `false`.
 */
function resolveImpossible(merged: any, sources: any[]): any {
  if (!isObject(merged)) return merged;
  const members = sources.flatMap(flattenMembers);
  const resolve = (value: any, definitions: any[]) => {
    if (value !== false) return resolveImpossible(value, definitions);
    if (definitions.includes(false)) return undefined;
    const definition = definitions.filter(isObject).pop();
    return definition && mergeSchema(definition, () => {});
  };
  const result = { ...merged };
  if (isObject(merged.properties)) {
    result.properties = {};
    for (const [name, value] of Object.entries(merged.properties)) {
      const resolved = resolve(
        value,
        members
          .map((member) => member.properties?.[name])
          .filter((definition) => definition !== undefined)
      );
      if (resolved !== undefined) {
        result.properties[name] = resolved;
      }
    }
  }
  if (merged.items !== undefined && !Array.isArray(merged.items)) {
    result.items = resolve(
      merged.items,
      members
        .map((member) => member.items)
        .filter((definition) => definition !== undefined)
    );
    if (result.items === undefined) delete result.items;
  }
  return result;
}

/**
 * The merge keeps an allOf for parts that have no exact merged form, such as
 * two `if` conditions. The renderers expect none, so the last part wins. An
 * allOf with an unresolved `$ref` stays, so that the reference is not lost.
 */
function flattenKeptAllOf(schema: any): any {
  if (
    !Array.isArray(schema.allOf) ||
    schema.allOf.some((member: any) => member?.$ref !== undefined)
  ) {
    return schema;
  }
  const { allOf, ...own } = schema;
  const parts = [...allOf.filter(isObject).map(flattenKeptAllOf), own];
  const result = Object.assign({}, ...parts);
  if (parts.some((part) => part.properties)) {
    result.properties = Object.assign(
      {},
      ...parts.map((part) => part.properties)
    );
  }
  const required = parts.flatMap((part) =>
    Array.isArray(part.required) ? part.required : []
  );
  if (required.length > 0) {
    result.required = [...new Set(required)];
  }
  return result;
}

/**
 * Merges the allOf of `schema` into one schema that the docs can show.
 * Calls `onMergeError` only when no value can match all the members.
 */
export function mergeSchema(
  schema: any,
  onMergeError: (message: string) => void
): any {
  const source = protectCircular(schema);
  let merged: any = merge(source, {
    rules: RULES,
    onIssue: ({ code, message }) => {
      if (code.startsWith("unsatisfiable")) {
        onMergeError(message);
      }
    },
  });
  if (!isObject(merged)) return {};
  merged = resolveImpossible(merged, [source]);
  merged = flattenKeptAllOf(merged);
  if (
    schema.allOf &&
    isObject(merged.properties) &&
    Object.keys(merged.properties).length === 0
  ) {
    delete merged.properties;
  }
  return restoreCircular(merged);
}
