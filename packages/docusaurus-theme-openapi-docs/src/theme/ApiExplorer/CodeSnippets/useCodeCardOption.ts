/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import { useEffect, useState } from "react";

import { useStorageSlot } from "@docusaurus/theme-common";

import type { Language } from "./code-snippets-types";
import type { CodeCardOption } from "./CodeCard";
import {
  readStoredOptions,
  resolveCodeCardOption,
  writeStoredOption,
} from "./codeCardOptions";

export const CODE_CARD_STORAGE_KEY = "docusaurus.openapi.code-card";

/**
 * The selected code card option, shared by every code card on the page (the
 * right panel and the Try it drawer) and kept across pages. The storage key
 * is constant because a storage slot keeps the key it was created with. The
 * local choice covers storage that cannot be written; any change to the
 * stored value replaces it.
 */
export default function useCodeCardOption(
  language: Language | undefined,
  options: CodeCardOption[],
  enabled: boolean
): [string | undefined, (value: string) => void] {
  const [stored, storedSlot] = useStorageSlot(
    enabled ? CODE_CARD_STORAGE_KEY : null
  );
  const [local, setLocal] = useState<{ language: string; value: string }>();

  useEffect(() => {
    setLocal(undefined);
  }, [stored]);

  const option = language
    ? resolveCodeCardOption(
        language,
        options,
        local?.language === language.language ? local.value : undefined,
        readStoredOptions(stored)[language.language]
      )
    : undefined;

  const select = (value: string) => {
    if (!language) return;
    setLocal({ language: language.language, value });
    storedSlot.set(writeStoredOption(stored, language.language, value));
  };

  return [option, select];
}
