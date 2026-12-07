/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

/**
 * The spec loader replaces a circular reference with the string
 * "circular(Name)", or "circular()" when the target has no title.
 * Returns the name ("" when untitled), or undefined for other values.
 */
export function circularName(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  return value.match(/^circular\(([\s\S]*)\)$/)?.[1];
}
