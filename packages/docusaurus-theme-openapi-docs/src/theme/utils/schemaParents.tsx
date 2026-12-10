/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React, { createContext, useContext, useMemo } from "react";

import clsx from "clsx";

import { FieldAnchorLink, PLACEHOLDER_NAME } from "./fieldAnchors";

interface SchemaParentsValue {
  parents: string[];
  field: boolean;
}

const SchemaParentsContext = createContext<SchemaParentsValue>({
  parents: [],
  field: false,
});

/**
 * Sets whether the rows below are fields of the parents. With `name`, a
 * field adds its name to the parent names of the rows below it.
 */
export function SchemaParents({
  name,
  field = false,
  children,
}: {
  name?: string;
  field?: boolean;
  children: React.ReactNode;
}): React.JSX.Element {
  const context = useContext(SchemaParentsContext);
  const value = useMemo(
    () => ({
      parents:
        name !== undefined && context.field
          ? [...context.parents, name === PLACEHOLDER_NAME ? "*" : name]
          : context.parents,
      field,
    }),
    [context, name, field]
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

/** The name of a schema row, with its parent prefix and anchor link. */
export function FieldName({
  name,
  anchorId,
  deprecated,
  className,
}: {
  name: string | undefined;
  anchorId?: string;
  deprecated?: boolean;
  className?: string;
}): React.JSX.Element {
  return (
    <>
      <strong
        className={clsx(className, "openapi-schema__property", {
          "openapi-schema__strikethrough": deprecated,
        })}
      >
        <ParentPrefix name={name} />
        {name}
      </strong>
      <FieldAnchorLink id={anchorId} name={name} />
    </>
  );
}
