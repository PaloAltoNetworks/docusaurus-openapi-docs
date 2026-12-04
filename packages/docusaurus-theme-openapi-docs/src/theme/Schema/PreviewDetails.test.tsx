/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

/* eslint-disable import/no-extraneous-dependencies -- Declared by this theme workspace. */
/* eslint-disable jest-dom/prefer-to-have-text-content, jest-dom/prefer-to-have-style, jest-dom/prefer-to-have-attribute, testing-library/no-unnecessary-act -- @testing-library/jest-dom is not a dependency, and `act` here wraps React root calls. */

import React from "react";

import PreviewDetails from "./PreviewDetails";

const { act }: { act: (callback: () => void) => void } = require("react");

const {
  createRoot,
}: { createRoot: (container: Element) => Root } = require("react-dom/client");

interface Root {
  render: (element: React.ReactElement) => void;
  unmount: () => void;
}

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock(
  "@docusaurus/theme-common",
  () => {
    const react = jest.requireActual("react");
    return {
      useCollapsible: ({ initialState }: { initialState: boolean }) => {
        const [collapsed, setCollapsed] = react.useState(initialState);
        return { collapsed, setCollapsed };
      },
      // Docusaurus' Collapsible hides a collapsed body with display: none.
      Collapsible: ({
        collapsed,
        children,
      }: {
        collapsed: boolean;
        children: React.ReactNode;
      }) =>
        react.createElement(
          "div",
          { style: { display: collapsed ? "none" : undefined } },
          children
        ),
    };
  },
  { virtual: true }
);

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function mount(props: { open?: boolean; preview?: React.ReactNode }) {
  act(() => {
    root.render(
      <PreviewDetails
        summary={
          <summary>
            <strong>owner</strong>
          </summary>
        }
        {...props}
      >
        <p data-testid="body">nested properties</p>
      </PreviewDetails>
    );
  });
  return container.querySelector("details") as HTMLDetailsElement;
}

function click(element: Element) {
  act(() => {
    element.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true })
    );
  });
}

describe("PreviewDetails", () => {
  it("keeps <summary> to the name line and puts the preview between it and the body", () => {
    const details = mount({ preview: <p>The owner of the item.</p> });
    const [summary, preview, body] = Array.from(details.children);

    expect(summary.tagName).toBe("SUMMARY");
    expect(summary.textContent).toBe("owner");
    expect(preview.className).toBe("openapi-schema__preview-details-preview");
    expect(preview.textContent).toBe("The owner of the item.");
    expect(body.textContent).toBe("nested properties");
    expect(summary.contains(preview)).toBe(false);
  });

  it("does not render an empty preview wrapper", () => {
    const details = mount({ preview: false });
    expect(details.children).toHaveLength(2);
    expect(
      details.querySelector(".openapi-schema__preview-details-preview")
    ).toBeNull();
  });

  it("shows the preview while the body is collapsed", () => {
    const details = mount({ preview: <p>The owner of the item.</p> });
    const preview = details.querySelector(
      ".openapi-schema__preview-details-preview"
    ) as HTMLElement;
    const body = details.children[2] as HTMLElement;

    expect(details.dataset.collapsed).toBe("true");
    expect(body.style.display).toBe("none");
    expect(preview.style.display).toBe("");
    // The browser never hides the preview: the element stays natively open.
    expect(details.open).toBe(true);
  });

  it("toggles the body and the exposed state from the summary", () => {
    const details = mount({ preview: <p>The owner of the item.</p> });
    const summary = details.querySelector("summary") as HTMLElement;
    const body = details.children[2] as HTMLElement;

    expect(summary.getAttribute("aria-expanded")).toBe("false");
    click(summary);
    expect(details.dataset.collapsed).toBe("false");
    expect(summary.getAttribute("aria-expanded")).toBe("true");
    expect(body.style.display).toBe("");

    click(summary);
    expect(details.dataset.collapsed).toBe("true");
    expect(summary.getAttribute("aria-expanded")).toBe("false");
    expect(body.style.display).toBe("none");
    expect(details.open).toBe(true);
  });

  it("starts expanded when open is set", () => {
    const details = mount({ open: true });
    expect(details.dataset.collapsed).toBe("false");
    expect(
      details.querySelector("summary")?.getAttribute("aria-expanded")
    ).toBe("true");
  });

  it("does not toggle from clicks in the preview", () => {
    const details = mount({
      preview: (
        <>
          <p>Text to select.</p>
          <a href="#more">More</a>
          <button type="button">Copy</button>
          <input type="text" />
          <details>
            <summary>More</summary>
            <p>Hidden</p>
          </details>
        </>
      ),
    });

    for (const target of Array.from(
      details.querySelectorAll(".openapi-schema__preview-details-preview *")
    )) {
      click(target);
    }

    expect(details.dataset.collapsed).toBe("true");
    expect(
      details.querySelector("summary")?.getAttribute("aria-expanded")
    ).toBe("false");
  });

  it("lets a <details> in the preview toggle on its own", () => {
    const details = mount({
      preview: (
        <details>
          <summary>More</summary>
          <p>Hidden</p>
        </details>
      ),
    });
    const inner = details.querySelector(
      ".openapi-schema__preview-details-preview details"
    ) as HTMLDetailsElement;

    // The outer disclosure ignores the click, so the browser's default
    // action (not run by jsdom) is the only thing that toggles the inner one.
    const event = new MouseEvent("click", { bubbles: true, cancelable: true });
    act(() => {
      (inner.querySelector("summary") as HTMLElement).dispatchEvent(event);
    });

    expect(event.defaultPrevented).toBe(false);
    expect(details.dataset.collapsed).toBe("true");
  });

  it("prevents the native toggle on the summary", () => {
    const details = mount({});
    const event = new MouseEvent("click", { bubbles: true, cancelable: true });
    act(() => {
      (details.querySelector("summary") as HTMLElement).dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(true);
  });
});
