/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

/* eslint-disable import/no-extraneous-dependencies -- Declared by this theme workspace. */

import React from "react";

import { ApiLayoutContext } from "@theme/ApiExplorer/useApiLayout";
import { createStoreWithoutState } from "@theme/ApiItem/store";
import ParamsDetails from "@theme/ParamsDetails";
import ResponseSchema from "@theme/ResponseSchema";
import StatusCodes from "@theme/StatusCodes";
import { InCallbackContext } from "@theme/utils/tabsUtils";
import { Provider } from "react-redux";

import RequestSchema from ".";

const {
  renderToString,
}: {
  renderToString: (children: React.ReactNode) => string;
} = require("react-dom/server");

const mockApiConfig: { clientOnlySchemas?: boolean } = {};
const mockCollectAnchor = jest.fn();

jest.mock(
  "@docusaurus/Translate",
  () => ({
    __esModule: true,
    default: ({ children }: { children?: React.ReactNode }) => children,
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
jest.mock("@docusaurus/useIsBrowser", () => () => false, { virtual: true });
jest.mock(
  "@docusaurus/useBrokenLinks",
  () => () => ({ collectAnchor: mockCollectAnchor, collectLink: () => {} }),
  { virtual: true }
);
jest.mock(
  "@docusaurus/useIsomorphicLayoutEffect",
  () =>
    (...args: Parameters<typeof React.useEffect>) =>
      jest.requireActual("react").useEffect(...args),
  { virtual: true }
);
jest.mock(
  "@docusaurus/theme-common",
  () => ({
    ReactContextError: Error,
    duplicates: <T>(values: T[], same: (a: T, b: T) => boolean) =>
      values.filter((v, i) => values.findIndex((o) => same(v, o)) !== i),
    useEvent: <T>(fn: T) => fn,
    useStorageSlot: () => [null, { set: () => {}, del: () => {} }],
  }),
  { virtual: true }
);
jest.mock(
  "@docusaurus/router",
  () => ({ useHistory: () => ({}), useLocation: () => ({ hash: "" }) }),
  {
    virtual: true,
  }
);
jest.mock(
  "@docusaurus/useDocusaurusContext",
  () => () => ({ siteConfig: { themeConfig: { api: mockApiConfig } } }),
  { virtual: true }
);
jest.mock(
  "@docusaurus/BrowserOnly",
  () =>
    ({ fallback }: { fallback?: React.ReactNode }) =>
      fallback ?? null,
  { virtual: true }
);
jest.mock("@theme/ApiExplorer/useApiLayout", () => {
  const ApiLayoutContext = jest.requireActual("react").createContext("classic");
  return {
    __esModule: true,
    ApiLayoutContext,
    default: function useApiLayout() {
      return jest.requireActual("react").useContext(ApiLayoutContext);
    },
  };
});
jest.mock("@theme/Markdown", () => ({
  __esModule: true,
  default: ({ children }: { children?: React.ReactNode }) =>
    React.createElement("div", null, children),
}));

const pet = {
  type: "object" as const,
  required: ["name"],
  properties: {
    name: { type: "string" as const, description: "Pet name" },
    category: {
      type: "object" as const,
      properties: { label: { type: "string" as const } },
    },
    photoUrls: { type: "array" as const, items: { type: "string" as const } },
  },
};

function serverMarkup(
  element: React.ReactElement,
  layout: "classic" | "modern"
): string {
  const store = createStoreWithoutState(
    {
      accept: { value: "application/json", options: ["application/json"] },
      contentType: {
        value: "application/json",
        options: ["application/json", "application/xml"],
      },
    },
    []
  );
  return renderToString(
    React.createElement(Provider, {
      store,
      children: React.createElement(
        ApiLayoutContext.Provider,
        { value: layout },
        element
      ),
    })
  );
}

describe.each(["classic", "modern"] as const)(
  "server rendering (%s layout)",
  (layout) => {
    it("renders parameters into the HTML", () => {
      expect(
        serverMarkup(
          React.createElement(ParamsDetails, {
            parameters: [
              {
                name: "petId",
                in: "path",
                required: true,
                schema: { type: "integer" },
              },
            ],
          }),
          layout
        )
      ).toContain("petId");
    });

    it("renders request body fields into the HTML", () => {
      expect(
        serverMarkup(
          React.createElement(RequestSchema, {
            title: "Body",
            body: {
              content: {
                "application/json": { schema: pet },
                "application/xml": { schema: pet },
              },
            },
          }),
          layout
        )
      ).toContain("photoUrls");
    });

    it("renders response fields into the HTML", () => {
      expect(
        serverMarkup(
          React.createElement(ResponseSchema, {
            title: "Schema",
            body: { content: { "application/json": { schema: pet } } },
          }),
          layout
        )
      ).toContain("photoUrls");
    });

    it("does not throw on a duplicate tab value or an empty example", () => {
      const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
      expect(() =>
        serverMarkup(
          React.createElement(ResponseSchema, {
            title: "Schema",
            body: {
              content: {
                "application/json": {
                  schema: pet,
                  examples: {
                    Schema: { value: { name: "Rex" } },
                    Empty: null,
                  } as any,
                },
              },
            },
          }),
          layout
        )
      ).not.toThrow();
      warn.mockRestore();
    });

    it("does not throw when no media type has a schema", () => {
      expect(() =>
        serverMarkup(
          React.createElement(RequestSchema, {
            title: "Body",
            body: {
              content: { "application/octet-stream": {}, "image/png": {} },
            },
          }),
          layout
        )
      ).not.toThrow();
    });
  }
);

describe("clientOnlySchemas", () => {
  afterEach(() => {
    delete mockApiConfig.clientOnlySchemas;
  });

  it.each(["classic", "modern"] as const)(
    "renders only the loading skeletons on the server (%s layout)",
    (layout) => {
      mockApiConfig.clientOnlySchemas = true;
      const markup = [
        serverMarkup(
          React.createElement(ParamsDetails, {
            parameters: [{ name: "petId", in: "path", schema: {} }],
          }),
          layout
        ),
        serverMarkup(
          React.createElement(RequestSchema, {
            title: "Body",
            body: { content: { "application/json": { schema: pet } } },
          }),
          layout
        ),
        serverMarkup(
          React.createElement(ResponseSchema, {
            title: "Schema",
            body: { content: { "application/json": { schema: pet } } },
          }),
          layout
        ),
      ].join("");
      expect(markup).not.toContain("petId");
      expect(markup).not.toContain("photoUrls");
      expect(markup.match(/openapi-skeleton/g)).toHaveLength(3);
    }
  );
});

describe.each(["classic", "modern"] as const)(
  "field anchors (%s layout)",
  (layout) => {
    it("gives parameters a param-<in>-<name> id and link", () => {
      const view = serverMarkup(
        React.createElement(ParamsDetails, {
          parameters: [{ name: "petId", in: "path", schema: {} }],
        }),
        layout
      );
      expect(view).toContain('id="param-path-petId"');
      expect(view).toContain('href="#param-path-petId"');
    });

    it("gives request fields a request-<path> id", () => {
      const view = serverMarkup(
        React.createElement(RequestSchema, {
          title: "Body",
          body: { content: { "application/json": { schema: pet } } },
        }),
        layout
      );
      expect(view).toContain('id="request-name"');
      expect(view).toContain('id="request-category"');
      expect(view).toContain('id="request-category.label"');
    });

    it("gives response fields a response-<code>-<path> id", () => {
      const view = serverMarkup(
        React.createElement(StatusCodes, {
          id: "responses",
          label: "Responses",
          responses: {
            "200": {
              description: "OK",
              content: { "application/json": { schema: pet } },
            },
          },
        }),
        layout
      );
      expect(view).toContain('id="response-200-name"');
      expect(view).toContain('id="response-200-category.label"');
      expect(mockCollectAnchor).toHaveBeenCalledWith(
        "response-200-category.label"
      );
    });

    it("names discriminator fields by mapping and gives a primitive body no id", () => {
      const view = serverMarkup(
        React.createElement(RequestSchema, {
          title: "Body",
          body: {
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  discriminator: {
                    propertyName: "kind",
                    mapping: {
                      a: {
                        type: "object",
                        properties: { shared: { type: "string" } },
                      },
                      b: {
                        type: "object",
                        properties: { shared: { type: "string" } },
                      },
                    } as any,
                  },
                  properties: { kind: { type: "string" } },
                },
              },
            },
          },
        }),
        layout
      );
      expect(view).toContain('id="request-kind"');
      expect(view).toContain('id="request-a.shared"');
      expect(view).toContain('id="request-b.shared"');
      expect(
        serverMarkup(
          React.createElement(RequestSchema, {
            title: "Body",
            body: {
              content: { "text/plain": { schema: { type: "string" } } },
            },
          }),
          layout
        )
      ).not.toContain('id="request-string"');
    });

    it("keeps % out of ids and anchors names with *", () => {
      const view = serverMarkup(
        React.createElement(RequestSchema, {
          title: "Body",
          body: {
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    "discount%": { type: "number" },
                    "fields*": {
                      type: "object",
                      properties: { name: { type: "string" } },
                    },
                  },
                },
              },
            },
          },
        }),
        layout
      );
      expect(view).toContain('id="request-discount_"');
      expect(view).toContain('id="request-fields*"');
      expect(view).toContain('id="request-fields*.name"');
    });

    it("gives callback fields no id", () => {
      const view = serverMarkup(
        React.createElement(
          InCallbackContext.Provider,
          { value: true },
          React.createElement(RequestSchema, {
            title: "Body",
            body: { content: { "application/json": { schema: pet } } },
          })
        ),
        layout
      );
      expect(view).toContain("photoUrls");
      expect(view).not.toContain('id="request-');
    });
  }
);

