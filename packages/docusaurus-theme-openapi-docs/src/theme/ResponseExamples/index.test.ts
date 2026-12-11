/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

/* eslint-disable import/no-extraneous-dependencies -- Declared by this theme workspace. */

import React from "react";

import { ResponseExamples } from ".";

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
  "docusaurus-plugin-openapi-docs/lib/openapi/createResponseExample",
  () => ({ sampleResponseFromSchema: () => ({}) }),
  { virtual: true }
);
jest.mock(
  "@theme/CodeSamples",
  () =>
    ({ example }: { example?: string }) =>
      require("react").createElement("pre", null, String(example))
);
jest.mock("@theme/Markdown", () => () => null);
jest.mock(
  "@theme/TabItem",
  () =>
    ({ label, children }: { label: string; children?: React.ReactNode }) =>
      require("react").createElement("section", { title: label }, children)
);

function markupFor(responseExamples: Record<string, any>) {
  return renderToStaticMarkup(
    React.createElement(
      React.Fragment,
      null,
      ResponseExamples({
        responseExamples,
        mimeType: "application/json",
      }) as React.ReactNode
    )
  );
}

describe("ResponseExamples", () => {
  it("links an example that has only an externalValue, without an empty code block", () => {
    const view = markupFor({
      remote: { externalValue: "https://example.com/pet.json" },
    });
    expect(view).toContain('<section title="remote">');
    expect(view).toContain("External value:");
    expect(view).toContain('href="https://example.com/pet.json"');
    expect(view).not.toContain("<pre>");
  });

  it("keeps showing inline values, including null", () => {
    const view = markupFor({
      inline: { value: { id: 1 } },
      empty: { value: null, externalValue: "https://example.com/x.json" },
    });
    expect(view).toContain("&quot;id&quot;: 1");
    expect(view).toContain("<pre>null</pre>");
    expect(view).not.toContain("External value:");
  });

  it("keeps a summary-only example without an empty code block, and leaves out an empty one", () => {
    const view = markupFor({
      draft: { summary: "TBD" },
      bare: {},
      inline: { value: { id: 1 } },
    });
    expect(view).toContain('title="draft"');
    expect(view).not.toContain('title="bare"');
    expect(view.match(/<pre>/g)).toHaveLength(1);
  });
});
