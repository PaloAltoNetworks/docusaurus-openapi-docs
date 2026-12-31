/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import fs from "fs";
import os from "os";
import path from "path";

import pluginOpenAPIDocs from "./index";

type Operation = {
  operationId: string;
  summary?: string;
  description?: string;
  tags?: string[];
  path?: string;
};

type SpecOptions = {
  operations?: Operation[];
  schemas?: Record<string, any>;
  tags?: { name: string }[];
  infoDescription?: string;
};

function makeSpec({
  operations = [
    {
      operationId: "listPets",
      summary: "List pets",
      description: "List all pets",
      tags: ["pets"],
    },
  ],
  schemas = {
    Pet: {
      title: "Pet",
      type: "object",
      properties: { id: { type: "string" } },
      "x-tags": ["pets"],
    },
  },
  tags = [{ name: "pets" }],
  infoDescription = "Petstore API",
}: SpecOptions = {}) {
  const paths: Record<string, any> = {};
  for (const operation of operations) {
    const url = operation.path ?? `/${operation.operationId}`;
    paths[url] = {
      ...(paths[url] ?? {}),
      get: {
        operationId: operation.operationId,
        summary: operation.summary ?? operation.operationId,
        description: operation.description ?? operation.operationId,
        tags: operation.tags ?? ["pets"],
        responses: {
          "200": {
            description: "OK",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: { ok: { type: "boolean" } },
                },
              },
            },
          },
        },
      },
    };
  }
  return {
    openapi: "3.0.0",
    info: {
      title: "Petstore",
      version: "1.0.0",
      description: infoDescription,
    },
    tags,
    paths,
    components: { schemas },
  };
}

function listFiles(dir: string, base = ""): Record<string, string> {
  const result: Record<string, string> = {};
  if (!fs.existsSync(dir)) {
    return result;
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      Object.assign(result, listFiles(abs, rel));
    } else {
      result[rel] = fs.readFileSync(abs, "utf8");
    }
  }
  return result;
}

function filePaths(dir: string): string[] {
  return Object.keys(listFiles(dir));
}

const PAST = new Date("2020-01-01T00:00:00.000Z");

function setPastMtimes(dir: string) {
  for (const rel of filePaths(dir)) {
    const file = path.join(dir, rel);
    fs.utimesSync(file, PAST, PAST);
  }
}

function fileMtimes(dir: string): Record<string, number> {
  const result: Record<string, number> = {};
  for (const rel of filePaths(dir)) {
    result[rel] = fs.statSync(path.join(dir, rel)).mtimeMs;
  }
  return result;
}

