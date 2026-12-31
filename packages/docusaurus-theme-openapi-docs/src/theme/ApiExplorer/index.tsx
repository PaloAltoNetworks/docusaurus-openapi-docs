/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React from "react";

import { useDoc } from "@docusaurus/plugin-content-docs/client";
import CodeSnippets from "@theme/ApiExplorer/CodeSnippets";
import Request from "@theme/ApiExplorer/Request";
import Response from "@theme/ApiExplorer/Response";
import ResponsePreview from "@theme/ApiExplorer/ResponsePreview";
import SecuritySchemes from "@theme/ApiExplorer/SecuritySchemes";
import TryItDrawer from "@theme/ApiExplorer/TryItDrawer";
import useApiLayout from "@theme/ApiExplorer/useApiLayout";
import useCanSendRequest from "@theme/ApiExplorer/useCanSendRequest";
import type { ApiItem } from "docusaurus-plugin-openapi-docs/src/types";
import * as sdk from "postman-collection";

import { BodyInitializer } from "./Body";

const NO_CODE_SAMPLES: any[] = [];

function ApiExplorer({
  item,
  infoPath,
}: {
  item: NonNullable<ApiItem>;
  infoPath?: string;
}) {
  const metadata = useDoc();
  const { mask_credentials } = metadata.frontMatter;
  const layout = useApiLayout();
  const canSend = useCanSendRequest(item.method);

  const postman = new sdk.Request(
    item.postman
      ? sdk.Request.isRequest(item.postman)
        ? (item.postman as any).toJSON()
        : (item.postman as any)
      : {}
  );

  const snippets = item.method !== "event" && (
    <CodeSnippets
      pathTemplate={item.path}
      postman={postman}
      codeSamples={(item as any)["x-codeSamples"] ?? NO_CODE_SAMPLES}
      maskCredentials={mask_credentials}
      requestBody={item.requestBody}
    />
  );

  if (layout === "modern") {
    return (
      <div className="openapi-explorer--modern">
        {!canSend && (
          <BodyInitializer
            jsonRequestBodyExample={item.jsonRequestBodyExample}
            requestBodyMetadata={item.requestBody}
            required={item.requestBody?.required}
          />
        )}
        {snippets}
        <ResponsePreview responses={item.responses as any} />
        {canSend && (
          <TryItDrawer item={item} infoPath={infoPath} snippets={snippets} />
        )}
      </div>
    );
  }

  return (
    <>
      <SecuritySchemes infoPath={infoPath} />
      {snippets}
      <Request item={item} />
      <Response item={item} />
    </>
  );
}

export default ApiExplorer;
