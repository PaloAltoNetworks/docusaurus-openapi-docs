/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

/* eslint-disable import/no-extraneous-dependencies -- Declared by this theme workspace. */

import React, { act } from "react";

import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";

import ApiExplorer from ".";
import bodyReducer from "./Body/slice";
import contentTypeReducer from "./ContentType/slice";
import schemaSelectionReducer from "./SchemaSelection/slice";

type MountedRoot = {
  render: (children: React.ReactNode) => void;
  unmount: () => void;
};
const {
  createRoot,
}: {
  createRoot: (host: HTMLElement) => MountedRoot;
} = require("react-dom/client");

let mockLayout = "classic";

jest.mock(
  "@docusaurus/Translate",
  () => ({ translate: ({ message }: { message: string }) => message }),
  { virtual: true }
);
jest.mock(
  "@docusaurus/plugin-content-docs/client",
  () => ({ useDoc: () => ({ frontMatter: {} }) }),
  { virtual: true }
);
jest.mock("@theme/ApiExplorer/useApiLayout", () => ({
  __esModule: true,
  default: () => mockLayout,
}));
jest.mock("@theme/ApiExplorer/useCanSendRequest", () => () => false);
jest.mock("@theme/ApiExplorer/CodeSnippets", () => {
  const React = require("react");
  const { useTypedSelector } = require("@theme/ApiItem/hooks");
  return function CodeSnippets() {
    const body = useTypedSelector((state: any) => state.body);
    const value =
      body.type === "raw" && body.content.type === "string"
        ? body.content.value
        : "";
    return React.createElement("pre", { "data-snippet-body": true }, value);
  };
});
jest.mock("@theme/ApiExplorer/Request", () => {
  const React = require("react");
  const Body = require("@theme/ApiExplorer/Body").default;
  return function Request({ item }: any) {
    return React.createElement(Body, {
      jsonRequestBodyExample: item.jsonRequestBodyExample,
      requestBodyMetadata: item.requestBody,
      required: item.requestBody?.required,
    });
  };
});
jest.mock("@theme/ApiExplorer/Response", () => () => null);
jest.mock("@theme/ApiExplorer/ResponsePreview", () => () => null);
jest.mock("@theme/ApiExplorer/SecuritySchemes", () => () => null);
jest.mock("@theme/ApiExplorer/TryItDrawer", () => () => null);
jest.mock("@theme/ApiExplorer/LiveEditor", () => ({
  __esModule: true,
  default: ({ children }: { children: string }) =>
    React.createElement("pre", null, children),
}));
jest.mock("@theme/ApiExplorer/FormFileUpload", () => () => null);
jest.mock("@theme/ApiExplorer/FormItem", () => ({
  __esModule: true,
  default: ({ children }: { children?: React.ReactNode }) => children,
}));
jest.mock("@theme/Markdown", () => () => null);
jest.mock("@theme/SchemaTabs", () => ({
  __esModule: true,
  default: ({ children }: { children?: React.ReactNode }) => children,
}));
jest.mock("@theme/TabItem", () => ({
  __esModule: true,
  default: ({ children }: { children?: React.ReactNode }) => children,
}));
jest.mock("./Body/FormBodyItem", () => () => null);

beforeAll(() => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
});

function renderSnippetBody(layout: string, schema: any) {
  mockLayout = layout;
  const store = configureStore({
    reducer: {
      body: bodyReducer,
      contentType: contentTypeReducer,
      schemaSelection: schemaSelectionReducer,
    },
    preloadedState: {
      body: { type: "empty" as const },
      contentType: {
        value: "application/json",
        options: ["application/json"],
      },
      schemaSelection: { selections: {} },
    },
  });
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  // eslint-disable-next-line testing-library/no-unnecessary-act -- Direct ReactDOM rendering needs act to flush Body effects.
  act(() => {
    root.render(
      React.createElement(Provider, {
        store,
        children: React.createElement(ApiExplorer, {
          item: {
            method: "post",
            path: "/items",
            jsonRequestBodyExample: "",
            requestBody: {
              content: { "application/json": { schema } },
            },
            responses: {},
          } as any,
          infoPath: "/info",
        }),
      })
    );
  });
  const body = host.querySelector("[data-snippet-body]")?.textContent;
  act(() => root.unmount());
  host.remove();
  return body;
}

describe("modern code sample request bodies", () => {
  it.each([
    [
      "object",
      { type: "object", example: { name: "Ada" } },
      '{\n  "name": "Ada"\n}',
    ],
    ["string", { type: "string", example: "hello" }, '"hello"'],
    ["scalar", { type: "boolean", example: false }, "false"],
  ])(
    "matches the classic layout for a %s example",
    (_name, schema, expected) => {
      expect(renderSnippetBody("classic", schema)).toBe(expected);
      expect(renderSnippetBody("modern", schema)).toBe(expected);
    }
  );
});
