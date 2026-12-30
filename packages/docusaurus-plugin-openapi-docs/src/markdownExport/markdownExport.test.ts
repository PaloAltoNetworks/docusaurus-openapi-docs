/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import {
  createApiMarkdown,
  createInfoMarkdown,
  createSchemaMarkdown,
  createTagMarkdown,
  getDocSource,
  getDocsByPath,
  getMarkdownExportConfigs,
  formatSchema,
  resolveSpecUrl,
  toMarkdownUrl,
} from ".";
import {
  isMarkdownExportEnabled,
  withMarkdownExportFrontMatter,
} from "./utils";
import { SchemaObject } from "../openapi/types";
import type {
  ApiPageMetadata,
  InfoPageMetadata,
  SchemaPageMetadata,
  TagPageMetadata,
} from "../types";

const orderSchema: SchemaObject = {
  type: "object",
  required: ["orderItems"],
  properties: {
    id: { type: "string", format: "ulid", readOnly: true, description: "ID." },
    orderItems: {
      type: "array",
      minItems: 1,
      description: "List of items to include in the order.",
      items: {
        type: "object",
        required: ["quantity"],
        properties: {
          quantity: {
            type: "integer",
            minimum: 1,
            description: "Quantity of the menu item.",
          },
          comment: { type: "string", maxLength: 500 },
        },
      },
    },
  },
};

