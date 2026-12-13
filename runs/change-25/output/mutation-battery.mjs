// CR-DESIGN-SYSTEM-027 — the mutation battery for the proofs the earlier changes owed (CR-024 M1–M8 on
// TablePagination, CR-026 M1–M9 on StatTile) and this change's own three (M10–M12). Each mutant is applied to
// its source file, the named spec files run, and the file is restored byte for byte (also on failure). A mutant
// that leaves its specs GREEN is a SURVIVOR: a real gap in the proof, reported, never deleted from the battery.
//
// 🔴 An anchor found other than EXACTLY ONCE aborts the run with "ANCHOR NOT FOUND — MUTATION NEVER RAN" and a
//    non-zero exit (the committed pattern from runs/change-10/output/mutation-battery.mjs).
//
// Usage (package root):  node runs/change-25/output/mutation-battery.mjs [prefix ...]
//   e.g.  node runs/change-25/output/mutation-battery.mjs "CR-024"   (only the CR-024 mutants)
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const TP = "src/components/TablePagination.tsx";
const ST = "src/components/StatTile.tsx";
const LK = "src/components/Link.tsx";

const TP_SPECS = [
  "tests/components/TablePagination",
  "tests/components/cr-design-system-031",
  "tests/components/table-paging",
];
const ST_SPECS = [
  "tests/components/StatTile",
  "tests/components/CR-DESIGN-SYSTEM-035",
  "tests/components/cr-design-system-027",
];
const LK_SPECS = ["tests/components/Link", "tests/components/cr-design-system-027"];

// `to` is the replacement. Each entry of `swap` is applied in order; every `from` must be found exactly once.
const MUTATIONS = [
  // ---- CR-024 (TablePagination): the proof the plan owed (§5.5 M1–M8) ----
  {
    name: "CR-024 M1 `<ChevronLeft/> {previous}` becomes two text nodes (renderToString byte-identity)",
    file: TP,
    specs: TP_SPECS,
    swap: [{ from: "{` ${previous}`}", to: '{" "}{previous}' }],
  },
  {
    name: "CR-024 M2 labels merge by spread (`{ previous: undefined }` blanks the button)",
    file: TP,
    specs: TP_SPECS,
    swap: [
      {
        from: "const previous = labels?.previous ?? DEFAULT_TABLE_PAGINATION_LABELS.previous;",
        to: "const previous = { ...DEFAULT_TABLE_PAGINATION_LABELS, ...labels }.previous;",
      },
    ],
  },
  {
    name: "CR-024 M3 trigger aria-label hard-coded to 'Rows per page'",
    file: TP,
    specs: TP_SPECS,
    swap: [{ from: "aria-label={rowsPerPage}>", to: 'aria-label="Rows per page">' }],
  },
  {
    name: "CR-024 M4 bottom nav uses listPaging",
    file: TP,
    specs: TP_SPECS,
    swap: [{ from: "aria-label={listPagingEnd}", to: "aria-label={listPaging}" }],
  },
  {
    name: "CR-024 M5 range receives from–to in place of position",
    file: TP,
    specs: TP_SPECS,
    swap: [{ from: "position: positionLabel(range),", to: "position: `${range.from}–${range.to}`," }],
  },
  {
    name: "CR-024 M6 default range drops the font-medium span",
    file: TP,
    specs: TP_SPECS,
    swap: [{ from: '<span className="font-medium text-fg">{position}</span>', to: "{position}" }],
  },
  {
    name: "CR-024 M7 role=status added to the bottom bar (two live regions)",
    file: TP,
    specs: TP_SPECS,
    swap: [{ from: "<nav\n        aria-label={listPagingEnd}", to: '<nav\n        role="status"\n        aria-label={listPagingEnd}' }],
  },
  {
    name: "CR-024 M8 Object.freeze removed from the default labels",
    file: TP,
    specs: TP_SPECS,
    swap: [
      {
        from: "TablePaginationLabels = Object.freeze<TablePaginationLabels>({",
        to: "TablePaginationLabels = ({",
      },
    ],
  },

  // ---- CR-026 (StatTile): the proof the plan owed (§5.6 M1–M9) ----
  {
    name: "CR-026 M1 null prints as empty (the dash never shows)",
    file: ST,
    specs: ST_SPECS,
    swap: [{ from: 'const empty = value === null || value === "";', to: 'const empty = value === "";' }],
  },
  {
    name: "CR-026 M2 '0' is treated as empty",
    file: ST,
    specs: ST_SPECS,
    swap: [
      {
        from: 'const empty = value === null || value === "";',
        to: 'const empty = value === null || value === "" || value === "0";',
      },
    ],
  },
  {
    name: "CR-026 M3 the unit is shown with the dash",
    file: ST,
    specs: ST_SPECS,
    swap: [{ from: '<span aria-hidden="true">—</span>', to: '<span aria-hidden="true">— {unit}</span>' }],
  },
  {
    name: "CR-026 M4 the icon wrapper loses aria-hidden",
    file: ST,
    specs: ST_SPECS,
    swap: [{ from: '<span aria-hidden="true" className={cn(ICON, iconTone)}>', to: "<span className={cn(ICON, iconTone)}>" }],
  },
  {
    name: "CR-026 M5 the chevron is drawn without href",
    file: ST,
    specs: ST_SPECS,
    swap: [{ from: "{linked && !footed ? (", to: "{!footed ? (" }],
  },
  {
    name: "CR-026 M6 lg:grid-cols-4 fixed regardless of count",
    file: ST,
    specs: ST_SPECS,
    swap: [
      {
        from: "const cols = count <= 1 ? LG_COLS[1] : `grid-cols-2 ${LG_COLS[Math.min(count, 4) as 2 | 3 | 4]}`;",
        to: 'const cols = "grid-cols-2 lg:grid-cols-4";',
      },
    ],
  },
  {
    name: "CR-026 M7 label and value split into separate <p>s",
    file: ST,
    specs: ST_SPECS,
    swap: [{ from: '</span>{" "}\n        {empty ? (', to: '</span></p><p className="m-0">\n        {empty ? (' }],
  },
  {
    name: "CR-026 M8 words merge by spread (`{ empty: undefined }`)",
    file: ST,
    specs: ST_SPECS,
    swap: [
      {
        from: "const emptyWord = words?.empty ?? DEFAULT_WORDS.empty;",
        to: "const emptyWord = { ...DEFAULT_WORDS, ...words }.empty;",
      },
    ],
  },
  {
    name: "CR-026 M9 'use client' plus a hook added (server render guard)",
    file: ST,
    specs: ST_SPECS,
    swap: [
      { from: "import {\n  Children,", to: '"use client";\nimport {\n  Children,' },
      { from: "  function StatTile(props, ref) {\n", to: "  function StatTile(props, ref) {\n    useId();\n" },
      { from: "  forwardRef,\n", to: "  forwardRef,\n  useId,\n" },
    ],
  },

  // ---- CR-DESIGN-SYSTEM-027's own fixes (plan §3.3 M10–M12) ----
  {
    name: "CR-027 M10 overflow-hidden restored on the tile root (a wide figure is clipped again)",
    file: ST,
    specs: ST_SPECS,
    swap: [
      {
        from: '"relative block h-full min-w-0 rounded-lg border',
        to: '"relative block h-full min-w-0 overflow-hidden rounded-lg border',
      },
    ],
  },
  {
    name: "CR-027 M11 the unit's block is nowrap again (the unit cannot drop under the figure)",
    file: ST,
    specs: ST_SPECS,
    swap: [
      {
        from: "tabular-nums whitespace-normal sm:text-3xl",
        to: "tabular-nums whitespace-nowrap sm:text-3xl",
      },
    ],
  },
  {
    name: "CR-027 M12 the ancestor-size skip in firstTextRect is dropped (sr-only text places the ring)",
    file: LK,
    specs: LK_SPECS,
    swap: [{ from: "    if (sitsInHiddenBox(node, anchor)) continue;\n", to: "" }],
  },
];

