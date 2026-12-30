/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

/* eslint-disable import/no-extraneous-dependencies -- Declared by this theme workspace. */

import React from "react";

import SecuritySchemes from ".";

const {
  renderToStaticMarkup,
}: {
  renderToStaticMarkup: (children: React.ReactNode) => string;
} = require("react-dom/server");

let mockAuth: any;

jest.mock(
  "@docusaurus/Link",
  () => ({
    __esModule: true,
    default: ({ to, children }: { to: string; children?: React.ReactNode }) =>
      jest.requireActual("react").createElement("a", { href: to }, children),
  }),
  { virtual: true }
);
jest.mock(
  "@docusaurus/Translate",
  () => ({ translate: ({ message }: { message: string }) => message }),
  { virtual: true }
);
jest.mock("@theme/ApiItem/hooks", () => ({
  useTypedSelector: (selector: (state: any) => unknown) =>
    selector({ auth: mockAuth }),
}));

describe("SecuritySchemes", () => {
  const markup = (scheme: Record<string, any>, infoPath?: string) => {
    mockAuth = {
      selected: "auth",
      options: { auth: [{ key: "my-scheme", ...scheme }] },
    };
    return renderToStaticMarkup(
      React.createElement(SecuritySchemes, { infoPath })
    );
  };

  const schemes: [string, Record<string, any>][] = [
    ["http bearer", { type: "http", scheme: "bearer" }],
    ["http basic", { type: "http", scheme: "basic" }],
    ["http digest", { type: "http", scheme: "digest" }],
    ["apiKey", { type: "apiKey", in: "header" }],
    ["oauth2", { type: "oauth2", flows: {} }],
    ["openIdConnect", { type: "openIdConnect", openIdConnectUrl: "/oidc" }],
  ];

  it.each(schemes)("links the %s name to the info page", (_, scheme) => {
    expect(markup(scheme, "docs/minimal-api")).toContain(
      '<a href="/docs/minimal-api#authentication">my-scheme</a>'
    );
  });

  it.each(schemes)(
    "shows the %s name as text when the API has no info page (#1692)",
    (_, scheme) => {
      const view = markup(scheme);
      expect(view).toContain("my-scheme");
      expect(view).not.toContain("<a ");
    }
  );
});