describe("formatSchema", () => {
  it("lists nested fields with full dotted paths", () => {
    const output = formatSchema(orderSchema);
    expect(output).toContain("- `id` (string<ulid>, read-only)");
    expect(output).toContain(
      "- `orderItems` (object[], required, min items: 1)\n  List of items to include in the order."
    );
    expect(output).toContain(
      "  - `orderItems[].quantity` (integer, required, >= 1)\n    Quantity of the menu item."
    );
    expect(output).toContain(
      "  - `orderItems[].comment` (string, max length: 500)"
    );
  });

  it("renders every oneOf variant and the discriminator", () => {
    const output = formatSchema({
      type: "object",
      properties: {
        pet: {
          oneOf: [
            {
              title: "Cat",
              type: "object",
              properties: { meows: { type: "boolean" } },
            },
            {
              title: "Dog",
              type: "object",
              properties: { barks: { type: "boolean" } },
            },
          ],
          discriminator: {
            propertyName: "petType",
            mapping: { cat: "#/components/schemas/Cat" },
          },
        },
      },
    });
    expect(output).toContain("- `pet` (one of)");
    expect(output).toContain("  - Discriminator: `pet.petType`");
    expect(output).toContain("    - `cat` selects Cat");
    expect(output).toContain("  - Exactly one of these options:");
    expect(output).toContain("    - Option 1: Cat (object)");
    expect(output).toContain("      - `pet.meows` (boolean)");
    expect(output).toContain("    - Option 2: Dog (object)");
    expect(output).toContain("      - `pet.barks` (boolean)");
  });

  it("lists every mapped schema of an object-level discriminator", () => {
    const output = formatSchema({
      type: "object",
      discriminator: {
        propertyName: "petType",
        mapping: {
          cat: {
            title: "Cat",
            allOf: [
              "circular(Pet)",
              {
                type: "object",
                properties: {
                  petType: { type: "string" },
                  meows: { type: "boolean" },
                },
              },
            ],
          },
          dog: "#/components/schemas/Dog",
        } as any,
      },
      properties: {
        name: { type: "string" },
        petType: { type: "string", description: "Type of a pet" },
      },
    });
    expect(output).toContain(
      "- `petType` (string, discriminator)\n  Type of a pet\n  - The value selects one of these schemas:"
    );
    expect(output).toContain("    - `cat`: Cat (object)");
    expect(output).toContain(
      "      Also includes all fields of Pet (circular reference, not repeated here)."
    );
    expect(output).toContain("      - `meows` (boolean)");
    expect(output).not.toContain("      - `petType`");
    expect(output).toContain("    - `dog`: Dog");
    expect(output).toContain("- `name` (string)");
  });

  it("prints a oneOf discriminator once, not inside every option", () => {
    const output = formatSchema({
      type: "object",
      properties: { type: { type: "string" } },
      required: ["type"],
      discriminator: {
        propertyName: "type",
        mapping: {
          typeA: { title: "TypeA", type: "object" },
          typeB: { title: "TypeB", type: "object" },
        } as any,
      },
      oneOf: [
        {
          title: "TypeA",
          type: "object",
          properties: { propA: { type: "string" } },
        },
        {
          title: "TypeB",
          type: "object",
          properties: { propB: { type: "number" } },
        },
      ],
    });
    expect(output.match(/The value selects/g)).toBeNull();
    expect(output.match(/- Discriminator: `type`/g)?.length).toBe(1);
    expect(output).toContain("  - `typeA` selects TypeA");
    expect(output).toContain("  - Option 1: TypeA (object)");
    expect(output).toContain("    - `type` (string, required)");
    expect(output).toContain("    - `propA` (string)");
  });

  it("keeps shared properties when a oneOf branch is circular", () => {
    const output = formatSchema({
      type: "object",
      properties: { type: { type: "string" } },
      oneOf: ["circular(EmptyType)" as unknown as SchemaObject],
    });
    expect(output).toContain("- `type` (string)");
    expect(output).toContain("  - Option 1: circular reference to EmptyType");
  });

  it("reports allOf members that cannot be merged", () => {
    const output = formatSchema({
      type: "object",
      properties: {
        numero: { allOf: [{ type: "string" }, { type: "integer" }] },
      },
    });
    expect(output).toContain(
      "- `numero` (all of: string, integer, conflicting allOf members, no value can match all of them)"
    );
  });

  it("labels webhooks in operation lists", () => {
    const output = createInfoMarkdown(
      {
        type: "info",
        title: "Hooks",
        info: { title: "Hooks", version: "1" },
      } as unknown as InfoPageMetadata,
      [{ title: "New pet", method: "event", path: "webhook" }]
    );
    expect(output).toContain("- New pet: `webhook`");
  });

  it("merges allOf members", () => {
    const output = formatSchema({
      allOf: [
        { type: "object", properties: { a: { type: "string" } } },
        { type: "object", properties: { b: { type: "number" } } },
      ],
    });
    expect(output).toContain("- `a` (string)");
    expect(output).toContain("- `b` (number)");
  });

  it("stops at circular references", () => {
    const output = formatSchema({
      type: "object",
      properties: {
        parent: "circular(Node)" as unknown as SchemaObject,
        children: {
          type: "array",
          items: "circular(Node)" as unknown as SchemaObject,
        },
      },
    });
    expect(output).toContain("- `parent` (circular reference to Node)");
    expect(output).toContain("  - `children[]` (circular reference to Node)");
  });

  it("names the item type of an array of circular references", () => {
    const output = formatSchema({
      allOf: [
        {
          type: "object",
          properties: {
            children: {
              type: "array",
              items: "circular(Node)" as unknown as SchemaObject,
            },
            siblings: {
              type: "array",
              items: {
                type: "array",
                items: "circular()" as unknown as SchemaObject,
              },
            },
          },
        },
      ],
    });
    expect(output).toContain("- `children` (Node[])");
    expect(output).toContain("  - `children[]` (circular reference to Node)");
    expect(output).toContain("- `siblings` (object[][])");
  });

  it("keeps a title that the item type name only contains", () => {
    const output = formatSchema({
      type: "object",
      properties: {
        comments: {
          title: "Comment",
          type: "array",
          items: "circular(CommentThread)" as unknown as SchemaObject,
        },
        threads: {
          title: "CommentThread",
          type: "array",
          items: "circular(CommentThread)" as unknown as SchemaObject,
        },
      },
    });
    expect(output).toContain("- `comments` (CommentThread[])\n  Comment\n");
    expect(output).toContain("- `threads` (CommentThread[])\n  - ");
  });

  it("keeps circular references nested in a merged allOf", () => {
    const output = formatSchema({
      allOf: [
        { title: "Pettie" },
        {
          type: "object",
          properties: {
            friend: { allOf: ["circular(Pet)" as unknown as SchemaObject] },
          },
        },
      ],
    });
    expect(output).toContain("- `friend` (circular reference to Pet)");
  });

  it("uses [] paths for top-level arrays and shows additional properties", () => {
    const output = formatSchema({
      type: "array",
      items: {
        type: "object",
        properties: {
          labels: {
            type: "object",
            additionalProperties: { type: "string" },
          },
        },
      },
    });
    expect(output).toContain("Schema: `object[]`");
    expect(output).toContain("- `[].labels` (object)");
    expect(output).toContain(
      "  - `[].labels.<key>` (string, additional property)"
    );
  });

  it("shows constraints of scalar array items", () => {
    const output = formatSchema({
      type: "object",
      properties: {
        tags: {
          type: "array",
          items: {
            type: "string",
            pattern: "^[a-z]+$",
            maxLength: 20,
            description: "Lowercase tag.",
          },
        },
        ids: { type: "array", items: { type: "string" } },
      },
    });
    expect(output).toContain(
      "  - `tags[]` (string, max length: 20, pattern: `^[a-z]+$`)\n    Lowercase tag."
    );
    expect(output).not.toContain("`ids[]`");
  });

  it("shows minimum and maximum next to numeric exclusive bounds", () => {
    expect(
      formatSchema({
        type: "integer",
        minimum: 5,
        exclusiveMinimum: 0,
        maximum: 10,
        exclusiveMaximum: 20,
      })
    ).toContain("> 0, >= 5, < 20, <= 10");
  });

  it("shows an empty array default", () => {
    expect(
      formatSchema({ type: "array", items: { type: "string" }, default: [] })
    ).toContain("default: `[]`");
  });

  describe("allOf with oneOf choices", () => {
    const option = (title: string, field: string) => ({
      title,
      properties: { [field]: { type: "string" } },
    });
    const payment = {
      oneOf: [option("Card", "number"), option("Bank", "iban")],
    };
    const contact = {
      oneOf: [option("Email", "email"), option("Phone", "phone")],
    };
    const cat = { title: "Cat", properties: { meow: { type: "string" } } };
    const dog = { title: "Dog", properties: { bark: { type: "string" } } };
    const host = (allOf: any[]) => ({
      type: "object",
      discriminator: { propertyName: "kind", mapping: { cat, dog } },
      properties: { kind: { type: "string" } },
      allOf,
    });
    const lists = (markdown: string) =>
      markdown.split("Exactly one of these options:").length - 1;

    it("keeps each group next to a discriminator", () => {
      const markdown = formatSchema(host([payment, contact]));
      expect(lists(markdown)).toBe(2);
      expect(markdown).not.toContain("Option 3");
      expect(markdown).toContain("`meow` (string)");
      expect(markdown).toContain("`bark` (string)");
    });

    it("keeps each group without a discriminator", () => {
      const markdown = formatSchema({ allOf: [payment, contact] });
      expect(lists(markdown)).toBe(2);
      expect(markdown).not.toContain("Option 3");
    });

    it("does not repeat a group that lists mapped schemas and others", () => {
      const other = option("Other", "other");
      const markdown = formatSchema(host([{ oneOf: [cat, dog, other] }]));
      expect(markdown.split("`meow`").length - 1).toBe(1);
    });

    it("matches a mapping by schema name or circular reference", () => {
      for (const mapping of [
        { cat: "Cat", dog: "Dog" },
        { cat: "circular(Cat)", dog: "circular(Dog)" },
      ]) {
        const markdown = formatSchema({
          ...host([{ oneOf: ["circular(Cat)", "circular(Dog)"] }]),
          discriminator: { propertyName: "kind", mapping },
        });
        expect(lists(markdown)).toBe(1);
        expect(markdown).not.toContain("The value selects one of these");
      }
    });

    it("uses the group that defines the property when there is no mapping", () => {
      const withKind = (schema: any) => ({
        ...schema,
        properties: { ...schema.properties, kind: { type: "string" } },
      });
      const markdown = formatSchema({
        ...host([payment, { oneOf: [withKind(cat), withKind(dog)] }]),
        discriminator: { propertyName: "kind" },
      });
      expect(markdown).toContain("\n  - Option 1: Cat (");
      expect(markdown).toContain("\n  - Option 1: Card (");
    });

    it("prints a group one time next to variants of the host", () => {
      const markdown = formatSchema({
        ...host([payment]),
        discriminator: { propertyName: "kind" },
        oneOf: [cat, dog],
      });
      expect(markdown.split("Option 1: Card").length - 1).toBe(1);
    });

    it("keeps groups of constraints in the merge", () => {
      const markdown = formatSchema({
        type: "object",
        properties: {
          a: { type: "string" },
          b: { type: "string" },
          c: { type: "string" },
        },
        allOf: [
          { anyOf: [{ required: ["a"] }, { required: ["b"] }] },
          { oneOf: [{ required: ["c"] }, { not: { required: ["c"] } }] },
        ],
      });
      expect(markdown).toContain("`a` (string, required)");
      expect(markdown).toContain("`b` (string, required)");
    });

    it("does not repeat wrapped variants without a title", () => {
      const meow = { properties: { meow: { type: "string" } } };
      const bark = { properties: { bark: { type: "string" } } };
      const markdown = formatSchema({
        ...host([{ oneOf: [{ allOf: [meow] }, { allOf: [bark] }] }]),
        discriminator: {
          propertyName: "kind",
          mapping: { cat: meow, dog: bark },
        },
      });
      expect(markdown.split("`meow`").length - 1).toBe(1);
    });

    it("keeps a group whose options share the discriminator property", () => {
      const named = (title: string, field: string) => ({
        title,
        properties: { kind: { type: "string" }, [field]: { type: "string" } },
      });
      const markdown = formatSchema(
        host([{ oneOf: [named("Email", "address"), named("Phone", "phone")] }])
      );
      expect(markdown).toContain("\n  - Option 1: Email (");
      expect(markdown).toContain("`meow` (string)");
    });

    it("shows the items of an array with separate groups", () => {
      const markdown = formatSchema({
        allOf: [
          { type: "array", items: { properties: { id: { type: "string" } } } },
          payment,
          contact,
        ],
      });
      expect(markdown).toContain("`[].id` (string)");
      expect(lists(markdown)).toBe(2);
    });

    it("does not repeat a group that lists the mapped schemas", () => {
      const markdown = formatSchema(host([{ oneOf: [cat, dog] }]));
      expect(lists(markdown)).toBe(1);
    });
  });

  it("shows an empty string value as quotes", () => {
    const markdown = formatSchema({
      type: "object",
      properties: {
        suffix: { type: "string", enum: ["", "x"], default: "" },
        parent: { oneOf: [{ const: "" }, { type: "string" }] },
      },
    });
    expect(markdown).toContain('possible values: `""`, `x`');
    expect(markdown).toContain('default: `""`');
    expect(markdown).toContain('value: `""`');
    expect(markdown).not.toContain("``");
  });

  it("does not show a member title or a conflict when the title is hidden", () => {
    const output = formatSchema({
      title: undefined,
      allOf: [
        {
          title: "Base",
          type: "object",
          properties: { a: { type: "string" } },
        },
        {
          title: "Extra",
          type: "object",
          properties: { b: { type: "string" } },
        },
      ],
    });
    expect(output).toContain("- `a` (string)");
    expect(output).toContain("- `b` (string)");
    expect(output).not.toContain("Base");
    expect(output).not.toContain("Extra");
    expect(output).not.toContain("conflicting");
  });

  it("lists allOf members that could not be merged", () => {
    const output = formatSchema({
      allOf: [
        { type: "object", properties: { a: { type: "string" } } },
        { $ref: "#/components/schemas/Missing" },
      ],
    });
    expect(output).toContain("Schema: `all of`");
    expect(output).toContain("- All of these must match:");
    expect(output).toContain("- `a` (string)");
    expect(output).toContain("$ref: `#/components/schemas/Missing`");
  });

  it("shows enum values and enum descriptions", () => {
    const output = formatSchema({
      type: "object",
      properties: {
        status: {
          type: "string",
          enum: ["open", "closed"],
          default: "open",
          "x-enumDescriptions": { open: "Still active." },
        },
      },
    });
    expect(output).toContain(
      "- `status` (string, possible values: `open`, `closed`, default: `open`)"
    );
    expect(output).toContain("  - `open`: Still active.");
  });
});

