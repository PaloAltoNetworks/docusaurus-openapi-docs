/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import {
  getConstraintMessage,
  getQualifierMessage,
  getSchemaName,
} from "./schema";
import { SchemaObject } from "../types";

jest.mock(
  "@docusaurus/Translate",
  () => ({
    translate: (
      { message }: { message: string },
      values?: Record<string, unknown>
    ) =>
      message.replace(/{(\w+)}/g, (match, key) =>
        values && key in values ? String(values[key]) : match
      ),
  }),
  { virtual: true }
);

describe("getSchemaName", () => {
  it("returns the type for a primitive schema", () => {
    expect(getSchemaName({ type: "string" } as SchemaObject)).toBe("string");
  });

  it("appends [] for an array of primitives", () => {
    const schema: SchemaObject = {
      type: "array",
      items: { type: "string" },
    } as SchemaObject;
    expect(getSchemaName(schema)).toBe("string[]");
  });

  it("appends [][] for an array of arrays of primitives", () => {
    const schema: SchemaObject = {
      type: "array",
      items: { type: "array", items: { type: "string" } },
    } as SchemaObject;
    expect(getSchemaName(schema)).toBe("string[][]");
  });

  it("appends [][] for an array of arrays of objects (issue #1114)", () => {
    const schema: SchemaObject = {
      type: "array",
      items: {
        type: "array",
        items: { type: "object", properties: { foo: { type: "string" } } },
      },
    } as SchemaObject;
    expect(getSchemaName(schema)).toBe("object[][]");
  });

  it("handles three levels of array nesting", () => {
    const schema: SchemaObject = {
      type: "array",
      items: {
        type: "array",
        items: { type: "array", items: { type: "integer" } },
      },
    } as SchemaObject;
    expect(getSchemaName(schema)).toBe("integer[][][]");
  });

  it("joins OpenAPI 3.1 type arrays with ` | ` (issue #950)", () => {
    const schema = { type: ["string", "null"] } as unknown as SchemaObject;
    expect(getSchemaName(schema)).toBe("string | null");
  });

  it("unwraps a single-element type array", () => {
    const schema = { type: ["integer"] } as unknown as SchemaObject;
    expect(getSchemaName(schema)).toBe("integer");
  });

  it("renders single type with format as `type<format>`", () => {
    const schema = {
      type: "string",
      format: "uuid",
    } as SchemaObject;
    expect(getSchemaName(schema)).toBe("string<uuid>");
  });

  it("renders type union with format", () => {
    const schema = {
      type: ["string", "null"],
      format: "uuid",
    } as unknown as SchemaObject;
    expect(getSchemaName(schema)).toBe("(string | null)<uuid>");
  });

  it.each<[any, string]>([
    [{ type: "string" }, "string | null"],
    [{ type: "string", format: "date" }, "string<date> | null"],
    [{ type: "array", items: { type: "string" } }, "string[] | null"],
    [{ type: "object" }, "object | null"],
    [{ properties: {} }, "object | null"],
    ["circular(Node)", "Node | null"],
  ])("names anyOf and oneOf with %p or null", (member, name) => {
    const members = [member, { type: "null" }];
    expect(getSchemaName({ anyOf: members } as any)).toBe(name);
    expect(getSchemaName({ oneOf: members } as any)).toBe(name);
  });

  it("keeps object for other anyOf and oneOf schemas", () => {
    const members = [{ type: "string" }, { type: "integer" }];
    expect(getSchemaName({ anyOf: members } as any)).toBe("object");
    expect(getSchemaName({ oneOf: members } as any)).toBe("object");
  });

  it("puts nullable array items in parentheses", () => {
    const schema: any = {
      type: "array",
      items: { anyOf: [{ type: "string" }, { type: "null" }] },
    };
    expect(getSchemaName(schema)).toBe("(string | null)[]");
  });

  it("resolves type from an allOf wrapper that contains an enum", () => {
    const schema = {
      allOf: [{ type: "string", enum: ["a", "b"] }],
    } as unknown as SchemaObject;
    expect(getSchemaName(schema)).toBe("string");
  });

  it("renders array of items whose type is a union", () => {
    const schema: SchemaObject = {
      type: "array",
      items: { type: ["string", "null"] } as any,
    } as SchemaObject;
    expect(getSchemaName(schema)).toBe("(string | null)[]");
  });

  it("names the item type for an array of circular references (issue #1751)", () => {
    const schema = {
      type: "array",
      items: "circular(Comment)",
    } as unknown as SchemaObject;
    expect(getSchemaName(schema)).toBe("Comment[]");
  });

  it("falls back to object[] for an untitled circular array item", () => {
    const schema = {
      type: "array",
      items: "circular()",
    } as unknown as SchemaObject;
    expect(getSchemaName(schema)).toBe("object[]");
  });

  it("handles a circular reference inside nested arrays", () => {
    const schema = {
      type: "array",
      items: { type: "array", items: "circular(TreeNode)" },
    } as unknown as SchemaObject;
    expect(getSchemaName(schema)).toBe("TreeNode[][]");
  });

  it("names a circular reference that is not an array item", () => {
    const schema = "circular(Comment)" as unknown as SchemaObject;
    expect(getSchemaName(schema)).toBe("Comment");
  });

  it("names a circular reference wrapped in allOf", () => {
    const schema = {
      type: "array",
      items: { allOf: ["circular(Node)"], description: "A node." },
    } as unknown as SchemaObject;
    expect(getSchemaName(schema)).toBe("Node[]");
  });

  it("names a circular reference whose title has a newline", () => {
    const schema = {
      type: "array",
      items: "circular(Node\n)",
    } as unknown as SchemaObject;
    expect(getSchemaName(schema)).toBe("Node\n[]");
  });

  it("does not treat other strings in items as circular references", () => {
    const schema = {
      type: "array",
      items: "string",
    } as unknown as SchemaObject;
    expect(getSchemaName(schema)).toBe("[]");
  });
});

