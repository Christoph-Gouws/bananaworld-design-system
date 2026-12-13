import type { ReactElement } from "react";
import { render } from "@testing-library/react";

import type { DocumentHeaderProps, DocumentOrigin } from "../../../src/components/DocumentHeader";

// CR-DESIGN-SYSTEM-031 — the 90-shape matrix the document header's frozen recording (bb6c22e) is captured
// from, and the matrix the live header is checked against. Capture and check import THIS one module, so
// they can never drift apart (the app-shell-034-render.tsx precedent). The matrix is moved here unchanged
// from DocumentHeader.linked.test.tsx:19-62 at 96fdf08.

export const ORIGIN: DocumentOrigin = { kind: "existing", dcName: "Nelspruit", raisedBy: "T. Mahlangu" };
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

export type HeaderProps = DocumentHeaderProps;

export const NUMBERS: HeaderProps["documentNumber"][] = [
  { kind: "absent" },
  { kind: "auto", code: "SO-00001" },
  { kind: "auto", code: null },
  { ...EDITABLE, changed: false, error: null },
  { ...EDITABLE, changed: true, error: null },
  { ...EDITABLE, changed: false, error: "That number is taken." },
];

export const DATES: Partial<HeaderProps>[] = [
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

export const EXTRAS: Partial<HeaderProps>[] = [
  {},
  { dcLabel: "Branch", dateLabel: "Run date" },
  { documentPdf: <button type="button">PDF</button> },
];

/** Passed as `{...linked}`: `linked` absent, undefined and null must all render the same header. */
export const LINKED_ABSENT: Partial<HeaderProps>[] = [{}, { linked: undefined }, { linked: null }];

export const headerKey = (ni: number, di: number, ei: number): string => `n${ni}-d${di}-e${ei}`;

/** Every key the matrix produces, in order: 6 numbers × 5 dates × 3 extras = 90. */
export function expectedHeaderKeys(): string[] {
  const keys: string[] = [];
  for (const ni of NUMBERS.keys()) {
    for (const di of DATES.keys()) {
      for (const ei of EXTRAS.keys()) keys.push(headerKey(ni, di, ei));
    }
  }
  return keys;
}

/** React 19 `useId` values come from a global counter, so they differ between roots by construction. */
export function normalised(html: string): string {
  const seen = new Map<string, string>();
  return html.replace(/\b(id|for|aria-describedby|aria-labelledby)="([^"]*)"/g, (_m, attr, v) => {
    if (!seen.has(v)) seen.set(v, `ID${seen.size}`);
    return `${attr}="${seen.get(v)}"`;
  });
}

export function markup(node: ReactElement): string {
  const { container, unmount } = render(node);
  const html = normalised(container.innerHTML);
  unmount();
  return html;
}

/** The props for one matrix cell (the `linked` variant is added by the caller). */
export function headerProps(ni: number, di: number, ei: number): HeaderProps {
  return {
    origin: ORIGIN,
    documentNumber: NUMBERS[ni]!,
    ...DATES[di],
    ...EXTRAS[ei],
  } as HeaderProps;
}
