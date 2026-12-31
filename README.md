<h1 align="center">Docusaurus OpenAPI Doc Generator</h1>

<div align="center">
<img width="200" src="https://user-images.githubusercontent.com/9343811/165975569-1bc29814-884c-4931-83df-860043b625b7.svg" />
</div>

<div align="center">

OpenAPI plugin for generating API reference docs in Docusaurus v3 (compatible with [Docusaurus Faster](https://github.com/facebook/docusaurus/issues/10556)).

<img src="https://img.shields.io/badge/dynamic/json?style=for-the-badge&logo=meta&color=blueviolet&label=Docusaurus&query=dependencies%5B%22%40docusaurus%2Fcore%22%5D&url=https%3A%2F%2Fraw.githubusercontent.com%2FPaloAltoNetworks%2Fdocusaurus-openapi-docs%2Fmain%2Fdemo%2Fpackage.json" />
<br/><br/>

[![license](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/blob/HEAD/LICENSE) [![npm latest package](https://img.shields.io/npm/v/docusaurus-plugin-openapi-docs/latest.svg)](https://www.npmjs.com/package/docusaurus-plugin-openapi-docs) [![npm downloads](https://img.shields.io/npm/dm/docusaurus-plugin-openapi-docs.svg)](https://www.npmjs.com/package/docusaurus-plugin-openapi-docs) [![npm canary package](https://img.shields.io/npm/v/docusaurus-plugin-openapi-docs/canary.svg)](https://www.npmjs.com/package/docusaurus-plugin-openapi-docs)
<br/>
[![build](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/actions/workflows/validate.yaml/badge.svg)](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/actions/workflows/validate.yaml) [![prettier](https://img.shields.io/badge/code_style-prettier-ff69b4.svg)](https://github.com/prettier/prettier) [![Cypress.io](https://img.shields.io/badge/tested%20with-Cypress-04C38E.svg)](https://www.cypress.io/) [![jest](https://jestjs.io/img/jest-badge.svg)](https://github.com/facebook/jest) [![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/blob/HEAD/CONTRIBUTING.md#pull-requests)
<br />

</div>

<p align="center">

<img src="https://github.com/user-attachments/assets/38f33ad6-97a9-41de-9e00-31b8298a4e22" width="900" />

</p>

---

## Overview

The `docusaurus-plugin-openapi-docs` package extends the Docusaurus CLI with commands for generating MDX using the OpenAPI specification as the source. The resulting MDX is fully compatible with [plugin-content-docs](https://docusaurus.io/docs/api/plugins/@docusaurus/plugin-content-docs) and can be used to render beautiful reference API docs when combined with the `docusaurus-theme-openapi-docs` theme.

Key Features:

- **Compatible:** Works with Swagger 2.0 and OpenAPI 3.x.
- **Fast:** Convert large OpenAPI specs into MDX docs in seconds. 🔥
- **Stylish:** Based on the same [Infima styling framework](https://infima.dev/) that powers the Docusaurus UI.
- **Flexible:** Supports single, multi and _even micro_ OpenAPI specs.
- **Extensible:** Recognizes common vendor extensions for customizing your docs. See [Supported Vendor Extensions](#supported-vendor-extensions) for details.
- **Two layouts:** The classic layout keeps the request form beside every operation. The modern layout shows code samples and response examples, and opens the request form in a "Try it" panel. See [`layout`](#layout).
- **Readable without JavaScript:** Parameters and schemas render into the static HTML, every field has a link anchor, and an optional markdown version of each page serves AI agents and other text-only clients. See [Markdown export](#markdown-export).

## Compatibility Matrix

| Docusaurus OpenAPI Docs | Docusaurus      |
| ----------------------- | --------------- |
| 5.x.x (current)         | `3.10.0+`       |
| 4.x.x (legacy)          | `3.5.0 - 3.9.2` |
| 3.0.x (end-of-support)  | `3.0.1 - 3.4.0` |
| 2.2.3 (end-of-support)  | `2.4.1 - 2.4.3` |
| 1.7.3 (end-of-support)  | `2.0.1 - 2.2.0` |

Version 5.x requires Node.js 22.19 or later.

## Quick Start (new Docusaurus site)

Run the following to bootstrap a Docusaurus v3 site (classic theme) with `docusaurus-openapi-docs`:

```bash
npx create-docusaurus-openapi-docs my-website
```

```bash
cd my-website
yarn start
```

If all goes well, you should be greeted by a brand new Docusaurus site that includes API reference docs for the ubiquitous Petstore API!

### CLI Options

| Option                            | Description                                           |
| --------------------------------- | ----------------------------------------------------- |
| `-p, --package-manager <manager>` | Use a specific package manager (yarn, npm, pnpm, bun) |
| `-s, --skip-install`              | Skip automatic dependency installation                |

## Installation (existing Docusaurus site)

> Both the plugin and theme are currently designed to pair with a specific Docusaurus release. The Docusaurus badge in the `README.md` and at the top of this page will always reflect the current compatible versions.

### Plugin

```bash
yarn add docusaurus-plugin-openapi-docs
```

### Theme

```bash
yarn add docusaurus-theme-openapi-docs
```

## Configuring `docusaurus.config.ts` (Plugin and theme usage)

Here is an example of properly configuring `docusaurus.config.ts` for `docusaurus-plugin-openapi-docs` and `docusaurus-theme-openapi-docs` usage.

> Note: Instructions may differ slightly for sites that haven't migrated to typescript.

```typescript
// docusaurus.config.ts
// note that parts of the complete config were left out for brevity
import type * as Preset from "@docusaurus/preset-classic";
import type { Config } from "@docusaurus/types";
import type * as Plugin from "@docusaurus/types/src/plugin";
import type * as OpenApiPlugin from "docusaurus-plugin-openapi-docs";

{
  presets: [
    [
      "classic",
      {
        docs: {
          sidebarPath: "./sidebars.ts",
          docItemComponent: "@theme/ApiItem", // Derived from docusaurus-theme-openapi
        },
        theme: {
          customCss: "./src/css/custom.css",
        },
      } satisfies Preset.Options,
    ],
  ],

  plugins: [
    [
      'docusaurus-plugin-openapi-docs',
      {
        id: "api", // plugin id
        docsPluginId: "classic", // configured for preset-classic
        config: {
          petstore: {
            specPath: "examples/petstore.yaml",
            outputDir: "docs/petstore",
            maskCredentials: false, // Disable credential masking in code snippets
            sidebarOptions: {
              groupPathsBy: "tag",
            },
          } satisfies OpenApiPlugin.Options,
        }
      },
    ]
  ],
  themes: ["docusaurus-theme-openapi-docs"], // export theme components
}
```

> Note: You may optionally configure a dedicated `@docusaurus/plugin-content-docs` instance for use with `docusaurus-theme-openapi-docs` by setting `docItemComponent` to `@theme/ApiItem`.

## Plugin Configuration Options

The `docusaurus-plugin-openapi-docs` plugin can be configured with the following options:

| Name           | Type     | Default                           | Description                                                                                                                                                   |
| -------------- | -------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`           | `string` | `null`                            | A unique plugin ID.                                                                                                                                           |
| `docsPlugin`   | `string` | `@docusaurus/plugin-content-docs` | The plugin used to render the OpenAPI docs (ignored if the plugin instance referenced by `docsPluginId` is a `preset`).                                       |
| `docsPluginId` | `string` | `null`                            | The plugin ID associated with the `preset` or configured `docsPlugin` instance used to render the OpenAPI docs (e.g. "your-plugin-id", "classic", "default"). |

### config

`config` can be configured with the following options:

| Name                 | Type      | Default | Description                                                                                                                                                                                           |
| -------------------- | --------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `specPath`           | `string`  | `null`  | Designated URL or path to the source of an OpenAPI specification file or directory of multiple OpenAPI specification files.                                                                           |
| `outputDir`          | `string`  | `null`  | Desired output path for generated MDX and sidebar files.                                                                                                                                              |
| `proxy`              | `string`  | `null`  | _Optional:_ Proxy URL to prepend to base URL when performing API requests from browser. Overrides site-wide `themeConfig.api.proxy` if set.                                                           |
| `template`           | `string`  | `null`  | _Optional:_ Customize MDX content with a desired template.                                                                                                                                            |
| `infoTemplate`       | `string`  | `null`  | _Optional:_ Customize MDX content for **info** pages only.                                                                                                                                            |
| `tagTemplate`        | `string`  | `null`  | _Optional:_ Customize MDX content for **tag** pages only.                                                                                                                                             |
| `schemaTemplate`     | `string`  | `null`  | _Optional:_ Customize MDX content for **schema** pages only.                                                                                                                                          |
| `downloadUrl`        | `string`  | `null`  | _Optional:_ Designated URL for downloading OpenAPI specification. (requires `info` section/doc)                                                                                                       |
| `hideSendButton`     | `boolean` | `null`  | _Optional:_ If set to `true`, hides the “Send API Request” button in the API demo panel.                                                                                                              |
| `apiLayout`          | `string`  | `null`  | _Optional:_ API page layout for this spec: `"classic"` or `"modern"`. Overrides the theme's `layout` option. See [`layout`](#layout).                                                                 |
| `showExtensions`     | `boolean` | `null`  | _Optional:_ If set to `true`, renders operation‑level vendor‑extensions in descriptions.                                                                                                              |
| `maskCredentials`    | `boolean` | `true`  | _Optional:_ If set to `false`, disables credential masking in generated code snippets. By default, credentials are masked for security.                                                               |
| `sidebarOptions`     | `object`  | `null`  | _Optional:_ Set of options for sidebar configuration. See below for a list of supported options.                                                                                                      |
| `version`            | `string`  | `null`  | _Optional:_ Version assigned to a single or micro‑spec API specified in `specPath`.                                                                                                                   |
| `label`              | `string`  | `null`  | _Optional:_ Version label used when generating the version‑selector dropdown menu.                                                                                                                    |
| `baseUrl`            | `string`  | `null`  | _Optional:_ Base URL for versioned docs in the version‑selector dropdown.                                                                                                                             |
| `versions`           | `object`  | `null`  | _Optional:_ Options for versioning configuration. See below for a list of supported options.                                                                                                          |
| `markdownGenerators` | `object`  | `null`  | _Optional:_ Customize MDX content via generator functions. See below for a list of supported options.                                                                                                 |
| `showSchemas`        | `boolean` | `null`  | _Optional:_ If set to `true`, generates standalone schema pages and adds them to the sidebar.                                                                                                         |
| `showInfoPage`       | `boolean` | `true`  | _Optional:_ If set to `false`, disables generation of the info page (overview page with API title and description).                                                                                   |
| `schemasOnly`        | `boolean` | `false` | _Optional:_ If set to `true`, generates only schema pages (no API endpoint pages). Also available as `--schemas-only` CLI flag.                                                                       |
| `disableCompression` | `boolean` | `false` | _Optional:_ If set to `true`, writes the operation JSON into the generated MDX as plain JSON instead of compressed, base64-encoded JSON.                                                              |
| `externalJsonProps`  | `boolean` | `true`  | _Optional:_ If set to `false`, disables externalization of large JSON props. By default, large JSON is written to external files for better build performance.                                        |
| `markdownExport`     | `boolean` | `null`  | _Optional:_ If set to `true`, the build writes a markdown version of each generated page to `<page>.md`. On by default for specs that use the modern layout. See [Markdown export](#markdown-export). |

### Markdown export

Set `markdownExport: true` on a spec to give AI agents, headless browsers and other text-only clients a plain markdown version of every generated page. During `docusaurus build`, the plugin writes `<page>.md` next to each page route, for example `/docs/petstore/add-pet.md` for `/docs/petstore/add-pet`. The markdown includes everything that the page hides behind tabs or collapsed sections: all parameters with their serialization style, all request and response content types, every `oneOf`/`anyOf` option and discriminator mapping, conditional rules, multipart encoding, response links, callbacks, and all nested fields with their full dotted paths. It includes examples from the spec, but not generated code samples.

Info and tag pages list their operations with links to the operation markdown pages. If `downloadUrl` is set, API and info pages also link to the OpenAPI specification. Versions configured under `versions` inherit the setting.

Markdown export is on by default for specs that use the modern layout through `apiLayout: "modern"`, or through `themeConfig.api.layout: "modern"` when the spec has no `apiLayout`. A layout that is set only in page front matter (`api_layout`) or at runtime with `ApiLayoutContext` does not turn it on. Set `markdownExport: false` to turn it off, for example to skip the extra build step: the build reads each exported spec again to write the markdown files. When markdown export is on, the info page does not show its own download button; the "Download API spec" action in the "Copy page" menu replaces it.

`gen-api-docs` decides which pages are exported and writes the `markdown_export` front matter; the build writes markdown files only for pages that have it. After you change `markdownExport`, `apiLayout` or `themeConfig.api.layout`, regenerate the MDX files.

Each page also gets a `<link rel="alternate" type="text/markdown">` tag and a "Copy page" menu with "Copy page" and "View as Markdown" actions. If `downloadUrl` is set, the menu also has a "Download API spec" action on every page. These need the `markdown_export` and `download_url` front matter that `gen-api-docs` adds when the option is enabled, so regenerate the MDX files after you enable it. The keys are added to custom `template`, `infoTemplate`, `tagTemplate` and `schemaTemplate` output too.

The markdown files are written only by `docusaurus build`. They are not available with `docusaurus start`.

### sidebarOptions

`sidebarOptions` can be configured with the following options:

| Name                 | Type      | Default | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| -------------------- | --------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `groupPathsBy`       | `string`  | `null`  | Organize and group sidebar slice by specified option. Note: Currently, `groupPathsBy` contains support for grouping by `tag`, `tagGroup`, and `tagParent` (OpenAPI 3.2 hierarchical tags via `tags[].parent`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `categoryLinkSource` | `string`  | `null`  | Defines what source to use for rendering category link pages when grouping paths by tag. <br/><br/>The supported options are as follows: <br/><br/>`tag`: Sets the category link config type to `doc` and uses the generated tag index page as the category link. <br/><br/>`info`: Sets the category link config type to `doc` and renders the `info` section as the category link (recommended only for multi/micro-spec scenarios). <br/><br/>`auto`: Sets the category link config type to `generated-index` and auto-generates an index page for each tag category. <br/><br/>When omitted, no link config is generated and categories render as expand/collapse groups only. |
| `sidebarCollapsible` | `boolean` | `true`  | Whether sidebar categories are collapsible by default.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `sidebarCollapsed`   | `boolean` | `true`  | Whether sidebar categories are collapsed by default.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `customProps`        | `object`  | `null`  | Additional props for customizing a sidebar item.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `sidebarGenerators`  | `object`  | `null`  | Optional: Customize sidebar rendering with callback functions.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

> You may optionally configure a `sidebarOptions`. In doing so, an individual `sidebar.ts` slice with the configured options will be generated within the respective `outputDir`.
> Use `x-position` vendor extension (or the front matter `position`) on operations to explicitly order sidebar items.

`versions` can be configured with the following options:

| Name          | Type     | Default | Description                                                                                                                |
| ------------- | -------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `specPath`    | `string` | `null`  | Designated URL or path to the source of an OpenAPI specification file or a directory of micro OpenAPI specification files. |
| `outputDir`   | `string` | `null`  | Desired output path for versioned, generated MDX files.                                                                    |
| `label`       | `string` | `null`  | _Optional:_ Version label used when generating the version selector dropdown menu.                                         |
| `baseUrl`     | `string` | `null`  | _Optional:_ Version base URL used when generating the version selector dropdown menu.                                      |
| `downloadUrl` | `string` | `null`  | _Optional:_ Designated URL for downloading the versioned OpenAPI specification.                                            |

> All versions will automatically inherit `sidebarOptions` from the parent/base config.

### markdownGenerators

`markdownGenerators` can be configured with the following options:

| Name                 | Type       | Default | Description                                                                                                                                                                    |
| -------------------- | ---------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `createApiPageMD`    | `function` | `null`  | _Optional:_ Returns a string of the raw markdown body for API pages.<br/><br/>**Function type:** `(pageData: ApiPageMetadata, parseMarkdown?: MarkdownParser) => string`       |
| `createInfoPageMD`   | `function` | `null`  | _Optional:_ Returns a string of the raw markdown body for info pages.<br/><br/>**Function type:** `(pageData: InfoPageMetadata, parseMarkdown?: MarkdownParser) => string`     |
| `createTagPageMD`    | `function` | `null`  | _Optional:_ Returns a string of the raw markdown body for tag pages.<br/><br/>**Function type:** `(pageData: TagPageMetadata, parseMarkdown?: MarkdownParser) => string`       |
| `createSchemaPageMD` | `function` | `null`  | _Optional:_ Returns a string of the raw markdown body for schema pages.<br/><br/>**Function type:** `(pageData: SchemaPageMetadata, parseMarkdown?: MarkdownParser) => string` |

The default generators load a GFM-aware Markdown parser asynchronously, then render
pages synchronously. Custom generators receive the page metadata and the optional parser, and return
a string synchronously. A wrapper around a default generator should forward the
parser as its second argument. If the runtime prevents parser loading, generation
uses the legacy cleaner and a later run can retry the import.

For custom code that imports `lib/markdown/utils`, the one-argument `clean(value)`
form and the `codeFence` / `codeBlock` regex exports are deprecated and retain
legacy regex behavior. They do not provide complete code-fence, footnote or table
handling. In asynchronous setup code, create a cleaner once and call it
synchronously when rendering descriptions:

```js
const {
  createMarkdownCleaner,
} = require("docusaurus-plugin-openapi-docs/lib/markdown/utils");
module.exports = async function createConfig() {
  const cleanDescription = await createMarkdownCleaner();
  return {
    // Other Docusaurus options...
    plugins: [
      [
        "docusaurus-plugin-openapi-docs",
        {
          config: {
            api: {
              specPath: "openapi.yaml",
              outputDir: "docs/api",
              markdownGenerators: {
                createInfoPageMD: (pageData) =>
                  cleanDescription(pageData.description),
              },
            },
          },
        },
      ],
    ],
  };
};
```

### sidebarGenerators

`sidebarGenerators` can be configured with the following options:

| Name            | Type       | Default | Description                                                                                                                                                                                                                                      |
| --------------- | ---------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `createDocItem` | `function` | `null`  | Optional: Returns a `SidebarItemDoc` object containing metadata for a sidebar item.<br/><br/>**Function type:** `(item: ApiPageMetadata \| SchemaPageMetadata, context: { sidebarOptions: SidebarOptions; basePath: string }) => SidebarItemDoc` |

### Performance Optimization

By default, `externalJsonProps` is enabled to optimize Docusaurus build times. This externalizes large JSON objects to separate files, significantly improving build performance for large OpenAPI specs.

**How it works:**

- With `externalJsonProps: true` (default): Large JSON props are written to separate `.json` files and loaded via `require()`. This bypasses MDX AST processing entirely, allowing the bundler to handle JSON more efficiently.

- With `externalJsonProps: false`: Large JSON objects (responses, request bodies, parameters) are embedded directly in the MDX. The MDX compiler must parse these into an AST and serialize them back, which can be slow for deeply nested schemas.

**When to disable:**

You may set `externalJsonProps: false` if you have custom tooling that depends on parsing the MDX files directly:

```typescript
petstore: {
  specPath: "examples/petstore.yaml",
  outputDir: "docs/petstore",
  externalJsonProps: false, // Disable if needed for custom tooling
} satisfies OpenApiPlugin.Options,
```

## Theme Configuration Options

The `docusaurus-theme-openapi-docs` theme can be configured with the following options in `themeConfig.api`:

| Name                    | Type      | Default            | Description                                                                                                                                                                                                                                                                                                                       |
| ----------------------- | --------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `proxy`                 | `string`  | `null`             | _Optional:_ Site-wide proxy URL to prepend to base URL when performing API requests. Can be overridden per-spec via plugin config.                                                                                                                                                                                                |
| `authPersistence`       | `string`  | `"sessionStorage"` | _Optional:_ Determines how auth credentials are persisted. Options: `"localStorage"`, `"sessionStorage"`, or `false` to disable persistence entirely.                                                                                                                                                                             |
| `requestTimeout`        | `number`  | `30000`            | _Optional:_ Request timeout in milliseconds for API requests made from the browser. Defaults to 30 seconds.                                                                                                                                                                                                                       |
| `requestCredentials`    | `string`  | `"same-origin"`    | _Optional:_ Controls cookie behavior for API requests. Options: `"omit"`, `"same-origin"`, or `"include"`.                                                                                                                                                                                                                        |
| `schemaExpansion`       | `object`  | `null`             | _Optional:_ Controls the default expansion depth of nested request/response schema trees and (optionally) renders an inline depth control. See [`schemaExpansion`](#schemaexpansion) below.                                                                                                                                       |
| `hideGeneratedSnippets` | `boolean` | `false`            | _Optional:_ Hides the generated code snippets of a language when the operation has `x-codeSamples` for that language. Languages without custom samples keep their generated snippets.                                                                                                                                             |
| `sidebarMethodBadges`   | `boolean` | `false`            | _Optional:_ Adds HTTP method badges (GET, POST, ...) to API items in the sidebar. The badge styles have zero specificity, so your own sidebar CSS always overrides them.                                                                                                                                                          |
| `hideTableOfContents`   | `boolean` | `false`            | _Optional:_ Hides the desktop table of contents on API and schema pages, so the request and response panels get more width.                                                                                                                                                                                                       |
| `clientOnlySchemas`     | `boolean` | `false`            | _Optional:_ Renders parameters and request/response schemas only in the browser, as in earlier versions. By default they render into the static HTML, so pages work without JavaScript and search engines and AI agents see the fields. Use this option if a spec or a swizzled schema component fails during `docusaurus build`. |
| `layout`                | `string`  | `"classic"`        | _Optional:_ API page layout. `"classic"` always shows the request form and response in the right panel. `"modern"` shows code samples and response examples in the right panel, and opens the request form in a "Try it" side panel. See [`layout`](#layout).                                                                     |

Example:

```typescript
// docusaurus.config.ts
{
  themeConfig: {
    api: {
      proxy: "https://cors.pan.dev",  // Site-wide proxy (can be overridden per-spec in plugin config)
      authPersistence: "localStorage",
      requestTimeout: 60000, // 60 seconds
      requestCredentials: "omit", // Prevent cookies from being sent with requests
      schemaExpansion: {
        enabled: true, // render the inline depth control next to each schema header
        default: 1,    // auto-expand the first level on page load
        max: 4,        // highest numeric depth offered by the control
      },
      sidebarMethodBadges: true, // Show GET/POST/... badges in the sidebar
      hideTableOfContents: true, // Give API pages the full content width
      layout: "modern", // Response examples on the page, request form in a "Try it" panel
    },
  },
}
```

### schemaExpansion

Inspired by Redoc's `schemaExpansionLevel`, `schemaExpansion` configures how deeply nested schema trees auto-expand and whether readers can change the depth at view time.

| Name      | Type              | Default | Description                                                                                                                                                |
| --------- | ----------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | `boolean`         | `false` | Render an interactive depth control next to each schema header so readers can change the expansion depth at view time.                                     |
| `default` | `number \| "all"` | `0`     | Initial expansion depth applied on every page load. Use `"all"` to expand everything. Applies whether or not `enabled` is `true`.                          |
| `max`     | `number`          | `4`     | Highest numeric depth offered by the UI control. Ignored when `enabled` is `false`.                                                                        |
| `persist` | `boolean`         | `true`  | Persist the reader's selected depth in `localStorage`. Only meaningful when `enabled` is `true`; persistence is implicitly off when the control is hidden. |

You can set just `{ default: 1 }` to auto-expand the first level on every page load without rendering the depth control. When `schemaExpansion` is unset entirely, behavior is unchanged from prior releases (all schemas collapsed by default).

### layout

`layout` selects how API pages are arranged. Both layouts render the same content and use the same components.

- `"classic"` (default): the request form and the response always show in the right panel.
- `"modern"`: the right panel shows code samples and response examples. The request form opens in a "Try it" side panel. On narrow screens the code panel moves below the content. The code sample and variant that a reader picks are shared by the right panel and the "Try it" panel, and kept for each language across pages.

The [demo site](https://docusaurus-openapi.tryingpan.dev/) has a **Classic** / **Modern** switch in the navbar to compare them.

The layout can be set at four levels. The first one that is set wins:

| Level   | How to set it                                      | Applies to                                 |
| ------- | -------------------------------------------------- | ------------------------------------------ |
| Runtime | `ApiLayoutContext` provider (see below)            | Every page inside the provider             |
| Page    | `api_layout: modern` in the page front matter      | One page                                   |
| Spec    | `apiLayout: "modern"` in the plugin `config` entry | API, webhook and schema pages of that spec |
| Site    | `themeConfig.api.layout: "modern"`                 | All API pages                              |

When none is set, pages use `"classic"`.

The plugin writes `api_layout` into the front matter of generated pages when `apiLayout` is set. If you use a custom `template` or `schemaTemplate`, add this block to the template front matter so the spec setting takes effect:

```
{{#frontMatter.api_layout}}
api_layout: {{{frontMatter.api_layout}}}
{{/frontMatter.api_layout}}
```

To let readers switch layouts, wrap the site with `ApiLayoutContext`, for example in a swizzled `Root`:

```tsx
// src/theme/Root.tsx
import React, { useState } from "react";

import {
  ApiLayoutContext,
  type ApiLayout,
} from "@theme/ApiExplorer/useApiLayout";

export default function Root({ children }: { children: React.ReactNode }) {
  const [layout, setLayout] = useState<ApiLayout | undefined>();
  // Call setLayout("classic" | "modern") from your own control.
  return (
    <ApiLayoutContext.Provider value={layout}>
      {children}
    </ApiLayoutContext.Provider>
  );
}
```

A value of `undefined` falls through to the page, spec and site settings.

### Links to parameters and schema fields

Every parameter and schema field row has a stable `id` and a "#" link that shows on hover or focus, so you can link to a single field:

| Field               | Anchor                   | Example                  |
| ------------------- | ------------------------ | ------------------------ |
| Parameter           | `param-{in}-{name}`      | `#param-query-limit`     |
| Request body field  | `request-{path}`         | `#request-category.name` |
| Response body field | `response-{code}-{path}` | `#response-200-data.id`  |

Nested fields join the property names with `.`. Fields of the second and later media types of a body, and fields inside a discriminator choice, also have the media type or the choice name as a segment (for example `#request-application/xml.category.name`). To get the exact anchor of a field, use its "#" link. When a page opens with a field anchor, the theme expands the collapsed sections and selects the tabs that contain the field, then scrolls to it. Fields inside callbacks have no anchors.

## Supported Vendor Extensions

The plugin extracts a number of vendor extensions from the OpenAPI spec to enrich the generated docs. The theme renders some of these values as part of the UI.

| Extension                                  | Purpose                                                               |
| ------------------------------------------ | --------------------------------------------------------------------- |
| `x-codeSamples`                            | Operation level code snippets displayed in the code panel.            |
| `x-tagGroups`                              | Groups tags in the sidebar navigation.                                |
| `x-tags`                                   | Assigns tags to schema objects so they appear with tagged operations. |
| `x-position`                               | Controls ordering of items in the sidebar.                            |
| `x-logo` / `x-dark-logo`                   | Provides logos for light and dark themes on the intro page.           |
| `x-deprecated-description`                 | Custom text shown for deprecated operations.                          |
| `x-webhooks`                               | Defines webhook events.                                               |
| `x-displayName`                            | Overrides tag display names.                                          |
| `x-enumDescription` / `x-enumDescriptions` | Documents enum values.                                                |

Other ReDoc specific extensions such as `x-circular-ref`, `x-code-samples` (deprecated), `x-examples`, `x-ignoredHeaderParameters`, `x-nullable`, `x-servers`, `x-traitTag`, `x-additionalPropertiesName`, and `x-explicitMappingOnly` are ignored when extracting custom data.

## CLI Usage

```bash
Usage: docusaurus <command> [options]

Options:
  -V, --version                                            output the version number
  -h, --help                                               display help for command

Commands:
  build [options] [siteDir]                                Build website.
  swizzle [options] [themeName] [componentName] [siteDir]  Wraps or ejects the original theme files into website folder for customization.
  deploy [options] [siteDir]                               Deploy website to GitHub pages.
  start [options] [siteDir]                                Start the development server.
  serve [options] [siteDir]                                Serve website locally.
  clear [siteDir]                                          Remove build artifacts.
  write-translations [options] [siteDir]                   Extract required translations of your site.
  write-heading-ids [options] [siteDir] [files...]         Generate heading ids in Markdown content.
  docs:version <version>                                   Tag a new docs version
  gen-api-docs [options] <id>                              Generates OpenAPI docs in MDX file format and sidebar.ts (if enabled).
  gen-api-docs:version [options] <id:version>              Generates versioned OpenAPI docs in MDX file format, versions.json and sidebar.ts
                                                           (if enabled).
  clean-api-docs [options] <id>                            Clears the generated OpenAPI docs MDX files and sidebar.ts (if enabled).
  clean-api-docs:version [options] <id:version>            Clears the versioned, generated OpenAPI docs MDX files, versions.json and sidebar.ts
                                                           (if enabled)
```

### Generating OpenAPI Docs

To generate all OpenAPI docs, run the following command from the root directory of your project:

```bash
yarn docusaurus gen-api-docs all
```

> This will generate API docs for all of the OpenAPI specification (OAS) files referenced in your `docusaurus-plugin-openapi-docs` config.

You may also generate OpenAPI docs for a single path or OAS by specifying the unique `id`:

```bash
yarn docusaurus gen-api-docs <id>
```

Example:

```bash
yarn docusaurus gen-api-docs petstore
```

> The example above will only generate API docs relative to `petstore`.

If you have multiple versions of the same API, `gen-api-docs` only generates the latest. To generate all versions, use the `--all-versions` flag.

Example:

```bash
yarn docusaurus gen-api-docs all --all-versions
```

> This will generate API docs for all versions of all the OpenAPI specification (OAS) files referenced in your `docusaurus-plugin-openapi-docs` config.

To generate only schema MDX files—without updating the sidebar or requiring `showSchemas` in your plugin config—use the `--schemas-only` flag:

```bash
yarn docusaurus gen-api-docs petstore --schemas-only
```

> This command writes the schema pages to the configured output directory while leaving other generated docs untouched.

The `--schemas-only` flag is also available for `gen-api-docs:version`.

To only write generated files that are missing or whose content changed, and to remove stale generated files that are no longer produced by the specs, use the `--incremental` flag:

```bash
yarn docusaurus gen-api-docs all --incremental
```

> Without `--incremental`, `gen-api-docs` skips files that already exist and never deletes files. With `--incremental`, unchanged files are left untouched (including their modification times), stale generated MDX, sidebar and externalized JSON files are removed, and unrelated files such as hand-authored docs and `_category_.json` are preserved. The flag works with `--all-versions`, `--schemas-only` and the `all` id, and is also available for `gen-api-docs:version`.

### Cleaning API Docs

To clean/remove all API Docs, run the following command from the root directory of your project:

```bash
yarn docusaurus clean-api-docs all
```

You may also remove a particular set of API docs by specifying the unique `id` of your desired spec instance.

```bash
yarn docusaurus clean-api-docs <id>
```

Example:

```bash
yarn docusaurus clean-api-docs petstore
```

> The example above will remove all API docs relative to `burgers`.

> `clean-api-docs` removes only the file names `gen-api-docs` writes: `*.api.mdx`, `*.info.mdx`, `*.tag.mdx`, `sidebar.ts`, `sidebar.js`, `schemas/*.schema.mdx`, and the externalized component JSON. Anything else in the output directory, such as a hand-authored `_category_.json`, is left alone.

If you have multiple versions of the same API, `clean-api-docs` only cleans the latest. To clean all versions, use the `--all-versions` flag.

Example:

```bash
yarn docusaurus clean-api-docs all --all-versions
```

> This will clean API docs for all versions of all the OpenAPI specification (OAS) files referenced in your `docusaurus-plugin-openapi-docs` config.

To clean only schema docs while leaving API, info, and tag docs untouched, use the `--schemas-only` flag:

```bash
yarn docusaurus clean-api-docs petstore --schemas-only
```

> The `--schemas-only` flag is also available for `clean-api-docs:version`.

### Versioning OpenAPI docs

To generate _all_ versioned OpenAPI docs, run the following command from the root directory of your project:

```bash
yarn docusaurus gen-api-docs:version <id>:all
```

Example:

```bash
yarn docusaurus gen-api-docs:version petstore:all
```

> This will generate API docs for all of the OpenAPI specification (OAS) files referenced in your `versions` config and will also generate a `versions.json` file. It does not generate the current version (the top-level `specPath`); use `gen-api-docs petstore` for that, or `gen-api-docs petstore --all-versions` to generate the current version and all versions in one command.

> Substitute `all` with a specific version ID (a key under `versions`) to generate or clean a specific version. Generating for `all` or a single version ID will automatically update the `versions.json` file.

Example for one version:

```bash
yarn docusaurus gen-api-docs:version petstore:1.0.0
```

For a complete versioning setup, see the [demo configuration](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/blob/main/demo/docusaurus.config.ts).

## Developer Quick Start

> Looking to make a contribution? Make sure to check out our [contributing guide](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/blob/main/CONTRIBUTING.md).

After [forking](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/fork) the main repository, run the following:

```bash
git clone https://github.com/<your account>/docusaurus-openapi-docs.git
cd docusaurus-openapi-docs
yarn
yarn build-packages
yarn watch:demo
```

## Credits

Special thanks to [@bourdakos1](https://github.com/bourdakos1) (Nick Bourdakos), the author of [docusaurus-openapi](https://github.com/cloud-annotations/docusaurus-openapi), which this project is heavily based on.

For more insight into why we decided to completely fork see [#47](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/47)

## Contributors

<a href="https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=PaloAltoNetworks/docusaurus-openapi-docs" />
</a>

## Support

See [SUPPORT.md](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/blob/main/SUPPORT.md) for our support agreement and guidelines.

If you believe you found a bug or have an idea you'd like to suggest you may [report an issue](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/issues/new/choose) or [start a discussion](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/discussions/new/choose).
