/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

// README.md is the source of the plugin README and of the demo site overview
// page. Run `yarn docs:sync` after editing it; `yarn docs:sync --check` (and the
// docs sync test) fails when the generated files are out of date.

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");

const INTRO_HEADER = `---
sidebar_position: 1
hide_title: true
sidebar_label: Docusaurus OpenAPI Docs
title: Overview
slug: /
image: https://docusaurus-openapi.tryingpan.dev/img/docusaurus-openapi-docs-logo.svg
tags:
  - documentation
  - openapi
  - getting started
  - quickstart
---

{/* Generated from README.md by scripts/sync-docs.js. Edit README.md, then run \`yarn docs:sync\`. */}

<head>
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
</head>

<div align="center">
<img width="200" src="https://user-images.githubusercontent.com/9343811/165975569-1bc29814-884c-4931-83df-860043b625b7.svg" />
</div>

<div align="center">

{{description}}

<img src="https://img.shields.io/badge/dynamic/json?style=for-the-badge&logo=meta&color=blueviolet&label=Docusaurus&query=dependencies%5B%22%40docusaurus%2Fcore%22%5D&url=https%3A%2F%2Fraw.githubusercontent.com%2FPaloAltoNetworks%2Fdocusaurus-openapi-docs%2Fmain%2Fdemo%2Fpackage.json" />
<br/><br/>

{{badges}}

<iframe
  src="https://ghbtns.com/github-btn.html?user=PaloAltoNetworks&amp;repo=docusaurus-openapi-docs&amp;type=star&amp;count=true&amp;size=large"
  width={160}
  height={30}
  title="GitHub Stars"
/>

</div>

---

`;

/** Turns README blockquotes outside code fences into MDX note admonitions. */
function toAdmonitions(markdown) {
  const out = [];
  let quote = [];
  let fence = null;
  let pendingBlank = false;
  const flush = () => {
    if (!quote.length) return;
    quote[0] = quote[0].replace(/^Note:\s*/i, "");
    if (out.length && out[out.length - 1].trim()) out.push("");
    out.push(":::note", ...quote, ":::");
    quote = [];
    pendingBlank = true;
  };
  for (const line of markdown.split("\n")) {
    const marker = /^ {0,3}(`{3,}(?!.*`)|~{3,})/.exec(line)?.[1];
    if (!fence && marker) {
      fence = marker;
    } else if (
      fence &&
      marker &&
      marker[0] === fence[0] &&
      marker.length >= fence.length &&
      line.trim() === marker
    ) {
      fence = null;
    }
    if (!fence && line.startsWith(">")) {
      quote.push(line.replace(/^>\s?/, ""));
      continue;
    }
    // A lazy continuation line stays in the quote, as on GitHub.
    if (quote.length && line.trim() && !marker && !/^ {0,3}#/.test(line)) {
      quote.push(line);
      continue;
    }
    flush();
    if (pendingBlank && line.trim()) out.push("");
    pendingBlank = false;
    out.push(line);
  }
  flush();
  return out.join("\n");
}

/** Reads a text file with LF line endings, whatever the checkout uses. */
function readText(file) {
  return fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
}

function readmeLine(readme, startPattern) {
  const line = readme.split("\n").find((l) => startPattern.test(l));
  if (!line) {
    throw new Error(`README.md has no line matching ${startPattern}`);
  }
  return line;
}

function renderIntro(readme) {
  const overview = readme.search(/^## Overview$/m);
  if (overview === -1) throw new Error('README.md has no "## Overview"');
  const description = readmeLine(readme, /^OpenAPI plugin for generating/);
  const badges = readmeLine(readme, /^\[!\[license\]/);
  const header = INTRO_HEADER.replace(
    "{{description}}",
    () => description
  ).replace("{{badges}}", () => badges);
  return header + toAdmonitions(readme.slice(overview));
}

/** The generated files, keyed by path relative to the repository root. */
function renderDocs() {
  const readme = readText(path.join(root, "README.md"));
  return {
    "packages/docusaurus-plugin-openapi-docs/README.md": readme,
    "demo/docs/intro.mdx": renderIntro(readme),
  };
}

/** Formats README.md as the pre-commit hook will, so the copies match it. */
async function formatReadme() {
  const prettier = require("prettier");
  const file = path.join(root, "README.md");
  const readme = readText(file);
  const options = await prettier.resolveConfig(file, { editorconfig: true });
  const formatted = await prettier.format(readme, {
    ...options,
    filepath: file,
  });
  if (formatted !== readme) {
    fs.writeFileSync(file, formatted);
    console.log("Formatted README.md");
  }
}

async function main() {
  const check = process.argv.includes("--check");
  if (!check) await formatReadme();
  const stale = [];
  for (const [file, content] of Object.entries(renderDocs())) {
    const target = path.join(root, file);
    const current = fs.existsSync(target) ? readText(target) : null;
    if (current === content) continue;
    if (check) {
      stale.push(file);
    } else {
      fs.writeFileSync(target, content);
      console.log(`Updated ${file}`);
    }
  }
  if (stale.length) {
    console.error(
      `Out of date with README.md: ${stale.join(", ")}. Run \`yarn docs:sync\`.`
    );
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { readText, renderDocs, renderIntro, toAdmonitions };
