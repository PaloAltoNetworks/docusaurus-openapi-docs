/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import { useState } from "react";

import { useStorageSlot } from "@docusaurus/theme-common";

import type { Language } from "./code-snippets-types";
import type { CodeCardOption } from "./CodeCard";
import {
  resolveCodeCardOption,
  storedCodeCardOption,
  writeStoredOption,
} from "./codeCardOptions";

export const CODE_CARD_STORAGE_KEY = "docusaurus.openapi.code-card";

/**
 * The selected code card option, shared by every code card on the page (the
 * right panel and the Try it drawer) and kept across pages. All languages
 * share one storage key, because a storage slot keeps the key it was created
 * with. The local choice covers storage that cannot be written: it applies
 * while the stored option it replaced does not change.
 */
export default function useCodeCardOption(
  language: Language | undefined,
  options: CodeCardOption[],
  enabled: boolean
): [string | undefined, (value: string) => void] {
  const [stored, storedSlot] = useStorageSlot(
    enabled ? CODE_CARD_STORAGE_KEY : null
  );
  const [local, setLocal] = useState<{
    language: string;
    value: string;
    replaced: string | undefined;
  }>();

  const storedOption = language
    ? storedCodeCardOption(language, stored)
    : undefined;
  const localOption =
    local?.language === language?.language && local?.replaced === storedOption
      ? local?.value
      : undefined;

  const option = language
    ? resolveCodeCardOption(language, options, localOption, storedOption)
    : undefined;

  const select = (value: string) => {
    if (!language) return;
    setLocal({ language: language.language, value, replaced: storedOption });
    storedSlot.set(writeStoredOption(storedSlot.get(), language, value));
  };

  return [option, select];
}