const apiItem = {
  type: "api",
  id: "create-order",
  unversionedId: "create-order",
  title: "Create an order",
  description: "Creates a new order.",
  frontMatter: {},
  api: {
    method: "post",
    path: "/orders/{storeId}",
    operationId: "createOrder",
    tags: ["orders"],
    parameters: [
      {
        name: "storeId",
        in: "path",
        required: true,
        schema: { type: "string" },
        description: "Store ID.",
      },
      {
        name: "dryRun",
        in: "query",
        schema: { type: "boolean", default: false },
      },
    ],
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: orderSchema,
          example: { orderItems: [{ quantity: 2 }] },
        },
      },
    },
    responses: {
      "201": {
        description: "Order created.",
        headers: {
          "X-Request-Id": {
            schema: { type: "string" },
            description: "Request ID.",
          },
        },
        content: { "application/json": { schema: orderSchema } },
      },
      "400": { description: "Bad request." },
    },
    security: [{ bearer: [] }],
    securitySchemes: { bearer: { type: "http", scheme: "bearer" } },
    servers: [{ url: "https://api.example.com" }],
    jsonRequestBodyExample: "",
    info: { title: "Shop", version: "1.0.0" },
  },
} as unknown as ApiPageMetadata;

describe("createApiMarkdown", () => {
  it("renders the full operation", () => {
    expect(createApiMarkdown(apiItem)).toMatchSnapshot();
  });

  it("tolerates null media types and responses", () => {
    const output = createApiMarkdown({
      ...apiItem,
      api: {
        ...apiItem.api,
        parameters: undefined,
        requestBody: undefined,
        responses: {
          "200": {
            description: "OK",
            content: { "application/json": null },
          },
          "204": null,
        },
      },
    } as unknown as ApiPageMetadata);
    expect(output).toContain("#### Content type: `application/json`");
    expect(output).toContain("### 204");
  });

  it("lists external-only parameter examples", () => {
    const output = createApiMarkdown({
      ...apiItem,
      api: {
        ...apiItem.api,
        parameters: [
          {
            name: "filter",
            in: "query",
            schema: { type: "string" },
            examples: {
              remote: { externalValue: "https://example.com/filter.txt" },
              draft: { summary: "TBD" },
            },
          },
        ],
      },
    } as unknown as ApiPageMetadata);
    expect(output).toContain(
      "  Example `remote`: External value: https://example.com/filter.txt"
    );
    expect(output).not.toContain("Example `draft`");
  });

  it("includes every section without hidden content", () => {
    const output = createApiMarkdown(apiItem);
    expect(output).toContain("`POST /orders/{storeId}`");
    expect(output).toContain(
      "### Path parameters\n\n- `storeId` (string, required)"
    );
    expect(output).toContain(
      "### Query parameters\n\n- `dryRun` (boolean, default: `false`)"
    );
    expect(output).toContain("## Request body (required)");
    expect(output).toContain('"quantity": 2');
    expect(output).toContain("### 201\n\nOrder created.");
    expect(output).toContain("- `X-Request-Id` (string)\n  Request ID.");
    expect(output).toContain("### 400\n\nBad request.");
    expect(output).toContain("- `bearer` (HTTP bearer)");
  });
});

