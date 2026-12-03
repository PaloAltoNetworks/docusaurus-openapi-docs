/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React, { useEffect, useMemo, useState } from "react";

import { useStorageSlot } from "@docusaurus/theme-common";
import { translate } from "@docusaurus/Translate";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import ApiCodeBlock from "@theme/ApiExplorer/ApiCodeBlock";
import { tryBuildPostmanRequest } from "@theme/ApiExplorer/buildPostmanRequest";
import CodeTabs from "@theme/ApiExplorer/CodeTabs";
import { useResolvedEncoding } from "@theme/ApiExplorer/EncodingSelection/useResolvedEncoding";
import useApiLayout from "@theme/ApiExplorer/useApiLayout";
import { useTypedSelector } from "@theme/ApiItem/hooks";
import type { ThemeConfig } from "docusaurus-theme-openapi-docs/src/types";
import cloneDeep from "lodash/cloneDeep";
import codegen from "postman-code-generators";
import * as sdk from "postman-collection";

import { CodeSample, Language } from "./code-snippets-types";
import CodeCard, { type CodeCardOption } from "./CodeCard";
import {
  getCodeSampleSourceFromLanguage,
  mergeArraysbyLanguage,
  mergeCodeSampleLanguage,
  generateLanguageSet,
} from "./languages";

export const languageSet: Language[] = generateLanguageSet();

export interface Props {
  pathTemplate?: string;
  postman: sdk.Request;
  codeSamples: CodeSample[];
  maskCredentials?: boolean;
  requestBody?: import("docusaurus-plugin-openapi-docs/src/openapi/types").RequestBodyObject;
}

function CodeTab({ children, hidden, className }: any): React.JSX.Element {
  return (
    <div role="tabpanel" className={className} {...{ hidden }}>
      {children}
    </div>
  );
}

/** Align with Docusaurus `<Tabs groupId="code-samples">` persisted tab value. */
function resolveOuterLanguageFromPersistedTab(
  persistedTab: string | null,
  langs: Language[]
): Language {
  if (langs.length === 1) {
    return langs[0];
  }
  const matched = langs.find((lang) => lang.language === persistedTab);
  if (matched) {
    return matched;
  }
  return langs[0];
}

