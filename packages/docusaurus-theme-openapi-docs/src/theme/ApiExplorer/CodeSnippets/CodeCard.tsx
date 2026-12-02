/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React, { useEffect, useId, useRef } from "react";

import { translate } from "@docusaurus/Translate";
import ApiCodeBlock from "@theme/ApiExplorer/ApiCodeBlock";

import { Language } from "./code-snippets-types";

const LANGUAGE_LABELS: Record<string, string> = {
  c: "C",
  csharp: "C#",
  curl: "cURL",
  dart: "Dart",
  go: "Go",
  java: "Java",
  javascript: "JavaScript",
  kotlin: "Kotlin",
  nodejs: "Node.js",
  "objective-c": "Objective-C",
  ocaml: "OCaml",
  php: "PHP",
  powershell: "PowerShell",
  python: "Python",
  r: "R",
  ruby: "Ruby",
  rust: "Rust",
  shell: "Shell",
  swift: "Swift",
};

export function languageLabel(lang: Language): string {
  return (
    LANGUAGE_LABELS[lang.language] ??
    lang.codeSampleLanguage ??
    lang.language.charAt(0).toUpperCase() + lang.language.slice(1)
  );
}

export interface CodeCardOption {
  value: string;
  label: string;
}

export interface CodeCardProps {
  languages: Language[];
  language: Language;
  onLanguageChange: (language: string) => void;
  options: CodeCardOption[];
  option?: string;
  onOptionChange: (value: string) => void;
  code: string;
}

function Select({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: string;
  options: CodeCardOption[];
  onChange: (value: string) => void;
  className?: string;
}) {
  const id = useId();
  return (
    <span className={className}>
      <label htmlFor={id} className="openapi-code-card__sr-only">
        {label}
      </label>
      <select
        id={id}
        className="openapi-code-card__select"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </span>
  );
}

function LanguageTabs({
  languages,
  language,
  onLanguageChange,
}: Pick<CodeCardProps, "languages" | "language" | "onLanguageChange">) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !active) return;
    const start = active.offsetLeft - list.offsetLeft;
    const end = start + active.offsetWidth;
    if (start < list.scrollLeft || end > list.scrollLeft + list.clientWidth) {
      list.scrollLeft = start - 8;
    }
  }, [language.language]);

  const select = (index: number) => {
    const next = languages[(index + languages.length) % languages.length];
    onLanguageChange(next.language);
    requestAnimationFrame(() =>
      listRef.current
        ?.querySelector<HTMLElement>(`[data-language="${next.language}"]`)
        ?.focus()
    );
  };

  return (
    <div
      ref={listRef}
      className="openapi-code-card__tabs"
      role="tablist"
      aria-label={translate({
        id: "theme.openapi.codeCard.language",
        message: "Language",
      })}
    >
      {languages.map((lang, index) => {
        const selected = lang.language === language.language;
        return (
          <button
            key={lang.language}
            type="button"
            role="tab"
            data-language={lang.language}
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            className="openapi-code-card__tab"
            title={languageLabel(lang)}
            onClick={() => onLanguageChange(lang.language)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") {
                event.preventDefault();
                select(index + 1);
              } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                select(index - 1);
              }
            }}
          >
            <span
              aria-hidden="true"
              className={`openapi-code-card__logo openapi-tabs__code-item--${lang.logoClass}`}
            />
            <span className="openapi-code-card__tab-label">
              {languageLabel(lang)}
            </span>
          </button>
        );
      })}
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
        <LanguageTabs
          languages={languages}
          language={language}
          onLanguageChange={onLanguageChange}
        />
        {options.length > 1 && option !== undefined && (
          <Select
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
