/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

const config = {
  preset: "ts-jest",
  testEnvironment: "node",
  globals: {
    "ts-jest": {
      tsconfig: {
        target: "ES2019",
        module: "commonjs",
        resolveJsonModule: true,
        esModuleInterop: true,
        jsx: "react",
        baseUrl: __dirname,
        paths: {
          "@theme/*": ["packages/docusaurus-theme-openapi-docs/src/theme/*"],
        },
      },
    },
  },
  roots: [
    "<rootDir>/packages/docusaurus-plugin-openapi-docs/src",
    "<rootDir>/packages/docusaurus-theme-openapi-docs/src",
  ],
  moduleNameMapper: {
    "^@theme/CodeBlock$": "<rootDir>/__mocks__/@theme/CodeBlock.js",
    "^@theme/Details$": "<rootDir>/__mocks__/@theme/Details.js",
    "^@theme/Heading$": "<rootDir>/__mocks__/@theme/Heading.js",
    "^@theme/(.*)$":
      "<rootDir>/packages/docusaurus-theme-openapi-docs/src/theme/$1",
    "^chalk$": "<rootDir>/__mocks__/chalk.js",
    "^@apidevtools/json-schema-ref-parser$":
      "<rootDir>/__mocks__/@apidevtools/json-schema-ref-parser.js",
    "^@redocly/openapi-core$": "<rootDir>/__mocks__/@redocly/openapi-core.js",
    "^neotraverse/legacy$":
      "<rootDir>/node_modules/neotraverse/dist/legacy/legacy.cjs",
  },
};

const bodyExamplesTest =
  "<rootDir>/packages/docusaurus-theme-openapi-docs/src/theme/ApiExplorer/Body/jsonExamples.test.ts";
const hiddenBodyTest =
  "<rootDir>/packages/docusaurus-theme-openapi-docs/src/theme/ApiExplorer/hiddenBody.test.ts";
const requestTest =
  "<rootDir>/packages/docusaurus-theme-openapi-docs/src/theme/ApiExplorer/Request/makeRequest.test.ts";
const bodyContentTypesTest =
  "<rootDir>/packages/docusaurus-theme-openapi-docs/src/theme/ApiExplorer/Body/index.test.ts";
const ssrTest =
  "<rootDir>/packages/docusaurus-theme-openapi-docs/src/theme/RequestSchema/ssr.test.ts";
const codeCardOptionTest =
  "<rootDir>/packages/docusaurus-theme-openapi-docs/src/theme/ApiExplorer/CodeSnippets/useCodeCardOption.test.ts";
const requestBodyTest =
  "<rootDir>/packages/docusaurus-theme-openapi-docs/src/theme/ApiExplorer/buildPostmanRequest.consumer.test.ts";
const samplerModule =
  "docusaurus-plugin-openapi-docs/lib/openapi/createSchemaExample";
const samplerSource =
  "packages/docusaurus-plugin-openapi-docs/src/openapi/createSchemaExample.ts";
const markdownTests = [
  "<rootDir>/packages/docusaurus-plugin-openapi-docs/src/markdown/utils.test.ts",
];

const bodyConfig = {
  ...config,
  globals: {
    "ts-jest": {
      ...config.globals["ts-jest"],
      tsconfig: {
        ...config.globals["ts-jest"].tsconfig,
        allowJs: true,
        paths: {
          ...config.globals["ts-jest"].tsconfig.paths,
          [samplerModule]: [samplerSource],
        },
      },
    },
  },
  transform: {
    "[/\\\\]ApiExplorer[/\\\\]Body[/\\\\]json2xml\\.js$": "ts-jest",
  },
  moduleNameMapper: {
    ...config.moduleNameMapper,
    [`^${samplerModule}$`]: `<rootDir>/${samplerSource}`,
  },
};

module.exports = {
  projects: [
    {
      ...config,
      displayName: "default",
      testPathIgnorePatterns: [
        "/node_modules/",
        bodyExamplesTest.replace(/\./g, "\\.") + "$",
        hiddenBodyTest.replace(/\./g, "\\.") + "$",
        requestTest.replace(/\./g, "\\.") + "$",
        ...markdownTests.map((test) => test.replace(/\./g, "\\.") + "$"),
        bodyContentTypesTest.replace(/\./g, "\\.") + "$",
        requestBodyTest.replace(/\./g, "\\.") + "$",
        ssrTest.replace(/\./g, "\\.") + "$",
        codeCardOptionTest.replace(/\./g, "\\.") + "$",
      ],
    },
    {
      ...config,
      displayName: "code-card",
      testEnvironment: "jsdom",
      testMatch: [codeCardOptionTest],
    },
    {
      ...config,
      displayName: "ssr",
      testMatch: [ssrTest],
      // Renders real components, which the package tsc already type-checks.
      globals: {
        "ts-jest": { ...config.globals["ts-jest"], isolatedModules: true },
      },
      moduleNameMapper: {
        "\\.module\\.css$": "<rootDir>/__mocks__/styleMock.js",
        ...config.moduleNameMapper,
      },
    },
    {
      ...config,
      displayName: "request",
      testEnvironment: "jsdom",
      testMatch: [requestTest],
    },
    {
      ...config,
      displayName: "request-body",
      testEnvironment: "jsdom",
      testMatch: [requestBodyTest],
    },
    {
      ...bodyConfig,
      displayName: "body-examples",
      testEnvironment: "jsdom",
      testMatch: [bodyExamplesTest],
    },
    {
      ...bodyConfig,
      displayName: "hidden-body",
      testEnvironment: "jsdom",
      testMatch: [hiddenBodyTest],
      // Renders real components, which the package tsc already type-checks.
      globals: {
        "ts-jest": { ...bodyConfig.globals["ts-jest"], isolatedModules: true },
      },
    },
    {
      ...bodyConfig,
      displayName: "body-content-types",
      testMatch: [bodyContentTypesTest],
    },
    {
      ...config,
      displayName: "markdown",
      testMatch: markdownTests,
      // Resolve the package's public conditional export from its importing module.
      resolver: "<rootDir>/jest.markdown-resolver.js",
    },
  ],
};
