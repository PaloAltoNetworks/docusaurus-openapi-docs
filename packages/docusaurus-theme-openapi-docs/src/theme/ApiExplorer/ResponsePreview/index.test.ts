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

  it("links to an example that has only an externalValue", () => {
    const view = markupFor({
      200: {
        description: "OK",
        content: {
          "application/json": {
            examples: {
              remote: {
                summary: "Remote",
                externalValue: "https://example.com/pet.json",
              },
            },
          },
        },
      },
    });
    expect(view).toContain("External value:");
    expect(view).toContain(
      '<a href="https://example.com/pet.json" target="_blank" rel="noopener noreferrer">'
    );
    expect(view).not.toContain("No response body");
  });

  it("shows the generated example first next to external-only examples", () => {
    const view = markupFor({
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: { type: "object", properties: { id: { type: "integer" } } },
            examples: {
              schema: {
                summary: "Remote",
                externalValue: "https://example.com/pet.json",
              },
            },
          },
        },
      },
    });
    expect(view).not.toContain("External value:");
    expect(view).toContain("&quot;id&quot;");
    expect(view.indexOf(">Example (auto)</option>")).toBeGreaterThan(-1);
    expect(view.indexOf(">Example (auto)</option>")).toBeLessThan(
      view.indexOf(">Remote</option>")
    );
  });

  it("does not add the generated example next to an inline example", () => {
    const view = markupFor({
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: { type: "object" },
            examples: {
              inline: { summary: "Inline", value: { id: 2 } },
              remote: { summary: "Remote", externalValue: "pet.json" },
            },
          },
        },
      },
    });
    expect(view).not.toContain("Example (auto)");
  });

  it("links a protocol-relative externalValue", () => {
    const view = markupFor({
      200: {
        description: "OK",
        content: {
          "application/json": {
            examples: {
              remote: { externalValue: "//cdn.example.com/pet.json" },
            },
          },
        },
      },
    });
    expect(view).toContain('href="//cdn.example.com/pet.json"');
  });

  it("ignores an externalValue that is not a string", () => {
    const view = markupFor({
      200: {
        description: "OK",
        content: {
          "application/json": {
            examples: { broken: { externalValue: { $ref: "#/x" } } },
          },
        },
      },
    });
    expect(view).not.toContain("External value:");
    expect(view).toContain("No response body");
  });

  it("offers the externalValue example next to inline examples", () => {
    const view = markupFor({
      200: {
        description: "OK",
        content: {
          "application/json": {
            examples: {
              inline: { summary: "Inline", value: { id: 2 } },
              remote: { summary: "Remote", externalValue: "pet.json" },
            },
          },
        },
      },
    });
    expect(view).toContain(">Inline</option>");
    expect(view).toContain(">Remote</option>");
  });

  it("shows a relative externalValue as text, not as a link", () => {
    const view = markupFor({
      200: {
        description: "OK",
        content: {
          "application/json": {
            examples: { remote: { externalValue: "examples/pet.json" } },
          },
        },
      },
    });
    expect(view).toContain("<code>examples/pet.json</code>");
    expect(view).not.toContain('href="examples/pet.json"');
  });

  it("does not link an externalValue with another scheme", () => {
    const view = markupFor({
      200: {
        description: "OK",
        content: {
          "application/json": {
            // eslint-disable-next-line no-script-url -- the value under test
            examples: { remote: { externalValue: "javascript:alert(1)" } },
          },
        },
      },
    });
    expect(view).not.toContain("href=");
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
