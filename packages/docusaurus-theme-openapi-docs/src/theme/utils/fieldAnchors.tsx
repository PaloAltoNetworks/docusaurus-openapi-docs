/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React, { createContext, useContext } from "react";

import { translate } from "@docusaurus/Translate";

import { InCallbackContext } from "./tabsUtils";

const FieldAnchorContext = createContext<string | undefined>(undefined);

function segment(name: string): string {
  return name.trim().replace(/\s+/g, "-");
}

export function fieldAnchorId(
  base: string | undefined,
  name: string | undefined
): string | undefined {
  if (!base || !name || name.includes("*") || !name.trim()) {
    return undefined;
  }
  return `${base}-${segment(name)}`;
}

/**
 * Sets the anchor prefix for the fields below it: `prefix` starts a new
 * prefix, `name` adds one level to the current prefix.
 */
export function FieldAnchorScope({
  prefix,
  name,
  children,
}: {
  prefix?: string;
  name?: string;
  children: React.ReactNode;
}): React.JSX.Element {
  const parent = useContext(FieldAnchorContext);
  const value = prefix ?? fieldAnchorId(parent, name);
  return (
    <FieldAnchorContext.Provider value={value}>
      {children}
    </FieldAnchorContext.Provider>
  );
}

export function useFieldAnchor(name: string | undefined): string | undefined {
  const base = useContext(FieldAnchorContext);
  const inCallback = useContext(InCallbackContext);
  return inCallback ? undefined : fieldAnchorId(base, name);
}

export function FieldAnchorLink({
  id,
  name,
}: {
  id: string | undefined;
  name: string | undefined;
}): React.JSX.Element | null {
  if (!id) {
    return null;
  }
  return (
    <a
      className="openapi-anchor"
      href={`#${id}`}
      aria-label={translate(
        {
          id: "theme.openapi.schemaItem.anchorLink",
          message: "Direct link to {name}",
        },
        { name: name ?? "" }
      )}
    >
      #
    </a>
  );
}
