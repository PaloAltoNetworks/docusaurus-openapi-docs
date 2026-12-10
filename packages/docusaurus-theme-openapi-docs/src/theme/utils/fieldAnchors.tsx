/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React, { createContext, useContext, useEffect } from "react";

import { useLocation } from "@docusaurus/router";
import { translate } from "@docusaurus/Translate";
import useBrokenLinks from "@docusaurus/useBrokenLinks";
import useIsBrowser from "@docusaurus/useIsBrowser";

import { InCallbackContext } from "./tabsUtils";

interface AnchorBase {
  base: string;
  nested: boolean;
}

const FieldAnchorContext = createContext<AnchorBase | undefined>(undefined);

const FIELD_ANCHOR = /^(param|request|response)-/;

export const PLACEHOLDER_NAME = "property name*";

const FIELD_ROW = ".openapi-schema__list-item, .openapi-params__list-item";

function anchorId(parent: AnchorBase, name: string | undefined) {
  if (!name || name === PLACEHOLDER_NAME || !name.trim()) {
    return undefined;
  }
  const segment = name.trim().replace(/[\s%]+/g, "_");
  return `${parent.base}${parent.nested ? "." : "-"}${segment}`;
}

/**
 * Sets the anchor base for the fields below it: `prefix` starts a new base
 * (for example `request` or `response-200`), `name` adds one level, and
 * `disabled` turns anchors off.
 */
export function FieldAnchorScope({
  prefix,
  name,
  disabled,
  children,
}: {
  prefix?: string;
  name?: string;
  disabled?: boolean;
  children: React.ReactNode;
}): React.JSX.Element {
  const parent = useContext(FieldAnchorContext);
  let value: AnchorBase | undefined;
  if (disabled) {
    value = undefined;
  } else if (prefix) {
    value = { base: prefix, nested: false };
  } else if (name === undefined) {
    value = parent;
  } else if (parent) {
    const base = anchorId(parent, name);
    value = base ? { base, nested: true } : undefined;
  }
  return (
    <FieldAnchorContext.Provider value={value}>
      {children}
    </FieldAnchorContext.Provider>
  );
}

export function useFieldAnchor(name: string | undefined): string | undefined {
  const parent = useContext(FieldAnchorContext);
  const inCallback = useContext(InCallbackContext);
  const brokenLinks = useBrokenLinks();
  const id = parent && !inCallback ? anchorId(parent, name) : undefined;
  if (id) {
    brokenLinks.collectAnchor(id);
  }
  return id;
}

export function FieldAnchorLink({
  id,
  name,
}: {
  id: string | undefined;
  name: string | undefined;
}): React.JSX.Element | null {
  if (!id) {
    return null;
  }
  const label = translate(
    {
      id: "theme.common.headingLinkTitle",
      message: "Direct link to {heading}",
      description: "Title for link to heading",
    },
    { heading: name ?? "" }
  );
  return (
    <a
      className="hash-link"
      href={`#${id}`}
      aria-label={label}
      title={label}
      onClick={(event) => event.stopPropagation()}
    />
  );
}

function findTab(panel: HTMLElement): HTMLElement | undefined {
  const container = panel.parentElement;
  if (!container) {
    return undefined;
  }
  const index = Array.from(container.children)
    .filter((child) => child.getAttribute("role") === "tabpanel")
    .indexOf(panel);
  for (let root = container.parentElement; root; root = root.parentElement) {
    const tablist = Array.from(
      root.querySelectorAll<HTMLElement>("[role=tablist]")
    ).find((list) => !container.contains(list));
    if (tablist) {
      return tablist.querySelectorAll<HTMLElement>("[role=tab]")[index];
    }
  }
  return undefined;
}

function reveal(target: HTMLElement): void {
  const hidden: HTMLElement[] = [];
  for (
    let node: HTMLElement | null = target.parentElement;
    node;
    node = node.parentElement
  ) {
    if (node.matches("[role=tabpanel][hidden]")) {
      hidden.unshift(node);
    } else if (
      node.matches("details:not([open]), details[data-collapsed=true]")
    ) {
      hidden.unshift(node);
    }
  }
  for (const node of hidden) {
    if (node.matches("details")) {
      node.querySelector<HTMLElement>(":scope > summary")?.click();
    } else {
      findTab(node)?.click();
    }
  }
}

function hashTarget(hash: string): string | undefined {
  const raw = hash.slice(1);
  if (!FIELD_ANCHOR.test(raw)) {
    return undefined;
  }
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

/**
 * When the URL hash points to a parameter or schema field that is in a
 * collapsed section or a hidden tab, opens them and scrolls to the field.
 * A field that is already visible is left to the browser and the router.
 */
function useRevealFieldAnchor(): void {
  const { hash } = useLocation();
  const hydrated = useIsBrowser();
  useEffect(() => {
    const id = hydrated ? hashTarget(hash) : undefined;
    if (!id) {
      return undefined;
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    let reveals = 0;
    const attempt = () => {
      attempts += 1;
      const target = document.getElementById(id);
      if (target && target.getClientRects().length > 0) {
        if (reveals > 0 || attempts > 1) {
          target.scrollIntoView({ block: "start" });
          timer = setTimeout(
            () => target.scrollIntoView({ block: "start" }),
            400
          );
        }
        return;
      }
      if (target && !target.matches(FIELD_ROW)) {
        return;
      }
      if (target) {
        if (reveals >= 3) {
          return;
        }
        reveal(target);
        reveals += 1;
      }
      if (attempts < 100) {
        timer = setTimeout(attempt, target ? 200 : 50);
      }
    };
    attempt();
    return () => clearTimeout(timer);
  }, [hash, hydrated]);
}

export function FieldAnchorRevealer(): null {
  useRevealFieldAnchor();
  return null;
}