describe("discriminator hosts", () => {
  const body = (schema: any) =>
    serverMarkup(
      React.createElement(RequestSchema, {
        title: "Body",
        body: { content: { "application/json": { schema } } },
      }),
      "classic"
    );
  const ids = (view: string) =>
    [...view.matchAll(/id="(request-[^"]+)"/g)].map((match) => match[1]);
  const row = (view: string, id: string) => {
    const start = view.indexOf(`id="${id}"`);
    const next = view.indexOf('id="request-', start + 1);
    return view.slice(start, next === -1 ? undefined : next);
  };
  const variant = (
    tag: string,
    extra: Record<string, any>,
    required: string[]
  ) => ({
    type: "object",
    properties: { kind: { type: "string", enum: [tag] }, ...extra },
    required,
  });

  it("shows the fields of every allOf member one time (#1750)", () => {
    const a = variant("a", { propA: { type: "string" } }, ["kind"]);
    const b = variant("b", { propB: { type: "integer" } }, ["kind"]);
    const view = body({
      type: "object",
      discriminator: { propertyName: "kind", mapping: { a, b } },
      properties: { kind: { type: "string" }, rootProp: { type: "integer" } },
      required: ["rootProp"],
      allOf: [
        { oneOf: [a, b] },
        {
          type: "object",
          properties: { sharedProp: { type: "string" } },
          required: ["sharedProp"],
        },
      ],
    });
    expect(ids(view)).toEqual([
      "request-sharedProp",
      "request-kind",
      "request-a.propA",
      "request-b.propB",
      "request-rootProp",
    ]);
    expect(row(view, "request-sharedProp")).toContain("required");
    expect(row(view, "request-rootProp")).toContain("required");
    expect(row(view, "request-kind")).toContain("required");
  });

  it("does not repeat base fields that the variants inherit", () => {
    const base = {
      type: "object",
      properties: { id: { type: "string" }, kind: { type: "string" } },
    };
    const a = { allOf: [base, { properties: { propA: { type: "string" } } }] };
    const b = { allOf: [base, { properties: { propB: { type: "string" } } }] };
    const view = body({
      discriminator: { propertyName: "kind", mapping: { a, b } },
      allOf: [base, { oneOf: [a, b] }],
    });
    expect(ids(view)).toEqual([
      "request-id",
      "request-kind",
      "request-a.propA",
      "request-b.propB",
    ]);
  });

  it("infers the variants without a mapping and does not change the spec", () => {
    const discriminator = { propertyName: "kind" };
    const a = { title: "A", ...variant("a", { a: { type: "string" } }, []) };
    const b = { title: "B", ...variant("b", { b: { type: "string" } }, []) };
    const view = body({
      type: "object",
      discriminator,
      properties: { kind: { type: "string" }, shared: { type: "string" } },
      oneOf: [a, b],
    });
    expect(ids(view)).toEqual([
      "request-kind",
      "request-A.a",
      "request-B.b",
      "request-shared",
    ]);
    expect(discriminator).toEqual({ propertyName: "kind" });
    expect(a.properties.kind).toBeDefined();
  });

  it("does not make a host field required because one variant requires it", () => {
    const a = variant("a", { shared: { type: "string" } }, ["kind", "shared"]);
    const b = variant("b", {}, []);
    const view = body({
      type: "object",
      discriminator: { propertyName: "kind", mapping: { a, b } },
      properties: { kind: { type: "string" }, shared: { type: "string" } },
      oneOf: [a, b],
    });
    expect(row(view, "request-shared")).not.toContain("required");
    expect(row(view, "request-kind")).not.toContain("required");
  });

  it("shows no body for a variant that adds no fields", () => {
    const a = { type: "object", description: "Only the base fields." };
    const view = body({
      type: "object",
      discriminator: { propertyName: "kind", mapping: { a } },
      properties: { kind: { type: "string" } },
      oneOf: [a],
    });
    expect(view).toContain("Only the base fields.");
    expect(view).not.toContain(">object<");
  });

  it("does not repeat shared fields in array items with a discriminator", () => {
    const a = variant("a", { id: { type: "string" }, propA: {} }, []);
    const b = variant("b", { id: { type: "string" }, propB: {} }, []);
    const view = body({
      type: "array",
      items: {
        type: "object",
        discriminator: { propertyName: "kind", mapping: { a, b } },
        properties: { kind: { type: "string" }, id: { type: "string" } },
      },
    });
    expect(ids(view).filter((id) => id.endsWith(".id"))).toEqual([]);
    expect(ids(view).some((id) => id.endsWith("a.propA"))).toBe(true);
  });

  it("makes a host field required when every variant requires it", () => {
    const a = variant("a", { name: { type: "string" } }, ["kind", "name"]);
    const b = variant("b", { name: { type: "string" } }, ["kind", "name"]);
    const view = body({
      type: "object",
      discriminator: { propertyName: "kind", mapping: { a, b } },
      properties: { kind: { type: "string" }, name: { type: "string" } },
      oneOf: [a, b],
    });
    expect(row(view, "request-name")).toContain("required");
  });

  it("keeps a shared field that a variant defines differently", () => {
    const a = variant("a", { value: { type: "integer" } }, []);
    const b = variant("b", { value: { type: "string" } }, []);
    const view = body({
      type: "object",
      discriminator: { propertyName: "kind", mapping: { a, b } },
      properties: { kind: { type: "string" }, value: {} },
      oneOf: [a, b],
    });
    expect(ids(view)).toEqual([
      "request-kind",
      "request-a.value",
      "request-b.value",
      "request-value",
    ]);
  });

  it("shows no body for a variant whose only extra is additionalProperties: false", () => {
    const a = {
      ...variant("a", { id: { type: "string" } }, []),
      additionalProperties: false,
    };
    const view = body({
      type: "object",
      discriminator: { propertyName: "kind", mapping: { a } },
      properties: { kind: { type: "string" }, id: { type: "string" } },
      oneOf: [a],
    });
    expect(view).not.toContain(">object<");
  });

  it("names the discriminator type from the variants when the host lacks it", () => {
    const a = variant("a", {}, []);
    const view = body({
      type: "object",
      discriminator: { propertyName: "kind", mapping: { a } },
      properties: { id: { type: "string" } },
    });
    expect(row(view, "request-kind")).toContain("string");
  });

  it("shows the description of the discriminator field and of each variant", () => {
    const base = { type: "object", properties: { kind: { type: "string" } } };
    const dog = {
      description: "A dog",
      allOf: [base, { properties: { bark: {} } }],
    };
    const view = body({
      type: "object",
      description: "A pet",
      discriminator: { propertyName: "kind", mapping: { dog } },
      properties: { kind: { type: "string", description: "Kind of pet" } },
    });
    expect(row(view, "request-kind")).toContain("Kind of pet");
    expect(row(view, "request-kind")).not.toContain("A pet");
    expect(view.match(/A dog/g)).toHaveLength(1);
  });

  it("does not show the host description in variant tabs", () => {
    const cat = {
      allOf: [
        { description: "A pet", properties: { kind: { type: "string" } } },
        { properties: { meow: { type: "string" } } },
      ],
    };
    const view = body({
      type: "object",
      description: "A pet",
      discriminator: { propertyName: "kind", mapping: { cat } },
      properties: { kind: { type: "string" } },
    });
    expect(row(view, "request-kind")).not.toContain("A pet");
    expect(ids(view)).toContain("request-cat.meow");
  });

  it("treats a shared field as the same however it is written", () => {
    const person = { type: "object", properties: { name: { type: "string" } } };
    const owner = { allOf: [person], description: "Owner" };
    const cat = {
      allOf: [
        {
          properties: {
            owner,
            friend: "circular(Pet)",
            parent: "circular()",
          },
        },
        { properties: { meow: { type: "string" } } },
      ],
    };
    const view = body({
      type: "object",
      discriminator: { propertyName: "kind", mapping: { cat } },
      properties: {
        kind: { type: "string" },
        owner,
        friend: "circular(Pet)",
        parent: "circular()",
      },
    });
    expect(ids(view).filter((id) => id.startsWith("request-cat."))).toEqual([
      "request-cat.parent",
      "request-cat.meow",
    ]);
  });

  it("keeps the body of primitive and open variants", () => {
    const view = body({
      type: "object",
      discriminator: {
        propertyName: "kind",
        mapping: {
          code: { type: "string", enum: ["CODE_X"] },
          open: { type: "object", additionalProperties: true },
        },
      },
      properties: { kind: { type: "string" } },
    });
    expect(view).toContain("CODE_X");
    expect(view).toContain("property name*");
  });

  it("does not require a field that a circular variant may not have", () => {
    const cat = variant("cat", { name: { type: "string" } }, ["kind", "name"]);
    const view = body({
      type: "object",
      discriminator: {
        propertyName: "kind",
        mapping: { cat, dog: "circular(Dog)" },
      },
      properties: { kind: { type: "string" }, name: { type: "string" } },
    });
    expect(row(view, "request-name")).not.toContain("required");
  });

  it("shows no qualifier for a discriminator without variants", () => {
    const view = body({
      type: "object",
      discriminator: { propertyName: "kind" },
      properties: { kind: { type: "string" } },
    });
    expect(row(view, "request-kind")).not.toContain("Possible values");
  });

  it("keeps the tabs of an anyOf member with its own variants", () => {
    const cat = { title: "Cat", ...variant("cat", { meow: {} }, []) };
    const dog = { title: "Dog", ...variant("dog", { bark: {} }, []) };
    const pet = {
      title: "Pet",
      type: "object",
      discriminator: { propertyName: "kind" },
      properties: { kind: { type: "string" }, name: { type: "string" } },
      oneOf: [cat, dog],
    };
    const view = body({ anyOf: [pet, { title: "None", type: "object" }] });
    expect(view).toContain("anyOf");
    expect(ids(view)).toContain("request-Cat.meow");
    expect(ids(view)).toContain("request-Dog.bark");
  });

  it("keeps a shared field in the tab of the one variant that requires it", () => {
    const a = variant("a", { shared: { type: "string" } }, ["shared"]);
    const b = variant("b", { shared: { type: "string" } }, []);
    const view = body({
      type: "object",
      discriminator: { propertyName: "kind", mapping: { a, b } },
      properties: { kind: { type: "string" }, shared: { type: "string" } },
      oneOf: [a, b],
    });
    expect(ids(view)).toContain("request-a.shared");
    expect(ids(view)).not.toContain("request-b.shared");
    expect(row(view, "request-a.shared")).toContain("required");
  });

  it("keeps host fields that the allOf merge drops", () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const a = variant("a", {}, []);
    const view = body({
      type: "object",
      discriminator: { propertyName: "kind", mapping: { a } },
      properties: { kind: { type: "string" }, size: { type: "string" } },
      allOf: [{ properties: { size: { type: "integer" } } }, { oneOf: [a] }],
    });
    warn.mockRestore();
    expect(ids(view)).toContain("request-size");
  });

  it("fills the discriminator row from the variants' definition", () => {
    const a = variant("a", {}, []);
    (a.properties.kind as any).description = "Use a for A";
    const view = body({
      type: "object",
      discriminator: { propertyName: "kind", mapping: { a } },
      properties: { kind: { type: "string" } },
    });
    expect(row(view, "request-kind")).toContain("Use a for A");
  });

  it("does not treat different fields that cannot be merged as the same", () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const a = variant(
      "a",
      { x: { allOf: [{ type: "boolean" }, { type: "number" }] } },
      []
    );
    const view = body({
      type: "object",
      discriminator: { propertyName: "kind", mapping: { a } },
      properties: {
        kind: { type: "string" },
        x: { allOf: [{ type: "string" }, { type: "integer" }] },
      },
    });
    warn.mockRestore();
    expect(ids(view)).toContain("request-a.x");
  });

  it("hides a read-only host in a request", () => {
    const a = variant("a", {}, []);
    const view = body({
      discriminator: { propertyName: "kind", mapping: { a } },
      allOf: [
        { readOnly: true, properties: { kind: { type: "string" } } },
        { oneOf: [a] },
      ],
    });
    expect(ids(view)).toEqual([]);
  });
});

