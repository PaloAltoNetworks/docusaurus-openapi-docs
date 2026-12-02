/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

// Elements inside a <summary> that must keep their own click behavior. The
// code block button group covers the Copy and Word wrap buttons that
// Docusaurus renders for fenced code in a description.
const INTERACTIVE_SELECTOR = [
  "a",
  "button",
  "input",
  "select",
  "textarea",
  "[role='button']",
  "[class*='buttonGroup']",
].join(",");

// Details preventDefaults clicks inside <summary> to toggle, which would
// swallow clicks on these elements.
export function isInteractiveTarget(target: EventTarget | null): boolean {
  const el = target as { closest?: (selector: string) => unknown } | null;
  return (
    typeof el?.closest === "function" && !!el.closest(INTERACTIVE_SELECTOR)
  );
}