describe("other page types", () => {
  const operations = [
    {
      title: "Create an order",
      method: "post",
      path: "/orders",
      url: "/docs/shop/create-order.md",
      tags: ["orders"],
    },
    {
      title: "List users",
      method: "get",
      path: "/users",
      url: "/docs/shop/list-users.md",
      tags: ["users"],
    },
  ];

  it("renders schema pages", () => {
    const output = createSchemaMarkdown({
      type: "schema",
      title: "Order",
      schema: { ...orderSchema, title: "Order", example: { id: "1" } },
    } as unknown as SchemaPageMetadata);
    expect(output.startsWith("# Order\n\nSchema: `object`")).toBe(true);
    expect(output).toContain("- `orderItems[].quantity`");
    expect(output).toContain('"id": "1"');
  });

  it("renders info pages with an operation index", () => {
    const output = createInfoMarkdown(
      {
        type: "info",
        title: "Shop API",
        info: { title: "Shop API", version: "1.0.0", description: "Intro." },
        securitySchemes: { bearer: { type: "http", scheme: "bearer" } },
      } as unknown as InfoPageMetadata,
      operations
    );
    expect(output).toContain("Version: `1.0.0`");
    expect(output).toContain("- `bearer`: HTTP bearer");
    expect(output).toContain(
      "- [Create an order](/docs/shop/create-order.md): `POST /orders`"
    );
  });

  it("renders tag pages with only the tag's operations", () => {
    const output = createTagMarkdown(
      {
        type: "tag",
        title: "Orders",
        tag: { name: "orders", description: "Order operations." },
      } as unknown as TagPageMetadata,
      operations
    );
    expect(output).toContain("Order operations.");
    expect(output).toContain("[Create an order](/docs/shop/create-order.md)");
    expect(output).not.toContain("List users");
  });
});

