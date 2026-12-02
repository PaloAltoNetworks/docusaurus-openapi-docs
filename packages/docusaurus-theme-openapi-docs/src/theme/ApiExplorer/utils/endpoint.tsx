/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React from "react";

export function renderPath(path: string) {
  return path.split(/({[a-z0-9-_]+})/gi).map((segment, i) => {
    const match = segment.match(/^{([a-z0-9-_]+)}$/i);
    if (!match) return segment;
    return (
      <span key={i} className="openapi__method-endpoint-param">
        :{match[1]}
      </span>
    );
  });
}

export function statusTone(code: number | string) {
  const value = String(code);
  if (value.startsWith("2")) return "success";
  if (value.startsWith("4") || value.startsWith("5")) return "danger";
  return "info";
}
