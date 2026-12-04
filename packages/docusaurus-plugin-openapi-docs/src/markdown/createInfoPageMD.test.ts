/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import { createInfoPageMD } from "./index";
import { InfoPageMetadata } from "../types";

const exportImport = `import Export from "@theme/ApiExplorer/Export";`;

function infoPage(
  frontMatter?: InfoPageMetadata["frontMatter"]
): InfoPageMetadata {
  return {
    type: "info",
    id: "petstore",
    unversionedId: "petstore",
    title: "Petstore",
    description: "",
    slug: "/petstore",
    frontMatter: frontMatter ?? {},
    info: { title: "Petstore", version: "1.0.0" },
    downloadUrl: "https://example.com/petstore.yaml",
  } as InfoPageMetadata;
}

describe("createInfoPageMD", () => {
  it("imports and renders Export when a download URL is set", () => {
    const md = createInfoPageMD(infoPage());
    expect(md).toContain(exportImport);
    expect(md).toContain("<Export");
  });

  it("omits the Export import and button with markdown export", () => {
    const md = createInfoPageMD(infoPage({ markdown_export: true }));
    expect(md).not.toContain(exportImport);
    expect(md).not.toContain("<Export");
  });

  it("omits the Export import without a download URL", () => {
    const page = infoPage();
    delete page.downloadUrl;
    expect(createInfoPageMD(page)).not.toContain(exportImport);
  });
});
