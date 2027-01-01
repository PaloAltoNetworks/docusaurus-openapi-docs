/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import { mergeSchema } from "./mergeSchema";

const str = { type: "string" };
const int = { type: "integer" };

function mergeWithMessages(schema: any) {
  const messages: string[] = [];
  const result = mergeSchema(
    schema,
    (message) => messages.push(message),
    () => {}
  );
  return { result, messages };
}

describe("mergeSchema", () => {
  it.each([
    ["a property", { properties: { p: "circular(Pet)" } }],
    ["an untitled property", { properties: { p: "circular()" } }],
    ["array items", { type: "array", items: "circular(Pet)" }],
    ["additionalProperties", { additionalProperties: "circular(Pet)" }],
    ["a oneOf member", { oneOf: ["circular(Pet)", str] }],
    [
      "a nested property",
      { properties: { a: { properties: { p: "circular(Pet)" } } } },
    ],
  ])("keeps a circular marker in %s", (_name, member) => {
    const { result, messages } = mergeWithMessages({
      allOf: [member, { description: "Text" }],
    });
    expect(result).toEqual({ ...member, description: "Text" });
    expect(messages).toEqual([]);
  });

  it("keeps a circular marker that two members share", () => {
    const { result, messages } = mergeWithMessages({
      allOf: [
        { properties: { p: "circular(Pet)" }, items: "circular(Pet)" },
        { properties: { p: "circular(Pet)" }, items: "circular(Pet)" },
      ],
    });
    expect(result).toEqual({
      properties: { p: "circular(Pet)" },
      items: "circular(Pet)",
    });
    expect(messages).toEqual([]);
  });

  it("uses the definition when another member has a circular marker", () => {
    const { result } = mergeWithMessages({
      allOf: [
        { properties: { p: "circular(Pet)" } },
        { properties: { p: str } },
      ],
    });
    expect(result).toEqual({ properties: { p: str } });
  });

  it("ignores an allOf member that is a circular marker", () => {
    const { result, messages } = mergeWithMessages({
      allOf: ["circular(Pet)", { properties: { a: str } }],
    });
    expect(result).toEqual({ properties: { a: str } });
    expect(messages).toEqual([]);
    expect(mergeWithMessages({ allOf: ["circular(Pet)"] }).result).toEqual({});
  });

  it("does not change values that look like a circular marker", () => {
    const schema = { ...str, enum: ["circular()"], default: "circular()" };
    expect(
      mergeWithMessages({ allOf: [schema, { description: "circular()" }] })
        .result
    ).toEqual({ ...schema, description: "circular()" });
  });

  it("merges integer and number into integer", () => {
    const { result, messages } = mergeWithMessages({
      allOf: [
        { properties: { a: int } },
        { properties: { a: { type: "number" } } },
      ],
    });
    expect(result).toEqual({ properties: { a: int } });
    expect(messages).toEqual([]);
  });

  it("shows the last definition of a contradictory property", () => {
    const { result, messages } = mergeWithMessages({
      allOf: [
        { properties: { a: str, o: { properties: { x: str } } } },
        { properties: { a: int, o: { properties: { x: int } } } },
      ],
    });
    expect(result).toEqual({
      properties: { a: int, o: { properties: { x: int } } },
    });
    expect(messages.length).toBeGreaterThan(0);
  });

  it("shows the last definition of contradictory items", () => {
    const { result } = mergeWithMessages({
      allOf: [{ type: "array", items: str }, { items: int }],
    });
    expect(result).toEqual({ type: "array", items: int });
  });

  it("keeps a field that conflicts with additionalProperties", () => {
    const { result } = mergeWithMessages({
      allOf: [
        { properties: { a: str }, additionalProperties: str },
        { properties: { b: int } },
      ],
    });
    expect(result.properties).toEqual({ a: str, b: int });
  });

  it("removes a property that the spec sets to false", () => {
    const { result } = mergeWithMessages({
      allOf: [{ properties: { a: str, b: str } }, { properties: { a: false } }],
    });
    expect(result.properties).toEqual({ b: str });
  });

  it("returns an empty schema when the members contradict each other", () => {
    const { result, messages } = mergeWithMessages({ allOf: [str, int] });
    expect(result).toEqual({});
    expect(messages).toHaveLength(1);
  });

  it("uses the last format when the members disagree", () => {
    const { result, messages } = mergeWithMessages({
      allOf: [{ ...str, format: "uuid", minLength: 1 }, { format: "email" }],
    });
    expect(result).toEqual({ ...str, format: "email", minLength: 1 });
    expect(messages).toEqual([]);
  });

  it("keeps the source order of required", () => {
    const { result } = mergeWithMessages({
      allOf: [{ required: ["z", "a"] }, { required: ["m", "a"] }],
    });
    expect(result.required).toEqual(["z", "a", "m"]);
  });

  it("leaves no allOf for conditions that cannot be merged", () => {
    const condition = (name: string) => ({
      if: { required: [name] },
      then: { required: [`${name}2`] },
    });
    const { result } = mergeWithMessages({
      allOf: [condition("a"), condition("b"), { properties: { a: str } }],
    });
    expect(result).toEqual({ ...condition("b"), properties: { a: str } });
  });

  it("keeps an allOf member with an unresolved $ref", () => {
    const $ref = "#/components/schemas/Missing";
    const { result, messages } = mergeWithMessages({
      allOf: [{ $ref }, { properties: { a: str } }],
    });
    expect(JSON.stringify(result)).toContain($ref);
    expect(messages).toEqual([]);
  });

  it("ignores keys that are undefined", () => {
    const { result, messages } = mergeWithMessages({
      title: undefined,
      allOf: [
        { title: "Base", properties: { a: str, b: undefined } },
        { type: "object", items: undefined },
      ],
    });
    expect(result).toEqual({
      title: "Base",
      type: "object",
      properties: { a: str },
    });
    expect(messages).toEqual([]);
  });

  it("does not report a malformed value as a conflict", () => {
    const { result, messages } = mergeWithMessages({
      allOf: [{ properties: { type: "string", a: str } }, { type: "object" }],
    });
    expect(result.properties.a).toEqual(str);
    expect(messages).toEqual([]);
  });

  it("keeps the fields when the members have contradictory types", () => {
    const object = { type: "object", properties: { a: str }, required: ["a"] };
    const { result, messages } = mergeWithMessages({ allOf: [object, str] });
    expect(result).toEqual({ properties: { a: str }, required: ["a"] });
    expect(messages).toHaveLength(1);
    expect(
      mergeWithMessages({
        allOf: [{ properties: { q: object } }, { properties: { q: str } }],
      }).result
    ).toEqual({
      properties: { q: { properties: { a: str }, required: ["a"] } },
    });
  });

  it("combines the fields of members with contradictory types", () => {
    const { result } = mergeWithMessages({
      allOf: [
        { type: "object", properties: { a: str, n: int } },
        { type: "array", properties: { b: str, n: { type: "number" } } },
      ],
      description: "Text",
    });
    expect(result).toEqual({
      description: "Text",
      properties: { a: str, b: str, n: int },
    });
  });

  it("combines additionalProperties of contradictory members", () => {
    const member = (type: string, name: string) => ({
      type,
      additionalProperties: { properties: { [name]: str } },
    });
    expect(
      mergeWithMessages({
        allOf: [member("object", "a"), member("array", "b")],
      }).result
    ).toEqual({ additionalProperties: { properties: { a: str, b: str } } });
  });

  it("keeps the choices of every member that cannot be merged", () => {
    const { result } = mergeWithMessages({
      allOf: [
        {
          properties: { a: str },
          oneOf: [{ properties: { c: str } }],
          unevaluatedProperties: false,
        },
        { properties: { b: str }, oneOf: [{ properties: { d: str } }] },
      ],
    });
    expect(result.properties).toEqual({ a: str, b: str });
    expect(result.oneOf).toEqual([{ properties: { c: str, d: str } }]);
  });

  it("lists every option when there are too many combinations", () => {
    const group = (name: string) => ({
      oneOf: Array.from({ length: 12 }, (_, index) => ({
        properties: { [`${name}${index}`]: str },
      })),
    });
    const { result } = mergeWithMessages({
      allOf: [group("a"), group("b"), group("c")],
    });
    expect(result.allOf).toBeUndefined();
    expect(result.oneOf).toHaveLength(36);
  });

  it("removes combinations that are not possible", () => {
    const { result } = mergeWithMessages({
      allOf: [{ oneOf: [str, int] }, { oneOf: [str, { type: "boolean" }] }],
    });
    expect(result).toEqual({ oneOf: [str] });
  });

  it("keeps an option that contradicts itself", () => {
    const option = {
      properties: { a: str },
      allOf: [{ type: "object" }, { type: "array" }],
    };
    expect(
      mergeWithMessages({ allOf: [{ oneOf: [option, int] }, {}] }).result
    ).toEqual({ oneOf: [{ properties: { a: str } }, int] });
  });

  it("shows the last definition of a contradictory field in a choice", () => {
    const choice = (value: string) => ({
      oneOf: [{ properties: { k: { ...str, enum: [value] } } }],
    });
    expect(
      mergeWithMessages({ allOf: [choice("a"), choice("c")] }).result
    ).toEqual(choice("c"));
    const nested = {
      anyOf: [
        { allOf: [{ properties: { k: str } }, { properties: { k: int } }] },
      ],
    };
    expect(
      mergeWithMessages({ allOf: [nested, { description: "Text" }] }).result
    ).toEqual({ anyOf: [{ properties: { k: int } }], description: "Text" });
  });

  it.each(["additionalProperties", "patternProperties"])(
    "shows the last definition of contradictory %s",
    (key) => {
      const member = (schema: any) => ({
        [key]: key === "patternProperties" ? { "^x": schema } : schema,
      });
      expect(
        mergeWithMessages({ allOf: [member(str), member(int)] }).result
      ).toEqual(member(int));
    }
  );

  it("keeps additionalProperties when a member sets it to false", () => {
    expect(
      mergeWithMessages({
        allOf: [{ additionalProperties: false }, { type: "object" }],
      }).result
    ).toEqual({ type: "object", additionalProperties: false });
  });

  it("warns about a value that is not valid", () => {
    const warnings: string[] = [];
    const result = mergeSchema(
      { allOf: [{ ...int, minimum: "3" }, { maximum: 1 }] },
      () => {},
      (message) => warnings.push(message)
    );
    expect(result).toEqual({ ...int, maximum: 1 });
    expect(warnings).toEqual([expect.stringContaining("minimum")]);
  });

  it.each([
    ["enum", { enum: ["base"] }, { enum: ["dog"] }],
    ["const", { const: "base" }, { const: "dog" }],
  ])("keeps the type and description when %s changes", (_name, base, child) => {
    const { result, messages } = mergeWithMessages({
      allOf: [
        { properties: { k: { ...str, description: "Kind", ...base } } },
        { properties: { k: child } },
      ],
    });
    expect(result.properties.k).toEqual({
      ...str,
      description: "Kind",
      ...child,
    });
    expect(messages.length).toBeGreaterThan(0);
  });

  it("keeps the description, but no old limits, when the type changes", () => {
    const { result } = mergeWithMessages({
      allOf: [
        { properties: { k: { ...str, description: "Size", minLength: 2 } } },
        { properties: { k: { ...int, minimum: 1 } } },
      ],
    });
    expect(result.properties.k).toEqual({
      ...int,
      description: "Size",
      minimum: 1,
    });
  });

  it("merges the keywords of members that have conditions", () => {
    const condition = (minimum: number) => ({ if: { minimum }, then: {} });
    expect(
      mergeWithMessages({
        allOf: [
          { ...int, enum: [1, 2], ...condition(1) },
          { type: "number", enum: [2, 3], ...condition(2) },
        ],
      }).result
    ).toEqual({ ...int, enum: [2], ...condition(2) });
  });

  it("keeps the fields next to one strict allOf member", () => {
    const { result } = mergeWithMessages({
      properties: { b: str },
      allOf: [{ additionalProperties: false, properties: { a: str } }],
    });
    expect(result.properties).toEqual({ a: str, b: str });
  });

  it("keeps a circular marker that has a description", () => {
    const field = { allOf: ["circular(Pet)"], description: "Parent" };
    const text = { description: "Text" };
    expect(
      mergeWithMessages({ allOf: [{ properties: { p: field } }, text] }).result
    ).toEqual({ properties: { p: field }, ...text });
    expect(
      mergeWithMessages({
        allOf: [
          { properties: { p: "circular(Pet)" } },
          { properties: { p: { description: "Parent" } } },
        ],
      }).result
    ).toEqual({ properties: { p: field } });
    expect(mergeWithMessages(field).result).toEqual({ description: "Parent" });
  });

  it("does not change its input", () => {
    const schema = {
      allOf: [
        { properties: { p: "circular(Pet)", a: str } },
        { properties: { a: int } },
      ],
    };
    const copy = JSON.parse(JSON.stringify(schema));
    mergeWithMessages(schema);
    expect(schema).toEqual(copy);
  });
});

