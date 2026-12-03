/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import { revealDelta } from "./revealTab";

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
