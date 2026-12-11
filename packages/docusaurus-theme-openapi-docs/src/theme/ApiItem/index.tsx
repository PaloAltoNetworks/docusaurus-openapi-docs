/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React, { useMemo } from "react";

import BrowserOnly from "@docusaurus/BrowserOnly";
import ExecutionEnvironment from "@docusaurus/ExecutionEnvironment";
import { DocProvider } from "@docusaurus/plugin-content-docs/client";
import { HtmlClassNameProvider } from "@docusaurus/theme-common";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import useIsBrowser from "@docusaurus/useIsBrowser";
import { createAuth } from "@theme/ApiExplorer/Authorization/slice";
import { normalizeParamValue } from "@theme/ApiExplorer/normalizeParamValue";
import { createPersistenceMiddleware } from "@theme/ApiExplorer/persistenceMiddleware";
import { createStorage } from "@theme/ApiExplorer/storage-utils";
import DocItemLayout from "@theme/ApiItem/Layout";
import CodeBlock from "@theme/CodeBlock";
import type { Props } from "@theme/DocItem";
import DocItemMetadata from "@theme/DocItem/Metadata";
import MarkdownExport from "@theme/MarkdownExport";
import { SchemaExpansionProvider } from "@theme/SchemaExpansion";
import SkeletonLoader from "@theme/SkeletonLoader";
import { FieldAnchorRevealer } from "@theme/utils/fieldAnchors";
import clsx from "clsx";
import type {
  ParameterObject,
  ServerObject,
} from "docusaurus-plugin-openapi-docs/src/openapi/types";
import type { ApiItem as ApiItemType } from "docusaurus-plugin-openapi-docs/src/types";
import type {
  DocFrontMatter,
  ThemeConfig,
} from "docusaurus-theme-openapi-docs/src/types";
import { ungzip } from "pako";
import { Provider } from "react-redux";

import { createStoreWithoutState, createStoreWithState } from "./store";

let ApiExplorer = (_: { item: any; infoPath: any }) => <div />;

if (ExecutionEnvironment.canUseDOM) {
  ApiExplorer = require("@theme/ApiExplorer").default;
}

interface ApiFrontMatter extends DocFrontMatter {
  readonly api?: ApiItemType;
}

interface SchemaFrontMatter extends DocFrontMatter {
  readonly schema?: boolean;
}

interface SampleFrontMatter extends DocFrontMatter {
  readonly sample?: any;
}

