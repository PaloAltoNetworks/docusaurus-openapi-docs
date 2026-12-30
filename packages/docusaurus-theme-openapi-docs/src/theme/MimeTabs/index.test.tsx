/**
 * @jest-environment jsdom
 */
/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

/* eslint-disable import/no-extraneous-dependencies -- Declared by this theme workspace. */
/* eslint-disable testing-library/no-unnecessary-act -- Direct ReactDOM rendering needs act to flush effects. */

import React, { act } from "react";

import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";

import Accept from "../ApiExplorer/Accept";
import accept from "../ApiExplorer/Accept/slice";
import ContentType from "../ApiExplorer/ContentType";
import contentType from "../ApiExplorer/ContentType/slice";
import TabItem from "../TabItem";
import MimeTabs from "./index";

const { createRoot } = require("react-dom/client");

const mockStorage = [null, { set: () => {} }];

jest.mock(
  "@docusaurus/Translate",
  () => ({ translate: ({ message }: { message: string }) => message }),
  { virtual: true }
);
jest.mock(
  "@docusaurus/router",
  () => ({
    useHistory: () => ({ listen: () => () => {}, location: { search: "" } }),
  }),
  { virtual: true }
);
jest.mock(
  "@docusaurus/theme-common",
  () => ({ duplicates: () => [], useStorageSlot: () => mockStorage }),
  { virtual: true }
);
jest.mock(
  "@docusaurus/useIsomorphicLayoutEffect",
  () => ({
    __esModule: true,
    default: jest.requireActual("react").useLayoutEffect,
  }),
  { virtual: true }
);
jest.mock("@theme/utils/scrollUtils", () => ({
  ScrollControllerProvider: ({ children }: any) => children,
  useScrollPositionBlocker: () => ({
    blockElementScrollPositionUntilNextRender: () => {},
  }),
}));
jest.mock("../TabItem/styles.module.css", () => ({}));
jest.mock("@theme/ApiExplorer/FormItem", () => ({
  __esModule: true,
  default: ({ children }: any) => children,
}));

const json = "application/json";
const xml = "application/xml";
const problem = "application/problem+json";

let host: HTMLDivElement;
let root: any;
let store: any;

function tabs(schemaType: "request" | "response", types: string[]) {
  return (
    <div data-testid={types.join()}>
      <MimeTabs schemaType={schemaType}>
        {types.map((type) => (
          <TabItem key={type} label={type} value={type}>
            content of {type}
          </TabItem>
        ))}
      </MimeTabs>
    </div>
  );
}

function render(children: React.ReactNode) {
  const value = { value: json, options: [json, xml] };
  store = configureStore({
    reducer: combineReducers({ accept, contentType }) as any,
    preloadedState: { accept: value, contentType: value } as any,
  });
  act(() => root.render(<Provider store={store}>{children}</Provider>));
}

function shown(types: string[]) {
  const group = host.querySelector(`[data-testid="${types.join()}"]`)!;
  return {
    tab: group.querySelector("[role=tab][aria-selected=true]")?.textContent,
    content: group.querySelector("[role=tabpanel]:not([hidden])")?.textContent,
  };
}

function choose(value: string) {
  const select = host.querySelector("select")!;
  act(() => {
    select.value = value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

function clickTab(types: string[], label: string) {
  const group = host.querySelector(`[data-testid="${types.join()}"]`)!;
  const tab = Array.from(
    group.querySelectorAll<HTMLElement>("[role=tab]")
  ).find((node) => node.textContent === label)!;
  act(() => tab.click());
}

beforeAll(() => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
  (globalThis as any).ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
});

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const both = [json, xml];

it.each([
  ["Accept", "response" as const, <Accept key="select" />],
  ["Content-Type", "request" as const, <ContentType key="select" />],
])(
  "shows the tab and the content of the type selected in the %s dropdown",
  (_name, schemaType, dropdown) => {
    render([dropdown, <div key="tabs">{tabs(schemaType, both)}</div>]);
    expect(shown(both)).toEqual({ tab: json, content: `content of ${json}` });
    choose(xml);
    expect(shown(both)).toEqual({ tab: xml, content: `content of ${xml}` });
    choose(json);
    expect(shown(both)).toEqual({ tab: json, content: `content of ${json}` });
  }
);

it("updates the Accept dropdown when a response tab is selected", () => {
  render([
    <Accept key="select" />,
    <div key="tabs">{tabs("response", both)}</div>,
  ]);
  clickTab(both, xml);
  expect(host.querySelector("select")!.value).toBe(xml);
  expect(shown(both)).toEqual({ tab: xml, content: `content of ${xml}` });
});

it("does not send a type that only an error response has as Accept", () => {
  const error = [json, problem];
  render([
    <Accept key="select" />,
    <div key="ok">{tabs("response", both)}</div>,
    <div key="error">{tabs("response", error)}</div>,
  ]);
  clickTab(error, problem);
  expect(shown(error)).toEqual({
    tab: problem,
    content: `content of ${problem}`,
  });
  expect(store.getState().accept.value).toBe(json);
  expect(shown(both)).toEqual({ tab: json, content: `content of ${json}` });
});