function CodeSnippets({
  pathTemplate,
  postman,
  codeSamples,
  maskCredentials: propMaskCredentials,
  requestBody,
}: Props) {
  const { siteConfig } = useDocusaurusContext();

  const contentType = useTypedSelector((state: any) => state.contentType.value);
  const accept = useTypedSelector((state: any) => state.accept.value);
  const server = useTypedSelector((state: any) => state.server.value);
  const body = useTypedSelector((state: any) => state.body);

  const pathParams = useTypedSelector((state: any) => state.params.path);
  const queryParams = useTypedSelector((state: any) => state.params.query);
  const cookieParams = useTypedSelector((state: any) => state.params.cookie);
  const headerParams = useTypedSelector((state: any) => state.params.header);

  const auth = useTypedSelector((state: any) => state.auth);

  // Check if credential masking is enabled (default: true)
  const maskCredentials = propMaskCredentials ?? true;

  // Clone Auth if maskCredentials is not false
  const cleanedAuth = maskCredentials
    ? (() => {
        const clonedAuth = cloneDeep(auth);
        let placeholder: string;

        function cleanCredentials(obj: any) {
          for (const key in obj) {
            if (typeof obj[key] === "object" && obj[key] !== null) {
              // use name as placeholder if exists
              const comboAuthId = Object.keys(obj).join(" and ");
              const authOptions =
                clonedAuth?.options?.[key] ??
                clonedAuth?.options?.[comboAuthId];
              placeholder = authOptions?.find(
                (opt: any) => opt.key === key
              )?.name;
              obj[key] = cleanCredentials(obj[key]);
            } else {
              obj[key] = `<${placeholder ?? key}>`;
            }
          }

          return obj;
        }

        return {
          ...clonedAuth,
          data: cleanCredentials(clonedAuth.data),
        };
      })()
    : auth;

  const encoding = useResolvedEncoding(requestBody);

  // Create a Postman request object using cleanedAuth or original auth
  const { request: cleanedPostmanRequest, error: bodyError } =
    tryBuildPostmanRequest(postman, {
      pathTemplate,
      queryParams,
      pathParams,
      cookieParams,
      contentType,
      accept,
      headerParams,
      body,
      server,
      auth: cleanedAuth,
      encoding,
    });

  const themeConfig = siteConfig.themeConfig as ThemeConfig;
  const hideGeneratedSnippets =
    themeConfig?.api?.hideGeneratedSnippets ?? false;

  // User-defined languages array
  // Can override languageSet, change order of langs, override options and variants
  const userDefinedLanguageSet =
    (siteConfig?.themeConfig?.languageTabs as Language[] | undefined) ??
    languageSet;

  const mergedLangs = useMemo(() => {
    const filteredLanguageSet = languageSet.filter((ls) => {
      return userDefinedLanguageSet?.some((lang) => {
        return lang.language === ls.language;
      });
    });
    return mergeCodeSampleLanguage(
      mergeArraysbyLanguage(userDefinedLanguageSet, filteredLanguageSet),
      codeSamples
    );
  }, [userDefinedLanguageSet, codeSamples]);

  const layout = useApiLayout();
  const [persistedOuterTab, persistedOuterTabSlot] = useStorageSlot(
    "docusaurus.tab.code-samples"
  );

  const initialOuterLanguage = useMemo(
    () => resolveOuterLanguageFromPersistedTab(persistedOuterTab, mergedLangs),
    [persistedOuterTab, mergedLangs]
  );

  const [selectedVariant, setSelectedVariant] = useState<string | undefined>();
  const [selectedSample, setSelectedSample] = useState<string | undefined>();
  const [language, setLanguage] = useState(() =>
    resolveOuterLanguageFromPersistedTab(persistedOuterTab, mergedLangs)
  );

  useEffect(() => {
    const next = resolveOuterLanguageFromPersistedTab(
      persistedOuterTab,
      mergedLangs
    );
    setLanguage((prev) => {
      if (prev?.language !== next.language) {
        return next;
      }
      return mergedLangs.find((l) => l.language === next.language) ?? next;
    });
  }, [persistedOuterTab, mergedLangs]);
  const [codeText, setCodeText] = useState<string>("");
  const [codeSampleCodeText, setCodeSampleCodeText] = useState<string>(() =>
    getCodeSampleSourceFromLanguage(language)
  );

  // Reset selectedSample whenever the active language changes so the inner
  // tab strip falls back to its first sample instead of trying to match an
  // id that belongs to a different language's samples.
  useEffect(() => {
    setSelectedSample(language?.samples?.[0]);
    if (layout === "modern") setSelectedVariant(undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language?.language]);

  useEffect(() => {
    if (!cleanedPostmanRequest) {
      setCodeText("");
      return;
    }
    if (language && !!language.sample) {
      setCodeSampleCodeText(getCodeSampleSourceFromLanguage(language));
    }

    if (language && !!language.options) {
      codegen.convert(
        language.language,
        language.variant,
        cleanedPostmanRequest,
        language.options,
        (error: any, snippet: string) => {
          if (error) {
            return;
          }
          setCodeText(snippet);
        }
      );
    } else if (language && !language.options) {
      const langSource = mergedLangs.filter(
        (lang) => lang.language === language.language
      );

      // Merges user-defined language with default languageSet
      // This allows users to define only the minimal properties necessary in languageTabs
      // User-defined properties should override languageSet properties
      const mergedLanguage = { ...langSource[0], ...language };
      codegen.convert(
        mergedLanguage.language,
        mergedLanguage.variant,
        cleanedPostmanRequest,
        mergedLanguage.options,
        (error: any, snippet: string) => {
          if (error) {
            return;
          }
          setCodeText(snippet);
        }
      );
    } else {
      setCodeText("");
    }
  }, [
    accept,
    body,
    contentType,
    cookieParams,
    headerParams,
    language,
    pathParams,
    postman,
    queryParams,
    server,
    cleanedPostmanRequest,
    mergedLangs,
  ]);
  // no dependencies was intentionally set for this particular hook. it's safe as long as if conditions are set
  useEffect(function onSelectedVariantUpdate() {
    if (
      cleanedPostmanRequest &&
      selectedVariant &&
      selectedVariant !== language?.variant
    ) {
      codegen.convert(
        language.language,
        selectedVariant,
        cleanedPostmanRequest,
        language.options,
        (error: any, snippet: string) => {
          if (error) {
            return;
          }
          setCodeText(snippet);
        }
      );
    }
  });

  // no dependencies was intentionally set for this particular hook. it's safe as long as if conditions are set
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(function onSelectedSampleUpdate() {
    if (
      language &&
      language.samples &&
      language.samplesSources &&
      selectedSample &&
      selectedSample !== language.sample
    ) {
      const sampleIndex = language.samples.findIndex(
        (smp) => smp === selectedSample
      );
      setCodeSampleCodeText(language.samplesSources[sampleIndex]);
    }
  });

  if (bodyError) {
    return (
      <p role="alert">
        {translate({
          id: "theme.openapi.request.body.fileFieldError",
          message: bodyError,
        })}
      </p>
    );
  }

  if (language === undefined) {
    return null;
  }

  if (layout === "modern") {
    const options: CodeCardOption[] = [
      ...(language.samples ?? []).map((sample, index) => ({
        value: `sample:${sample}`,
        label: language.samplesLabels?.[index] ?? sample,
      })),
      ...(hideGeneratedSnippets && language.samples?.length
        ? []
        : language.variants.map((variant) => ({
            value: `variant:${variant.toLowerCase()}`,
            label: variant,
          }))),
    ];
    const configuredVariant = `variant:${language.variant?.toLowerCase()}`;
    const defaultOption =
      language.samples?.length ||
      !options.some((opt) => opt.value === configuredVariant)
        ? options[0]?.value
        : configuredVariant;
    const chosen = [
      selectedSample && language.samples?.includes(selectedSample)
        ? `sample:${selectedSample}`
        : undefined,
      selectedVariant ? `variant:${selectedVariant.toLowerCase()}` : undefined,
    ].find((value) => options.some((opt) => opt.value === value));
    const option = chosen ?? defaultOption;

    return (
      <CodeCard
        languages={mergedLangs}
        language={language}
        onLanguageChange={(value) => {
          if (value === language.language) return;
          const next = mergedLangs.find((lang) => lang.language === value);
          if (!next) return;
          setSelectedSample(next.samples?.[0]);
          setSelectedVariant(undefined);
          setLanguage(next);
          persistedOuterTabSlot.set(value);
        }}
        options={options}
        option={option}
        onOptionChange={(value) => {
          const [kind, ...rest] = value.split(":");
          const name = rest.join(":");
          if (kind === "sample") {
            const index = language.samples?.indexOf(name) ?? -1;
            setSelectedSample(name);
            setSelectedVariant(undefined);
            setCodeSampleCodeText(language.samplesSources?.[index] ?? "");
          } else {
            setSelectedSample(undefined);
            setSelectedVariant(name);
            setLanguage((prev) => ({ ...prev, variant: name }));
          }
        }}
        code={option?.startsWith("sample:") ? codeSampleCodeText : codeText}
      />
    );
  }

  return (
    <>
      {/* Outer language tabs */}
      <CodeTabs
        groupId="code-samples"
        action={{
          setLanguage: setLanguage,
          setSelectedVariant: setSelectedVariant,
          setSelectedSample: setSelectedSample,
        }}
        languageSet={mergedLangs}
        defaultValue={initialOuterLanguage.language}
        lazy
      >
        {mergedLangs.map((lang) => {
          return (
            <CodeTab
              value={lang.language}
              label={lang.language}
              key={lang.language}
              attributes={{
                className: `openapi-tabs__code-item--${lang.logoClass}`,
              }}
            >
              {/* Inner x-codeSamples tabs */}
              {lang.samples && (
                <CodeTabs
                  className="openapi-tabs__code-container-inner"
                  action={{
                    setLanguage: setLanguage,
                    setSelectedSample: setSelectedSample,
                  }}
                  includeSample={true}
                  currentLanguage={lang}
                  defaultValue={
                    selectedSample && lang.samples.includes(selectedSample)
                      ? selectedSample
                      : lang.samples[0]
                  }
                  languageSet={mergedLangs}
                  lazy
                >
                  {lang.samples.map((sample, index) => {
                    return (
                      <CodeTab
                        value={sample}
                        label={
                          lang.samplesLabels
                            ? lang.samplesLabels[index]
                            : sample
                        }
                        key={`${lang.language}-${sample}`}
                        attributes={{
                          className: `openapi-tabs__code-item--sample`,
                        }}
                      >
                        {/* @ts-ignore */}
                        <ApiCodeBlock
                          language={lang.highlight}
                          className="openapi-explorer__code-block"
                          showLineNumbers={true}
                        >
                          {codeSampleCodeText}
                        </ApiCodeBlock>
                      </CodeTab>
                    );
                  })}
                </CodeTabs>
              )}

              {/* Inner generated code snippets */}
              {!(hideGeneratedSnippets && lang.samples?.length) && (
                <CodeTabs
                  className="openapi-tabs__code-container-inner"
                  action={{
                    setLanguage: setLanguage,
                    setSelectedVariant: setSelectedVariant,
                  }}
                  includeVariant={true}
                  currentLanguage={lang}
                  defaultValue={selectedVariant}
                  languageSet={mergedLangs}
                  lazy
                >
                  {lang.variants.map((variant, index) => {
                    return (
                      <CodeTab
                        value={variant.toLowerCase()}
                        label={variant.toUpperCase()}
                        key={`${lang.language}-${variant}`}
                        attributes={{
                          className: `openapi-tabs__code-item--variant`,
                        }}
                      >
                        {/* @ts-ignore */}
                        <ApiCodeBlock
                          language={lang.highlight}
                          className="openapi-explorer__code-block"
                          showLineNumbers={true}
                        >
                          {codeText}
                        </ApiCodeBlock>
                      </CodeTab>
                    );
                  })}
                </CodeTabs>
              )}
            </CodeTab>
          );
        })}
      </CodeTabs>
    </>
  );
}

export default CodeSnippets;
