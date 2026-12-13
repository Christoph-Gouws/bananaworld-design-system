import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DocumentHeader, type DocumentOrigin } from "../../src/components/DocumentHeader";
import {
  DEFAULT_TABLE_PAGINATION_LABELS,
  TablePagination,
  type TablePaginationLabels,
} from "../../src";

// CR-DESIGN-SYSTEM-031 (independent acceptance tests, written from the approved plan before any build).
// The monthly clean-up swaps the two frozen SOURCE copies (DocumentHeader at bb6c22e, TablePagination at
// 6a25c8d) for frozen RECORDED OUTPUT. What the owner was promised: nothing staff see moves, and the
// recording is a faithful, complete record of what those two parts drew. This file proves both against
// TODAY's shipped components, independently of the builder's shapes modules: the matrix below is the one
// the plan names (DocumentHeader.linked.test.tsx and TablePagination.labels.test.tsx as of 96fdf08).
//
// The recorded modules are loaded by a runtime path so this file typechecks before they exist, and so
// it does not depend on the export NAME the builder picks: it looks for the one exported record whose
// keys are the plan's `n{ni}-d{di}-e{ei}` keys, and for the `{ server, client }` pairs plus `listbox`.

const HEADER_RECORDING = "./fixtures/document-header-bb6c22e-html";
const PAGINATION_RECORDING = "../fixtures/table-pagination-6a25c8d-html";

async function loadModule(spec: string): Promise<Record<string, unknown>> {
  return (await import(/* @vite-ignore */ spec)) as Record<string, unknown>;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

// ---------------------------------------------------------------------------------------------------
// DocumentHeader — the matrix the plan moves into document-header-bb6c22e-shapes.tsx
// ---------------------------------------------------------------------------------------------------

const ORIGIN: DocumentOrigin = { kind: "existing", dcName: "Nelspruit", raisedBy: "T. Mahlangu" };
const NOOP = (): undefined => undefined;
const EDITABLE = {
  kind: "editable",
  value: "SO-01247",
  preview: "SO-01247",
  hint: "Next number.",
  documentNoun: "order",
  onChange: NOOP,
  onUndo: NOOP,
} as const;

type Props = Parameters<typeof DocumentHeader>[0];

const NUMBERS: Props["documentNumber"][] = [
  { kind: "absent" },
  { kind: "auto", code: "SO-00001" },
  { kind: "auto", code: null },
  { ...EDITABLE, changed: false, error: null },
  { ...EDITABLE, changed: true, error: null },
  { ...EDITABLE, changed: false, error: "That number is taken." },
];
const DATES: Partial<Props>[] = [
  { dateValue: "06 Aug 2026" },
  { dateValue: null, dateHint: "No date recorded" },
  { dateControl: <input aria-label="own date" /> },
  { documentDate: { kind: "value", value: "06 Aug 2026" } },
  {
    documentDate: {
      kind: "editable",
      value: "2026-08-01",
      today: "2026-08-06",
      onChange: NOOP,
      onUndo: NOOP,
      error: null,
    },
  },
];
const EXTRAS: Partial<Props>[] = [
  {},
  { dcLabel: "Branch", dateLabel: "Run date" },
  { documentPdf: <button type="button">PDF</button> },
];
const LINKED_ABSENT: Partial<Props>[] = [{}, { linked: undefined }, { linked: null }];

const headerKey = (ni: number, di: number, ei: number): string => `n${ni}-d${di}-e${ei}`;

const EXPECTED_HEADER_KEYS: string[] = [];
for (const ni of NUMBERS.keys()) {
  for (const di of DATES.keys()) {
    for (const ei of EXTRAS.keys()) EXPECTED_HEADER_KEYS.push(headerKey(ni, di, ei));
  }
}

/** React 19 `useId` values come from a global counter, so they differ between roots by construction. */
function normalised(html: string): string {
  const seen = new Map<string, string>();
  return html.replace(/\b(id|for|aria-describedby|aria-labelledby)="([^"]*)"/g, (_m, attr, v) => {
    if (!seen.has(v)) seen.set(v, `ID${seen.size}`);
    return `${attr}="${seen.get(v)}"`;
  });
}

function markup(node: ReactElement): string {
  const { container, unmount } = render(node);
  const html = normalised(container.innerHTML);
  unmount();
  return html;
}

const HEADER_KEY = /^n\d+-d\d+-e\d+$/;

