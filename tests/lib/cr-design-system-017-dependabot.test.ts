import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// CR-DESIGN-SYSTEM-017 (independent acceptance tests, written from the approved plan §2.2).
// The weekly grouped npm update must stop offering the MAJOR upgrades of typescript, vitest and
// eslint (each breaks the build), while minor and patch updates of everything — those three
// included — keep flowing. The github-actions entry is untouched.
//
// No YAML parser is a declared dependency of this repo, so the file is read by its line structure.

const text = readFileSync(resolve(__dirname, "../../.github/dependabot.yml"), "utf8").replace(/\r\n/g, "\n");

const stripComments = (src: string): string =>
  src
    .split("\n")
    .filter((line) => !/^\s*#/.test(line))
    .map((line) => line.replace(/\s+#.*$/, ""))
    .join("\n");

const indentOf = (line: string): number => /^ */.exec(line)![0].length;

/** Each `- package-ecosystem:` entry under `updates:`, keyed by ecosystem. */
function updateEntries(src: string): Map<string, string[]> {
  const lines = stripComments(src).split("\n");
  const entries = new Map<string, string[]>();
  let current: string[] | null = null;
  let entryIndent = -1;
  for (const line of lines) {
    const start = /^(\s*)- package-ecosystem:\s*["']?([\w-]+)["']?\s*$/.exec(line);
    if (start) {
      entryIndent = start[1]!.length;
      current = [line];
      entries.set(start[2]!, current);
      continue;
    }
    if (current && line.trim() !== "" && indentOf(line) <= entryIndent) current = null;
    if (current) current.push(line);
  }
  return entries;
}

type IgnoreRule = { name: string; body: string; updateTypes: string[] };

/** The `- dependency-name:` items of an entry's `ignore:` list. */
function ignoreRules(entry: string[]): IgnoreRule[] {
  const at = entry.findIndex((l) => /^\s*ignore:\s*$/.test(l));
  if (at < 0) return [];
  const base = indentOf(entry[at]!);
  const block: string[] = [];
  for (const line of entry.slice(at + 1)) {
    if (line.trim() !== "" && indentOf(line) <= base) break;
    block.push(line);
  }
  const rules: string[][] = [];
  for (const line of block) {
    if (/^\s*-\s+dependency-name:/.test(line)) rules.push([line]);
    else if (rules.length > 0) rules[rules.length - 1]!.push(line);
  }
  return rules.map((r) => {
    const body = r.join("\n");
    const name = /dependency-name:\s*["']?([^"'\s]+)["']?/.exec(body)?.[1] ?? "";
    const updateTypes = [...body.matchAll(/version-update:semver-(major|minor|patch)/g)].map((m) => m[1]!);
    return { name, body, updateTypes };
  });
}

const entries = updateEntries(text);
const npm = entries.get("npm") ?? [];
const actions = entries.get("github-actions") ?? [];
const npmIgnores = ignoreRules(npm);

describe("CR-DESIGN-SYSTEM-017 — Dependabot stops offering the build-breaking majors", () => {
  it("the file still declares both update entries (npm and github-actions)", () => {
    expect(npm.length).toBeGreaterThan(0);
    expect(actions.length).toBeGreaterThan(0);
  });

  for (const dep of ["typescript", "vitest", "eslint"]) {
    it(`AC-2 the npm entry ignores ${dep} MAJOR updates`, () => {
      const rule = npmIgnores.find((r) => r.name === dep);
      expect(rule, `no ignore rule for ${dep} under the npm entry`).toBeDefined();
      expect(rule!.updateTypes).toContain("major");
    });

    it(`AC-2 ${dep} minor and patch updates still flow (the rule ignores majors ONLY)`, () => {
      const rules = npmIgnores.filter((r) => r.name === dep);
      for (const rule of rules) {
        expect(rule.updateTypes, `${dep} ignore must be scoped by update-types`).not.toEqual([]);
        expect(rule.updateTypes.filter((t) => t !== "major"), `${dep} ignore also blocks minor/patch`).toEqual([]);
        // A `versions:` range would block minor and patch releases inside it as well.
        expect(rule.body, `${dep} ignore uses a versions range`).not.toMatch(/^\s*versions:/m);
      }
    });
  }

  it("AC-2 no ignore rule anywhere blocks minor or patch updates, or ignores a dependency outright", () => {
    for (const rule of npmIgnores) {
      expect(rule.updateTypes, `${rule.name} is ignored outright (no update-types)`).not.toEqual([]);
      expect(rule.updateTypes.filter((t) => t !== "major"), `${rule.name} blocks minor/patch`).toEqual([]);
      expect(rule.name, "a wildcard ignore would stop every update").not.toBe("*");
    }
  });

  it("AC-2 the grouped npm update still takes every dependency (app-dependencies, pattern *)", () => {
    const body = npm.join("\n");
    expect(body).toMatch(/^\s+app-dependencies:\s*$/m);
    expect(body).toMatch(/^\s+-\s*["']\*["']\s*$/m);
  });

  it("AC-2 the github-actions entry is untouched: no ignore rules, same group", () => {
    expect(ignoreRules(actions)).toEqual([]);
    expect(actions.join("\n")).not.toMatch(/^\s*ignore:/m);
    expect(actions.join("\n")).toMatch(/^\s+github-actions:\s*$/m);
  });

  it("AC-2 the file has no tab characters (Dependabot rejects tab-indented YAML)", () => {
    expect(text).not.toContain("\t");
  });
});
