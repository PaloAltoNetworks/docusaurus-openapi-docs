/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

/* eslint-disable import/no-extraneous-dependencies -- Declared by this theme workspace. */
/* eslint-disable testing-library/no-unnecessary-act -- These are react-dom roots, not Testing Library renders. */

import React, { act } from "react";

import { Language } from "./code-snippets-types";
import { codeCardOptions } from "./codeCardOptions";
import useCodeCardOption, {
  CODE_CARD_STORAGE_KEY,
  resetUnsavedCodeCardOptions,
} from "./useCodeCardOption";

const { createRoot } = require("react-dom/client");

// Behaves like the Docusaurus slot: the key is fixed when the slot is
// created, and a write notifies every slot in the window.
const mockStorage = new Map<string, string>();
const mockListeners = new Set<() => void>();
const mockState = { failWrites: false };

jest.mock("@docusaurus/theme-common", () => {
  const { useState, useSyncExternalStore } = jest.requireActual("react");
  return {
    useStorageSlot: (key: string | null) => {
      const [slot] = useState(() => ({
        get: () => (key === null ? null : (mockStorage.get(key) ?? null)),
        set: (value: string) => {
          if (key === null || mockState.failWrites) return;
          mockStorage.set(key, value);
          mockListeners.forEach((listener) => listener());
        },
        listen: (listener: () => void) => {
          mockListeners.add(listener);
          return () => mockListeners.delete(listener);
        },
      }));
      return [useSyncExternalStore(slot.listen, slot.get, () => null), slot];
    },
  };
});

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const lang = (language: string, variants: string[]): Language => ({
  highlight: language,
  language,
  codeSampleLanguage: "Python" as Language["codeSampleLanguage"],
  logoClass: language,
  variant: variants[0],
  variants,
});
const python = lang("python", ["http.client", "requests"]);
const java = lang("java", ["okhttp", "unirest"]);

const selectors: Record<string, (value: string) => void> = {};

function Card({ id, language }: { id: string; language: Language }) {
  const [option, select] = useCodeCardOption(
    language,
    codeCardOptions(language)
  );
  selectors[id] = select;
  return React.createElement("output", { id }, option);
}

let container: HTMLDivElement;
const roots: any[] = [];

function mount(element: React.ReactElement) {
  const host = document.createElement("div");
  container.appendChild(host);
  const root = createRoot(host);
  act(() => root.render(element));
  roots.push(root);
  return root;
}

const shown = (id: string) => container.querySelector(`#${id}`)?.textContent;

beforeEach(() => {
  mockStorage.clear();
  mockListeners.clear();
  mockState.failWrites = false;
  act(() => resetUnsavedCodeCardOptions());
  container = document.createElement("div");
  document.body.appendChild(container);
});

afterEach(() => {
  roots.splice(0).forEach((root) => act(() => root.unmount()));
  container.remove();
});

describe("useCodeCardOption", () => {
  it("shows a choice in every card, also in a card that mounts later with another first language", () => {
    const panel = mount(
      React.createElement(Card, { id: "panel", language: java })
    );
    act(() =>
      panel.render(React.createElement(Card, { id: "panel", language: python }))
    );
    mount(React.createElement(Card, { id: "drawer", language: python }));
    expect(shown("panel")).toBe("variant:http.client");

    act(() => selectors.drawer("variant:requests"));
    expect(shown("drawer")).toBe("variant:requests");
    expect(shown("panel")).toBe("variant:requests");

    act(() => selectors.panel("variant:http.client"));
    expect(shown("drawer")).toBe("variant:http.client");
  });

  it("keeps one choice per language", () => {
    const panel = mount(
      React.createElement(Card, { id: "panel", language: python })
    );
    act(() => selectors.panel("variant:requests"));
    act(() =>
      panel.render(React.createElement(Card, { id: "panel", language: java }))
    );
    expect(shown("panel")).toBe("variant:okhttp");
    act(() => selectors.panel("variant:unirest"));
    act(() =>
      panel.render(React.createElement(Card, { id: "panel", language: python }))
    );
    expect(shown("panel")).toBe("variant:requests");
    expect(JSON.parse(mockStorage.get(CODE_CARD_STORAGE_KEY)!)).toEqual({
      python: { option: "variant:requests", withSamples: false },
      java: { option: "variant:unirest", withSamples: false },
    });
  });

  it("keeps the reader's choice when storage cannot be written", () => {
    mockStorage.set(
      CODE_CARD_STORAGE_KEY,
      '{"python":{"option":"variant:http.client"}}'
    );
    mockState.failWrites = true;
    mount(React.createElement(Card, { id: "panel", language: python }));
    expect(shown("panel")).toBe("variant:http.client");
    act(() => selectors.panel("variant:requests"));
    expect(shown("panel")).toBe("variant:requests");
  });

  it("does not apply a choice to another language of the same card", () => {
    mockState.failWrites = true;
    const panel = mount(
      React.createElement(Card, { id: "panel", language: java })
    );
    act(() => selectors.panel("variant:unirest"));
    act(() =>
      panel.render(
        React.createElement(Card, {
          id: "panel",
          language: lang("nodejs", ["axios", "unirest"]),
        })
      )
    );
    expect(shown("panel")).toBe("variant:axios");
  });

  it("keeps a choice that storage could not save when another language is stored", () => {
    mount(React.createElement(Card, { id: "panel", language: python }));
    mockState.failWrites = true;
    act(() => selectors.panel("variant:requests"));
    mockState.failWrites = false;
    mount(React.createElement(Card, { id: "other", language: java }));
    act(() => selectors.other("variant:unirest"));
    expect(shown("panel")).toBe("variant:requests");
  });

  it("shows the other card's new choice at once, without its own old choice first", () => {
    const seen: (string | null | undefined)[] = [];
    function Watched() {
      const [option, select] = useCodeCardOption(
        python,
        codeCardOptions(python)
      );
      selectors.watched = select;
      seen.push(option);
      return null;
    }
    mount(React.createElement(Watched));
    mount(React.createElement(Card, { id: "drawer", language: python }));
    act(() => selectors.watched("variant:requests"));
    seen.length = 0;
    act(() => selectors.drawer("variant:http.client"));
    expect(seen).toEqual(["variant:http.client"]);
  });

  it("shares a choice that storage could not save with every card", () => {
    mockState.failWrites = true;
    mount(React.createElement(Card, { id: "panel", language: python }));
    mount(React.createElement(Card, { id: "drawer", language: python }));
    act(() => selectors.panel("variant:requests"));
    expect(shown("drawer")).toBe("variant:requests");
    expect(mockStorage.size).toBe(0);
  });

  it("does not bring back an old choice when the stored value returns to an earlier value", () => {
    mockStorage.set(
      CODE_CARD_STORAGE_KEY,
      '{"python":{"option":"variant:http.client"}}'
    );
    mount(React.createElement(Card, { id: "panel", language: python }));
    mount(React.createElement(Card, { id: "drawer", language: python }));
    act(() => selectors.panel("variant:requests"));
    act(() => selectors.drawer("variant:http.client"));
    expect(shown("panel")).toBe("variant:http.client");
    expect(shown("drawer")).toBe("variant:http.client");
  });
});
