/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

/* eslint-disable import/no-extraneous-dependencies -- Declared by this theme workspace. */

import React from "react";

import Schema from ".";
import type { SchemaObject } from "../../types.d";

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
  "@docusaurus/useDocusaurusContext",
  () => ({ __esModule: true, default: () => ({ siteConfig: {} }) }),
  { virtual: true }
);
jest.mock("@theme/ApiItem/hooks", () => ({
  useTypedDispatch: () => jest.fn(),
}));
jest.mock("@theme/Markdown", () => ({
  __esModule: true,
  default: ({ children }: { children?: React.ReactNode }) => children,
}));
jest.mock("@theme/DiscriminatorTabs", () => ({
  __esModule: true,
  default: ({ children }: { children?: React.ReactNode }) => children,
}));
jest.mock("@theme/SchemaTabs", () => ({
  __esModule: true,
  default: ({ children }: { children?: React.ReactNode }) => children,
}));
jest.mock("@theme/TabItem", () => ({
  __esModule: true,
  default: ({
    children,
    label,
  }: {
    children?: React.ReactNode;
    label: string;
  }) => React.createElement("section", { "aria-label": label }, children),
}));
jest.mock("@theme/SchemaItem", () => ({
  __esModule: true,
  default: ({ name, required }: { name: string; required: boolean }) =>
    React.createElement("li", { "data-required": !!required }, name),
}));

describe("Schema with an explicit discriminator mapping", () => {
  it("renders a required property shared by all mapped variants exactly once", () => {
    const typeA = {
      type: "object",
      properties: { propA: { type: "string" } },
    };
    const typeB = {
      type: "object",
      properties: { propB: { type: "integer" } },
    };
    // The plugin passes resolved mapping objects rather than reference strings.
    const schema = {
      type: "object",
      discriminator: { propertyName: "type", mapping: { typeA, typeB } },
      properties: {
        type: { type: "string" },
        rootProp: { type: "integer" },
      },
      required: ["rootProp"],
      allOf: [
        { oneOf: [typeA, typeB] },
        {
          type: "object",
          properties: { sharedProp: { type: "string" } },
          required: ["sharedProp"],
        },
      ],
    } as unknown as SchemaObject;

    const view = renderToStaticMarkup(
      React.createElement(Schema, { schema, schemaType: "response" })
    );

    expect(view).toContain('aria-label="typeA"');
    expect(view).toContain('aria-label="typeB"');
    expect(view).toContain(">propA</li>");
    expect(view).toContain(">propB</li>");
    expect(view).toContain('<li data-required="true">rootProp</li>');
    expect(view.match(/>sharedProp<\/li>/g)).toHaveLength(1);
    expect(view).toContain('<li data-required="true">sharedProp</li>');
  });
});
