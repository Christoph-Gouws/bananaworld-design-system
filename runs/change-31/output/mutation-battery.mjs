// CR-DESIGN-SYSTEM-033 — the mutation batteries the TruckDiagram changes owed: CR-028 M1–M15 (layout and
// component) and CR-029 M1–M6 (compact density). Each mutant is applied to its source file, the truck specs
// run, and the file is restored byte for byte (also on failure). A mutant that leaves its specs GREEN is a
// SURVIVOR: a gap in the proof, reported and never deleted.
//
// An anchor found other than EXACTLY ONCE aborts with "ANCHOR NOT FOUND — MUTATION NEVER RAN", exit 1.
// CR-029 M1's 768 px pixel-identity half is a browser check and is not part of this script.
//
// Usage (package root):  node runs/change-31/output/mutation-battery.mjs [prefix ...]
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const TD = "src/components/TruckDiagram.tsx";
const LY = "src/components/truck-diagram-layout.ts";
const SPECS = [
  "tests/components/TruckDiagram",
  "tests/components/truck-diagram",
  "tests/components/truck",
];

const MUTATIONS = [
  { name: "CR-028 M1 the right cell takes 2r-1", file: LY, swap: [{ from: "const right = r * 2 <= total ? cell(r * 2) : null;", to: "const right = r * 2 <= total ? cell(r * 2 - 1) : null;" }] },
  { name: "CR-028 M2 taken keeps its label", file: LY, swap: [{ from: 'label: state === "taken" ? undefined : slot?.label,', to: "label: slot?.label," }] },
  { name: "CR-028 M3 taken becomes a button", file: TD, swap: [{ from: 'const tappable = onSlotTap !== undefined && cell.state !== "taken";', to: "const tappable = onSlotTap !== undefined;" }] },
  { name: "CR-028 M4 overStandard uses >=", file: LY, swap: [{ from: "overStandard: position > standard,", to: "overStandard: position >= standard," }] },
  { name: "CR-028 M5 the space count ignores higher slots", file: LY, swap: [{ from: "const total = highest > asked ? highest + (highest % 2) : asked;", to: "const total = asked;" }] },
  { name: "CR-028 M6 min-h-12 is removed from the default space", file: TD, swap: [{ from: 'const SPACE =\n  "relative flex h-full min-h-12 min-w-0', to: 'const SPACE =\n  "relative flex h-full min-w-0' }] },
  { name: "CR-028 M7 the state word is dropped from the name", file: TD, swap: [{ from: '<span className="sr-only">{words.selected}</span>{" "}', to: "" }] },
  { name: "CR-028 M8 the words merge by spread", file: TD, swap: [{ from: "empty: words?.empty ?? DEFAULT_WORDS.empty,", to: "empty: { ...DEFAULT_WORDS, ...words }.empty," }] },
  { name: "CR-028 M9 use client plus useId", file: TD, swap: [{ from: 'import { forwardRef, type HTMLAttributes, type ReactNode } from "react";', to: '"use client";\nimport { forwardRef, useId, type HTMLAttributes, type ReactNode } from "react";' }, { from: "  ref,\n) {\n  const w:", to: "  ref,\n) {\n  useId();\n  const w:" }] },
  { name: "CR-028 M10 a default of 30 on standardPositions", file: LY, swap: [{ from: 'const standard = typeof standardPositions === "number" ? standardPositions : Infinity;', to: 'const standard = typeof standardPositions === "number" ? standardPositions : 30;' }] },
  { name: "CR-028 M11 the fewer-than-two-blocks collapse is removed", file: LY, swap: [{ from: "const drawBlocks = blockCount >= 2;", to: "const drawBlocks = blockCount >= 1;" }] },
  { name: "CR-028 M12 dropEnd assigns cab to the last block", file: LY, swap: [{ from: 'block === 1 ? "cab" : block === blockCount ? "doors" : null', to: 'block === blockCount ? "cab" : block === 1 ? "doors" : null' }] },
  { name: "CR-028 M13 an undropped row starts its own block", file: LY, swap: [{ from: "const blockDrop: number | null = left.drop ?? right?.drop ?? carried;", to: "const blockDrop: number | null = left.drop ?? right?.drop ?? null;" }] },
  { name: "CR-028 M14 the kit sorts blocks by drop number", file: LY, swap: [{ from: "  return markBlocks(rows);", to: "  return markBlocks([...rows].sort((a, b) => (a.blockDrop ?? 0) - (b.blockDrop ?? 0)));" }] },
  { name: "CR-028 M15 showDrop is never set", file: LY, swap: [{ from: "{ ...left, showDrop: left.drop !== undefined && left.drop !== blockDrop },", to: "{ ...left, showDrop: false }," }, { from: "right && { ...right, showDrop: right.drop !== undefined && right.drop !== blockDrop },", to: "right && { ...right, showDrop: false }," }] },
  { name: "CR-029 M1 compact height applied without max-sm", file: TD, swap: [{ from: '  "max-sm:min-h-10 max-sm:flex-row', to: '  "min-h-10 max-sm:flex-row' }] },
  { name: "CR-029 M2 compact keeps the bare tablet min-h-14", file: TD, swap: [{ from: '  "sm:[[data-surface=tablet]_&]:min-h-14 print:min-h-8";\nconst LIST_COMPACT', to: '  "[[data-surface=tablet]_&]:min-h-14 print:min-h-8";\nconst LIST_COMPACT' }] },
  { name: "CR-029 M3 density defaults to compact", file: TD, swap: [{ from: 'const compact = density === "compact";', to: 'const compact = density !== "default";' }] },
  { name: "CR-029 M4 the default SPACE string has one class reordered", file: TD, swap: [{ from: '  "[[data-surface=tablet]_&]:min-h-14 print:min-h-8";\n// Compact', to: '  "print:min-h-8 [[data-surface=tablet]_&]:min-h-14";\n// Compact' }] },
  { name: "CR-029 M5 density leaks into rest", file: TD, swap: [{ from: "    density,\n    className,\n    ...rest", to: "    className,\n    ...rest" }] },
  { name: "CR-029 M6 compact drops the position text node", file: TD, swap: [{ from: '        <span className="sr-only">{words.position} </span>\n        {position}', to: '        <span className="sr-only">{words.position} </span>\n        {compact ? null : position}' }] },
];