describe("routing helpers", () => {
  it("resolves the spec URL against the site baseUrl", () => {
    expect(resolveSpecUrl(undefined, "/")).toBeUndefined();
    expect(resolveSpecUrl("/petstore.yaml", "/")).toBe("/petstore.yaml");
    expect(resolveSpecUrl("/petstore.yaml", "/docs/")).toBe(
      "/docs/petstore.yaml"
    );
    expect(resolveSpecUrl("/docs/petstore.yaml", "/docs/")).toBe(
      "/docs/petstore.yaml"
    );
    expect(resolveSpecUrl("https://example.com/spec.json", "/docs/")).toBe(
      "https://example.com/spec.json"
    );
  });

  it("links the spec from API pages", () => {
    expect(createApiMarkdown(apiItem, "/shop.yaml")).toContain(
      "OpenAPI specification: /shop.yaml"
    );
  });

  it("builds markdown URLs from permalinks", () => {
    expect(toMarkdownUrl("/docs/shop/create-order")).toBe(
      "/docs/shop/create-order.md"
    );
    expect(toMarkdownUrl("/docs/shop/create-order/")).toBe(
      "/docs/shop/create-order.md"
    );
    expect(toMarkdownUrl("/")).toBe("/index.md");
  });

  it("maps a permalink at the site baseUrl to index.md", () => {
    expect(toMarkdownUrl("/docs/", "/docs/")).toBe("/docs/index.md");
    expect(toMarkdownUrl("/docs", "/docs/")).toBe("/docs/index.md");
    expect(toMarkdownUrl("/docs/shop", "/docs/")).toBe("/docs/shop.md");
  });

  it("maps items to their generated MDX sources", () => {
    expect(
      getDocSource("/site", "docs/shop/", {
        type: "api",
        id: "create-order",
      } as any)
    ).toBe("@site/docs/shop/create-order.api.mdx");
    expect(
      getDocSource("/site", "docs/shop", { type: "schema", id: "order" } as any)
    ).toBe("@site/docs/shop/schemas/order.schema.mdx");
  });

  it("indexes docs of the matching docs plugin instance", () => {
    const docs = getDocsByPath(
      [
        { options: { id: "other" }, content: { loadedVersions: [] } },
        {
          options: { id: "default" },
          content: {
            loadedVersions: [
              {
                docs: [
                  {
                    source: "@site/docs/shop/create-order.api.mdx",
                    permalink: "/docs/shop/create-order",
                  },
                ],
              },
            ],
          },
        },
      ],
      "default"
    );
    expect(docs.get("@site/docs/shop/create-order.api.mdx")?.permalink).toBe(
      "/docs/shop/create-order"
    );
  });

  it("reads the markdown_export front matter of each doc", () => {
    const docs = getDocsByPath(
      [
        {
          options: { id: "default" },
          content: {
            loadedVersions: [
              {
                docs: [
                  {
                    source: "@site/docs/shop/create-order.api.mdx",
                    permalink: "/docs/shop/create-order",
                    frontMatter: { markdown_export: true },
                  },
                  {
                    source: "@site/docs/shop/list-orders.api.mdx",
                    permalink: "/docs/shop/list-orders",
                    frontMatter: {},
                  },
                ],
              },
            ],
          },
        },
      ],
      "default"
    );
    expect(
      docs.get("@site/docs/shop/create-order.api.mdx")?.markdownExport
    ).toBe(true);
    expect(
      docs.get("@site/docs/shop/list-orders.api.mdx")?.markdownExport
    ).toBe(false);
  });
});

