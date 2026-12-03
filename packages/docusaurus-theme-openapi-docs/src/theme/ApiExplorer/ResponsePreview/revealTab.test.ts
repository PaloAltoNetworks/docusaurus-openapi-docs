/**
 * @jest-environment jsdom
 */

/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import { revealDelta, revealTab } from "./revealTab";

describe("revealDelta", () => {
  const row = { left: 100, right: 400 };

  it("does not scroll when the tab is clear of both fades", () => {
    expect(revealDelta({ left: 150, right: 200 }, row, 24)).toBe(0);
  });

  it("scrolls left so a tab under the start fade is clear of it", () => {
    expect(revealDelta({ left: 110, right: 160 }, row, 24)).toBe(-14);
    expect(revealDelta({ left: 50, right: 90 }, row, 24)).toBe(-74);
  });

  it("scrolls right so a tab under the end fade is clear of it", () => {
    expect(revealDelta({ left: 340, right: 390 }, row, 24)).toBe(14);
    expect(revealDelta({ left: 420, right: 470 }, row, 24)).toBe(94);
  });

  it("aligns a tab wider than the clear area with its start", () => {
    expect(revealDelta({ left: 300, right: 700 }, row, 24)).toBe(176);
  });
});

describe("revealTab", () => {
  function setup() {
    const row = document.createElement("div");
    const tabs = [0, 1, 2].map((i) => {
      const tab = document.createElement("button");
      tab.getBoundingClientRect = () =>
        ({ left: 80 + i * 120, right: 180 + i * 120 }) as DOMRect;
      row.appendChild(tab);
      return tab;
    });
    row.getBoundingClientRect = () => ({ left: 100, right: 280 }) as DOMRect;
    Object.defineProperty(row, "scrollWidth", { value: 360 });
    const scrollBy = jest.fn();
    row.scrollBy = scrollBy as unknown as typeof row.scrollBy;
    return { row, tabs, scrollBy };
  }

  it("scrolls by the distance for a partly hidden middle tab", () => {
    const { row, tabs, scrollBy } = setup();
    revealTab(row, tabs[1]);
    expect(scrollBy).toHaveBeenCalledWith({ left: 20, behavior: "smooth" });
  });

  it("scrolls all the way to the end for the last tab", () => {
    const { row, tabs, scrollBy } = setup();
    revealTab(row, tabs[2]);
    expect(scrollBy).toHaveBeenCalledWith({ left: 360, behavior: "smooth" });
  });

  it("scrolls all the way to the start for the first tab", () => {
    const { row, tabs, scrollBy } = setup();
    revealTab(row, tabs[0]);
    expect(scrollBy).toHaveBeenCalledWith({ left: -360, behavior: "smooth" });
  });
});
