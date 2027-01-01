/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import { jsonSchemaMergeRules, last, merge, MergeIssue } from "allof-merge";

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
const CHOICE_KEYS = ["oneOf", "anyOf"];
const SCHEMA_LIST_KEYS = [...CHOICE_KEYS, "prefixItems"];
const SCHEMA_MAP_KEYS = ["properties", "patternProperties"];
const CHILD_KEYS = [
  ...CHOICE_KEYS,
  ...SCHEMA_MAP_KEYS,
  "items",
  "additionalProperties",
];

// Keywords that combineMembers handles itself.
const COMBINED_KEYS = [
  ...CHILD_KEYS,
  "allOf",
  "required",
  "if",
  "then",
  "else",
  "unevaluatedProperties",
  "unevaluatedItems",
];

// Keywords that describe a schema, but do not limit its values.
const ANNOTATION_KEYS = [
  "title",
  "description",
  "nullable",
  "deprecated",
  "readOnly",
  "writeOnly",
  "externalDocs",
  "xml",
  "$comment",
];
const VALUE_KEYS = ["const", "enum", "default", "example", "examples"];

const MAX_COMBINATIONS = 1024;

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

function isAnnotation(key: string): boolean {
  return ANNOTATION_KEYS.includes(key) || key.startsWith("x-");
}

function pickKeys(schema: any, keep: (key: string) => boolean): any {
  return Object.fromEntries(
    Object.entries(schema).filter(([key]) => keep(key))
  );
}

/**
 * Replaces "circular(Name)" strings with objects, because the merge ignores
 * a schema that is a string. A marker next to other allOf members adds no
 * fields to the merged schema, so it is removed.
 */
function protectCircular(schema: any): any {
  if (circularName(schema) !== undefined) {
    return { [CIRCULAR_KEY]: schema };
  }
  if (!isObject(schema)) return schema;
  const node = mapSubschemas(schema, protectCircular);
  if (Array.isArray(node.allOf)) {
    const members = node.allOf.filter(
      (member: any) => circularName(member) === undefined
    );
    if (members.length === 0 && node.allOf.length > 0) {
      const { allOf, ...rest } = node;
      return { ...rest, [CIRCULAR_KEY]: allOf[0] };
    }
    node.allOf = members.map(protectCircular);
  }
  return node;
}

/**
 * Writes the markers as strings again. A marker with a description or other
 * annotations becomes an allOf, the form that the spec loader gives it.
 */