describe("getMarkdownExportConfigs", () => {
  const config = {
    shop: {
      specPath: "shop.yaml",
      outputDir: "docs/shop",
      version: "2.0",
      label: "v2",
      baseUrl: "/docs/shop",
      versions: {
        "1.0": {
          specPath: "shop-1.yaml",
          outputDir: "docs/shop/1.0",
          label: "v1",
          baseUrl: "/docs/shop/1.0",
        },
      },
    },
    other: { specPath: "other.yaml", outputDir: "docs/other" },
  };
  const docsWith = (exported: string[], plain: string[] = []) =>
    new Map(
      [
        ...exported.map((s) => [s, true] as const),
        ...plain.map((s) => [s, false] as const),
      ].map(([source, markdownExport]) => [
        source,
        { source, permalink: "/x", markdownExport },
      ])
    );

  it("includes nothing when no doc has markdown_export", () => {
    const docs = docsWith([], ["@site/docs/shop/create-order.api.mdx"]);
    expect(getMarkdownExportConfigs(config, docs, "/site")).toEqual([]);
  });

  it("includes each spec or version that has exported docs", () => {
    const docs = docsWith([
      "@site/docs/shop/schemas/order.schema.mdx",
      "@site/docs/other/ping.api.mdx",
    ]);
    expect(
      getMarkdownExportConfigs(config, docs, "/site").map((c) => c.outputDir)
    ).toEqual(["docs/shop", "docs/other"]);
  });

  it("does not count a version's docs for its parent", () => {
    const docs = docsWith(["@site/docs/shop/1.0/create-order.api.mdx"]);
    const configs = getMarkdownExportConfigs(config, docs, "/site");
    expect(configs.map((c) => c.outputDir)).toEqual(["docs/shop/1.0"]);
    expect(configs[0].specPath).toBe("shop-1.yaml");
  });
});

