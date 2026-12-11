/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React from "react";

import { translate } from "@docusaurus/Translate";

/** The `externalValue` of an example that has no inline `value`. */
export function externalOnlyValue(example: unknown): string | undefined {
  const { value, externalValue } = (example ?? {}) as {
    value?: unknown;
    externalValue?: unknown;
  };
  const url = typeof externalValue === "string" ? externalValue.trim() : "";
  return value === undefined && url ? url : undefined;
}

/** Whether a set of named examples has an example with an inline value. */
export function hasInlineExample(examples: unknown): boolean {
  return Object.values(examples ?? {}).some(
    (example: any) => example?.value !== undefined
  );
}

/**
 * An example that has only an `externalValue`. An absolute http(s) or
 * protocol-relative URL is a link; any other value is relative to the spec
 * file, so it shows as text.
 */
export default function ExternalExample({ url }: { url: string }) {
  return (
    <p className="openapi-example__external">
      {translate({
        id: "theme.openapi.example.externalValue",
        message: "External value:",
      })}{" "}
      {/^(https?:)?\/\//i.test(url) ? (
        <a href={url} target="_blank" rel="noopener noreferrer">
          {url}
        </a>
      ) : (
        <code>{url}</code>
      )}
    </p>
  );
}