describe("union members with a const", () => {
  const body = (schema: any) =>
    serverMarkup(
      React.createElement(RequestSchema, {
        title: "Body",
        body: { content: { "application/json": { schema } } },
      }),
      "classic"
    );
  const constants = (view: string) =>
    [
      ...view.matchAll(
        /Constant value:(?:<!-- -->)? <\/strong><span><code>([^<]*)<\/code>/g
      ),
    ].map((match) => match[1]);

  it.each([
    [0, "0"],
    [false, "false"],
    ["", "&quot;&quot;"],
    [null, "null"],
  ])("shows a member with the const %p", (value, text) => {
    const view = body({ oneOf: [{ const: value }, { type: "string" }] });
    expect(constants(view)).toEqual([text]);
  });

  it("shows an empty string const and default as quotes", () => {
    const schema = { type: "string", const: "", default: "" };
    const views = [
      body({ type: "object", properties: { suffix: schema } }),
      serverMarkup(
        React.createElement(ParamsDetails, {
          parameters: [{ name: "suffix", in: "query", schema }],
        }),
        "classic"
      ),
    ];
    for (const view of views) {
      expect(view).not.toContain("<code></code>");
      expect(view.split("<code>&quot;&quot;</code>").length - 1).toBe(2);
    }
  });

  it("shows an empty string enum value as quotes", () => {
    const view = body({
      type: "object",
      properties: { suffix: { type: "string", enum: ["", "x"] } },
    });
    expect(view).toContain("[`&quot;&quot;`, `x`]");
  });

  it("shows an object member with a const one time", () => {
    const view = body({
      oneOf: [{ type: "object", const: { a: 1 } }, { type: "string" }],
    });
    expect(constants(view)).toEqual(["{&quot;a&quot;:1}"]);
  });
});

