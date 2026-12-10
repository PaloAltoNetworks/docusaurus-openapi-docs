/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import useApiLayout, { type ApiLayout } from "@theme/ApiExplorer/useApiLayout";

import {
  type ConstraintOptions,
  getConstraintMessage,
  getQualifierMessage,
} from "../../markdown/schema";
import type { SchemaObject } from "../../types";

export type QualifierMessageBuilder = (
  schema?: SchemaObject,
  options?: ConstraintOptions
) => string | undefined;

/** The constraint message builder of `layout`. */
export function qualifierMessageFor(
  layout: ApiLayout
): QualifierMessageBuilder {
  return layout === "modern" ? getConstraintMessage : getQualifierMessage;
}

/** The constraint message builder of the current API layout. */
export function useQualifierMessage(): QualifierMessageBuilder {
  return qualifierMessageFor(useApiLayout());
}
