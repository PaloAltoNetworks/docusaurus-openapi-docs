/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import { useState } from "react";

import { setAccept } from "@theme/ApiExplorer/Accept/slice";
import { setContentType } from "@theme/ApiExplorer/ContentType/slice";
import { useTypedDispatch, useTypedSelector } from "@theme/ApiItem/hooks";

export function preferredMimeType(mimeTypes: string[]): string | undefined {
  return (
    mimeTypes.find((type) => type.includes("json")) ??
    mimeTypes.find((type) => type.includes("xml")) ??
    mimeTypes[0]
  );
}

/**
 * Media type selection for one body: a local choice, else the page's
 * Content-Type (request) or Accept (response) value when it is one of the
 * body's types, else a JSON-first default. Only values that the page store
 * offers as options are written to it.
 */
export default function useMimeSelection(
  mimeTypes: string[],
  kind: "request" | "response",
  { followStore = true }: { followStore?: boolean } = {}
): [string | undefined, (value: string) => void] {
  const dispatch = useTypedDispatch();
  const slice = kind === "request" ? "contentType" : "accept";
  const storeValue = useTypedSelector((state: any) => state[slice]?.value);
  const storeOptions: string[] =
    useTypedSelector((state: any) => state[slice]?.options) ?? [];
  const [localValue, setLocalValue] = useState<string | undefined>();

  const selected =
    localValue && mimeTypes.includes(localValue)
      ? localValue
      : followStore && mimeTypes.includes(storeValue)
        ? storeValue
        : preferredMimeType(mimeTypes);

  const select = (value: string) => {
    if (followStore && storeOptions.includes(value)) {
      setLocalValue(undefined);
      dispatch(kind === "request" ? setContentType(value) : setAccept(value));
    } else {
      setLocalValue(value);
    }
  };

  return [selected, select];
}