describe("discriminators in oneOf members", () => {
  const body = (schema: any) =>
    serverMarkup(
      React.createElement(RequestSchema, {
        title: "Body",
        body: { content: { "application/json": { schema } } },
      }),
      "classic"
    );
  const tabs = (view: string) =>
    [...view.matchAll(/role="tab"[^>]*>(?:<[^>]+>)*([^<]+)/g)]
      .map((match) => match[1])
      .filter(
        (label) =>
          !["application/json", "Body", "Example (auto)"].includes(label)
      );
  const secret = (name: string, field: string) => ({
    title: `${name}Secret`,
    type: "object",
    required: ["store", field],
    properties: { store: { type: "string", const: name }, [field]: {} },
  });
  const vault = secret("VAULT", "path");
  const aws = secret("AWS", "arn");
  const stored = {
    title: "StoredSecret",
    type: "object",
    required: ["store"],
    properties: { store: { type: "string", enum: ["VAULT", "AWS"] } },
    oneOf: [vault, aws],
    discriminator: {
      propertyName: "store",
      mapping: { VAULT: vault, AWS: aws },
    },
  };

  it("keeps every member when one member has a discriminator (#1762)", () => {
    const view = body({ oneOf: [{ type: "string" }, stored] });
    expect(view).toContain("oneOf");
    expect(tabs(view)).toEqual(["string", "StoredSecret"]);
  });

  it("shows the member's own discriminator in its tab", () => {
    const view = body({ oneOf: [stored, { type: "string" }] });
    expect(tabs(view)).toEqual(["StoredSecret", "string", "VAULT", "AWS"]);
  });

  const subtype = (title: string, field: string, mapping?: any) => ({
    title,
    allOf: [
      {
        type: "object",
        discriminator: { propertyName: "kind", ...(mapping && { mapping }) },
        properties: { kind: { type: "string" }, name: { type: "string" } },
      },
      { properties: { [field]: { type: "string" } } },
    ],
  });

  it("shows subtypes as members that keep the base discriminator, as Redoc does", () => {
    const cat = subtype("Cat", "meow", {
      cat: "circular(Cat)",
      dog: {
        title: "Dog",
        allOf: ["circular(Base)", { properties: { bark: {} } }],
      },
      lizard: { title: "Lizard" },
    });
    const dog = subtype("Dog", "bark", {
      cat: { title: "Cat", properties: { meow: {} } },
      dog: "circular(Dog)",
      lizard: { title: "Lizard" },
    });
    const view = body({ oneOf: [cat, dog, { type: "null" }] });
    expect(view).toContain("oneOf");
    expect(tabs(view)).toEqual(["Cat", "Dog", "null", "cat", "dog", "lizard"]);
    expect(view).toContain('id="request-name"');
    expect(view).toContain("circular(Cat)");
  });

  it("lists the mapping of a member that has no properties", () => {
    const a = { title: "A", properties: { a: { type: "string" } } };
    const b = { title: "B", properties: { b: { type: "string" } } };
    const mapped = (type?: any) => ({
      ...(type && { type }),
      discriminator: { propertyName: "kind", mapping: { a, b } },
    });
    for (const type of ["object", undefined]) {
      const view = body({ oneOf: [mapped(type), { type: "string" }] });
      expect(tabs(view).slice(-2)).toEqual(["a", "b"]);
    }
    const nullable = body({
      oneOf: [
        {
          ...mapped(["object", "null"]),
          properties: { kind: { type: "string" } },
        },
        { type: "string" },
      ],
    });
    expect(tabs(nullable).slice(-2)).toEqual(["a", "b"]);
  });

  it("keeps the tabs of a member that wraps a polymorphic schema", () => {
    const cat = { title: "Cat", properties: { meow: {} } };
    const dog = { title: "Dog", properties: { bark: {} } };
    const pet = {
      title: "Pet",
      type: "object",
      properties: { petType: { type: "string" } },
      oneOf: [cat, dog],
      discriminator: { propertyName: "petType", mapping: { cat, dog } },
    };
    const view = body({
      oneOf: [{ allOf: [pet], description: "A pet" }, { type: "null" }],
    });
    expect(tabs(view)).toEqual(["object", "null", "cat", "dog"]);
  });

  it("does not add a PROP tab for a null member without a mapping", () => {
    const view = body({
      oneOf: [subtype("Cat", "meow"), subtype("Dog", "bark"), { type: "null" }],
    });
    expect(tabs(view)).toEqual(["Cat", "Dog", "null"]);
  });

  it("keeps a recursive union member that the loader cut", () => {
    const view = body({ oneOf: [subtype("Cat", "meow"), "circular(Dog)"] });
    expect(view).toContain("oneOf");
    expect(view).toContain('id="request-meow"');
  });

  it("shows a member that the loader cut to a circular marker", () => {
    const view = body({ oneOf: ["circular(Dog)", subtype("Cat", "meow")] });
    expect(tabs(view).slice(0, 2)).toEqual(["Dog", "Cat"]);
    expect(view).toContain("circular(Dog)");
  });

  it("keeps the type of a primitive member with a discriminator", () => {
    const a = { title: "A", properties: { a: {} } };
    const view = body({
      oneOf: [
        {
          type: "string",
          enum: ["CODE_X"],
          discriminator: { propertyName: "kind", mapping: { a } },
        },
        { type: "integer" },
      ],
    });
    expect(view).toContain("CODE_X");
    expect(view).not.toContain("openapi-discriminator__item");
  });

  it("keeps the other content of a member with a discriminator", () => {
    const a = { title: "A", properties: { a: {} } };
    const view = body({
      oneOf: [
        {
          title: "M",
          type: "object",
          readOnly: true,
          properties: { kind: { type: "string" }, foo: { type: "string" } },
          additionalProperties: { type: "integer" },
          discriminator: { propertyName: "kind", mapping: { a } },
        },
        { type: "string" },
      ],
    });
    expect(view).toContain('id="request-foo"');
    expect(view).toContain("property name*");
  });

  it("lists the mapping of a member that is a map", () => {
    const a = { title: "A", properties: { a: {} } };
    const b = { title: "B", properties: { b: {} } };
    const view = body({
      oneOf: [
        {
          type: "object",
          additionalProperties: { type: "integer" },
          discriminator: { propertyName: "kind", mapping: { a, b } },
        },
        { type: "string" },
      ],
    });
    expect(tabs(view).slice(-2)).toEqual(["a", "b"]);
    expect(view).toContain("property name*");
  });

  it("shows the fields of a member with a type list and a discriminator", () => {
    const view = body({
      oneOf: [
        {
          type: ["object", "null"],
          discriminator: { propertyName: "kind" },
          properties: { kind: { type: "string" }, size: { type: "integer" } },
        },
        { type: "string" },
      ],
    });
    expect(view).toContain('id="request-size"');
  });

  it("shows an object member with a const and a mapping one time", () => {
    const a = { title: "A", properties: { a: {} } };
    const view = body({
      oneOf: [
        {
          type: "object",
          const: { kind: "fixed" },
          discriminator: { propertyName: "kind", mapping: { a } },
        },
        { type: "string" },
      ],
    });
    expect(view).not.toContain("openapi-discriminator__item");
  });

  it("shows an enum of an object variant in a discriminator tab", () => {
    const view = body({
      type: "object",
      discriminator: {
        propertyName: "kind",
        mapping: {
          a: { type: "object", enum: ["SENTINEL_A"] },
          b: { title: "B", properties: { b: {} } },
        },
      },
      properties: { kind: { type: "string" } },
    });
    expect(view).toContain("SENTINEL_A");
  });

  it("keeps an enum-only member with a discriminator primitive", () => {
    const a = { title: "A", properties: { a: {} } };
    const view = body({
      oneOf: [
        {
          enum: ["X1"],
          discriminator: { propertyName: "kind", mapping: { a } },
        },
        { type: "integer" },
      ],
    });
    expect(view).toContain("X1");
    expect(view).not.toContain("openapi-discriminator__item");
  });

  it("renders a member with allOf and oneOf one time", () => {
    const member = {
      title: "M",
      allOf: [{ properties: { x: { type: "string" } } }],
      oneOf: [
        { title: "A", properties: { a: {} } },
        { title: "B", properties: { b: {} } },
      ],
    };
    const view = body({ oneOf: [member, { type: "string" }] });
    expect(view.match(/id="request-x"/g)).toHaveLength(1);
  });

  it("keeps separate polymorphic members apart", () => {
    const polymorphic = (title: string, a: string, b: string) => ({
      title,
      type: "object",
      discriminator: { propertyName: "type" },
      properties: { type: { type: "string" } },
      oneOf: [
        { title: a, properties: { [a.toLowerCase()]: {} } },
        { title: b, properties: { [b.toLowerCase()]: {} } },
      ],
    });
    const view = body({
      oneOf: [
        polymorphic("Shape", "Circle", "Square"),
        polymorphic("Animal", "Cat", "Dog"),
      ],
    });
    expect(view).toContain("oneOf");
    expect(tabs(view).slice(0, 2)).toEqual(["Shape", "Animal"]);
    expect(view).not.toContain("[`Shape`, `Animal`]");
  });
});

