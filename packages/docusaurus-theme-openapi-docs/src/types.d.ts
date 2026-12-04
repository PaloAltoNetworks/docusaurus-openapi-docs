/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import type { DocFrontMatter as DocusaurusDocFrontMatter } from "@docusaurus/plugin-content-docs";

// Re-export types from plugin for consistency
export type {
  DiscriminatorObject,
  ExternalDocumentationObject,
  SchemaObject,
  XMLObject,
} from "docusaurus-plugin-openapi-docs/src/openapi/types";

export interface ThemeConfig {
  api?: {
    proxy?: string;
    /**
     * Controls how authentication credentials are persisted in the API explorer.
     * - `false`: No persistence (in-memory only)
     * - `"sessionStorage"`: Persist for the browser session (default)
     * - `"localStorage"`: Persist across browser sessions
     */
    authPersistence?: false | "sessionStorage" | "localStorage";
    /** Request timeout in milliseconds. Defaults to 30000 (30 seconds). */
    requestTimeout?: number;
    /**
     * Controls whether cookies and credentials are sent with API requests.
     * - `"omit"`: Never send cookies (useful when docs are on same domain as app)
     * - `"same-origin"`: Send cookies for same-origin requests (default browser behavior)
     * - `"include"`: Always send cookies, even for cross-origin requests
     */
    requestCredentials?: "omit" | "same-origin" | "include";
    /**
     * Controls automatic expansion of nested schema trees in request/response
     * documentation. Inspired by Redoc's `schemaExpansionLevel`.
     *
     * `default` applies whether or not `enabled` is `true` — set
     * `{ default: 1 }` alone to auto-expand the first level on every page
     * without rendering the depth control.
     */
    schemaExpansion?: {
      /** Render an interactive depth control next to each schema header so readers can change the depth at view time. Defaults to `false`. */
      enabled?: boolean;
      /** Initial expansion depth applied on every page load. Use `"all"` to expand everything. Defaults to `0` (all collapsed). */
      default?: number | "all";
      /** Highest numeric depth offered by the UI control. Ignored when `enabled` is `false`. Defaults to `4`. */
      max?: number;
      /** Persist the reader's selected depth in `localStorage`. Only meaningful when `enabled` is `true`; defaults to `true` in that case. */
      persist?: boolean;
    };
    /**
     * When `true`, suppresses Postman-generated code snippets (HTTP, cURL,
     * language variants, etc.) on a per-operation, per-language basis whenever
     * `x-codeSamples` are provided for that language on that operation.
     * Languages without custom samples render generated snippets normally.
     * Defaults to `false` (both custom and generated snippets render side by
     * side, preserving existing behavior).
     */
    hideGeneratedSnippets?: boolean;
    /**
     * When `true`, adds HTTP method badges (GET, POST, ...) to API items in
     * the sidebar. Badge styles have zero specificity, so site CSS can
     * override them. Defaults to `false`.
     */
    sidebarMethodBadges?: boolean;
    /**
     * When `true`, hides the desktop table of contents on API and schema
     * pages so the request and response panels get more width. Defaults to
     * `false`.
     */
    hideTableOfContents?: boolean;
    /**
     * When `true`, parameters and request/response schemas render only in
     * the browser, as in earlier versions, instead of into the static HTML. Use it if
     * a spec or a swizzled schema component fails during the site build.
     * Defaults to `false`.
     */
    clientOnlySchemas?: boolean;
    /**
     * API page layout.
     * - `"classic"` (default): the request form and response always show in
     *   the right panel.
     * - `"modern"`: the right panel shows code samples and response examples;
     *   the request form opens in a "Try it" side panel.
     */
    layout?: "classic" | "modern";
  };
}

export interface DocFrontMatter extends DocusaurusDocFrontMatter {
  /** Provides OpenAPI Docs with a reference path to their respective Info Doc */
  info_path?: string;
  /** Set by the plugin when a markdown version of the page is built (`<page>.md`) */
  markdown_export?: boolean;
  /** OpenAPI spec URL shown in the page actions menu when markdown_export is set */
  download_url?: string;
  /** Page-level API layout; overrides the plugin `apiLayout` and `themeConfig.api.layout` */
  api_layout?: "classic" | "modern";
}
