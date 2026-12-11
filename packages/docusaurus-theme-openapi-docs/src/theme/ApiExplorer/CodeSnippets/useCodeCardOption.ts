/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import { useMemo, useSyncExternalStore } from "react";

import { useStorageSlot } from "@docusaurus/theme-common";

import type { Language } from "./code-snippets-types";
import type { CodeCardOption } from "./CodeCard";
import {
  resolveCodeCardOption,
  storedCodeCardOption,
  writeStoredOption,
} from "./codeCardOptions";

export const CODE_CARD_STORAGE_KEY = "docusaurus.openapi.code-card";

// The choices that storage could not save, and the stored value they replace.
let unsaved: { raw: string; over: string | null } | undefined;
const unsavedListeners = new Set<() => void>();

function setUnsaved(next: typeof unsaved) {
  unsaved = next;
  unsavedListeners.forEach((listener) => listener());
}

function subscribeUnsaved(listener: () => void) {
  unsavedListeners.add(listener);
  return () => {
    unsavedListeners.delete(listener);
  };
}

const getUnsaved = () => unsaved;

/** For tests. */
export function resetUnsavedCodeCardOptions() {
  setUnsaved(undefined);
}

/**
 * The selected code card option, shared by every code card on the page (the
 * right panel and the Try it drawer) and kept across pages. All languages
 * share one storage key, because a storage slot keeps the key it was created
 * with. When storage cannot save a choice, the choice stays in memory until
 * the stored value changes.
 */
export default function useCodeCardOption(
  language: Language | undefined,
  options: CodeCardOption[]
): [string | undefined, (value: string) => void] {
  const [stored, storedSlot] = useStorageSlot(CODE_CARD_STORAGE_KEY);
  const pending = useSyncExternalStore(subscribeUnsaved, getUnsaved, () => {
    return undefined;
  });
  const raw = pending && pending.over === stored ? pending.raw : stored;

  const option = useMemo(
    () =>
      language
        ? resolveCodeCardOption(
            language,
            options,
            storedCodeCardOption(language, raw)
          )
        : undefined,
    [language, options, raw]
  );

  const select = (value: string) => {
    if (!language) return;
    const current = storedSlot.get();
    const live = unsaved && unsaved.over === current ? unsaved.raw : current;
    const next = writeStoredOption(live, language, value);
    storedSlot.set(next);
    const saved = storedSlot.get();
    setUnsaved(saved === next ? undefined : { raw: next, over: saved });
  };

  return [option, select];
}