describe("discriminators next to oneOf choices", () => {
  const body = (schema: any) =>
    serverMarkup(
      React.createElement(RequestSchema, {
        title: "Body",
        body: { content: { "application/json": { schema } } },
      }),
      "classic"
    );
  const tabs = (view: string) =>
    [...view.matchAll(/role="tab"[^>]*>(?:<[^>]+>)*([^<]+)/g)]
      .map((match) => match[1])
      .filter(
        (label) =>
          !["application/json", "Body", "Example (auto)"].includes(label)
      );
  const option = (title: string, field: string) => ({
    title,
    properties: { [field]: { type: "string" } },
  });
  const cat = { title: "Cat", properties: { kind: {}, meow: {} } };
  const dog = { title: "Dog", properties: { kind: {}, bark: {} } };
  const host = (allOf: any[], mapping?: any) => ({
    type: "object",
    discriminator: { propertyName: "kind", ...(mapping && { mapping }) },
    properties: { kind: { type: "string" } },
    allOf,
  });
  const payment = { oneOf: [option("Card", "number"), option("Bank", "iban")] };
  const contact = {
    oneOf: [option("Email", "email"), option("Phone", "phone")],
  };

  it("keeps every oneOf group of the allOf", () => {
    const view = body(host([payment, contact], { cat, dog }));
    expect(tabs(view)).toEqual([
      "Card",
      "Bank",
      "Email",
      "Phone",
      "cat",
      "dog",
    ]);
    expect(view).toContain('id="request-number"');
    expect(view).toContain('id="request-email"');
  });

  it("keeps a oneOf group that is not the discriminator variants", () => {
    const view = body(host([payment], { cat, dog }));
    expect(tabs(view)).toEqual(["Card", "Bank", "cat", "dog"]);
  });

  it("keeps a oneOf next to the base of a subtype", () => {
    const base = {
      type: "object",
      discriminator: { propertyName: "kind", mapping: { cat, dog } },
      properties: { kind: { type: "string" } },
    };
    const view = body({ allOf: [base, payment] });
    expect(tabs(view)).toEqual(["Card", "Bank", "cat", "dog"]);
  });

  it("does not repeat a oneOf that lists the mapped schemas", () => {
    const view = body(host([{ oneOf: [cat, dog] }], { cat, dog }));
    expect(tabs(view)).toEqual(["cat", "dog"]);
  });

  it("does not repeat a oneOf that lists mapped schemas and others", () => {
    const other = option("Other", "other");
    const view = body(host([{ oneOf: [cat, dog, other] }], { cat, dog }));
    expect(tabs(view)).toEqual(["cat", "dog"]);
  });

  it("matches a mapping by schema name", () => {
    const view = body(
      host([{ oneOf: [cat, dog] }], { cat: "Cat", dog: "Dog" })
    );
    expect(tabs(view)).not.toContain("Cat");
  });

  it("uses the oneOf that defines the property when there is no mapping", () => {
    const view = body(host([payment, { oneOf: [cat, dog] }]));
    expect(tabs(view)).toEqual(["Card", "Bank", "Cat", "Dog"]);
  });

  it("keeps a oneOf apart from a base that has its own variants", () => {
    const base = {
      type: "object",
      discriminator: { propertyName: "kind" },
      properties: { kind: { type: "string" } },
      oneOf: [cat, dog],
    };
    const view = body({ allOf: [base, payment] });
    expect(tabs(view)).toEqual(["Card", "Bank", "Cat", "Dog"]);
  });

  const base = {
    type: "object",
    discriminator: { propertyName: "kind", mapping: { cat, dog } },
    properties: { kind: { type: "string" } },
  };

  it("keeps a group of constraints in the merge", () => {
    const view = body({
      allOf: [base, { anyOf: [{ required: ["kind"] }, { required: ["id"] }] }],
    });
    expect(tabs(view)).toEqual(["cat", "dog"]);
  });

  it("does not repeat wrapped variants without a title", () => {
    const view = body({
      allOf: [base, { oneOf: [{ allOf: [cat] }, { allOf: [dog] }] }],
    });
    expect(tabs(view)).toEqual(["cat", "dog"]);
  });

  it("keeps a oneOf group of a property and of array items", () => {
    const pet = { allOf: [base, payment] };
    for (const schema of [
      { type: "object", properties: { pet } },
      { type: "array", items: pet },
    ]) {
      expect(tabs(body(schema))).toEqual(["Card", "Bank", "cat", "dog"]);
    }
  });

  it("keeps the description of a property with a oneOf group", () => {
    const pet = { allOf: [{ ...base, description: "BASE DESC" }, payment] };
    const view = body({ type: "object", properties: { pet } });
    expect(view).toContain("BASE DESC");
    expect(tabs(view)).toEqual(["Card", "Bank", "cat", "dog"]);
  });

  it("keeps each oneOf group of a property without a discriminator", () => {
    const p = {
      allOf: [{ properties: { id: { type: "string" } } }, payment, contact],
    };
    const view = body({ type: "object", properties: { p } });
    expect(tabs(view)).toEqual(["Card", "Bank", "Email", "Phone"]);
    expect(view).toContain('id="request-p.id"');
  });

  it("hides read-only array items with a oneOf group", () => {
    const view = body({
      type: "array",
      items: { readOnly: true, allOf: [base, payment] },
    });
    expect(tabs(view)).toEqual([]);
    expect(view).not.toContain("openapi-schema__array-bracket");
  });

  it("keeps a group whose options share the discriminator property", () => {
    const named = (title: string, field: string) => ({
      title,
      properties: { type: { type: "string" }, [field]: { type: "string" } },
    });
    const view = body({
      type: "object",
      discriminator: {
        propertyName: "type",
        mapping: { card: named("CardPayment", "number") },
      },
      properties: { type: { type: "string" } },
      allOf: [{ oneOf: [named("Email", "address"), named("Phone", "phone")] }],
    });
    expect(tabs(view)).toEqual(["Email", "Phone", "card"]);
  });

  it("keeps the top-level discriminator and required list of a property", () => {
    const pet = {
      required: ["kind", "id"],
      discriminator: { propertyName: "kind", mapping: { cat, dog } },
      allOf: [
        { properties: { kind: { type: "string" }, id: { type: "string" } } },
        payment,
      ],
    };
    const view = body({ type: "object", properties: { pet } });
    expect(tabs(view)).toEqual(["Card", "Bank", "cat", "dog"]);
    expect(view.split("openapi-schema__required").length - 1).toBe(2);
  });

  it("keeps the additional properties of items with oneOf groups", () => {
    const view = body({
      type: "array",
      items: {
        allOf: [
          payment,
          contact,
          { additionalProperties: { type: "integer" } },
        ],
      },
    });
    expect(view).toContain("property name*");
  });

  it("keeps the items qualifier of an array property with oneOf groups", () => {
    const p = {
      allOf: [
        { type: "array", items: { type: "string", enum: ["a", "b"] } },
        payment,
        contact,
      ],
    };
    const view = body({ type: "object", properties: { p } });
    expect(view.split("[`a`, `b`]").length - 1).toBe(2);
  });

  it("uses a single oneOf as the variants when there is no mapping", () => {
    const view = body(host([{ oneOf: [cat, dog] }]));
    expect(tabs(view)).toEqual(["Cat", "Dog"]);
  });
});

