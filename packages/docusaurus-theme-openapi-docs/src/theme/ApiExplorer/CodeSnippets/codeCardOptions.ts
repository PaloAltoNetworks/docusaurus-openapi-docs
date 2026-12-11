/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import type { Language } from "./code-snippets-types";
import type { CodeCardOption } from "./CodeCard";

/** The code card menu: the language's code samples, then its generated variants. */
export function codeCardOptions(
  language: Language,
  hideGeneratedSnippets = false
): CodeCardOption[] {
  return [
    ...(language.samples ?? []).map((sample, index) => ({
      value: `sample:${sample}`,
      label: language.samplesLabels?.[index] ?? sample,
    })),
    ...(hideGeneratedSnippets && language.samples?.length
      ? []
      : language.variants.map((variant) => ({
          value: `variant:${variant.toLowerCase()}`,
          label: variant,
        }))),
  ];
}

/**
 * The selected option: the first candidate that is in the menu, else the
 * first code sample, else the configured variant when the menu has it, else
 * the first option.
 */
export function resolveCodeCardOption(
  language: Language,
  options: CodeCardOption[],
  ...candidates: (string | null | undefined)[]
): string | undefined {
  const inMenu = (value: string | null | undefined): value is string =>
    !!value && options.some((option) => option.value === value);
  const chosen = candidates.find(inMenu);
  if (chosen) return chosen;
  const configured = `variant:${language.variant?.toLowerCase()}`;
  return !language.samples?.length && inMenu(configured)
    ? configured
    : options[0]?.value;
}

export function parseCodeCardOption(value: string): {
  kind: "sample" | "variant";
  name: string;
} {
  const separator = value.indexOf(":");
  return {
    kind: value.slice(0, separator) === "sample" ? "sample" : "variant",
    name: value.slice(separator + 1),
  };
}
