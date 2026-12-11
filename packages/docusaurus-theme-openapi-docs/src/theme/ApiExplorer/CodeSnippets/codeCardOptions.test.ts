/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import { Language } from "./code-snippets-types";
import {
  codeCardOptions,
  parseCodeCardOption,
  resolveCodeCardOption,
} from "./codeCardOptions";

const python: Language = {
  highlight: "python",
  language: "python",
  codeSampleLanguage: "Python",
  logoClass: "python",
  variant: "requests",
  variants: ["requests", "http.client"],
};

const withSamples: Language = {
  ...python,
  samples: ["python-sdk", "python-cli:v2"],
  samplesLabels: ["SDK", "CLI"],
  samplesSources: ["sdk()", "cli()"],
};

describe("codeCardOptions", () => {
  it("lists the code samples, then the generated variants", () => {
    expect(codeCardOptions(withSamples)).toEqual([
      { value: "sample:python-sdk", label: "SDK" },
      { value: "sample:python-cli:v2", label: "CLI" },
      { value: "variant:requests", label: "requests" },
      { value: "variant:http.client", label: "http.client" },
    ]);
  });

  it("uses the sample id as the label when the sample has no label", () => {
    const options = codeCardOptions({
      ...python,
      samples: ["python-0"],
      samplesSources: ["x()"],
    });
    expect(options[0]).toEqual({ value: "sample:python-0", label: "python-0" });
  });

  it("hides the generated variants when hideGeneratedSnippets is set and samples exist", () => {
    expect(codeCardOptions(withSamples, true).map((o) => o.value)).toEqual([
      "sample:python-sdk",
      "sample:python-cli:v2",
    ]);
  });

  it("keeps the generated variants when hideGeneratedSnippets is set but there are no samples", () => {
    expect(codeCardOptions(python, true).map((o) => o.value)).toEqual([
      "variant:requests",
      "variant:http.client",
    ]);
  });

  it("lowercases variant values", () => {
    const options = codeCardOptions({ ...python, variants: ["Requests"] });
    expect(options).toEqual([{ value: "variant:requests", label: "Requests" }]);
  });
});

describe("resolveCodeCardOption", () => {
  it("defaults to the first code sample", () => {
    const options = codeCardOptions(withSamples);
    expect(resolveCodeCardOption(withSamples, options)).toBe(
      "sample:python-sdk"
    );
  });

  it("defaults to the configured variant when there are no samples", () => {
    const language = { ...python, variant: "http.client" };
    expect(resolveCodeCardOption(language, codeCardOptions(language))).toBe(
      "variant:http.client"
    );
  });

  it("defaults to the first option when the configured variant is not in variants", () => {
    const language = { ...python, variant: "urllib" };
    expect(resolveCodeCardOption(language, codeCardOptions(language))).toBe(
      "variant:requests"
    );
  });

  it("uses the first candidate that is in the menu", () => {
    const options = codeCardOptions(withSamples);
    expect(
      resolveCodeCardOption(
        withSamples,
        options,
        "sample:other-page-sample",
        null,
        "variant:http.client",
        "sample:python-sdk"
      )
    ).toBe("variant:http.client");
  });

  it("ignores a stored option of another language", () => {
    const options = codeCardOptions(python);
    expect(resolveCodeCardOption(python, options, "variant:curl")).toBe(
      "variant:requests"
    );
  });

  it("ignores a stored variant when hideGeneratedSnippets removed it from the menu", () => {
    const options = codeCardOptions(withSamples, true);
    expect(
      resolveCodeCardOption(withSamples, options, "variant:http.client")
    ).toBe("sample:python-sdk");
  });

  it("returns undefined when the menu is empty", () => {
    expect(
      resolveCodeCardOption({ ...python, variants: [] }, [])
    ).toBeUndefined();
  });
});

describe("parseCodeCardOption", () => {
  it("splits on the first colon, so sample ids can contain colons", () => {
    expect(parseCodeCardOption("sample:python-cli:v2")).toEqual({
      kind: "sample",
      name: "python-cli:v2",
    });
    expect(parseCodeCardOption("variant:http.client")).toEqual({
      kind: "variant",
      name: "http.client",
    });
  });
});