function headerRecording(mod: Record<string, unknown>): Record<string, string> {
  const found = new Set<Record<string, string>>();
  for (const value of Object.values(mod)) {
    if (!isObject(value) || Array.isArray(value)) continue;
    const entries = Object.entries(value);
    if (entries.length === 0 || !entries.some(([k]) => HEADER_KEY.test(k))) continue;
    if (entries.every(([, v]) => typeof v === "string")) found.add(value as Record<string, string>);
  }
  expect(found.size, "exactly one exported Record<key, html> in the header recording").toBe(1);
  return [...found][0]!;
}

// ---------------------------------------------------------------------------------------------------
// TablePagination — the matrix the plan moves into table-pagination-6a25c8d-shapes.tsx
// ---------------------------------------------------------------------------------------------------

const noop = (): void => {};

// useId-derived ids differ between two renders of the same tree; the shape around them must not.
const normaliseIds = (html: string): string =>
  html.replace(/(id|aria-controls|aria-labelledby)="[^"]*"/g, '$1="X"');

const CELLS: ReadonlyArray<readonly [number, number, number]> = [
  [1, 25, 312],
  [7, 25, 312],
  [13, 25, 312],
  [4, 25, 100],
  [1, 25, 0],
  [13, 26, 313],
  [9, 25, 100],
];
const PLACEMENTS = ["top", "bottom", undefined] as const;
const PAGE_SIZES = [undefined, [10, 20]] as const;
const CLASS_NAMES = [undefined, "extra"] as const;
const LABEL_SHAPES: ReadonlyArray<Partial<TablePaginationLabels> | undefined | "omit"> = [
  "omit",
  undefined,
  {},
  { previous: undefined },
  DEFAULT_TABLE_PAGINATION_LABELS,
];

type Pair = { readonly server: string; readonly client: string };

const isPair = (v: unknown): v is Pair =>
  isObject(v) && typeof v.server === "string" && typeof v.client === "string";

function paginationRecording(mod: Record<string, unknown>): { pairs: Pair[]; listboxes: string[] } {
  const pairs: Pair[] = [];
  const listboxes = new Set<string>();
  const seen = new Set<unknown>();
  for (const [name, value] of Object.entries(mod)) {
    if (typeof value === "string" && /listbox/i.test(name)) listboxes.add(value);
    if (!isObject(value) || seen.has(value)) continue;
    seen.add(value);
    for (const [k, v] of Object.entries(value)) {
      if (isPair(v)) pairs.push(v);
      else if (typeof v === "string" && /listbox/i.test(k)) listboxes.add(v);
    }
  }
  return { pairs, listboxes: [...listboxes] };
}

function clientHtml(node: ReactElement): string {
  const r = render(node);
  const html = normaliseIds(r.container.innerHTML);
  r.unmount();
  return html;
}

const pairKey = (server: string, client: string): string => `${server}\n-- client --\n${client}`;

// ---------------------------------------------------------------------------------------------------

let header: Record<string, string> = {};
let pagination: { pairs: Pair[]; listboxes: string[] } = { pairs: [], listboxes: [] };

beforeAll(async () => {
  header = headerRecording(await loadModule(HEADER_RECORDING));
  pagination = paginationRecording(await loadModule(PAGINATION_RECORDING));

  globalThis.ResizeObserver ??= class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  } as never;
  Element.prototype.hasPointerCapture ??= () => false;
  Element.prototype.setPointerCapture ??= () => {};
  Element.prototype.releasePointerCapture ??= () => {};
  Element.prototype.scrollIntoView ??= () => {};
});

afterEach(cleanup);

describe("CR-DESIGN-SYSTEM-031 — the document header's recording (bb6c22e) is complete", () => {
  it("AC-1 the recording holds exactly the 90 shapes (6 numbers × 5 dates × 3 extras): none missing, none extra", () => {
    expect(EXPECTED_HEADER_KEYS).toHaveLength(90);
    expect(Object.keys(header).sort()).toEqual([...EXPECTED_HEADER_KEYS].sort());
  });

  it("AC-1 every recorded shape is a whole header (the <dl> is the root) with its ids already normalised", () => {
    for (const key of EXPECTED_HEADER_KEYS) {
      const html = header[key] ?? "";
      expect(html.startsWith("<dl "), `${key} does not start with the <dl> root`).toBe(true);
      expect(html.includes("Document no."), `${key} has no Document no. slot`).toBe(true);
      expect(normalised(html), `${key} still carries raw useId values`).toBe(html);
    }
  });
});

