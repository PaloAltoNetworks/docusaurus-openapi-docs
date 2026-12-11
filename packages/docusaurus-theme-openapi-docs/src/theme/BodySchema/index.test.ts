/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

/* eslint-disable import/no-extraneous-dependencies -- Declared by this theme workspace. */

import React from "react";

import { configureStore } from "@reduxjs/toolkit";
import { InCallbackContext } from "@theme/utils/tabsUtils";
import { Provider } from "react-redux";

import BodySchema, { Props } from ".";
import acceptReducer from "../ApiExplorer/Accept/slice";
import contentTypeReducer from "../ApiExplorer/ContentType/slice";

const {
  renderToStaticMarkup,
}: {
  renderToStaticMarkup: (children: React.ReactNode) => string;
} = require("react-dom/server");

jest.mock(
  "@docusaurus/Translate",
  () => ({ translate: ({ message }: { message: string }) => message }),
  { virtual: true }
);
jest.mock("@theme/utils/tabsUtils", () => ({
  InCallbackContext: jest.requireActual("react").createContext(false),
}));
jest.mock("@theme/Markdown", () => ({
  __esModule: true,
  default: ({ children }: { children?: React.ReactNode }) => children,
}));
jest.mock("@theme/Schema", () => ({
  __esModule: true,
  default: () => React.createElement("li", { className: "mock-schema" }),
}));
jest.mock("@theme/SchemaExpansion", () => () => null);
jest.mock("@theme/SchemaTabs", () => ({
  __esModule: true,
  default: ({ children }: { children?: React.ReactNode }) => children,
}));
jest.mock("@theme/ResponseExamples", () => ({
  ExampleFromSchema: () => null,
  ResponseExample: () => null,
  ResponseExamples: () => null,
}));

const objectSchema = {
  type: "object" as const,
  properties: { id: { type: "integer" as const } },
};

function markupFor(
  props: Partial<Props>,
  {
    contentType = "application/json",
    accept = "application/json",
    inCallback = false,
  } = {}
) {
  const store = configureStore({
    reducer: { accept: acceptReducer, contentType: contentTypeReducer },
    preloadedState: {
      accept: { value: accept, options: [accept] },
      contentType: { value: contentType, options: [contentType] },
    },
  });
  return renderToStaticMarkup(
    React.createElement(
      InCallbackContext.Provider,
      { value: inCallback },
      React.createElement(Provider, {
        store,
        children: React.createElement(BodySchema, {
          title: "Body",
          ...props,
        }),
      })
    )
  );
}

describe("BodySchema", () => {
  it("shows 'No schema' for a null media type object", () => {
    const view = markupFor(
      { body: { content: { "text/plain": null as any } } },
      { accept: "text/plain" }
    );
    expect(view).toContain("No schema");
    expect(view).not.toContain("openapi-body__examples");
  });

  it("uses the classic rules for the request required badge", () => {
    expect(
      markupFor({
        body: {
          required: true,
          content: { "application/json": { schema: objectSchema } },
        },
      })
    ).toContain("openapi-schema__required");
    expect(
      markupFor({
        body: {
          required: [] as string[],
          content: {
            "application/json": { schema: objectSchema },
            "application/xml": { schema: objectSchema },
          },
        },
      })
    ).not.toContain("openapi-schema__required");
  });

  it("offers no examples for an integer schema", () => {
    const view = markupFor({
      body: {
        content: {
          "application/json": { schema: { type: "integer" as const } },
        },
      },
    });
    expect(view).not.toContain("openapi-body__examples");
  });

  it("offers no examples when every named example is empty", () => {
    const view = markupFor({
      body: {
        content: {
          "application/json": {
            examples: { bare: {}, notes: { description: "x" } },
          } as any,
          "application/xml": { schema: objectSchema },
        },
      },
    });
    expect(view).not.toContain("openapi-body__examples");
  });

  it("offers examples for a summary-only or external-only named example", () => {
    for (const example of [
      { summary: "TBD" },
      { externalValue: "https://example.com/a.json" },
    ]) {
      const view = markupFor({
        body: {
          content: {
            "application/json": { examples: { named: example } } as any,
            "application/xml": { schema: objectSchema },
          },
        },
      });
      expect(view).toContain("openapi-body__examples");
    }
  });

  it("offers examples for an object schema", () => {
    const view = markupFor({
      body: { content: { "application/json": { schema: objectSchema } } },
    });
    expect(view).toContain("openapi-body__examples");
  });

  it("follows the page Content-Type outside a callback", () => {
    const view = markupFor(
      {
        body: {
          content: {
            "application/json": { schema: objectSchema },
            "application/xml": { schema: objectSchema },
          },
        },
      },
      { contentType: "application/xml" }
    );
    expect(view).toMatch(/<option value="application\/xml" selected="">/);
  });

  it("ignores the page Content-Type inside a callback", () => {
    const view = markupFor(
      {
        body: {
          content: {
            "application/xml": { schema: objectSchema },
            "application/json": { schema: objectSchema },
          },
        },
      },
      { contentType: "application/xml", inCallback: true }
    );
    expect(view).toMatch(/<option value="application\/json" selected="">/);
  });
});
