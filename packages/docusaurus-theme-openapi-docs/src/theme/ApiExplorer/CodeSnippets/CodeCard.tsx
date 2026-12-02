/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React, { useId } from "react";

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
        <Select
          className="openapi-code-card__language"
          label={translate({
            id: "theme.openapi.codeCard.language",
            message: "Language",
          })}
          value={language.language}
          options={languages.map((lang) => ({
            value: lang.language,
            label: languageLabel(lang),
          }))}
          onChange={onLanguageChange}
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