const selected = process.argv.slice(2);
const chosen = selected.length ? MUTATIONS.filter((m) => selected.some((p) => m.name.startsWith(p))) : MUTATIONS;
const originals = new Map();
for (const m of chosen) if (!originals.has(m.file)) originals.set(m.file, readFileSync(m.file));
const restoreAll = () => {
  for (const [file, bytes] of originals) writeFileSync(file, bytes);
};

const results = [];
let anchorFailure = false;
try {
  for (const m of chosen) {
    const raw = originals.get(m.file).toString("utf8");
    const crlf = raw.includes("\r\n");
    let text = raw.replace(/\r\n/g, "\n");
    let ok = true;
    for (const { from, to } of m.swap) {
      const hits = text.split(from).length - 1;
      if (hits !== 1) {
        console.log(`ANCHOR NOT FOUND — MUTATION NEVER RAN: ${m.name} (found ${hits}x: ${from.slice(0, 60)})`);
        anchorFailure = true;
        ok = false;
        break;
      }
      text = text.replace(from, () => to);
    }
    if (!ok) continue;
    writeFileSync(m.file, crlf ? text.replace(/\n/g, "\r\n") : text, "utf8");
    let red = false;
    let summary = "";
    try {
      execFileSync(process.execPath, ["node_modules/vitest/vitest.mjs", "run", ...SPECS, "--pool=threads", "--maxWorkers=2", "--testTimeout=60000"], { stdio: "pipe", encoding: "utf8" });
    } catch (err) {
      red = true;
      const out = `${err.stdout ?? ""}${err.stderr ?? ""}`;
      summary = (out.split("\n").filter((l) => /Tests\s+\d/.test(l)).pop() ?? "").trim();
    }
    writeFileSync(m.file, originals.get(m.file));
    results.push({ name: m.name, red });
    console.log(`${red ? "RED     " : "SURVIVED"}  ${m.name}  ${summary}`);
  }
} finally {
  restoreAll();
}
const survivors = results.filter((r) => !r.red);
console.log(`\n${results.length - survivors.length}/${results.length} mutants turned their specs red.`);
if (survivors.length) console.log(`SURVIVORS (proof gaps): ${survivors.map((s) => s.name).join(" | ")}`);
if (anchorFailure || survivors.length) process.exitCode = 1;
