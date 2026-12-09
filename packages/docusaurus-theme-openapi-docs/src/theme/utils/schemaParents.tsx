/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React, { createContext, useContext, useMemo } from "react";

import { PLACEHOLDER_NAME } from "./fieldAnchors";

interface SchemaParents {
  parents: string[];
  field: boolean;
}

const SchemaParentsContext = createContext<SchemaParents>({
  parents: [],
  field: false,
});

/** Marks the rows below it as fields of the parents, or not when `field` is false. */
export function SchemaFieldRows({
  field = true,
  children,
}: {
  field?: boolean;
  children: React.ReactNode;
}): React.JSX.Element {
  const { parents } = useContext(SchemaParentsContext);
  const value = useMemo(() => ({ parents, field }), [parents, field]);
  return (
    <SchemaParentsContext.Provider value={value}>
      {children}
    </SchemaParentsContext.Provider>
  );
}

/** Adds the field `name` to the parent names of the fields below it. */
export function SchemaParentsProvider({
  name,
  children,
}: {
  name: string;
  children: React.ReactNode;
}): React.JSX.Element {
  const { parents, field } = useContext(SchemaParentsContext);
  const value = useMemo(
    () => ({
      parents: field
        ? [...parents, name === PLACEHOLDER_NAME ? "*" : name]
        : parents,
      field: false,
    }),
    [parents, field, name]
  );
  return (
    <SchemaParentsContext.Provider value={value}>
      {children}
    </SchemaParentsContext.Provider>
  );
}

/** The parent names of the field `name`, as a `parent.` prefix. */
export function ParentPrefix({
  name,
}: {
  name: string | undefined;
}): React.JSX.Element | null {
  const { parents, field } = useContext(SchemaParentsContext);
  if (!field || parents.length === 0 || !name?.trim()) {
    return null;
  }
  return (
    <span className="openapi-schema__parents">{`${parents.join(".")}.`}</span>
  );
}
