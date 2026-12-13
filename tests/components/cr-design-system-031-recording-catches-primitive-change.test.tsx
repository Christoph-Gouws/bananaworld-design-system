import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";

import type { ButtonProps } from "../../src/components/Button";
import type { InputProps } from "../../src/components/Input";
import { DocumentHeader, type DocumentOrigin } from "../../src/components/DocumentHeader";
import { TablePagination } from "../../src/components/TablePagination";

// CR-DESIGN-SYSTEM-031 (independent acceptance tests) — THE POINT OF THE CHANGE, as the plan's
// mutation proof (c) states it: the old frozen SOURCE copies borrowed today's Input and Button, so a
// change to one of those moved both sides of the byte-identity proof at once and nobody saw it. The
// recording must not move. Here the shared Input and Button are swapped for copies that add one class
// (exactly "change one class in Input.tsx / Button.tsx"), and the header and the paging bar are compared
// against the recording: every shape that draws an Input or a Button must now DIFFER from the recording,
// and every shape that draws neither must still EQUAL it (so the comparison is precise, not just noisy).

vi.mock("../../src/components/Input", async (importOriginal) => {
  const real = await importOriginal<typeof import("../../src/components/Input")>();
  const { createElement } = await import("react");
  return {
    ...real,
    Input: (props: InputProps) =>
      createElement(real.Input, {
        ...props,
        className: [props.className, "cr031-mutated"].filter(Boolean).join(" "),
      }),
  };
});

vi.mock("../../src/components/Button", async (importOriginal) => {
  const real = await importOriginal<typeof import("../../src/components/Button")>();
  const { createElement } = await import("react");
  return {
    ...real,
    Button: (props: ButtonProps) =>
      createElement(real.Button, {
        ...props,
        className: [props.className, "cr031-mutated"].filter(Boolean).join(" "),
      }),
  };
});

const MUTATED = "cr031-mutated";

const HEADER_RECORDING = "./fixtures/document-header-bb6c22e-html";
const PAGINATION_RECORDING = "../fixtures/table-pagination-6a25c8d-html";

async function loadModule(spec: string): Promise<Record<string, unknown>> {
  return (await import(/* @vite-ignore */ spec)) as Record<string, unknown>;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

// ---------------------------------------------------------------------------------------------------
// DocumentHeader — the plan's 90-shape matrix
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

// Index 3, 4 and 5 are the editable number: those draw the shared Input.
const NUMBERS: Props["documentNumber"][] = [
  { kind: "absent" },
  { kind: "auto", code: "SO-00001" },
  { kind: "auto", code: null },
  { ...EDITABLE, changed: false, error: null },
  { ...EDITABLE, changed: true, error: null },
  { ...EDITABLE, changed: false, error: "That number is taken." },
];
// Index 4 is the editable document date: it draws the shared Input. Index 2 is the caller's OWN plain
// <input>, which is not the kit's Input and must not move.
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

const drawsKitInput = (ni: number, di: number): boolean => ni >= 3 || di === 4;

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
// TablePagination — the plan's 84 base shapes (every one draws Previous / Next, i.e. the kit Button)
// ---------------------------------------------------------------------------------------------------

const noop = (): void => {};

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

type Pair = { readonly server: string; readonly client: string };

const isPair = (v: unknown): v is Pair =>
  isObject(v) && typeof v.server === "string" && typeof v.client === "string";

function recordedPairs(mod: Record<string, unknown>): Pair[] {
  const pairs: Pair[] = [];
  const seen = new Set<unknown>();
  for (const value of Object.values(mod)) {
    if (!isObject(value) || seen.has(value)) continue;
    seen.add(value);
    for (const v of Object.values(value)) if (isPair(v)) pairs.push(v);
  }
  return pairs;
}

// ---------------------------------------------------------------------------------------------------

let header: Record<string, string> = {};
let pairs: Pair[] = [];

beforeAll(async () => {
  header = headerRecording(await loadModule(HEADER_RECORDING));
  pairs = recordedPairs(await loadModule(PAGINATION_RECORDING));
});

afterEach(cleanup);

describe("CR-DESIGN-SYSTEM-031 — a change to the shared Input turns the header proof red", () => {
  for (const [ni, documentNumber] of NUMBERS.entries()) {
    for (const [di, date] of DATES.entries()) {
      for (const [ei, extra] of EXTRAS.entries()) {
        const key = `n${ni}-d${di}-e${ei}`;
        const expectMove = drawsKitInput(ni, di);
        it(`AC-5 ${key}: with one class changed in Input, this shape ${expectMove ? "no longer matches" : "still matches"} the recording`, () => {
          const props = { origin: ORIGIN, documentNumber, ...date, ...extra } as Props;
          const html = markup(<DocumentHeader {...props} />);
          expect(header[key], `${key} is missing from the recording`).toBeDefined();
          if (expectMove) {
            expect(html).toContain(MUTATED);
            expect(html, "the recording moved with the live Input: it is not frozen").not.toBe(
              header[key],
            );
          } else {
            expect(html).not.toContain(MUTATED);
            expect(html).toBe(header[key]);
          }
        });
      }
    }
  }
});

describe("CR-DESIGN-SYSTEM-031 — a change to the shared Button turns the paging-bar proof red", () => {
  it("AC-5 with one class changed in Button, none of the 84 live shapes (server or client) matches any recorded one", () => {
    expect(pairs).toHaveLength(84);
    const servers = new Set(pairs.map((p) => p.server));
    const clients = new Set(pairs.map((p) => p.client));
    let checked = 0;
    for (const [page, pageSize, totalCount] of CELLS) {
      for (const placement of PLACEMENTS) {
        for (const pageSizes of PAGE_SIZES) {
          for (const className of CLASS_NAMES) {
            const node = (
              <TablePagination
                page={page}
                pageSize={pageSize}
                totalCount={totalCount}
                onChange={noop}
                placement={placement}
                pageSizes={pageSizes}
                className={className}
              />
            );
            const server = renderToString(node);
            const r = render(node);
            const client = normaliseIds(r.container.innerHTML);
            r.unmount();
            expect(server).toContain(MUTATED);
            expect(servers.has(server), "recorded server markup moved with the live Button").toBe(false);
            expect(clients.has(client), "recorded client markup moved with the live Button").toBe(false);
            checked += 1;
          }
        }
      }
    }
    expect(checked).toBe(84);
  }, 60_000);
});