describe("getConstraintMessage", () => {
  const lines = (schema: object) =>
    getConstraintMessage(schema as SchemaObject)?.split("  \n");

  it("gives array counts their own line, with unique items", () => {
    expect(
      lines({
        type: "array",
        minItems: 1,
        maxItems: 2000,
        uniqueItems: true,
        items: { type: "string", pattern: "^0AP[0-9A-Z]{26}$" },
      })
    ).toEqual([
      "**Array length:** 1 to 2000, unique items",
      "**Pattern:** `^0AP[0-9A-Z]{26}$`",
    ]);
  });

  it("shows unique items and item constraints of an unbounded array", () => {
    expect(
      lines({
        type: "array",
        uniqueItems: true,
        items: { type: "string", enum: ["a", ""], maxLength: 64 },
      })
    ).toEqual([
      "**Array items:** unique",
      '**Possible values:** `a`, `""`',
      "**String length:** at most 64",
    ]);
  });

  it("shows string, number and property counts as plain ranges", () => {
    expect(lines({ type: "string", minLength: 1, maxLength: 100 })).toEqual([
      "**String length:** 1 to 100",
    ]);
    expect(lines({ type: "integer", minimum: 0, maximum: 0 })).toEqual([
      "**Range:** exactly 0",
    ]);
    expect(
      lines({
        type: "number",
        exclusiveMinimum: 0,
        maximum: 1,
        multipleOf: 0.5,
      })
    ).toEqual(["**Range:** greater than 0, at most 1", "**Multiple of:** 0.5"]);
    expect(lines({ type: "object", minProperties: 2 })).toEqual([
      "**Number of properties:** at least 2",
    ]);
  });

  it("lists discriminator mapping values", () => {
    expect(
      lines({ propertyName: "kind", mapping: { cat: {}, dog: {} } })
    ).toEqual(["**Possible values:** `cat`, `dog`"]);
  });

  it("returns undefined without constraints", () => {
    expect(
      getConstraintMessage({ type: "string" } as SchemaObject)
    ).toBeUndefined();
  });

  it("skips lower bounds of 0 for lengths and counts", () => {
    expect(
      getConstraintMessage({
        type: "array",
        minItems: 0,
        minProperties: 0,
        items: { type: "string", minLength: 0 },
      } as SchemaObject)
    ).toBeUndefined();
    expect(lines({ type: "integer", minimum: 0 })).toEqual([
      "**Range:** at least 0",
    ]);
  });

  it("labels the constraints of array and object items", () => {
    expect(
      lines({
        type: "array",
        minItems: 1,
        items: {
          type: "array",
          minItems: 2,
          maxItems: 2,
          items: { type: "number", minimum: 0 },
        },
      })
    ).toEqual([
      "**Array length:** at least 1",
      "**Item array length:** exactly 2",
    ]);
    expect(
      lines({
        type: "array",
        maxItems: 5,
        items: { type: "object", minProperties: 1 },
      })
    ).toEqual([
      "**Array length:** at most 5",
      "**Item properties:** at least 1",
    ]);
  });

  it("leaves out item lines when the items get a row of their own", () => {
    const schema = {
      type: "array",
      minItems: 1,
      items: { allOf: [{ enum: ["a", "b"] }], maxLength: 64 },
    } as SchemaObject;
    expect(getConstraintMessage(schema, { includeItems: false })).toBe(
      "**Array length:** at least 1"
    );
    expect(getConstraintMessage(schema)?.split("  \n")).toEqual([
      "**Array length:** at least 1",
      "**Possible values:** `a`, `b`",
      "**String length:** at most 64",
    ]);
  });

  it("formats values of every type unambiguously", () => {
    expect(
      lines({ enum: [{ a: 1 }, ["a", "b"], null, "null", "7", " a ", "x\ny"] })
    ).toEqual([
      '**Possible values:** `{"a":1}`, `["a","b"]`, `null`, `"null"`, `"7"`, `  a  `, `x\\ny`',
    ]);
  });

  it("writes a range with negative bounds clearly", () => {
    expect(lines({ type: "integer", minimum: -10, maximum: -5 })).toEqual([
      "**Range:** -10 to -5",
    ]);
  });

  it("shows the stricter of an inclusive and an exclusive bound", () => {
    expect(lines({ type: "number", exclusiveMinimum: 0, minimum: 10 })).toEqual(
      ["**Range:** at least 10"]
    );
    expect(
      lines({ type: "number", exclusiveMaximum: 100, maximum: 50 })
    ).toEqual(["**Range:** at most 50"]);
    expect(
      lines({ type: "number", exclusiveMinimum: 5, minimum: 1, maximum: 9 })
    ).toEqual(["**Range:** greater than 5, at most 9"]);
    expect(
      lines({ type: "number", minimum: 1, exclusiveMinimum: true })
    ).toEqual(["**Range:** greater than 1"]);
  });

  it("keeps a backtick inside a code span", () => {
    expect(lines({ type: "string", pattern: "^[^`]*$" })).toEqual([
      "**Pattern:** `` ^[^`]*$ ``",
    ]);
    expect(lines({ type: "string", enum: ["a``b"] })).toEqual([
      "**Possible values:** ``` a``b ```",
    ]);
  });

  it("leaves the classic message as it was", () => {
    expect(
      getQualifierMessage({
        type: "array",
        minItems: 1,
        maxItems: 2000,
        items: { type: "string" },
      } as SchemaObject)
    ).toBe("**Possible values:** `>= 1`, `<= 2000`");
  });
});
