/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React from "react";

import BrowserOnly from "@docusaurus/BrowserOnly";
import ExecutionEnvironment from "@docusaurus/ExecutionEnvironment";
import { translate } from "@docusaurus/Translate";
import useIsBrowser from "@docusaurus/useIsBrowser";
import { openTryIt } from "@theme/ApiExplorer/TryItDrawer/events";
import useCanSendRequest from "@theme/ApiExplorer/useCanSendRequest";
import { renderPath } from "@theme/ApiExplorer/utils/endpoint";
import { useTypedSelector } from "@theme/ApiItem/hooks";
import clsx from "clsx";

function resolveServerUrl(serverValue: any): string {
  if (!serverValue?.url) return "";
  let url: string = serverValue.url.replace(/\/$/, "");
  if (serverValue.variables) {
    Object.keys(serverValue.variables).forEach((variable) => {
      url = url.replace(
        `{${variable}}`,
        serverValue.variables?.[variable].default ?? ""
      );
    });
  }
  return url;
}

function EndpointActions({ canTry }: { canTry: boolean }) {
  if (!canTry) return null;
  return (
    <div className="openapi__method-endpoint-actions">
      <button
        type="button"
        className="openapi__method-endpoint-btn openapi__method-endpoint-try"
        onClick={openTryIt}
      >
        {translate({ id: "theme.openapi.endpoint.tryIt", message: "Try it" })}
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" d="M8 5v14l11-7z" />
        </svg>
      </button>
    </div>
  );
}

export interface Props {
  method: string;
  path: string;
  context?: "endpoint" | "callback";
}

function EndpointBar({
  method,
  path,
  actions,
  serverUrl,
}: Props & { actions?: React.ReactNode; serverUrl?: string }) {
  const isBrowser = useIsBrowser();
  return (
    <div className="openapi__method-endpoint-row openapi-endpoint-bar">
      <pre className="openapi__method-endpoint">
        <span
          className={clsx(
            "openapi-method-badge",
            `openapi-method-badge--${method.toLowerCase()}`
          )}
        >
          {method === "event" ? "Webhook" : method.toUpperCase()}
        </span>{" "}
        {method !== "event" && (
          <h2
            className="openapi__method-endpoint-path"
            title={isBrowser && serverUrl ? `${serverUrl}${path}` : undefined}
          >
            {renderPath(path)}
          </h2>
        )}
      </pre>
      {actions}
    </div>
  );
}

function ClientMethodEndpoint({ method, path, context }: Props) {
  const serverValue = useTypedSelector((state: any) => state.server.value);
  const isCallback = context === "callback";
  const canTry = useCanSendRequest(method);

  return (
    <EndpointBar
      method={method}
      path={path}
      serverUrl={isCallback ? undefined : resolveServerUrl(serverValue)}
      actions={
        !isCallback && method !== "event" ? (
          <BrowserOnly>{() => <EndpointActions canTry={canTry} />}</BrowserOnly>
        ) : undefined
      }
    />
  );
}

function MethodEndpoint(props: Props) {
  // During SSR, render without Redux store access to avoid "Cannot read properties
  // of null (reading 'store')" errors caused by useSelector running outside a Provider.
  if (!ExecutionEnvironment.canUseDOM) {
    return <EndpointBar {...props} />;
  }
  return <ClientMethodEndpoint {...props} />;
}

export default MethodEndpoint;
