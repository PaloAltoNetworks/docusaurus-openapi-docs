/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

/* eslint-disable import/no-extraneous-dependencies -- Declared by this theme workspace. */

import React from "react";

import { renderExamplesRecord } from ".";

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

const markupFor = (examples: Record<string, any>) =>
  renderToStaticMarkup(
    React.createElement(React.Fragment, null, renderExamplesRecord(examples))
  );

describe("renderExamplesRecord", () => {
  it("renders nothing when no example has a value or an externalValue", () => {
    expect(renderExamplesRecord({ draft: { summary: "TBD" } })).toBeUndefined();
    expect(
      renderExamplesRecord({ remote: { externalValue: "" } })
    ).toBeUndefined();
  });

  it("keeps the summary of an example without a value, with no empty example", () => {
    const view = markupFor({
      inline: { value: 1 },
      draft: { summary: "TBD" },
      bare: {},
    });
    expect(view).toContain('<section title="draft"><p>TBD</p></section>');
    expect(view).not.toContain('title="bare"');
    expect(view).not.toContain("undefined");
  });

  it("renders a single example without a value as nothing", () => {
    expect(renderExamplesRecord({ draft: { summary: "TBD" } })).toBeUndefined();
  });

  it("links an external-only example in a tab", () => {
    const view = markupFor({
      inline: { value: 1 },
      remote: { externalValue: "https://example.com/a.json" },
    });
    expect(view).toContain('<section title="remote">');
    expect(view).toContain('href="https://example.com/a.json"');
  });
});
