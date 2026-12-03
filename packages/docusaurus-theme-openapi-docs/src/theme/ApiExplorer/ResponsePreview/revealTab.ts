/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

interface HorizontalBox {
  left: number;
  right: number;
}

/**
 * Horizontal scroll distance that brings `item` inside `row`, keeping it
 * `padding` pixels away from both edges (where the overflow fade is).
 */
export function revealDelta(
  item: HorizontalBox,
  row: HorizontalBox,
  padding: number
): number {
  const width = row.right - row.left - 2 * padding;
  if (item.right - item.left > width) return item.left - (row.left + padding);
  if (item.left < row.left + padding) return item.left - (row.left + padding);
  if (item.right > row.right - padding)
    return item.right - (row.right - padding);
  return 0;
}

/**
 * Scrolls only `row` (not the page or a modal) so that `tab` is visible. The
 * first and last tabs scroll the row all the way to its end, so no fraction
 * of a pixel stays hidden under the fade.
 */
export function revealTab(row: HTMLElement, tab: HTMLElement): void {
  const padding = parseFloat(getComputedStyle(row).scrollPaddingInlineStart);
  const delta = revealDelta(
    tab.getBoundingClientRect(),
    row.getBoundingClientRect(),
    Number.isNaN(padding) ? 0 : padding
  );
  if (delta === 0) return;
  const isEdgeTab =
    tab === row.firstElementChild || tab === row.lastElementChild;
  row.scrollBy({
    left: isEdgeTab ? Math.sign(delta) * row.scrollWidth : delta,
    behavior: "smooth",
  });
}