function restoreCircular(schema: any): any {
  if (!isObject(schema)) return schema;
  const { [CIRCULAR_KEY]: marker, ...rest } = schema;
  if (marker !== undefined) {
    const keys = Object.keys(rest);
    if (keys.length === 0) return marker;
    if (keys.every(isAnnotation)) return { ...rest, allOf: [marker] };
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

/** Merges the allOf of a protected schema. `false` means no value matches. */
function mergeProtected(schema: any, onIssue?: (issue: MergeIssue) => void) {
  const merged: any = merge(schema, { rules: RULES, onIssue });
  return isObject(merged) ? completeMerge(merged, [schema]) : false;
}

function typesDisagree(members: any[]): boolean {
  const common = members
    .filter((member) => member.type !== undefined)
    .map((member) => [member.type].flat())
    .map((types) => (types.includes("number") ? [...types, "integer"] : types))
    .reduce<any[] | undefined>(
      (shared, types) =>
        shared ? shared.filter((type) => types.includes(type)) : types,
      undefined
    );
  return common?.length === 0;
}

/** Merges the definitions of one field, or combines them when they conflict. */
function mergeDefinitions(definitions: any[]): any {
  if (definitions.includes(false)) return undefined;
  const schemas = definitions.filter(isObject);
  if (schemas.length === 0) return definitions[definitions.length - 1];
  const merged = mergeProtected({ allOf: schemas });
  if (merged !== false) return merged;
  const members = schemas.flatMap(flattenMembers);
  const hasChildren = members.some((member) =>
    CHILD_KEYS.some((key) => member[key] !== undefined)
  );
  return combineMembers(members, !hasChildren);
}

function definitionsOf(members: any[], key: string, name?: string): any[] {
  return members
    .map((member) => (name === undefined ? member[key] : member[key]?.[name]))
    .filter((definition) => definition !== undefined);
}

/** An option of a choice. A contradictory option still shows its fields. */
function mergeOption(option: any): any {
  if (!isObject(option)) return option;
  const merged = mergeProtected(option);
  return merged === false ? combineMembers(flattenMembers(option)) : merged;
}

/**
 * Every possible combination of one option from each group. Lists the options
 * of all the groups one after another when there are too many combinations,
 * or when no combination is possible.
 */
function combineChoices(groups: any[][]): any[] {
  const [first, ...others] = groups.map((group) => group.map(mergeOption));
  if (others.length === 0) return first;
  const size = groups.reduce((total, group) => total * group.length, 1);
  if (size <= MAX_COMBINATIONS) {
    const combined = others
      .reduce<any[][]>(
        (rows, group) =>
          rows.flatMap((row) => group.map((option) => [...row, option])),
        first.map((option) => [option])
      )
      .map((options) => mergeProtected({ allOf: options }))
      .filter((option) => option !== false);
    if (combined.length > 0) return combined;
  }
  return [first, ...others].flat();
}

/**
 * Merges the keywords of one more member. When they conflict, the values of
 * the last member win, and the keywords that do not conflict stay.
 */
function combineKeywords(schema: any, member: any): any {
  const attempts = [
    schema,
    pickKeys(schema, (key) => !VALUE_KEYS.includes(key)),
    pickKeys(schema, isAnnotation),
  ];
  for (const attempt of attempts) {
    const merged: any = merge({ allOf: [attempt, member] }, { rules: RULES });
    if (isObject(merged) && !merged.allOf) return merged;
  }
  return { ...schema, ...member };
}

/**
 * Combines members that the merge cannot, so that every field still shows.
 * A contradictory type is left out, unless `keepLastType` is set.
 */
function combineMembers(members: any[], keepLastType = false): any {
  const result = members
    .map((member) => pickKeys(member, (key) => !COMBINED_KEYS.includes(key)))
    .reduce(combineKeywords, {});
  if (!keepLastType && typesDisagree(members)) {
    delete result.type;
  }
  const conditions = members.filter((member) => member.if !== undefined).pop();
  for (const key of ["if", "then", "else"]) {
    if (conditions?.[key] !== undefined) {
      result[key] = conditions[key];
    }
  }
  for (const key of ["unevaluatedProperties", "unevaluatedItems"]) {
    const value = definitionsOf(members, key).pop();
    if (value !== undefined) {
      result[key] = value;
    }
  }
  const required = members.flatMap((member) =>
    Array.isArray(member.required) ? member.required : []
  );
  if (required.length > 0) {
    result.required = [...new Set(required)];
  }
  for (const key of SCHEMA_MAP_KEYS) {
    const names = members.flatMap((member) => Object.keys(member[key] ?? {}));
    if (names.length > 0) {
      result[key] = Object.fromEntries(
        [...new Set(names)]
          .map((name) => [
            name,
            mergeDefinitions(definitionsOf(members, key, name)),
          ])
          .filter(([, definition]) => definition !== undefined)
      );
    }
  }
  for (const key of ["items", "additionalProperties"]) {
    const definitions = definitionsOf(members, key);
    if (definitions.includes(false)) {
      result[key] = false;
    } else if (definitions.length > 0) {
      result[key] = mergeDefinitions(definitions);
    }
  }
  for (const key of CHOICE_KEYS) {
    const groups = definitionsOf(members, key).filter(Array.isArray);
    if (groups.length > 0) {
      result[key] = combineChoices(groups);
    }
  }
  return result;
}

/**
 * Completes a merged schema with the parts that the merge could not write.
 * It writes `false` for a field that no value can match, and it keeps an
 * allOf for parts that have no exact merged form. An allOf with an unresolved
 * `$ref` stays, so that the reference is not lost.
 */
function completeMerge(merged: any, sources: any[]): any {
  if (!isObject(merged)) return merged;
  const members = sources.flatMap(flattenMembers);
  if (Array.isArray(merged.allOf)) {
    return merged.allOf.some((member: any) => member?.$ref !== undefined)
      ? merged
      : combineMembers(members);
  }
  const complete = (value: any, definitions: any[]) =>
    value === false
      ? mergeDefinitions(definitions)
      : completeMerge(value, definitions);
  const result = { ...merged };
  for (const key of SCHEMA_MAP_KEYS) {
    // The merge removes a field that a strict member does not allow.
    const names = [merged, ...members].flatMap((member) =>
      Object.keys(member[key] ?? {})
    );
    if (isObject(merged[key]) || names.length > 0) {
      result[key] = withoutUndefined(
        Object.fromEntries(
          [...new Set(names)].map((name) => [
            name,
            complete(
              merged[key]?.[name] ?? false,
              definitionsOf(members, key, name)
            ),
          ])
        )
      );
    }
  }
  for (const key of ["items", "additionalProperties"]) {
    const definitions = definitionsOf(members, key);
    if (merged[key] === false && definitions.includes(false)) continue;
    if (merged[key] !== undefined && !Array.isArray(merged[key])) {
      result[key] = complete(merged[key], definitions);
    }
  }
  for (const key of CHOICE_KEYS) {
    const groups = definitionsOf(members, key).filter(Array.isArray);
    if (groups.length === 0) continue;
    result[key] =
      groups.length === 1 && groups[0].length === merged[key]?.length
        ? merged[key].map((option: any, index: number) =>
            completeMerge(option, [groups[0][index]])
          )
        : combineChoices(groups);
  }
  return result;
}

/**
 * Merges the allOf of `schema` into one schema that the docs can show.
 * Calls `onMergeError` when no value can match all the members, and
 * `onWarning` when the merge ignores a value that is not valid.
 */
export function mergeSchema(
  schema: any,
  onMergeError: (message: string) => void,
  onWarning: (message: string) => void = (message) => console.warn(message)
): any {
  const source = protectCircular(schema);
  let merged = mergeProtected(source, ({ code, message, path }) => {
    if (code.startsWith("unsatisfiable")) {
      onMergeError(message);
    } else if (code.startsWith("malformed-")) {
      onWarning(path?.length ? `${message}: ${path.join(".")}` : message);
    }
  });
  if (merged === false) {
    merged = combineMembers(flattenMembers(source));
  }
  delete merged[CIRCULAR_KEY];
  if (
    schema.allOf &&
    isObject(merged.properties) &&
    Object.keys(merged.properties).length === 0
  ) {
    delete merged.properties;
  }
  return restoreCircular(merged);
}
