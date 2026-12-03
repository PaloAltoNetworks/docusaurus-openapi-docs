/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

/* eslint-disable import/no-extraneous-dependencies -- Declared by this theme workspace. */

import React from "react";

import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";

import ResponsePreview from ".";
import acceptReducer from "../Accept/slice";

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
jest.mock(
  "docusaurus-plugin-openapi-docs/lib/openapi/createResponseExample",
  () => ({ sampleResponseFromSchema: () => ({ id: 0, note: undefined }) }),
  { virtual: true }
);
jest.mock("@theme/CodeSamples", () => () => null);
jest.mock("@theme/Markdown", () => () => null);
jest.mock("@theme/TabItem", () => () => null);

function markupFor(
  responses: Record<string, any>,
  accept = "application/json"
) {
  const store = configureStore({
    reducer: { accept: acceptReducer },
    preloadedState: {
      accept: { value: accept, options: ["application/json", accept] },
    },
  });
  return renderToStaticMarkup(
    React.createElement(Provider, {
      store,
      children: React.createElement(ResponsePreview, { responses }),
    })
  );
}

const decode = (view: string) =>
  view
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"');

describe("ResponsePreview", () => {
  it("lists the single example with named examples, including null values", () => {
    const view = markupFor({
      200: {
        description: "OK",
        content: {
          "application/json": {
            example: { id: 1 },
            examples: {
              full: { summary: "Full", value: { id: 2 } },
              empty: { summary: "Empty", value: null },
            },
          },
        },
      },
    });
    expect(view).toContain(">Example</option>");
    expect(view).toContain(">Full</option>");
    expect(view).toContain(">Empty</option>");
    expect(decode(view)).toContain('"id": 1');
  });

  it("shows a sampled XML example as XML", () => {
    const view = markupFor(
      {
        200: {
          description: "OK",
          content: {
            "application/json": { schema: { type: "object" } },
            "application/xml": { schema: { type: "object" } },
          },
        },
      },
      "application/xml"
    );
    expect(view).toContain('data-language="xml"');
    expect(decode(view)).toContain("<id>0</id>");
  });

  it("shows plain text bodies as plain text", () => {
    const view = markupFor(
      {
        200: {
          description: "OK",
          content: { "text/plain": { example: "pong" } },
        },
      },
      "text/plain"
    );
    expect(view).toContain('data-language="text"');
    expect(view).toContain(">pong</pre>");
  });

  it("falls back to JSON when Accept is not one of the status's types", () => {
    const view = markupFor({
      400: {
        description: "Bad request",
        content: {
          "application/xml": { example: { code: "xml" } },
          "application/problem+json": { example: { code: "problem" } },
        },
      },
    });
    expect(view).toMatch(
      /<option value="application\/problem\+json" selected="">/
    );
    expect(decode(view)).toContain('"code": "problem"');
  });
});