describe("collapsible schema nodes", () => {
  const body = (schema: any) =>
    serverMarkup(
      React.createElement(RequestSchema, {
        title: "Body",
        body: { content: { "application/json": { schema } } },
      }),
      "classic"
    );
  const text = (html: string) =>
    html
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  const childDetails = (view: string) =>
    [
      ...view.matchAll(
        /(<details[^>]*openapi-schema__children[^>]*>)\s*<summary[^>]*>([\s\S]*?)<\/summary>/g
      ),
    ].map(([, tag, summary]) => ({ tag, summary: text(summary) }));
  const object = (properties: any, extra: any = {}) => ({
    type: "object",
    properties,
    ...extra,
  });

  it("shows the description of a collapsed node outside its details", () => {
    const view = body(
      object({
        pet: object(
          { a: { type: "string" }, b: { type: "string" } },
          { description: "PET DESCRIPTION", minProperties: 1 }
        ),
      })
    );
    const [details] = childDetails(view);
    const start = view.indexOf(details.tag);
    expect(view.indexOf("PET DESCRIPTION")).toBeLessThan(start);
    expect(view.indexOf("&gt;= 1 properties")).toBeLessThan(start);
    expect(details.tag).not.toMatch(/\sopen(=|\s|>)/);
    expect(details.tag).toContain('data-collapsed="true"');
  });

  it("keeps the name row out of the summary", () => {
    const view = body(object({ pet: object({ a: { type: "string" } }) }));
    const [details] = childDetails(view);
    expect(details.summary).toBe("Show 1 property (pet)");
    expect(view.indexOf("pet")).toBeLessThan(view.indexOf(details.tag));
  });

  it("counts the visible properties of an object or of its array items", () => {
    const view = body(
      object({
        pet: object({
          a: { type: "string" },
          b: { type: "string" },
          id: { type: "string", readOnly: true },
        }),
        tags: { type: "array", items: object({ name: { type: "string" } }) },
        map: object(
          { a: { type: "string" } },
          { additionalProperties: { type: "string" } }
        ),
        hidden: object({
          a: { type: "string" },
          id: { allOf: [{ type: "string", readOnly: true }] },
        }),
        merged: {
          allOf: [
            object({ a: { type: "string" } }),
            object({ b: { type: "string" } }),
          ],
        },
      })
    );
    expect(childDetails(view).map(({ summary }) => summary)).toEqual([
      "Show 2 properties (pet)",
      "Show 1 property (tags)",
      "Show 1 property (map)",
      "Show 1 property (hidden)",
      "Show 2 properties (merged)",
    ]);
  });

  it("says Show details for other shapes", () => {
    const view = body(
      object({
        choice: { oneOf: [object({ x: {} }), object({ y: {} })] },
        folded: object(
          { a: { type: "string" } },
          { oneOf: [object({ x: {} }), object({ y: {} })] }
        ),
        tagged: object(
          { a: { type: "string" } },
          { discriminator: { propertyName: "kind" } }
        ),
        empty: object({}),
        ids: object({ id: { type: "string", readOnly: true } }),
        meta: {
          type: "object",
          additionalProperties: object({ a: { type: "string" } }),
        },
      })
    );
    expect(childDetails(view).map(({ summary }) => summary)).toEqual([
      "Show details (choice)",
      "Show details (folded)",
      "Show details (tagged)",
      "Show details (empty)",
      "Show details (ids)",
      "Show details (meta)",
      "Show 1 property (property name*)",
    ]);
  });

  it("warns one time for a field whose allOf members conflict", () => {
    const themeWarnings: unknown[] = [];
    const warn = jest.spyOn(console, "warn").mockImplementation((message) => {
      if (/theme[\\/]Schema[\\/]normalize/.test(new Error().stack ?? "")) {
        themeWarnings.push(message);
      }
    });
    body(
      object({
        pet: object({
          a: { type: "string" },
          bad: { allOf: [{ type: "string" }, { type: "integer" }] },
        }),
      })
    );
    expect(themeWarnings).toHaveLength(1);
    warn.mockRestore();
  });

  it("puts only the label of the current state in the markup", () => {
    const view = body(object({ pet: object({ a: { type: "string" } }) }));
    expect(text(view)).not.toContain("Hide pet");
  });

  it("does not prefix the type row of a primitive variant", () => {
    const view = body(
      object({
        pet: {
          oneOf: [{ type: "string" }, object({ a: { type: "string" } })],
          discriminator: { propertyName: "kind" },
        },
      })
    );
    expect(view).not.toMatch(/openapi-schema__parents">[^<]*<\/span>string/);
  });

  it("does not prefix the schema keywords of the items fallback", () => {
    const view = body(
      object({
        matrix: {
          type: "array",
          items: { allOf: [{ type: "array", items: { type: "string" } }] },
        },
      })
    );
    expect(childDetails(view)[0].summary).toBe("Show details (matrix)");
    expect(view).not.toContain('openapi-schema__parents">matrix.</span>');
  });

  it("keeps the item rows of an array node", () => {
    const view = body(
      object({
        meta: {
          type: "object",
          additionalProperties: {
            type: "array",
            items: { type: "string", description: "ITEMDESC" },
          },
        },
        grid: {
          type: "object",
          additionalProperties: {
            type: "array",
            items: {
              type: "array",
              items: object({ DEEPFIELD: { type: "string" } }),
            },
          },
        },
        ids: {
          type: "array",
          items: { allOf: [{ type: "string", description: "ITEMDESC2" }] },
        },
      })
    );
    expect(view).toContain("ITEMDESC");
    expect(view).toContain("DEEPFIELD");
    expect(view).toContain("ITEMDESC2");
  });

  it("does not prefix a field with a schema keyword", () => {
    const view = serverMarkup(
      React.createElement(RequestSchema, {
        title: "Body",
        body: {
          content: {
            "application/json": {
              schema: {
                type: "array",
                items: {
                  type: "array",
                  items: object({ DEEP: { type: "string" } }),
                },
              },
            },
          },
        },
      }),
      "classic"
    );
    expect(view).toContain("DEEP");
    expect(view).not.toContain('openapi-schema__parents">items.</span>');
  });

  it("prefixes a nested field with its parent names", () => {
    const view = body(
      object({ pet: object({ owner: object({ name: { type: "string" } }) }) })
    );
    expect(view).toContain('openapi-schema__parents">pet.</span>owner');
    expect(view).toContain('openapi-schema__parents">pet.owner.</span>name');
    expect(view).not.toContain('openapi-schema__parents">pet.</span>pet');
  });

  it("prefixes only named rows, and maps a key placeholder to *", () => {
    const view = body(
      object({
        choice: { oneOf: [{ type: "string" }, { type: "integer" }] },
        meta: object(
          {},
          { additionalProperties: object({ id: { type: "string" } }) }
        ),
        pet: object(
          { kind: { type: "string" } },
          { discriminator: { propertyName: "kind", mapping: { a: {} } } }
        ),
      })
    );
    expect(view).not.toMatch(/openapi-schema__parents">choice\.<\/span><\//);
    expect(view).toContain('openapi-schema__parents">meta.*.</span>id');
    expect(view).toContain('openapi-schema__parents">pet.</span>kind');
  });
});

describe("constraint labels", () => {
  const view = (layout: "classic" | "modern") =>
    serverMarkup(
      React.createElement(RequestSchema, {
        title: "Body",
        body: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  ids: {
                    type: "array",
                    minItems: 1,
                    maxItems: 2000,
                    uniqueItems: true,
                    items: { type: "string" },
                  },
                },
              },
            },
          },
        },
      }),
      layout
    );

  it("shows labeled lines in the modern layout", () => {
    const html = view("modern");
    expect(html).toContain("**Array length:** 1 to 2000, unique items");
    expect(html).not.toContain("Possible values:");
  });

  const parameter = (layout: "classic" | "modern") =>
    serverMarkup(
      React.createElement(ParamsDetails, {
        parameters: [
          {
            name: "limit",
            in: "query",
            description: "PARAM DESCRIPTION",
            schema: { type: "integer", minimum: 1, maximum: 50 },
          },
        ],
      }),
      layout
    );

  it("puts the constraints of a parameter after its description in the modern layout", () => {
    const html = parameter("modern");
    expect(html.indexOf("PARAM DESCRIPTION")).toBeLessThan(
      html.indexOf("**Range:** 1 to 50")
    );
  });

  it("keeps the classic parameter order", () => {
    const html = parameter("classic");
    expect(html.indexOf("Possible values:")).toBeLessThan(
      html.indexOf("PARAM DESCRIPTION")
    );
  });

  it("keeps the classic message in the classic layout", () => {
    const html = view("classic");
    expect(html).toContain("**Possible values:** `&gt;= 1`, `&lt;= 2000`");
    expect(html).not.toContain("Array length:");
  });
});

