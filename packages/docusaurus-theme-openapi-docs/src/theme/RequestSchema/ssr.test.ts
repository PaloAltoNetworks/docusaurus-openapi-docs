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
    translate: ({ message }: { message: string }) => message,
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
  () => jest.requireActual("react").useEffect,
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
  const { createContext, useContext } = jest.requireActual("react");
  const ApiLayoutContext = createContext("classic");
  return {
    __esModule: true,
    ApiLayoutContext,
    default: function useApiLayout() {
      return useContext(ApiLayoutContext);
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
