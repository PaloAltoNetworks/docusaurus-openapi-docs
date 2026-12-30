/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

/* eslint-disable import/no-extraneous-dependencies -- Declared by this theme workspace. */
/* eslint-disable testing-library/no-unnecessary-act -- These are react-dom roots, not Testing Library renders. */

import React, { act } from "react";

import { FormProvider, useForm } from "react-hook-form";

import ParamOptions from ".";

const { createRoot } = require("react-dom/client");

let mockParams: any;

jest.mock(
  "@docusaurus/Translate",
  () => ({ translate: ({ message }: { message: string }) => message }),
  { virtual: true }
);
jest.mock("@theme/ApiExplorer/useApiLayout", () => ({
  __esModule: true,
  default: () => "classic",
}));
jest.mock("@theme/ApiItem/hooks", () => ({
  useTypedSelector: (select: (state: any) => any) =>
    select({ params: mockParams }),
  useTypedDispatch: () => () => {},
}));

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe("ParamOptions", () => {
  let host: HTMLDivElement;
  let root: any;

  function Form() {
    const methods = useForm();
    return React.createElement(
      FormProvider,
      methods as any,
      React.createElement(ParamOptions)
    );
  }

  const mount = (params: any[]) => {
    const group = (location: string) =>
      params
        .map((param) => ({ in: "query", required: true, ...param }))
        .filter((param) => param.in === location);
    mockParams = {
      path: group("path"),
      query: group("query"),
      header: group("header"),
      cookie: group("cookie"),
    };
    act(() => root.render(React.createElement(Form)));
  };

  const values = () =>
    Array.from(host.querySelectorAll<HTMLInputElement>("select, input")).map(
      (field) => field.value
    );

  beforeEach(() => {
    host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  const boolean = { type: "boolean" };
  const sort = { type: "string", enum: ["asc", "desc"] };
  const status = { type: "string", enum: ["open", "closed"] };
  const text = { type: "string" };

  it.each([
    [
      "boolean",
      [
        { name: "archived", schema: boolean, value: "false" },
        { name: "draft", schema: boolean, value: "true" },
      ],
      ["false", "true"],
    ],
    [
      "enum",
      [
        { name: "sort", schema: sort, value: "desc" },
        { name: "status", schema: status, value: "open" },
      ],
      ["desc", "open"],
    ],
    [
      "same-name text",
      [
        { name: "id", in: "path", schema: text, value: "ACC-1" },
        { name: "id", in: "query", schema: text, value: "TR-9" },
      ],
      ["ACC-1", "TR-9"],
    ],
  ])("shows the default of each %s parameter", (_, params, expected) => {
    mount(params);
    expect(values()).toEqual(expected);
  });

  it.each([
    ["boolean", boolean, "false", boolean, "true"],
    ["enum", sort, "desc", status, "open"],
  ])(
    "keeps the value of the other %s parameter",
    (_, firstSchema, firstValue, secondSchema, secondValue) => {
      mount([
        { name: "first", schema: firstSchema, value: firstValue },
        { name: "second", schema: secondSchema },
      ]);
      const second = host.querySelectorAll("select")[1];
      act(() => {
        second.value = secondValue;
        second.dispatchEvent(new Event("change", { bubbles: true }));
      });
      expect(values()).toEqual([firstValue, secondValue]);
    }
  );
});
