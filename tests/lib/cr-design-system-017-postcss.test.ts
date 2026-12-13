import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// CR-DESIGN-SYSTEM-017 (independent acceptance tests, written from the approved plan §2.1 / §2.5).
// The two open postcss Dependabot alerts (GHSA-6g55-p6wh-862q, GHSA-r28c-9q8g-f849) are FIXED by a
// `pnpm.overrides` floor — taken, not ignored — and the regenerated lock must hold no postcss below
// that floor. Nothing a consumer imports may move (additive-only lane rule).

const root = resolve(__dirname, "../..");
const read = (p: string): string => readFileSync(resolve(root, p), "utf8").replace(/\r\n/g, "\n");

type Pkg = {
  files: string[];
  exports: Record<string, unknown>;
  peerDependencies: Record<string, string>;
  pnpm: Record<string, unknown> & {
    overrides: Record<string, string>;
    auditConfig: { ignoreGhsas: string[] };
  };
};

const pkg = JSON.parse(read("package.json")) as Pkg;
const lock = read("pnpm-lock.yaml");

const parse = (v: string): [number, number, number] => {
  const m = /^(\d+)\.(\d+)\.(\d+)/.exec(v);
  if (!m) throw new Error(`not a semver: ${v}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
};
const cmp = (a: string, b: string): number => {
  const [a1, a2, a3] = parse(a);
  const [b1, b2, b3] = parse(b);
  return a1 - b1 || a2 - b2 || a3 - b3;
};

const postcssKey = Object.keys(pkg.pnpm.overrides).find((k) => /^postcss@<\d+\.\d+\.\d+$/.test(k));
const floor = postcssKey ? postcssKey.slice("postcss@<".length) : "";

describe("CR-DESIGN-SYSTEM-017 — postcss alerts fixed by a floor, not an ignore", () => {
  it("AC-1 package.json carries a postcss override floor of the form `postcss@<P`: `^P`", () => {
    expect(postcssKey, "no `postcss@<x.y.z` key in pnpm.overrides").toBeDefined();
    expect(pkg.pnpm.overrides[postcssKey!]).toBe(`^${floor}`);
  });

  it("AC-1 the floor is above the vulnerable postcss@8.4.31 that `next` pinned", () => {
    expect(floor).not.toBe("");
    expect(cmp(floor, "8.4.31")).toBeGreaterThan(0);
  });

  it("AC-1 the floor is written up in a `//overrides*` note that names postcss, the floor and the advisory", () => {
    // The plan lets the build substitute the advisories if the open alerts turn out to be different
    // ones, so this asserts "names an advisory", not two fixed ids.
    const notes = Object.entries(pkg.pnpm)
      .filter(([key]) => key.startsWith("//overrides"))
      .map(([, text]) => String(text));
    const postcssNote = notes.find(
      (n) => n.includes("postcss") && n.includes(floor) && /GHSA-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}/.test(n),
    );
    expect(postcssNote, "no //overrides* note names postcss, its floor and a GHSA").toBeDefined();
  });

  it("AC-1 the lockfile was regenerated: its overrides block records the same postcss floor", () => {
    const overridesBlock = /^overrides:\n((?: {2}.+\n)+)/m.exec(lock);
    expect(overridesBlock, "pnpm-lock.yaml has no overrides block").not.toBeNull();
    expect(overridesBlock![1]).toMatch(new RegExp(`^ {2}'?postcss@<${floor.replace(/\./g, "\\.")}'?: \\^${floor.replace(/\./g, "\\.")}$`, "m"));
  });

  it("AC-1 no postcss below the floor remains anywhere in the lockfile (8.4.31 is gone)", () => {
    const versions = new Set<string>();
    for (const m of lock.matchAll(/(?:^|[\s'])postcss@(\d+\.\d+\.\d+)/gm)) versions.add(m[1]!);
    for (const m of lock.matchAll(/^\s+postcss: (\d+\.\d+\.\d+)/gm)) versions.add(m[1]!);
    expect(versions.size, "postcss no longer appears in the lock at all").toBeGreaterThan(0);
    expect([...versions].filter((v) => cmp(v, floor) < 0), "postcss versions below the floor").toEqual([]);
    expect(lock).not.toMatch(/postcss@8\.4\.31|postcss: 8\.4\.31/);
  });

  it("AC-1 the two postcss audit ignores are LEFT IN PLACE (retiring an exception is its own change)", () => {
    expect(pkg.pnpm.auditConfig.ignoreGhsas).toEqual(
      expect.arrayContaining(["GHSA-6g55-p6wh-862q", "GHSA-r28c-9q8g-f849"]),
    );
  });

  it("AC-1 the existing override floors are untouched (none removed or lowered)", () => {
    expect(pkg.pnpm.overrides).toMatchObject({
      "@radix-ui/react-dismissable-layer@<1.1.12": "1.1.12",
      "nanoid@<3.3.17": "^3.3.17",
      "next@<15.5.28": "^15.5.28",
      "sharp@<0.35.5": "^0.35.5",
      "source-map-js@<1.2.2": "^1.2.2",
    });
  });
});

describe("CR-DESIGN-SYSTEM-017 — additive-only: nothing a consumer sees moves", () => {
  it("AC-5 peerDependencies are NOT tightened (next stays ^15.0.0, react/react-dom ^19.0.0)", () => {
    expect(pkg.peerDependencies).toEqual({
      next: "^15.0.0",
      react: "^19.0.0",
      "react-dom": "^19.0.0",
    });
  });

  it("AC-5 the published files list is still src only", () => {
    expect(pkg.files).toEqual(["src"]);
  });

  it("AC-5 every existing export entry is still present and points where it did", () => {
    expect(pkg.exports).toMatchObject({
      ".": { types: "./src/index.ts", default: "./src/index.ts" },
      "./pricing": { types: "./src/pricing/index.ts", default: "./src/pricing/index.ts" },
      "./sales-order": { types: "./src/sales-order/index.ts", default: "./src/sales-order/index.ts" },
      "./tokens.css": "./src/lib/tokens.css",
      "./themes/packhouse.css": "./src/lib/themes/packhouse.css",
    });
  });
});
