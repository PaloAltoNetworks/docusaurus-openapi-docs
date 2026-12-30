/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import type { TagGroupObject, TagObject } from "../openapi/types";
import type { ApiMetadata } from "../types";
import generateSidebarSlice from "./index";

describe("generateSidebarSlice", () => {
  describe("tagGroup with overlapping tags", () => {
    const mockApiItems: ApiMetadata[] = [
      {
        type: "api",
        id: "get-books",
        unversionedId: "get-books",
        title: "Get Books",
        description: "",
        source: "",
        sourceDirName: "",
        permalink: "/get-books",
        frontMatter: {},
        api: {
          method: "get",
          path: "/books",
          tags: ["Books", "Deprecated"],
          jsonRequestBodyExample: "",
          info: { title: "Test API", version: "1.0.0" },
        },
      } as ApiMetadata,
    ];

    const mockTags: TagObject[][] = [
      [
        { name: "Books", description: "Book operations" },
        { name: "Deprecated", description: "Deprecated endpoints" },
      ],
    ];

    const mockTagGroups: TagGroupObject[] = [
      { name: "Library", tags: ["Books"] },
      { name: "Deprecation", tags: ["Deprecated"] },
    ];

    function collectKeys(obj: unknown): string[] {
      const keys: string[] = [];
      JSON.stringify(obj, (k, v) => {
        if (k === "key" && typeof v === "string") {
          keys.push(v);
        }
        return v;
      });
      return keys;
    }

    it("should generate unique keys for items appearing in multiple tagGroups", () => {
      const result = generateSidebarSlice(
        { groupPathsBy: "tagGroup" },
        { outputDir: "docs/test", specPath: "" },
        mockApiItems,
        mockTags,
        "",
        mockTagGroups
      );

      const keys = collectKeys(result);

      expect(keys.length).toBeGreaterThan(0);
      expect(new Set(keys).size).toBe(keys.length);
    });

    it("should include tagGroup name in keys to differentiate same items", () => {
      const result = generateSidebarSlice(
        { groupPathsBy: "tagGroup" },
        { outputDir: "docs/test", specPath: "" },
        mockApiItems,
        mockTags,
        "",
        mockTagGroups
      );

      const keys = collectKeys(result);

      expect(keys.filter((k) => k.includes("library")).length).toBeGreaterThan(
        0
      );
      expect(
        keys.filter((k) => k.includes("deprecation")).length
      ).toBeGreaterThan(0);
    });
  });

  describe("tagParent (OpenAPI 3.2 hierarchical tags)", () => {
    const apiItem = (id: string, path: string, tag: string): ApiMetadata =>
      ({
        type: "api",
        id,
        unversionedId: id,
        title: id,
        description: "",
        source: "",
        sourceDirName: "",
        permalink: `/${id}`,
        frontMatter: {},
        api: {
          method: "get",
          path,
          tags: [tag],
          jsonRequestBodyExample: "",
          info: { title: "Test API", version: "1.0.0" },
        },
      }) as ApiMetadata;

    const mockApiItems: ApiMetadata[] = [
      apiItem("get-cakes", "/cakes", "Cakes"),
      apiItem("get-seasonal", "/cakes/seasonal", "Seasonal Cakes"),
    ];

    const mockTags: TagObject[][] = [
      [
        { name: "Products" },
        { name: "Cakes", parent: "Products" },
        { name: "Seasonal Cakes", parent: "Cakes" },
      ],
    ];

    function findCategory(items: any[], label: string): any {
      for (const item of items ?? []) {
        if (item.type === "category" && item.label === label) return item;
        const nested = findCategory(item.items ?? [], label);
        if (nested) return nested;
      }
      return undefined;
    }

    function labelsOf(items: any[]): string[] {
      return (items ?? []).map((i) => i.label);
    }

    it("nests tags into a hierarchy driven by tags[].parent", () => {
      const result = generateSidebarSlice(
        { groupPathsBy: "tagParent" },
        { outputDir: "docs/test", specPath: "" },
        mockApiItems,
        mockTags,
        ""
      );

      expect(labelsOf(result)).toEqual(["Products"]);

      const products = findCategory(result, "Products");
      const cakes = findCategory(products.items, "Cakes");
      expect(cakes).toBeDefined();

      const cakesTypes = cakes.items.map((i: any) => i.type);
      expect(cakesTypes).toContain("doc");
      expect(cakesTypes).toContain("category");

      const seasonal = findCategory(cakes.items, "Seasonal Cakes");
      expect(seasonal).toBeDefined();
      expect(seasonal.items.some((i: any) => i.type === "doc")).toBe(true);
    });

    it("prunes empty container tags with no operations or children", () => {
      const tagsWithEmptyContainer: TagObject[][] = [
        [
          { name: "Products" },
          { name: "Cakes", parent: "Products" },
          { name: "Empty" },
        ],
      ];

      const result = generateSidebarSlice(
        { groupPathsBy: "tagParent" },
        { outputDir: "docs/test", specPath: "" },
        [apiItem("get-cakes", "/cakes", "Cakes")],
        tagsWithEmptyContainer,
        ""
      );

      expect(findCategory(result, "Empty")).toBeUndefined();
      expect(findCategory(result, "Products")).toBeDefined();
    });

    it("treats cyclic parent references as roots without recursing forever", () => {
      const cyclicTags: TagObject[][] = [
        [
          { name: "A", parent: "B" },
          { name: "B", parent: "A" },
        ],
      ];

      const result = generateSidebarSlice(
        { groupPathsBy: "tagParent" },
        { outputDir: "docs/test", specPath: "" },
        [apiItem("get-a", "/a", "A"), apiItem("get-b", "/b", "B")],
        cyclicTags,
        ""
      );

      expect(findCategory(result, "A")).toBeDefined();
      expect(findCategory(result, "B")).toBeDefined();
      expect(
        findCategory(findCategory(result, "A").items, "B")
      ).toBeUndefined();
    });

    it("treats a dangling parent reference as a root", () => {
      const danglingTags: TagObject[][] = [
        [{ name: "Cakes", parent: "DoesNotExist" }],
      ];

      const result = generateSidebarSlice(
        { groupPathsBy: "tagParent" },
        { outputDir: "docs/test", specPath: "" },
        [apiItem("get-cakes", "/cakes", "Cakes")],
        danglingTags,
        ""
      );

      expect(labelsOf(result)).toContain("Cakes");
    });
  });

  describe("Schemas category with x-tags", () => {
    const apiItem = {
      type: "api",
      id: "list-pets",
      unversionedId: "list-pets",
      title: "List pets",
      description: "",
      source: "",
      sourceDirName: "",
      permalink: "/list-pets",
      frontMatter: {},
      api: {
        method: "get",
        path: "/pets",
        tags: ["pets"],
        jsonRequestBodyExample: "",
        info: { title: "Test API", version: "1.0.0" },
      },
    } as ApiMetadata;

    const schemaItem = (id: string, xTags?: string[]): ApiMetadata =>
      ({
        type: "schema",
        id,
        unversionedId: id,
        title: id,
        description: "",
        source: "",
        sourceDirName: "",
        permalink: `/schemas/${id}`,
        frontMatter: {},
        schema: { type: "object", ...(xTags && { "x-tags": xTags }) },
      }) as ApiMetadata;

    const groupings = ["tag", "tagGroup", "tagParent"] as const;

    function generate(
      groupPathsBy: (typeof groupings)[number],
      schemaItems: ApiMetadata[]
    ): any[] {
      return generateSidebarSlice(
        { groupPathsBy },
        { outputDir: "docs/test", specPath: "", showSchemas: true },
        [apiItem, ...schemaItems],
        [[{ name: "pets" }]],
        "",
        [{ name: "Animals", tags: ["pets"] }]
      );
    }

    function schemasCategories(sidebar: any[]): any[] {
      return sidebar.filter((item) => item.label === "Schemas");
    }

    it.each(groupings)(
      "omits the category when every schema has x-tags (%s)",
      (groupPathsBy) => {
        const result = generate(groupPathsBy, [
          schemaItem("pet", ["pets"]),
          schemaItem("owner", ["pets"]),
        ]);

        expect(schemasCategories(result)).toEqual([]);
        expect(JSON.stringify(result)).toContain("schemas/pet");
        expect(JSON.stringify(result)).toContain("schemas/owner");
      }
    );

    it.each(groupings)(
      "lists the schemas with no x-tags or an empty list (%s)",
      (groupPathsBy) => {
        const result = generate(groupPathsBy, [
          schemaItem("pet", ["pets"]),
          schemaItem("owner"),
          schemaItem("toy", []),
        ]);

        const categories = schemasCategories(result);
        expect(categories).toHaveLength(1);
        expect(categories[0].items.map((i: any) => i.label)).toEqual([
          "owner",
          "toy",
        ]);
      }
    );
  });
});
