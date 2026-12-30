/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import fs from "fs";
import os from "os";
import path from "path";

import pluginOpenAPIDocs, { getInfoPath, getVersionedInfoPath } from "./index";

const GENERATED = [
  "petstore.api.mdx",
  "petstore.info.mdx",
  "petstore.tag.mdx",
  "sidebar.js",
  "get-pet.StatusCodes.json",
  "get-pet.StatusCodes.2.json",
  "get-pet.ParamsDetails.json",
];
const GENERATED_SCHEMAS = ["pet.schema.mdx", "pet.RequestSchema.json"];

// The command unlinks with callbacks it does not await, so wait for the files it
// must remove before asserting on the ones it must keep.
async function settle(files: string[]) {
  const left = () => files.filter((file) => fs.existsSync(file));
  for (let i = 0; i < 500 && left().length > 0; i++) {
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  if (left().length > 0) {
    throw new Error(`clean-api-docs never removed ${left().join(", ")}`);
  }
  await new Promise((resolve) => setTimeout(resolve, 20));
}

function runCommand(
  siteDir: string,
  name: string,
  options: Record<string, unknown> = {}
) {
  const plugin: any = pluginOpenAPIDocs(
    { siteDir, siteConfig: { presets: [], plugins: [] } } as any,
    {
      id: "openapi",
      config: {
        petstore: {
          specPath: "petstore.yaml",
          outputDir: "docs/petstore",
          ...options,
        },
      },
    } as any
  );
  const actions: Record<string, any> = {};
  let command = "";
  const cli: any = {
    command: (name: string) => {
      command = name;
      return cli;
    },
    description: () => cli,
    usage: () => cli,
    arguments: () => cli,
    option: () => cli,
    action: (fn: any) => {
      actions[command] = fn;
      return cli;
    },
  };
  plugin.extendCli(cli);
  return actions[name]("petstore", { opts: () => ({}) });
}

const cleanApiDocs = (siteDir: string) => runCommand(siteDir, "clean-api-docs");

describe("clean-api-docs", () => {
  let siteDir: string;
  let apiDir: string;
  let schemasDir: string;

  const write = (dir: string, name: string) =>
    fs.writeFileSync(path.join(dir, name), "{}");
  const exists = (dir: string, name: string) =>
    fs.existsSync(path.join(dir, name));

  beforeEach(() => {
    siteDir = fs.mkdtempSync(path.join(os.tmpdir(), "openapi-docs-"));
    apiDir = path.join(siteDir, "docs", "petstore");
    schemasDir = path.join(apiDir, "schemas");
    fs.mkdirSync(schemasDir, { recursive: true });
    for (const name of GENERATED) write(apiDir, name);
    for (const name of GENERATED_SCHEMAS) write(schemasDir, name);
    write(apiDir, "versions.json");
    write(apiDir, "_category_.json");
    write(schemasDir, "_category_.json");
  });

  afterEach(() => fs.rmSync(siteDir, { recursive: true, force: true }));

  async function run() {
    await cleanApiDocs(siteDir);
    await settle([
      ...GENERATED.map((name) => path.join(apiDir, name)),
      ...GENERATED_SCHEMAS.map((name) => path.join(schemasDir, name)),
    ]);
  }

  it("keeps a file it did not generate in the output directory", async () => {
    await run();
    expect(exists(apiDir, "_category_.json")).toBe(true);
    expect(exists(apiDir, "versions.json")).toBe(true);
  });

  it("keeps a file it did not generate under schemas", async () => {
    await run();
    expect(exists(schemasDir, "_category_.json")).toBe(true);
  });

  it("removes every file it generated", async () => {
    await run();
    for (const name of GENERATED) expect(exists(apiDir, name)).toBe(false);
    for (const name of GENERATED_SCHEMAS) {
      expect(exists(schemasDir, name)).toBe(false);
    }
  });

  it("removes the schemas directory once it holds nothing else", async () => {
    fs.unlinkSync(path.join(schemasDir, "_category_.json"));
    await run();
    expect(fs.existsSync(schemasDir)).toBe(false);
  });
});

describe("gen-api-docs tag pages", () => {
  let siteDir: string;
  let apiDir: string;

  const spec = (operationId: string) => ({
    openapi: "3.0.0",
    info: { title: "Petstore", version: "1.0.0" },
    tags: [{ name: "models" }],
    paths: {
      "/pets": {
        get: { operationId, responses: { "200": { description: "OK" } } },
      },
    },
    components: {
      schemas: { Pet: { title: "Pet", type: "object", "x-tags": ["models"] } },
    },
  });

  const generate = async (operationId: string) => {
    fs.writeFileSync(
      path.join(siteDir, "petstore.yaml"),
      JSON.stringify(spec(operationId))
    );
    await runCommand(siteDir, "gen-api-docs", {
      outputDir: apiDir,
      sidebarOptions: { groupPathsBy: "tag", categoryLinkSource: "tag" },
    });
    return fs.readdirSync(apiDir).filter((file) => /^models\./.test(file));
  };

  beforeEach(() => {
    siteDir = fs.mkdtempSync(path.join(os.tmpdir(), "openapi-docs-"));
    apiDir = path.join(siteDir, "docs", "petstore");
    fs.mkdirSync(apiDir, { recursive: true });
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    fs.rmSync(siteDir, { recursive: true, force: true });
  });

  it("writes the page of a tag that only a schema uses", async () => {
    expect(await generate("listPets")).toEqual(["models.tag.mdx"]);
  });

  it.each(["models.md", "models.mdx"])(
    "does not write a tag page next to a handwritten %s",
    async (file) => {
      fs.writeFileSync(path.join(apiDir, file), "# Models");
      expect(await generate("listPets")).toEqual([file]);
    }
  );

  it("does not write a tag page with the id of an operation", async () => {
    expect(await generate("models")).toEqual(["models.api.mdx"]);
  });
});

describe("gen-api-docs info_path (#1692)", () => {
  let siteDir: string;
  let apiDir: string;

  const spec = {
    openapi: "3.0.3",
    info: { title: "Minimal API", version: "1.0.0" },
    security: [{ key: [] }],
    paths: {
      "/ping": {
        get: { operationId: "ping", responses: { 200: { description: "ok" } } },
      },
    },
    components: {
      securitySchemes: {
        key: { type: "apiKey", in: "header", name: "X-API-KEY" },
      },
    },
  };

  beforeEach(() => {
    siteDir = fs.mkdtempSync(path.join(os.tmpdir(), "openapi-docs-"));
    apiDir = path.join(siteDir, "docs");
    fs.mkdirSync(apiDir);
    fs.writeFileSync(path.join(siteDir, "spec.json"), JSON.stringify(spec));
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    fs.rmSync(siteDir, { recursive: true, force: true });
  });

  async function generate(apiOptions: Record<string, any> = {}) {
    await runCommand(siteDir, "gen-api-docs", {
      specPath: "spec.json",
      outputDir: apiDir,
      ...apiOptions,
    });
    return fs.readFileSync(path.join(apiDir, "ping.api.mdx"), "utf8");
  }

  it("points at the info page that it generates", async () => {
    const page = await generate();
    expect(fs.existsSync(path.join(apiDir, "minimal-api.info.mdx"))).toBe(true);
    expect(page).toMatch(/^info_path: .*\/minimal-api$/m);
  });

  it("is omitted when showInfoPage is false", async () => {
    const page = await generate({ showInfoPage: false });
    expect(fs.existsSync(path.join(apiDir, "minimal-api.info.mdx"))).toBe(
      false
    );
    expect(page).not.toContain("info_path");
  });

  it.each(["minimal-api.info.mdx", "minimal-api.md", "minimal-api.mdx"])(
    "points at %s when it exists and showInfoPage is false",
    async (file) => {
      fs.writeFileSync(path.join(apiDir, file), "# Minimal API");
      const page = await generate({ showInfoPage: false });
      expect(page).toMatch(/^info_path: .*\/minimal-api$/m);
      expect(fs.readFileSync(path.join(apiDir, file), "utf8")).toBe(
        "# Minimal API"
      );
    }
  );
});

describe("getInfoPath", () => {
  it.each([
    ["docs", "docs/petstore", "docs", "docs/petstore/petstore-api"],
    ["docs", "docs/test/docspace", "docs", "docs/test/docspace/petstore-api"],
    ["docs", "docs/api/docs-v2", "docs", "docs/api/docs-v2/petstore-api"],
    ["/", "docs/petstore", "docs", "petstore/petstore-api"],
    ["api/", "docs/petstore", "docs", "api/petstore/petstore-api"],
    ["docs", "docs", "docs", "docs/petstore-api"],
  ])(
    "builds the info path for routeBasePath %s and outputDir %s",
    (routeBasePath, outputDir, docPath, expected) => {
      expect(
        getInfoPath(routeBasePath, outputDir, docPath, "petstore-api")
      ).toBe(expected);
    }
  );
});

describe("getVersionedInfoPath", () => {
  const names = ["2.0.0", "1.0.0"];

  it.each([
    [{}, "2.0.0", "docs/reference/petstore-api"],
    [{}, "1.0.0", "docs/1.0.0/reference/petstore-api"],
    [{ routeBasePath: "/" }, "2.0.0", "reference/petstore-api"],
    [{ routeBasePath: "/" }, "1.0.0", "1.0.0/reference/petstore-api"],
    [{ routeBasePath: "api/" }, "1.0.0", "api/1.0.0/reference/petstore-api"],
    [{ lastVersion: "1.0.0" }, "1.0.0", "docs/reference/petstore-api"],
    [{ lastVersion: "1.0.0" }, "2.0.0", "docs/2.0.0/reference/petstore-api"],
    [{ lastVersion: "current" }, "2.0.0", "docs/2.0.0/reference/petstore-api"],
    [
      { versions: { "1.0.0": { path: "v1" } } },
      "1.0.0",
      "docs/v1/reference/petstore-api",
    ],
    [
      { versions: { "2.0.0": { path: "v2" } } },
      "2.0.0",
      "docs/v2/reference/petstore-api",
    ],
    [
      { onlyIncludeVersions: ["1.0.0"] },
      "1.0.0",
      "docs/reference/petstore-api",
    ],
  ])(
    "follows the docs options %j for version %s",
    (docData, version, expected) => {
      expect(
        getVersionedInfoPath(
          docData,
          `versioned_docs/version-${version}/reference`,
          names,
          "petstore-api"
        )
      ).toBe(expected);
    }
  );

  it("supports an outputDir at the root of a version", () => {
    expect(
      getVersionedInfoPath(
        {},
        "versioned_docs/version-1.0.0",
        names,
        "petstore-api"
      )
    ).toBe("docs/1.0.0/petstore-api");
  });

  it("uses the versioned directory of a docs plugin instance with an id", () => {
    const docData = { id: "community", routeBasePath: "community" };
    const get = (outputDir: string) =>
      getVersionedInfoPath(docData, outputDir, names, "petstore-api");
    expect(get("community_versioned_docs/version-1.0.0/api")).toBe(
      "community/1.0.0/api/petstore-api"
    );
    expect(get("versioned_docs/version-1.0.0/api")).toBeUndefined();
  });

  it("ignores an outputDir that is not in versioned docs", () => {
    expect(
      getVersionedInfoPath({}, "docs/petstore", names, "petstore-api")
    ).toBeUndefined();
  });
});
