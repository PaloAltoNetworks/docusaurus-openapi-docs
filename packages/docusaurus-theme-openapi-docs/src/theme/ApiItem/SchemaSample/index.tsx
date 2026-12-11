/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React from "react";

import useApiLayout from "@theme/ApiExplorer/useApiLayout";
import CodeBlock from "@theme/CodeBlock";

export interface SchemaSampleProps {
  title?: string;
  sample: unknown;
}

/** The example of a standalone schema page: a card in the modern layout. */
export default function SchemaSample({
  title,
  sample,
}: SchemaSampleProps): React.JSX.Element | null {
  const layout = useApiLayout();
  if (sample === undefined) {
    return null;
  }
  const code = JSON.stringify(sample, null, 2);
  if (layout !== "modern") {
    return (
      <CodeBlock language="json" title={title}>
        {code}
      </CodeBlock>
    );
  }
  return (
    <div className="openapi-response-preview openapi-schema-sample">
      {title && (
        <div className="openapi-response-preview__header">
          <span className="openapi-schema-sample__title">{title}</span>
        </div>
      )}
      <div className="openapi-response-preview__body">
        <CodeBlock language="json" className="openapi-response-preview__code">
          {code}
        </CodeBlock>
      </div>
    </div>
  );
}
