/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

/* eslint-disable import/no-extraneous-dependencies -- Declared by this theme workspace. */

import React from "react";

import { renderExamplesRecord } from "@theme/Example";

import ExternalExample, { externalOnlyValue, hasInlineExample } from ".";

const {
  renderToStaticMarkup,
}: {
  renderToStaticMarkup: (children: React.ReactNode) => string;
} = require("react-dom/server");

jest.mock(
  "@docusaurus/Translate",
  () => ({ translate: ({ message }: { message: string }) => message }),
  { virtual: true }
);
jest.mock(
  "@theme/SchemaTabs",
  () =>
    ({ children }: { children?: React.ReactNode }) =>
      require("react").createElement("div", null, children)
);
jest.mock(
  "@theme/TabItem",
  () =>
    ({ label, children }: { label: string; children?: React.ReactNode }) =>
      require("react").createElement("section", { title: label }, children)
);

const markup = (node: React.ReactNode) => renderToStaticMarkup(node);

describe("externalOnlyValue", () => {
  it("returns the externalValue of an example without a value", () => {
    expect(externalOnlyValue({ externalValue: "https://x/y.json" })).toBe(
      "https://x/y.json"
    );
  });

  it("returns undefined when the example has a value, also null", () => {
    expect(
      externalOnlyValue({ value: 1, externalValue: "a.json" })
    ).toBeUndefined();
    expect(
      externalOnlyValue({ value: null, externalValue: "a.json" })
    ).toBeUndefined();
  });

  it("trims the externalValue", () => {
    expect(externalOnlyValue({ externalValue: " https://x/y.json\n" })).toBe(
      "https://x/y.json"
    );
    expect(externalOnlyValue({ externalValue: "  " })).toBeUndefined();
  });

  it("returns undefined for a missing, empty or non-string externalValue", () => {
    expect(externalOnlyValue({})).toBeUndefined();
    expect(externalOnlyValue({ externalValue: "" })).toBeUndefined();
    expect(
      externalOnlyValue({ externalValue: { $ref: "#/x" } })
    ).toBeUndefined();
    expect(externalOnlyValue(null)).toBeUndefined();
  });
});

describe("ExternalExample", () => {
  it("links absolute http(s) and protocol-relative URLs", () => {
    for (const url of ["https://x/a.json", "http://x/a.json", "//x/a.json"]) {
      expect(markup(<ExternalExample url={url} />)).toContain(`href="${url}"`);
    }
  });

  it("shows other values as text", () => {
    // eslint-disable-next-line no-script-url -- a value under test
    for (const url of ["a/b.json", "javascript:alert(1)", "ftp://x/a.json"]) {
      const view = markup(<ExternalExample url={url} />);
      expect(view).not.toContain("href=");
      expect(view).toContain("<code>");
    }
  });
});

describe("Example (parameter and schema examples)", () => {
  it("shows a single external-only example as a link, not 'undefined'", () => {
    const view = markup(
      renderExamplesRecord({ remote: { externalValue: "https://x/a.json" } })
    );
    expect(view).toContain("External value:");
    expect(view).not.toContain("undefined");
  });

  it("shows an external-only example in its tab", () => {
    const view = markup(
      renderExamplesRecord({
        inline: { value: "Rex" },
        remote: { externalValue: "https://x/a.json" },
      })
    );
    expect(view).toContain(
      '<section title="remote"><p class="openapi-example__external">'
    );
  });
});

describe("hasInlineExample", () => {
  it("is true only when an example has an inline value", () => {
    expect(hasInlineExample(undefined)).toBe(false);
    expect(hasInlineExample({ draft: { summary: "TBD" } })).toBe(false);
    expect(
      hasInlineExample({ remote: { externalValue: "https://x/a.json" } })
    ).toBe(false);
    expect(hasInlineExample({ empty: { value: null } })).toBe(true);
  });
});