describe("CR-DESIGN-SYSTEM-031 — today's document header still draws exactly what was recorded", () => {
  for (const [ni, documentNumber] of NUMBERS.entries()) {
    for (const [di, date] of DATES.entries()) {
      for (const [ei, extra] of EXTRAS.entries()) {
        const key = headerKey(ni, di, ei);
        it(`AC-3 ${key}: without \`linked\` (absent / undefined / null) the header is byte-identical to the recording`, () => {
          const props = { origin: ORIGIN, documentNumber, ...date, ...extra } as Props;
          for (const [li, linked] of LINKED_ABSENT.entries()) {
            expect(markup(<DocumentHeader {...props} {...linked} />), `linked variant #${li}`).toBe(
              header[key],
            );
          }
        });
      }
    }
  }
});

describe("CR-DESIGN-SYSTEM-031 — the paging bar's recording (6a25c8d) is complete", () => {
  it("AC-2 the recording holds the 84 base shapes (7 page states × 3 placements × 2 size lists × 2 classNames), each with server and client markup", () => {
    expect(pagination.pairs).toHaveLength(CELLS.length * 3 * 2 * 2);
    expect(pagination.pairs).toHaveLength(84);
    for (const { server, client } of pagination.pairs) {
      expect(server.startsWith("<nav "), "server markup is a whole <nav> bar").toBe(true);
      expect(client.startsWith("<nav "), "client markup is a whole <nav> bar").toBe(true);
      expect(normaliseIds(client), "client markup carries raw useId values").toBe(client);
    }
  });

  it("AC-2 the recording holds exactly one opened 'Rows per page' listbox, ids normalised", () => {
    expect(pagination.listboxes).toHaveLength(1);
    const listbox = pagination.listboxes[0]!;
    expect(listbox).toContain('role="listbox"');
    expect(normaliseIds(listbox)).toBe(listbox);
  });
});

describe("CR-DESIGN-SYSTEM-031 — today's paging bar still draws exactly what was recorded", () => {
  it("AC-4 without `labels` (omitted / undefined / {} / { previous: undefined } / the defaults) server markup AND client DOM equal the recording — 420 comparisons", () => {
    const recorded = new Set(pagination.pairs.map((p) => pairKey(p.server, p.client)));
    const live: string[] = [];
    let compared = 0;
    for (const [page, pageSize, totalCount] of CELLS) {
      for (const placement of PLACEMENTS) {
        for (const pageSizes of PAGE_SIZES) {
          for (const className of CLASS_NAMES) {
            const base = { page, pageSize, totalCount, onChange: noop, placement, pageSizes, className };
            const shape = `page ${page}/size ${pageSize}/total ${totalCount}/${String(placement)}/${String(pageSizes)}/${String(className)}`;
            const server = renderToString(<TablePagination {...base} />);
            const client = clientHtml(<TablePagination {...base} />);
            expect(recorded.has(pairKey(server, client)), `${shape} is not in the recording`).toBe(true);
            live.push(pairKey(server, client));
            for (const labels of LABEL_SHAPES) {
              const next = labels === "omit" ? base : { ...base, labels };
              expect(renderToString(<TablePagination {...next} />), shape).toBe(server);
              expect(clientHtml(<TablePagination {...next} />), shape).toBe(client);
              compared += 1;
            }
          }
        }
      }
    }
    expect(compared).toBe(CELLS.length * 3 * 2 * 2 * LABEL_SHAPES.length);
    expect(compared).toBe(420);
    // Every recorded shape is accounted for by a live one, one for one (no stray or missing entry).
    expect(live.sort()).toEqual(pagination.pairs.map((p) => pairKey(p.server, p.client)).sort());
  }, 60_000);

  it("AC-4 the opened 'Rows per page' listbox (page 2, 25 per page, 312 rows) is exactly the recorded one", async () => {
    const user = userEvent.setup();
    render(<TablePagination page={2} pageSize={25} totalCount={312} onChange={noop} />);
    await user.click(screen.getByRole("combobox", { name: "Rows per page" }));
    expect(normaliseIds(screen.getByRole("listbox").outerHTML)).toBe(pagination.listboxes[0]);
  });
});
