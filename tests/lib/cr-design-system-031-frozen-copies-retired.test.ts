import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

// CR-DESIGN-SYSTEM-031 (independent acceptance tests, written from the approved plan before any build).
// The two frozen SOURCE copies are retired for frozen RECORDED OUTPUT, the recordings are pure data
// (nothing live can move them), nothing still reads the old copies, the design baseline is lowered so
// the gain is locked in, and nothing a consumer can import moves (additive-only lane rule).

const root = resolve(__dirname, "../..");
const read = (p: string): string => readFileSync(resolve(root, p), "utf8").replace(/\r\n/g, "\n");

// Built from parts so this file never itself names the retired paths it scans for.
const RETIRED_HEADER = ["DocumentHeader", "frozen-bb6c22e"].join(".");
const RETIRED_PAGINATION = ["TablePagination", "at-6a25c8d"].join(".");

const RECORDINGS = [
  { path: "tests/components/fixtures/document-header-bb6c22e-html.ts", sha: "bb6c22e" },
  { path: "tests/fixtures/table-pagination-6a25c8d-html.ts", sha: "6a25c8d" },
] as const;

const SHAPES = [
  "tests/components/fixtures/document-header-bb6c22e-shapes.tsx",
  "tests/fixtures/table-pagination-6a25c8d-shapes.tsx",
] as const;

const HELPERS = [
  "HeaderSlot",
  "DocumentDateSlot",
  "UndoDate",
  "dateBorder",
  "slotMood",
  "moodBorder",
  "DocumentNumberSlot",
  "positionLabel",
] as const;

function codeFiles(dir: string): string[] {
  const out: string[] = [];
  const walk = (abs: string): void => {
    for (const e of readdirSync(abs, { withFileTypes: true })) {
      if (e.name === "node_modules") continue;
      const full = join(abs, e.name);
      if (e.isDirectory()) walk(full);
      else if (/\.(ts|tsx|js|jsx|mjs)$/.test(e.name)) out.push(full);
    }
  };
  walk(resolve(root, dir));
  return out;
}

/** The comment block a file opens with (blank lines and comment lines, up to the first code line). */
function leadingComment(text: string): string {
  const out: string[] = [];
  for (const line of text.split("\n")) {
    const t = line.trim();
    const isComment = t === "" || t.startsWith("//") || t.startsWith("/*") || t.startsWith("*");
    if (!isComment) break;
    out.push(t);
  }
  return out.join(" ");
}

const esc = (s: string): string => s.replace(/[.*+?^$()|[\]\\]/g, "\\$&");

describe("CR-DESIGN-SYSTEM-031 — the frozen source copies are retired", () => {
  it("AC-6 the two frozen source copies are deleted", () => {
    expect(existsSync(resolve(root, `tests/components/fixtures/${RETIRED_HEADER}.tsx`))).toBe(false);
    expect(existsSync(resolve(root, `tests/fixtures/${RETIRED_PAGINATION}.tsx`))).toBe(false);
  });

  it("AC-6 no file in tests/ or src/ still imports either retired copy (the temporary faithfulness spec is gone too)", () => {
    const importsRetired = new RegExp(
      `(?:from|import)\\s*\\(?\\s*["'][^"']*(?:${esc(RETIRED_HEADER)}|${esc(RETIRED_PAGINATION)})(?:\\.[jt]sx?)?["']`,
    );
    const offenders = [...codeFiles("tests"), ...codeFiles("src")].filter((f) =>
      importsRetired.test(readFileSync(f, "utf8")),
    );
    expect(offenders).toEqual([]);
  });

  it("AC-6 the header byte-identity spec now reads the bb6c22e recording", () => {
    const spec = read("tests/components/DocumentHeader.linked.test.tsx");
    expect(spec).toMatch(/from\s+["'][^"']*document-header-bb6c22e-(?:html|shapes)["']/);
  });

  it("AC-6 the paging-bar byte-identity spec now reads the 6a25c8d recording", () => {
    const spec = read("tests/components/TablePagination.labels.test.tsx");
    expect(spec).toMatch(/from\s+["'][^"']*table-pagination-6a25c8d-(?:html|shapes)["']/);
  });
});

describe("CR-DESIGN-SYSTEM-031 — the recordings are truly frozen", () => {
  for (const { path, sha } of RECORDINGS) {
    it(`AC-1/AC-2 ${path} exists`, () => {
      expect(existsSync(resolve(root, path))).toBe(true);
    });

    it(`AC-5 ${path} is pure data: it imports nothing, so no live component, primitive or helper can move it`, () => {
      const text = read(path);
      expect(text).not.toMatch(/^\s*import\b/m);
      expect(text).not.toMatch(/\bimport\s*\(/);
      expect(text).not.toMatch(/\brequire\s*\(/);
      expect(text).not.toMatch(/^\s*export\s[^\n]*\sfrom\s/m);
    });

    it(`AC-1/AC-2 ${path} opens with the capture note: captured from the frozen copy at ${sha}, CR-DESIGN-SYSTEM-031, never edit by hand`, () => {
      const note = leadingComment(read(path));
      expect(note).toMatch(/captured/i);
      expect(note).toContain(sha);
      expect(note).toContain("CR-DESIGN-SYSTEM-031");
      expect(note).toMatch(/never edit by hand/i);
    });
  }

  for (const path of SHAPES) {
    it(`AC-1/AC-2 the shared shapes module ${path} exists (capture and check use the same matrix)`, () => {
      expect(existsSync(resolve(root, path))).toBe(true);
    });
  }
});

describe("CR-DESIGN-SYSTEM-031 — the design baseline is lowered so the gain is locked in", () => {
  const counts = (JSON.parse(read("quality/design-baseline.json")) as { counts: Record<string, number> })
    .counts;

  for (const name of HELPERS) {
    it(`AC-8 copies:${name} is no longer counted (was 2)`, () => {
      expect(counts[`copies:${name}`] ?? 0).toBe(0);
    });
  }

  it("AC-8 open:RC-02 (duplicate helpers) is 0 (was 8)", () => {
    expect(counts["open:RC-02"] ?? 0).toBe(0);
  });
});

describe("CR-DESIGN-SYSTEM-031 — the shipped code is left alone (rule sites marked `leave`)", () => {
  const shipped = codeFiles("src").map((f) => readFileSync(f, "utf8")).join("\n");

  for (const name of HELPERS) {
    it(`AC-7 the shipped ${name}() is still defined under src/`, () => {
      expect(shipped).toMatch(new RegExp(`^(?:export\\s+)?function\\s+${name}\\b`, "m"));
    });
  }

  it("AC-9 nothing a consumer imports moves: published files are still src only, every export entry unchanged", () => {
    const pkg = JSON.parse(read("package.json")) as {
      files: string[];
      exports: Record<string, unknown>;
    };
    expect(pkg.files).toEqual(["src"]);
    expect(pkg.exports).toMatchObject({
      ".": { types: "./src/index.ts", default: "./src/index.ts" },
      "./pricing": { types: "./src/pricing/index.ts", default: "./src/pricing/index.ts" },
      "./sales-order": { types: "./src/sales-order/index.ts", default: "./src/sales-order/index.ts" },
      "./tokens.css": "./src/lib/tokens.css",
      "./themes/packhouse.css": "./src/lib/themes/packhouse.css",
    });
  });

  it("AC-9 no recording or shapes module was placed where a consumer could import it (all under tests/)", () => {
    const shippedNames = codeFiles("src").map((f) => f.replace(/\\/g, "/"));
    expect(shippedNames.filter((f) => /bb6c22e|6a25c8d/.test(f))).toEqual([]);
  });
});