const selected = process.argv.slice(2);
const chosen = selected.length
  ? MUTATIONS.filter((m) => selected.some((p) => m.name.startsWith(p)))
  : MUTATIONS;

const originals = new Map();
for (const m of chosen) if (!originals.has(m.file)) originals.set(m.file, readFileSync(m.file));

function restoreAll() {
  for (const [file, bytes] of originals) writeFileSync(file, bytes);
}

const results = [];
let anchorFailure = false;
try {
  for (const m of chosen) {
    let text = originals.get(m.file).toString("utf8").replace(/\r\n/g, "\n");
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
    writeFileSync(m.file, text, "utf8");
    let red = false;
    let summary = "";
    try {
      execFileSync(
        process.execPath,
        ["node_modules/vitest/vitest.mjs", "run", ...m.specs, "--pool=threads", "--maxWorkers=2", "--testTimeout=60000"],
        { stdio: "pipe", encoding: "utf8" },
      );
    } catch (err) {
      red = true;
      const out = `${err.stdout ?? ""}${err.stderr ?? ""}`;
      const tail = out.split("\n").filter((l) => /Tests\s+\d/.test(l)).pop() ?? "";
      summary = tail.trim();
    }
    writeFileSync(m.file, originals.get(m.file)); // restore BYTES before the next mutant
    results.push({ name: m.name, red, summary });
    console.log(`${red ? "RED     " : "SURVIVED"}  ${m.name}  ${summary}`);
  }
} finally {
  restoreAll();
}

const survivors = results.filter((r) => !r.red);
console.log(`\n${results.length - survivors.length}/${results.length} mutants turned their specs red.`);
if (survivors.length) console.log(`SURVIVORS (proof gaps): ${survivors.map((s) => s.name).join(" | ")}`);
if (anchorFailure) process.exitCode = 1;
