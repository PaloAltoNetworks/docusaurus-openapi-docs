/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React from "react";

import { Collapsible, useCollapsible } from "@docusaurus/theme-common";
import clsx from "clsx";

interface PreviewDetailsProps {
  /** The name line. Rendered as the only content of `<summary>`. */
  summary: React.ReactElement<React.HTMLAttributes<HTMLElement>>;
  /** Shown between the summary and the body, also while collapsed. */
  preview?: React.ReactNode;
  /** Whether the body starts expanded. */
  open?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * A disclosure like Docusaurus' `Details`, with a slot for content that stays
 * visible while the body is collapsed.
 *
 * `Details` has no such slot, and content placed in `<summary>` is read as the
 * button's name and breaks text selection and nested controls. Here `<summary>`
 * holds only the name line. The `<details>` element stays natively open and
 * `Collapsible` hides the body, so the preview, which is a sibling of the
 * body, is never hidden by the browser.
 */
const PreviewDetails: React.FC<PreviewDetailsProps> = ({
  summary,
  preview,
  open = false,
  className,
  children,
}) => {
  const { collapsed, setCollapsed } = useCollapsible({ initialState: !open });

  return (
    <details
      className={clsx("openapi-schema__preview-details", className)}
      // Always open: collapsing is done by `Collapsible`, not by the browser.
      open
      data-collapsed={collapsed}
    >
      {React.cloneElement(summary, {
        // The native disclosure state is always "open", so expose the real one.
        "aria-expanded": !collapsed,
        onClick: (event: React.MouseEvent) => {
          // Stop the native toggle; the state above is the source of truth.
          event.preventDefault();
          setCollapsed((value) => !value);
        },
        onMouseDown: (event: React.MouseEvent) => {
          // A double click on the name should not select it.
          if (event.detail > 1) {
            event.preventDefault();
          }
        },
      })}
      {preview && (
        <div className="openapi-schema__preview-details-preview">{preview}</div>
      )}
      <Collapsible lazy={false} collapsed={collapsed}>
        <div className="openapi-schema__preview-details-content">
          {children}
        </div>
      </Collapsible>
    </details>
  );
};

export default PreviewDetails;
