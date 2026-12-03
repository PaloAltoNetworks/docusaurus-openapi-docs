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
  beforeAll(() => {
    (globalThis as any).getComputedStyle = () => ({
      scrollPaddingInlineStart: "0px",
    });
  });
  afterAll(() => {
    delete (globalThis as any).getComputedStyle;
  });

  function setup() {
    const tabs = [0, 1, 2].map((i) => ({
      getBoundingClientRect: () => ({
        left: 80 + i * 120,
        right: 180 + i * 120,
      }),
    }));
    const scrollBy = jest.fn();
    const row = {
      firstElementChild: tabs[0],
      lastElementChild: tabs[2],
      scrollWidth: 360,
      getBoundingClientRect: () => ({ left: 100, right: 280 }),
      scrollBy,
    };
    return {
      row: row as unknown as HTMLElement,
      tabs: tabs as unknown as HTMLElement[],
      scrollBy,
    };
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
