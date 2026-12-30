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