describe("schema examples (#1752)", () => {
  // React logs each missing key warning one time per module instance, so the
  // render uses fresh modules: an earlier render cannot hide the warning.
  function isolatedRender(schema: object): {
    html: string;
    warnings: string[];
  } {
    const error = jest.spyOn(console, "error").mockImplementation(() => {});
    try {
      let html = "";
      jest.isolateModules(() => {
        const FreshReact: typeof React = require("react");
        const { renderToString: render } = require("react-dom/server");
        const { Provider: FreshProvider } = require("react-redux");
        const {
          createStoreWithoutState: createStore,
        } = require("@theme/ApiItem/store");
        const { default: FreshRequestSchema } = require(".");
        html = render(
          FreshReact.createElement(FreshProvider, {
            store: createStore({}, []),
            children: FreshReact.createElement(FreshRequestSchema, {
              title: "Body",
              body: { content: { "application/json": { schema } } },
            }),
          })
        );
      });
      const warnings = error.mock.calls
        .map((args) => args.map(String).join(" "))
        .filter((message) => message.includes('unique "key" prop'));
      return { html, warnings };
    } finally {
      error.mockRestore();
    }
  }

  it("gives each example tab of a field a key", () => {
    const { html, warnings } = isolatedRender({
      type: "object",
      properties: { name: { type: "string", examples: ["Rex", "Fido"] } },
    });
    expect(html).toContain("Example 2");
    expect(html).toContain("Fido");
    expect(warnings).toEqual([]);
  });
});

