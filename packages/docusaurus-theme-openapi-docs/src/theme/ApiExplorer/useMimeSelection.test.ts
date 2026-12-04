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

import acceptReducer from "./Accept/slice";
import contentTypeReducer from "./ContentType/slice";
import useMimeSelection, { preferredMimeType } from "./useMimeSelection";

// eslint-disable-next-line import/order -- jsdom must be set up before react-dom/client loads.
const { JSDOM } = require("jsdom");

const dom = new JSDOM("<!doctype html><html><body></body></html>");
Object.assign(globalThis, {
  window: dom.window,
  document: dom.window.document,
  navigator: dom.window.navigator,
});

const { createRoot } = require("react-dom/client");

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

type Result = ReturnType<typeof useMimeSelection>;

function setup(
  mimeTypes: string[],
  kind: "request" | "response",
  followStore = true,
  contentType = "application/json"
) {
  const store = configureStore({
    reducer: { accept: acceptReducer, contentType: contentTypeReducer },
    preloadedState: {
      accept: {
        value: "application/json",
        options: ["application/json", "application/xml"],
      },
      contentType: {
        value: contentType,
        options: [
          "application/json",
          "application/xml",
          "application/x-www-form-urlencoded",
        ],
      },
    },
  });
  const result: { current?: Result } = {};
  function Harness() {
    result.current = useMimeSelection(mimeTypes, kind, { followStore });
    return null;
  }
  const root = createRoot(document.createElement("div"));
  // eslint-disable-next-line testing-library/no-unnecessary-act -- React root, not Testing Library.
  act(() => {
    root.render(
      React.createElement(Provider, {
        store,
        children: React.createElement(Harness),
      })
    );
  });
  const select = (value: string) => act(() => result.current![1](value));
  return { store, result, select, unmount: () => act(() => root.unmount()) };
}

describe("preferredMimeType", () => {
  it("prefers JSON, then XML, then the first type", () => {
    expect(preferredMimeType(["text/plain", "application/problem+json"])).toBe(
      "application/problem+json"
    );
    expect(preferredMimeType(["text/plain", "application/xml"])).toBe(
      "application/xml"
    );
    expect(preferredMimeType(["text/plain", "text/csv"])).toBe("text/plain");
    expect(preferredMimeType([])).toBeUndefined();
  });
});

describe("useMimeSelection", () => {
  it("follows the store value when it is one of the body's types", () => {
    const { result, unmount } = setup(
      ["application/xml", "application/json"],
      "response"
    );
    expect(result.current![0]).toBe("application/json");
    unmount();
  });

  it("falls back to JSON first when the store value is not a body type", () => {
    const { result, unmount } = setup(
      ["application/xml", "application/problem+json"],
      "response"
    );
    expect(result.current![0]).toBe("application/problem+json");
    unmount();
  });

  it("writes a valid Accept option to the store", () => {
    const { store, result, select, unmount } = setup(
      ["application/json", "application/xml"],
      "response"
    );
    select("application/xml");
    expect(store.getState().accept.value).toBe("application/xml");
    expect(result.current![0]).toBe("application/xml");
    unmount();
  });

  it("keeps a type that is not an Accept option as a local choice", () => {
    const { store, result, select, unmount } = setup(
      ["application/json", "application/problem+json"],
      "response"
    );
    select("application/problem+json");
    expect(store.getState().accept.value).toBe("application/json");
    expect(result.current![0]).toBe("application/problem+json");
    unmount();
  });

  it("writes the request Content-Type for request bodies", () => {
    const { store, select, unmount } = setup(
      ["application/json", "application/x-www-form-urlencoded"],
      "request"
    );
    select("application/x-www-form-urlencoded");
    expect(store.getState().contentType.value).toBe(
      "application/x-www-form-urlencoded"
    );
    expect(store.getState().accept.value).toBe("application/json");
    unmount();
  });

  it("never reads or writes the store when followStore is false", () => {
    const { store, result, select, unmount } = setup(
      ["application/xml", "application/json"],
      "request",
      false,
      "application/xml"
    );
    expect(result.current![0]).toBe("application/json");
    select("application/xml");
    expect(store.getState().contentType.value).toBe("application/xml");
    expect(result.current![0]).toBe("application/xml");
    select("application/json");
    expect(store.getState().contentType.value).toBe("application/xml");
    unmount();
  });
});
