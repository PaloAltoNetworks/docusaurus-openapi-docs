/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import { isInteractiveTarget } from "./interactive";

// Minimal stand-in for an element: matches when its tag, role or class list
// satisfies one of the selectors in the comma separated list.
function fakeElement(tag: string, attrs: { role?: string; cls?: string } = {}) {
  return {
    closest(selector: string) {
      return selector.split(",").some((s) => {
        if (s === tag) return true;
        if (s === "[role='button']") return attrs.role === "button";
        if (s === "[class*='buttonGroup']") {
          return (attrs.cls ?? "").includes("buttonGroup");
        }
        return false;
      })
        ? this
        : null;
    },
  } as unknown as EventTarget;
}

describe("isInteractiveTarget", () => {
  it.each(["a", "button", "input", "select", "textarea"])(
    "matches %s",
    (tag) => {
      expect(isInteractiveTarget(fakeElement(tag))).toBe(true);
    }
  );

  it("matches role=button and code block button groups", () => {
    expect(isInteractiveTarget(fakeElement("div", { role: "button" }))).toBe(
      true
    );
    expect(
      isInteractiveTarget(fakeElement("span", { cls: "buttonGroup_x" }))
    ).toBe(true);
  });

  it("ignores plain content and missing targets", () => {
    expect(isInteractiveTarget(fakeElement("p"))).toBe(false);
    expect(isInteractiveTarget(null)).toBe(false);
  });
});
