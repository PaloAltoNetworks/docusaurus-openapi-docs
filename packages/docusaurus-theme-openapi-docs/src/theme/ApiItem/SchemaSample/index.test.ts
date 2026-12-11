/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

/* eslint-disable import/no-extraneous-dependencies -- Declared by this theme workspace. */

import React from "react";

import useApiLayout from "@theme/ApiExplorer/useApiLayout";

import SchemaSample from ".";

const {
  renderToStaticMarkup,
}: {
  renderToStaticMarkup: (children: React.ReactNode) => string;
} = require("react-dom/server");

jest.mock("@theme/ApiExplorer/useApiLayout", () => jest.fn());

const layout = useApiLayout as jest.Mock;

function markup(title?: string) {
  return renderToStaticMarkup(
    React.createElement(SchemaSample, { title, sample: { id: 0 } })
  );
}

describe("SchemaSample", () => {
  it("shows the sample in a card with a title header in the modern layout", () => {
    layout.mockReturnValue("modern");
    const html = markup("Pet");

    expect(html).toContain(
      '<div class="openapi-response-preview openapi-schema-sample">'
    );
    expect(html).toContain(
      '<span class="openapi-schema-sample__title">Pet</span>'
    );
    expect(html).toContain("&quot;id&quot;: 0");
  });

  it("leaves out the card header when the schema has no title", () => {
    layout.mockReturnValue("modern");
    const html = markup(undefined);

    expect(html).toContain("openapi-schema-sample");
    expect(html).not.toContain("openapi-response-preview__header");
    expect(html).not.toContain("undefined");
  });

  it("keeps the plain code block in the classic layout", () => {
    layout.mockReturnValue("classic");
    const html = markup("Pet");

    expect(html).not.toContain("openapi-response-preview");
    expect(html).toContain('<pre data-language="json">');
    expect(html).toContain("&quot;id&quot;: 0");
  });
});
