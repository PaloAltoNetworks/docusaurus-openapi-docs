/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import path from "path";

import { OptionsSchema } from "./options";

const root = path.resolve(__dirname, "../../..");
const { readText, renderDocs, toAdmonitions } = require(
  path.join(root, "scripts/sync-docs.js")
);

const readme: string = readText(path.join(root, "README.md"));

/** Option names in the first column of the table after `heading`. */
function tableOptions(heading: string): string[] {
  const start = readme.indexOf(`\n${heading}\n`);
  expect(start).toBeGreaterThan(-1);
  const names: string[] = [];
  let inTable = false;
  for (const line of readme.slice(start).split("\n").slice(2)) {
    if (line.startsWith("|")) {
      inTable = true;
      const name = /^\|\s*`([^`]+)`/.exec(line)?.[1];
      if (name) names.push(name);
    } else if (inTable) {
      break;
    }
  }
  return names;
}

describe("docs", () => {
  it("keeps the plugin README and the demo overview in sync with README.md", () => {
    for (const [file, content] of Object.entries(
      renderDocs() as Record<string, string>
    )) {
      expect({
        file,
        upToDate: readText(path.join(root, file)) === content,
      }).toEqual({ file, upToDate: true });
    }
  });

  it("documents every plugin config option", () => {
    const config = OptionsSchema.describe().keys.config;
    const options = Object.keys(config.patterns[0].rule.keys);
    expect(options.length).toBeGreaterThan(10);
    const documented = tableOptions("### config");
    expect(options.filter((name) => !documented.includes(name))).toEqual([]);
  });

  it("keeps blockquotes in tilde and longer fences", () => {
    const markdown = [
      "~~~",
      "> code",
      "~~~",
      "````md",
      "```",
      "> code",
      "````",
    ].join("\n");
    expect(toAdmonitions(markdown)).toBe(markdown);
  });

  it("keeps notes apart from the text around them", () => {
    expect(toAdmonitions(["Text", "> quote", "more"].join("\n"))).toBe(
      ["Text", "", ":::note", "quote", ":::", "", "more"].join("\n")
    );
  });

  it("ignores backticks in indented code", () => {
    const markdown = ["    ```", "> quote"].join("\n");
    expect(toAdmonitions(markdown)).toBe(
      ["    ```", "", ":::note", "quote", ":::"].join("\n")
    );
  });

  it("turns blockquotes into notes, except in code fences", () => {
    expect(
      toAdmonitions(
        ["> Note: First", "> second", "", "```", "> code", "```"].join("\n")
      )
    ).toBe(
      [":::note", "First", "second", ":::", "", "```", "> code", "```"].join(
        "\n"
      )
    );
  });
});