/** Repeatable random numbers from 0 to 1. */
function randomFrom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("mergeSchema with random schemas", () => {
  const random = randomFrom(1820);
  const chance = (value: number) => random() < value;
  const pick = (values: any[]) => values[Math.floor(random() * values.length)];
  const list = (max: number, create: () => any) =>
    Array.from({ length: 1 + Math.floor(random() * max) }, create);

  function randomSchema(depth: number): any {
    if (depth < 3 && chance(0.06)) return "circular(Pet)";
    const schema: any = {};
    if (chance(0.7)) {
      schema.type = pick(["string", "integer", "number", "object", "array"]);
    }
    if (chance(0.3)) schema.description = pick(["one", "two"]);
    if (chance(0.15)) schema.enum = pick([["a"], ["b"], ["a", "b"]]);
    if (chance(0.1)) schema.format = pick(["uuid", "email"]);
    if (chance(0.05)) schema.title = undefined;
    if (depth === 0) return schema;
    const child = () => randomSchema(depth - 1);
    if (chance(0.6)) {
      schema.properties = Object.fromEntries(
        list(3, () => [pick(["p", "q", "r", "s"]), child()])
      );
    }
    if (chance(0.15)) schema.items = child();
    if (chance(0.15)) schema.additionalProperties = pick([child(), false]);
    if (chance(0.05)) schema.patternProperties = { "^x": child() };
    if (chance(0.2)) schema[pick(["oneOf", "anyOf"])] = list(3, child);
    if (chance(0.25)) schema.allOf = list(3, child);
    if (chance(0.05)) schema.if = { required: ["p"] };
    if (chance(0.03)) schema.unevaluatedProperties = false;
    return schema;
  }

  const isSchema = (value: any) => Boolean(value) && typeof value === "object";
  const members = (schema: any): any[] =>
    isSchema(schema) ? [...(schema.allOf ?? []).flatMap(members), schema] : [];

  /** Lists what the result lost from the definitions in `sources`. */
  function losses(result: any, sources: any[], path = "root"): string[] {
    const all = sources.flatMap(members);
    const problems: string[] = [];
    const marker =
      typeof result === "string" || typeof result?.allOf?.[0] === "string";
    if (!marker && !isSchema(result)) return [`${path}: ${result}`];
    if (result.allOf && !(marker && path !== "root")) {
      problems.push(`${path}: allOf`);
    }
    if (
      typeof result !== "string" &&
      all.some((member) => member.description) &&
      !result.description
    ) {
      problems.push(`${path}: description`);
    }
    const names = all.flatMap((member) => Object.keys(member.properties ?? {}));
    for (const name of new Set(names)) {
      const definitions = all
        .map((member) => member.properties?.[name])
        .filter((definition) => definition !== undefined);
      problems.push(
        ...losses(result.properties?.[name], definitions, `${path}.${name}`)
      );
    }
    for (const key of ["oneOf", "anyOf"]) {
      if (all.some((member) => member[key]) && !result[key]?.length) {
        problems.push(`${path}: ${key}`);
      }
      if (result[key]?.some((option: any) => !option)) {
        problems.push(`${path}: impossible ${key} option`);
      }
    }
    return problems;
  }

  it("loses no field, description or choice", () => {
    const failures: string[] = [];
    for (let index = 0; index < 3000 && failures.length === 0; index += 1) {
      const schema = { allOf: list(3, () => randomSchema(3)) };
      const { result } = mergeWithMessages(schema);
      const problems = losses(result, [schema]);
      if (problems.length > 0) {
        failures.push(...problems, JSON.stringify(schema));
      }
    }
    expect(failures).toEqual([]);
  });
});
