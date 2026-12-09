/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React, { createContext, useContext, useMemo } from "react";

import { PLACEHOLDER_NAME } from "./fieldAnchors";

const SchemaParentsContext = createContext<string[]>([]);

/** Adds `name` to the parent names of the fields below it. */
export function SchemaParentsProvider({
  name,
  children,
}: {
  name: string;
  children: React.ReactNode;
}): React.JSX.Element {
  const parents = useContext(SchemaParentsContext);
  const value = useMemo(
    () => [...parents, name === PLACEHOLDER_NAME ? "*" : name],
    [parents, name]
  );
  return (
    <SchemaParentsContext.Provider value={value}>
      {children}
    </SchemaParentsContext.Provider>
  );
}

/** The parent names of the nested field `name`, as a `parent.` prefix. */
export function ParentPrefix({
  name,
}: {
  name: string | undefined;
}): React.JSX.Element | null {
  const parents = useContext(SchemaParentsContext);
  if (parents.length === 0 || !name?.trim()) {
    return null;
  }
  return (
    <span className="openapi-schema__parents">{`${parents.join(".")}.`}</span>
  );
}
