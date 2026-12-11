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

function markup(title: string | undefined, sample: unknown) {
  return renderToStaticMarkup(
    React.createElement(SchemaSample, { title, sample })
  );
}

describe("SchemaSample", () => {
  it("shows the sample in a card with a title header in the modern layout", () => {
    layout.mockReturnValue("modern");
    const view = markup("Pet", { id: 0 });

    expect(view).toContain(
      '<div class="openapi-response-preview openapi-schema-sample">'
    );
    expect(view).toContain(
      '<span class="openapi-schema-sample__title">Pet</span>'
    );
    expect(view).toContain("&quot;id&quot;: 0");
  });

  it("leaves out the card header when the schema has no title", () => {
    layout.mockReturnValue("modern");
    const view = markup(undefined, { id: 0 });

    expect(view).toContain("openapi-schema-sample");
    expect(view).not.toContain("openapi-response-preview__header");
    expect(view).not.toContain("undefined");
  });

  it.each(["modern", "classic"])(
    "renders nothing without a sample in the %s layout",
    (value) => {
      layout.mockReturnValue(value);

      expect(markup("Pet", undefined)).toBe("");
    }
  );

  it("keeps the plain code block in the classic layout", () => {
    layout.mockReturnValue("classic");
    const view = markup("Pet", { id: 0 });

    expect(view).not.toContain("openapi-response-preview");
    expect(view).toContain('<pre data-language="json">');
    expect(view).toContain("&quot;id&quot;: 0");
  });
});
