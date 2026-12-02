/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React, { useEffect, useId, useRef, useState } from "react";

import { translate } from "@docusaurus/Translate";
import ApiCodeBlock from "@theme/ApiExplorer/ApiCodeBlock";
import CompactSelect, {
  type CompactSelectOption,
} from "@theme/ApiExplorer/CompactSelect";

import codegen from "postman-code-generators";

import { Language } from "./code-snippets-types";

let codegenLabels: Map<string, string> | undefined;

export function languageLabel(lang: Language): string {
  if (lang.language === "nodejs") return "Node.js";
  codegenLabels ??= new Map(
    codegen
      .getLanguageList()
      .map((item: any) => [item.key, item.label] as [string, string])
  );
  return (
    codegenLabels.get(lang.language) ??
    lang.language.charAt(0).toUpperCase() + lang.language.slice(1)
  );
}

export type CodeCardOption = CompactSelectOption;

export interface CodeCardProps {
  languages: Language[];
  language: Language;
  onLanguageChange: (language: string) => void;
  options: CodeCardOption[];
  option?: string;
  onOptionChange: (value: string) => void;
  code: string;
}

function LanguageLogo({ language }: { language: Language }) {
  return (
    <span
      aria-hidden="true"
      className={`openapi-code-card__logo openapi-tabs__code-item--${language.logoClass}`}
    />
  );
}

function LanguageMenu({
  languages,
  language,
  onLanguageChange,
}: Pick<CodeCardProps, "languages" | "language" | "onLanguageChange">) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();
  const label = translate({
    id: "theme.openapi.codeCard.language",
    message: "Language",
  });

  const selectedIndex = Math.max(
    0,
    languages.findIndex((lang) => lang.language === language.language)
  );

  useEffect(() => {
    if (!open) return;
    setActive(selectedIndex);
    listRef.current?.focus({ preventScroll: true });
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    const list = listRef.current;
    const item = list?.children[active] as HTMLElement | undefined;
    if (!open || !list || !item) return;
    if (item.offsetTop < list.scrollTop) {
      list.scrollTop = item.offsetTop;
    } else if (
      item.offsetTop + item.offsetHeight >
      list.scrollTop + list.clientHeight
    ) {
      list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight;
    }
  }, [open, active]);

  const close = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  const choose = (index: number) => {
    onLanguageChange(languages[index].language);
    close();
  };

  const onListKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    const last = languages.length - 1;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActive((i) => Math.min(i + 1, last));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActive((i) => Math.max(i - 1, 0));
        break;
      case "Home":
        event.preventDefault();
        setActive(0);
        break;
      case "End":
        event.preventDefault();
        setActive(last);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(active);
        break;
      case "Escape":
        event.preventDefault();
        event.stopPropagation();
        close();
        break;
      case "Tab":
        close();
        break;
      default:
        if (event.key.length === 1) {
          const key = event.key.toLowerCase();
          const match = languages.findIndex(
            (lang, i) =>
              i > active && languageLabel(lang).toLowerCase().startsWith(key)
          );
          const wrapped =
            match >= 0
              ? match
              : languages.findIndex((lang) =>
                  languageLabel(lang).toLowerCase().startsWith(key)
                );
          if (wrapped >= 0) setActive(wrapped);
        }
    }
  };

  return (
    <div ref={rootRef} className="openapi-code-card__menu">
      <button
        ref={buttonRef}
        type="button"
        className="openapi-code-card__menu-button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-label={`${label}: ${languageLabel(language)}`}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <LanguageLogo language={language} />
        {languageLabel(language)}
      </button>
      {open && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          className="openapi-code-card__menu-list"
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={`${id}-${active}`}
          onKeyDown={onListKeyDown}
        >
          {languages.map((lang, index) => (
            <li
              key={lang.language}
              id={`${id}-${index}`}
              role="option"
              aria-selected={index === selectedIndex}
              className={
                index === active
                  ? "openapi-code-card__menu-item openapi-code-card__menu-item--active"
                  : "openapi-code-card__menu-item"
              }
              onPointerMove={() => setActive(index)}
              onClick={() => choose(index)}
            >
              <LanguageLogo language={lang} />
              {languageLabel(lang)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function CodeCard({
  languages,
  language,
  onLanguageChange,
  options,
  option,
  onOptionChange,
  code,
}: CodeCardProps): React.JSX.Element {
  return (
    <div className="openapi-code-card">
      <div className="openapi-code-card__header">
        <LanguageMenu
          languages={languages}
          language={language}
          onLanguageChange={onLanguageChange}
        />
        {options.length > 1 && option !== undefined && (
          <CompactSelect
            className="openapi-code-card__variant"
            label={translate({
              id: "theme.openapi.codeCard.variant",
              message: "Example",
            })}
            value={option}
            options={options}
            onChange={onOptionChange}
          />
        )}
      </div>
      {/* @ts-ignore */}
      <ApiCodeBlock
        language={language.highlight}
        className="openapi-explorer__code-block openapi-code-card__code"
        showLineNumbers={false}
      >
        {code}
      </ApiCodeBlock>
    </div>
  );
}