function base64ToUint8Array(base64: string) {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

// @ts-ignore
export default function ApiItem(props: Props): JSX.Element {
  const docHtmlClassName = `docs-doc-id-${props.content.metadata.id}`;
  const MDXComponent = props.content;
  const { frontMatter } = MDXComponent;
  const {
    info_path: infoPath,
    markdown_export: markdownExport,
    download_url: downloadUrl,
  } = frontMatter as DocFrontMatter;
  const markdownExportLinks = markdownExport ? (
    <MarkdownExport
      permalink={props.content.metadata.permalink}
      downloadUrl={downloadUrl}
    />
  ) : null;
  const { api: rawApi } = frontMatter as ApiFrontMatter;
  const { schema } = frontMatter as SchemaFrontMatter;
  const { sample } = frontMatter as SampleFrontMatter;
  // decompress and parse
  const api = useMemo(() => {
    if (!rawApi) {
      return rawApi;
    }
    try {
      return JSON.parse(
        new TextDecoder().decode(ungzip(base64ToUint8Array(rawApi as any)))
      ) as ApiItemType;
    } catch {
      return rawApi;
    }
  }, [rawApi]);
  const { siteConfig } = useDocusaurusContext();
  const themeConfig = siteConfig.themeConfig as ThemeConfig;
  const options = themeConfig.api;
  const isBrowser = useIsBrowser();

  const store2 = useMemo(() => {
    // Regex for 2XX status
    const statusRegex = new RegExp("(20[0-9]|2[1-9][0-9])");

    let store: any = {};
    const persistenceMiddleware = createPersistenceMiddleware(options);

    // Create list of only 2XX response content types to create request samples from
    let acceptArray: any = [];
    for (const [code, content] of Object.entries(api?.responses ?? [])) {
      if (statusRegex.test(code)) {
        acceptArray.push(Object.keys(content.content ?? {}));
      }
    }
    acceptArray = acceptArray.flat();

    const content = api?.requestBody?.content ?? {};
    const contentTypeArray = Object.keys(content);
    const accept = { value: acceptArray[0], options: acceptArray };
    const contentType = {
      value: contentTypeArray[0],
      options: contentTypeArray,
    };

    // Init store for SSR, with the media types the browser store starts with
    if (!isBrowser) {
      store = createStoreWithoutState({ accept, contentType }, [
        persistenceMiddleware,
      ]);
    }

    // Init store for CSR to hydrate components
    if (isBrowser) {
      const servers = api?.servers ?? [];
      const params = {
        path: [] as ParameterObject[],
        query: [] as ParameterObject[],
        header: [] as ParameterObject[],
        cookie: [] as ParameterObject[],
      };
      api?.parameters?.forEach(
        (param: { in: "path" | "query" | "header" | "cookie" }) => {
          const paramType = param.in;
          const paramsArray: ParameterObject[] = params[paramType];
          const p = param as any;
          // Prefill order: schema.default, then example sources. `default` is
          // semantically a server-side fallback, so for required params authors
          // typically rely on `example` / `examples`. See #544 and #1079.
          const firstNamedExample =
            p.examples && typeof p.examples === "object"
              ? (Object.values(p.examples) as any[]).find(
                  (example) => example?.value !== undefined
                )?.value
              : undefined;
          const prefill =
            p.schema?.default ??
            p.example ??
            p.schema?.example ??
            firstNamedExample;
          const value = normalizeParamValue(prefill);
          const initialized =
            value !== undefined
              ? ({ ...param, value } as unknown as ParameterObject)
              : (param as ParameterObject);
          paramsArray?.push(initialized);
        }
      );
      const auth = createAuth({
        security: api?.security,
        securitySchemes: api?.securitySchemes,
        options,
      });

      const storage = createStorage(
        options?.authPersistence ?? "sessionStorage"
      );
      // TODO: determine way to rehydrate without flashing
      // const acceptValue = window?.sessionStorage.getItem("accept");
      // const contentTypeValue = window?.sessionStorage.getItem("contentType");
      const server = storage.getItem("server");
      const serverObject = server
        ? (JSON.parse(server) as ServerObject)
        : undefined;

      store = createStoreWithState(
        {
          accept,
          contentType,
          server: {
            value: serverObject?.url ? serverObject : undefined,
            options: servers,
          },
          response: { value: undefined },
          body: { type: "empty" },
          params,
          auth,
          schemaSelection: { selections: {} },
          encodingSelection: {},
        },
        [persistenceMiddleware]
      );
    }

    return store;
  }, [api, isBrowser, options]);

  if (api) {
    return (
      <DocProvider content={props.content}>
        <HtmlClassNameProvider className={docHtmlClassName}>
          <DocItemMetadata />
          <FieldAnchorRevealer />
          <DocItemLayout>
            <Provider store={store2}>
              <SchemaExpansionProvider>
                <div className={clsx("row", "theme-api-markdown")}>
                  <div className="col col--7 openapi-left-panel__container">
                    {markdownExportLinks}
                    <MDXComponent />
                  </div>
                  <div className="col col--5 openapi-right-panel__container">
                    <BrowserOnly fallback={<SkeletonLoader size="lg" />}>
                      {() => {
                        return <ApiExplorer item={api} infoPath={infoPath} />;
                      }}
                    </BrowserOnly>
                  </div>
                </div>
              </SchemaExpansionProvider>
            </Provider>
          </DocItemLayout>
        </HtmlClassNameProvider>
      </DocProvider>
    );
  } else if (schema) {
    return (
      <DocProvider content={props.content}>
        <HtmlClassNameProvider className={docHtmlClassName}>
          <DocItemMetadata />
          <DocItemLayout>
            <SchemaExpansionProvider>
              <div className={clsx("row", "theme-api-markdown")}>
                <div className="col col--7 openapi-left-panel__container schema">
                  {markdownExportLinks}
                  <MDXComponent />
                </div>
                <div className="col col--5 openapi-right-panel__container">
                  <CodeBlock language="json" title={`${frontMatter.title}`}>
                    {JSON.stringify(sample, null, 2)}
                  </CodeBlock>
                </div>
              </div>
            </SchemaExpansionProvider>
          </DocItemLayout>
        </HtmlClassNameProvider>
      </DocProvider>
    );
  }

  // Non-API docs
  return (
    <DocProvider content={props.content}>
      <HtmlClassNameProvider className={docHtmlClassName}>
        <DocItemMetadata />
        <DocItemLayout>
          <div className="row">
            <div className="col col--12 markdown">
              {markdownExportLinks}
              <MDXComponent />
            </div>
          </div>
        </DocItemLayout>
      </HtmlClassNameProvider>
    </DocProvider>
  );
}