describe("isMarkdownExportEnabled", () => {
  it("is on by default for the modern layout only", () => {
    expect(isMarkdownExportEnabled({})).toBe(false);
    expect(isMarkdownExportEnabled({}, "classic")).toBe(false);
    expect(isMarkdownExportEnabled({}, "modern")).toBe(true);
    expect(isMarkdownExportEnabled({ apiLayout: "modern" })).toBe(true);
    expect(isMarkdownExportEnabled({ apiLayout: "classic" }, "modern")).toBe(
      false
    );
  });

  it("follows markdownExport when it is set", () => {
    expect(isMarkdownExportEnabled({ markdownExport: true }, "classic")).toBe(
      true
    );
    expect(isMarkdownExportEnabled({ markdownExport: false }, "modern")).toBe(
      false
    );
    expect(
      isMarkdownExportEnabled({ markdownExport: false, apiLayout: "modern" })
    ).toBe(false);
  });
});

describe("withMarkdownExportFrontMatter", () => {
  const page = "---\nid: create-order\ntitle: Create order\n---\n\nBody\n";

  it("adds the export keys to the front matter", () => {
    expect(
      withMarkdownExportFrontMatter(page, {
        markdown_export: true,
        download_url: "/shop.yaml",
      })
    ).toBe(
      '---\nid: create-order\ntitle: Create order\nmarkdown_export: true\ndownload_url: "/shop.yaml"\n---\n\nBody\n'
    );
  });

  it("keeps keys that the template already writes", () => {
    const templated = page.replace("---\n\n", "markdown_export: true\n---\n\n");
    expect(
      withMarkdownExportFrontMatter(templated, { markdown_export: true })
    ).toBe(templated);
  });

  it("leaves the page unchanged when the export is off", () => {
    expect(withMarkdownExportFrontMatter(page, {})).toBe(page);
    expect(
      withMarkdownExportFrontMatter("Body", { markdown_export: true })
    ).toBe("Body");
  });
});
