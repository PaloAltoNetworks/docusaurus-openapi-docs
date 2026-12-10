/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import useApiLayout from "@theme/ApiExplorer/useApiLayout";

import {
  getConstraintMessage,
  getQualifierMessage,
} from "../../markdown/schema";

/** The constraint message builder of the current API layout. */
export function useQualifierMessage(): typeof getQualifierMessage {
  return useApiLayout() === "modern"
    ? getConstraintMessage
    : getQualifierMessage;
}