describe("additionalProperties value label (#539)", () => {
  const object = { type: "object", properties: { url: { type: "string" } } };
  const list = { type: "array", items: { type: "string" } };
  const title = "DownloadLinks";

  // The plugin writes the component name into the title of a $ref schema.
  it.each([
    ["an object", { ...object, title }, "object"],
    [
      "an object without a type",
      { ...object, title, type: undefined },
      "object",
    ],
    ["an array", { ...list, title }, "string[]"],
    ["a oneOf", { title, oneOf: [object, { type: "string" }] }, "object"],
    ["an allOf of objects", { title, allOf: [object, object] }, "object"],
    [
      "an allOf of arrays",
      { title, allOf: [list, { maxItems: 2 }] },
      "string[]",
    ],
    [
      "an allOf of an enum",
      { allOf: [{ type: "string", enum: ["a"], title }] },
      "string",
    ],
    [
      "an object with an XML name",
      { ...object, title, xml: { name: "link" } },
      "object",
    ],
    ["a circular allOf", { allOf: ["circular(Node)"] }, "Node"],
  ])("labels %s", (_, additionalProperties, label) => {
    const view = serverMarkup(
      React.createElement(RequestSchema, {
        title: "Body",
        body: {
          content: {
            "application/json": {
              schema: { type: "object", additionalProperties } as any,
            },
          },
        },
      }),
      "classic"
    );
    expect(view.replace(/<[^>]+>/g, "")).toContain(`property name* ${label}`);
    expect(view).not.toContain(title);
  });
});

describe("free-form additionalProperties (#966)", () => {
  const body = (schema: any, layout: "classic" | "modern" = "classic") =>
    serverMarkup(
      React.createElement(RequestSchema, {
        title: "Body",
        body: { content: { "application/json": { schema } } },
      }),
      layout
    );
  const count = (view: string, text: string) => view.split(text).length - 1;
  const map = {
    type: "object",
    description: "Free-form map",
    nullable: true,
    deprecated: true,
    minProperties: 2,
  };

  it.each([
    ["{}", {}],
    ["true", true],
  ])("shows a property with %s one time", (_, additionalProperties) => {
    const view = body(
      {
        type: "object",
        properties: { labels: { ...map, additionalProperties } },
      },
      "modern"
    );
    expect(view).toContain("property name*");
    expect(count(view, "Free-form map")).toBe(1);
    expect(count(view, "openapi-schema__nullable")).toBe(1);
    expect(count(view, ">deprecated<")).toBe(1);
    expect(count(view, "Number of properties:")).toBe(1);
  });

  it("shows the description of a oneOf member one time", () => {
    const view = body({
      oneOf: [{ ...map, additionalProperties: {} }, { type: "string" }],
    });
    expect(view).toContain("property name*");
    expect(count(view, "Free-form map")).toBe(1);
    expect(count(view, "openapi-schema__nullable")).toBe(1);
  });

  it("keeps the default and example that only its row shows", () => {
    const view = body({
      type: "object",
      properties: {
        labels: {
          ...map,
          additionalProperties: {},
          default: { a: "default-value" },
          example: { a: "example-value" },
        },
      },
    });
    expect(view).toContain("Default value:");
    expect(view).toContain("default-value");
    expect(view).toContain("example-value");
  });

  it("keeps the description of array items that only its row shows", () => {
    const view = body({
      type: "array",
      items: { ...map, additionalProperties: true },
    });
    expect(count(view, "Free-form map")).toBe(1);
    expect(count(view, "openapi-schema__nullable")).toBe(1);
  });
});