function runCommand(
  siteDir: string,
  name: string,
  configOptions: Record<string, unknown> = {},
  cliOptions: Record<string, unknown> = {},
  id = "petstore"
) {
  const plugin: any = pluginOpenAPIDocs(
    { siteDir, siteConfig: { presets: [], plugins: [] } } as any,
    {
      id: "openapi",
      config: {
        petstore: {
          specPath: "petstore.yaml",
          outputDir: "docs/petstore",
          ...configOptions,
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
  return actions[name](id, { opts: () => cliOptions });
}

describe("gen-api-docs --incremental", () => {
  let siteDir: string;
  let apiDir: string;

  const writeSpec = (
    spec: Record<string, unknown>,
    filename = "petstore.yaml"
  ) => {
    fs.writeFileSync(
      path.join(siteDir, filename),
      JSON.stringify(spec, null, 2)
    );
  };

  const generate = (
    configOptions: Record<string, unknown> = {},
    cliOptions: Record<string, unknown> = {}
  ) =>
    runCommand(
      siteDir,
      "gen-api-docs",
      {
        outputDir: apiDir,
        externalJsonProps: true,
        showSchemas: true,
        sidebarOptions: {
          groupPathsBy: "tag",
          categoryLinkSource: "tag",
        },
        ...configOptions,
      },
      cliOptions
    );

  beforeEach(() => {
    siteDir = fs.mkdtempSync(path.join(os.tmpdir(), "openapi-docs-"));
    apiDir = path.join(siteDir, "docs", "petstore");
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    fs.rmSync(siteDir, { recursive: true, force: true });
  });

  it("generates the same files and content as a normal run", async () => {
    writeSpec(makeSpec());
    await generate();
    const normalFiles = listFiles(apiDir);

    fs.rmSync(apiDir, { recursive: true, force: true });
    await generate({}, { incremental: true });
    const incrementalFiles = listFiles(apiDir);

    expect(incrementalFiles).toEqual(normalFiles);
    expect(Object.keys(incrementalFiles)).toEqual(
      expect.arrayContaining([
        "petstore.info.mdx",
        "list-pets.api.mdx",
        "pets.tag.mdx",
        "sidebar.ts",
        "schemas/pet.schema.mdx",
      ])
    );
  });

  it("does not rewrite unchanged files on a second run", async () => {
    writeSpec(makeSpec());
    await generate({}, { incremental: true });
    setPastMtimes(apiDir);
    const before = fileMtimes(apiDir);

    await generate({}, { incremental: true });

    expect(fileMtimes(apiDir)).toEqual(before);
  });

  it("rewrites only the changed endpoint page when one description changes", async () => {
    writeSpec(makeSpec());
    await generate({}, { incremental: true });
    setPastMtimes(apiDir);
    const before = fileMtimes(apiDir);

    writeSpec(
      makeSpec({
        operations: [
          {
            operationId: "listPets",
            summary: "List pets",
            description: "List all pets, now described differently",
            tags: ["pets"],
          },
        ],
      })
    );
    await generate({}, { incremental: true });

    const after = fileMtimes(apiDir);
    expect(Object.keys(after).sort()).toEqual(Object.keys(before).sort());
    const changed = Object.keys(after).filter(
      (file) => after[file] !== before[file]
    );
    expect(changed).toEqual(["list-pets.api.mdx"]);
  });

  it("updates the sidebar when its content changes", async () => {
    writeSpec(makeSpec());
    await generate({}, { incremental: true });
    setPastMtimes(apiDir);
    const before = fileMtimes(apiDir);
    const sidebarBefore = fs.readFileSync(
      path.join(apiDir, "sidebar.ts"),
      "utf8"
    );

    writeSpec(
      makeSpec({
        operations: [
          {
            operationId: "listPets",
            summary: "List all the pets",
            description: "List all pets",
            tags: ["pets"],
          },
        ],
      })
    );
    await generate({}, { incremental: true });

    const after = fileMtimes(apiDir);
    const sidebarAfter = fs.readFileSync(
      path.join(apiDir, "sidebar.ts"),
      "utf8"
    );
    expect(sidebarAfter).not.toBe(sidebarBefore);
    expect(after["sidebar.ts"]).not.toBe(before["sidebar.ts"]);
    expect(after["petstore.info.mdx"]).toBe(before["petstore.info.mdx"]);
  });

  it("removes generated files for removed endpoints", async () => {
    writeSpec(
      makeSpec({
        operations: [
          { operationId: "listPets", tags: ["pets"] },
          { operationId: "getPet", tags: ["pets"] },
        ],
      })
    );
    await generate({}, { incremental: true });
    expect(filePaths(apiDir).some((file) => file.startsWith("get-pet."))).toBe(
      true
    );

    setPastMtimes(apiDir);
    const before = fileMtimes(apiDir);
    writeSpec(
      makeSpec({
        operations: [{ operationId: "listPets", tags: ["pets"] }],
      })
    );
    await generate({}, { incremental: true });

    const files = filePaths(apiDir);
    expect(files.some((file) => file.startsWith("get-pet."))).toBe(false);
    expect(files).toContain("list-pets.api.mdx");
    expect(fileMtimes(apiDir)["list-pets.api.mdx"]).toBe(
      before["list-pets.api.mdx"]
    );
    expect(fileMtimes(apiDir)["sidebar.ts"]).not.toBe(before["sidebar.ts"]);
  });

  it("removes the old file and adds the new one when an operationId changes", async () => {
    writeSpec(
      makeSpec({
        operations: [{ operationId: "listPets", tags: ["pets"] }],
      })
    );
    await generate({}, { incremental: true });
    expect(
      filePaths(apiDir).some((file) => file.startsWith("list-pets."))
    ).toBe(true);

    writeSpec(
      makeSpec({
        operations: [{ operationId: "listAllPets", tags: ["pets"] }],
      })
    );
    await generate({}, { incremental: true });

    const files = filePaths(apiDir);
    expect(files.some((file) => file.startsWith("list-pets."))).toBe(false);
    expect(files).toContain("list-all-pets.api.mdx");
  });

  it("preserves user-authored files and removes an emptied schemas directory", async () => {
    writeSpec(makeSpec());
    await generate({}, { incremental: true });
    fs.writeFileSync(path.join(apiDir, "_category_.json"), '{"label":"Pets"}');
    fs.writeFileSync(path.join(apiDir, "custom.md"), "# Custom");
    fs.writeFileSync(
      path.join(apiDir, "schemas", "_category_.json"),
      '{"label":"Schemas"}'
    );
    fs.writeFileSync(path.join(apiDir, "schemas", "notes.mdx"), "# Notes");

    writeSpec(
      makeSpec({
        operations: [{ operationId: "listPets", tags: ["pets"] }],
        schemas: {},
      })
    );
    await generate({}, { incremental: true });

    expect(fs.readFileSync(path.join(apiDir, "_category_.json"), "utf8")).toBe(
      '{"label":"Pets"}'
    );
    expect(fs.readFileSync(path.join(apiDir, "custom.md"), "utf8")).toBe(
      "# Custom"
    );
    expect(
      fs.readFileSync(path.join(apiDir, "schemas", "notes.mdx"), "utf8")
    ).toBe("# Notes");
    expect(fs.existsSync(path.join(apiDir, "schemas", "pet.schema.mdx"))).toBe(
      false
    );

    fs.rmSync(path.join(apiDir, "schemas"), { recursive: true, force: true });
    writeSpec(makeSpec({ schemas: { Pet: { title: "Pet", type: "object" } } }));
    await generate({}, { incremental: true });
    expect(fs.existsSync(path.join(apiDir, "schemas", "pet.schema.mdx"))).toBe(
      true
    );
    writeSpec(makeSpec({ schemas: {} }));
    await generate({}, { incremental: true });
    expect(fs.existsSync(path.join(apiDir, "schemas"))).toBe(false);
  });

  it("does not let a stale generated info page count as an info page", async () => {
    writeSpec(makeSpec());
    await generate({}, { incremental: true });
    expect(fs.existsSync(path.join(apiDir, "petstore.info.mdx"))).toBe(true);
    expect(
      fs.readFileSync(path.join(apiDir, "list-pets.api.mdx"), "utf8")
    ).toMatch(/^info_path: /m);

    await generate({ showInfoPage: false }, { incremental: true });
    expect(fs.existsSync(path.join(apiDir, "petstore.info.mdx"))).toBe(false);
    expect(
      fs.readFileSync(path.join(apiDir, "list-pets.api.mdx"), "utf8")
    ).not.toContain("info_path");

    fs.writeFileSync(path.join(apiDir, "petstore.md"), "# Custom info");
    await generate({ showInfoPage: false }, { incremental: true });
    expect(
      fs.readFileSync(path.join(apiDir, "list-pets.api.mdx"), "utf8")
    ).toMatch(/^info_path: .*\/petstore$/m);
    expect(fs.readFileSync(path.join(apiDir, "petstore.md"), "utf8")).toBe(
      "# Custom info"
    );
  });

  it("keeps the default non-incremental behavior", async () => {
    writeSpec(
      makeSpec({
        operations: [
          { operationId: "listPets", tags: ["pets"] },
          { operationId: "getPet", tags: ["pets"] },
        ],
      })
    );
    await generate();
    const apiPath = path.join(apiDir, "list-pets.api.mdx");
    const sidebarPath = path.join(apiDir, "sidebar.ts");
    fs.writeFileSync(apiPath, "custom api content");
    fs.writeFileSync(sidebarPath, "custom sidebar content");

    writeSpec(
      makeSpec({
        operations: [{ operationId: "listPets", tags: ["pets"] }],
      })
    );
    await generate();

    expect(fs.readFileSync(apiPath, "utf8")).toBe("custom api content");
    expect(fs.readFileSync(sidebarPath, "utf8")).toBe("custom sidebar content");
    expect(fs.existsSync(path.join(apiDir, "get-pet.api.mdx"))).toBe(true);
  });

  it("supports --schemas-only with --incremental", async () => {
    writeSpec(
      makeSpec({
        operations: [
          { operationId: "listPets", tags: ["pets"] },
          { operationId: "getPet", tags: ["pets"] },
        ],
        schemas: {
          Pet: {
            title: "Pet",
            type: "object",
            properties: { id: { type: "string" } },
            "x-tags": ["pets"],
          },
          Cat: {
            title: "Cat",
            type: "object",
            properties: { name: { type: "string" } },
            "x-tags": ["pets"],
          },
        },
      })
    );
    await generate({}, { incremental: true });
    setPastMtimes(apiDir);
    const before = fileMtimes(apiDir);

    writeSpec(
      makeSpec({
        operations: [{ operationId: "listPets", tags: ["pets"] }],
        schemas: {
          Pet: {
            title: "Pet",
            type: "object",
            properties: { id: { type: "integer" } },
            "x-tags": ["pets"],
          },
        },
      })
    );
    await generate({}, { incremental: true, schemasOnly: true });

    const after = fileMtimes(apiDir);
    expect(after["schemas/pet.schema.mdx"]).not.toBe(
      before["schemas/pet.schema.mdx"]
    );
    expect(fs.existsSync(path.join(apiDir, "schemas", "cat.schema.mdx"))).toBe(
      false
    );
    expect(after["list-pets.api.mdx"]).toBe(before["list-pets.api.mdx"]);
    expect(after["sidebar.ts"]).toBe(before["sidebar.ts"]);
    expect(fs.existsSync(path.join(apiDir, "get-pet.api.mdx"))).toBe(true);
    expect(after["get-pet.api.mdx"]).toBe(before["get-pet.api.mdx"]);
  });

  it("supports --incremental with id all and --all-versions", async () => {
    const parentDir = path.join(siteDir, "docs", "versioned");
    const childDir = path.join(parentDir, "1.0.0");
    writeSpec(makeSpec());
    writeSpec(
      makeSpec({
        operations: [
          {
            operationId: "getPet",
            description: "Version 1 get",
            tags: ["pets"],
          },
        ],
      }),
      "petstore-1.0.0.yaml"
    );

    const configOptions = {
      outputDir: parentDir,
      version: "2.0.0",
      label: "v2.0.0",
      baseUrl: "/petstore/2.0.0",
      versions: {
        "1.0.0": {
          specPath: "petstore-1.0.0.yaml",
          outputDir: childDir,
          label: "v1.0.0",
          baseUrl: "/petstore/1.0.0",
        },
      },
    };
    const generateAll = () =>
      runCommand(
        siteDir,
        "gen-api-docs",
        {
          externalJsonProps: true,
          showSchemas: true,
          sidebarOptions: {
            groupPathsBy: "tag",
            categoryLinkSource: "tag",
          },
          ...configOptions,
        },
        { incremental: true, allVersions: true },
        "all"
      );

    await generateAll();
    expect(fs.existsSync(path.join(parentDir, "versions.json"))).toBe(true);
    expect(fs.existsSync(path.join(parentDir, "list-pets.api.mdx"))).toBe(true);
    expect(fs.existsSync(path.join(childDir, "get-pet.api.mdx"))).toBe(true);

    setPastMtimes(parentDir);
    const beforeParent = fileMtimes(parentDir);
    const beforeChild = fileMtimes(childDir);
    await generateAll();
    expect(fileMtimes(parentDir)).toEqual(beforeParent);
    expect(fileMtimes(childDir)).toEqual(beforeChild);
  });

  it("updates versions.json only when its content changes", async () => {
    const parentDir = path.join(siteDir, "docs", "versioned");
    const childDir = path.join(parentDir, "1.0.0");
    writeSpec(makeSpec());
    writeSpec(makeSpec(), "petstore-1.0.0.yaml");

    const configOptions = (label: string) => ({
      outputDir: parentDir,
      version: "2.0.0",
      label: "v2.0.0",
      baseUrl: "/petstore/2.0.0",
      versions: {
        "1.0.0": {
          specPath: "petstore-1.0.0.yaml",
          outputDir: childDir,
          label,
          baseUrl: "/petstore/1.0.0",
        },
      },
    });
    const generateVersion = (label: string) =>
      runCommand(
        siteDir,
        "gen-api-docs:version",
        {
          externalJsonProps: true,
          showSchemas: true,
          sidebarOptions: {
            groupPathsBy: "tag",
            categoryLinkSource: "tag",
          },
          ...configOptions(label),
        },
        { incremental: true },
        "petstore:all"
      );

    await generateVersion("v1.0.0");
    setPastMtimes(parentDir);
    const versionsMtime = fs.statSync(
      path.join(parentDir, "versions.json")
    ).mtimeMs;
    const childMtimes = fileMtimes(childDir);

    await generateVersion("v1.0.0");
    expect(fs.statSync(path.join(parentDir, "versions.json")).mtimeMs).toBe(
      versionsMtime
    );
    expect(fileMtimes(childDir)).toEqual(childMtimes);

    await generateVersion("v1.0.0 updated");
    expect(fs.statSync(path.join(parentDir, "versions.json")).mtimeMs).not.toBe(
      versionsMtime
    );
    expect(
      fs.readFileSync(path.join(parentDir, "versions.json"), "utf8")
    ).toContain("v1.0.0 updated");
    expect(fileMtimes(childDir)).toEqual(childMtimes);
  });
});
