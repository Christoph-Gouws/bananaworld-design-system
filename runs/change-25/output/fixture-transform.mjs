// CR-DESIGN-SYSTEM-027 §3.8 — the ONLY two mechanical edits to tests/components/fixtures/stat-tile-035-frozen.ts:
//   (1) TILE loses `overflow-hidden`; the accent bar gains its aria-hidden clip layer (pick A);
//   (2) a unit is no longer inside the nowrap figure span (CR-026 F2).
// Usage: node runs/change-25/output/fixture-transform.mjs <file> [--write]
// Prints the count of each edit. No other byte changes.
import { readFileSync, writeFileSync } from "node:fs";

const file = process.argv[2];
const write = process.argv.includes("--write");
let text = readFileSync(file, "utf8");
const counts = {};

function apply(name, pattern, replacer) {
  let n = 0;
  text = text.replace(pattern, (...args) => {
    n += 1;
    return replacer(...args);
  });
  counts[name] = n;
}

apply(
  "root-overflow-hidden-removed",
  /relative block h-full min-w-0 overflow-hidden rounded-lg/g,
  () => "relative block h-full min-w-0 rounded-lg",
);

apply(
  "accent-clip-layer-added",
  /<span aria-hidden=\\"true\\" class=\\"absolute inset-x-0 top-0 h-\[3px\] bg-accent\\"><\/span>/g,
  (bar) =>
    String.raw`<span aria-hidden=\"true\" class=\"pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]\">${bar}</span>`,
);

apply(
  "unit-outside-nowrap-figure",
  /<span class=\\"(mt-1 block text-2xl font-bold leading-tight tabular-nums )whitespace-nowrap( sm:text-3xl \[\[data-surface=tablet\]_&amp;\]:text-4xl)\\">([^<]+?) <span class=\\"text-sm font-semibold text-fg-muted\\">([^<]+)<\/span><\/span>/g,
  (_m, a, b, v, u) =>
    `<span class=\\"${a}whitespace-normal${b}\\"><span class=\\"whitespace-nowrap\\">${v}</span> <span class=\\"text-sm font-semibold text-fg-muted\\">${u}</span></span>`,
);

console.log(JSON.stringify(counts));
if (write) writeFileSync(file, text, "utf8");
