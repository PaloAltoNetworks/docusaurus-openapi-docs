/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React from "react";

import BrowserOnly from "@docusaurus/BrowserOnly";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import SkeletonLoader from "@theme/SkeletonLoader";
import type { ThemeConfig } from "docusaurus-theme-openapi-docs/src/types";

interface Props {
  size: "sm" | "md";
  children: () => React.ReactNode;
}

export default function SchemaRendering({
  size,
  children,
}: Props): React.JSX.Element {
  const { siteConfig } = useDocusaurusContext();
  const clientOnly = (siteConfig.themeConfig as ThemeConfig).api
    ?.clientOnlySchemas;
  if (clientOnly) {
    return (
      <BrowserOnly fallback={<SkeletonLoader size={size} />}>
        {() => <>{children()}</>}
      </BrowserOnly>
    );
  }
  return <>{children()}</>;
}
