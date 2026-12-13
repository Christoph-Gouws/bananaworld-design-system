import type { ReactElement } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// CR-DESIGN-SYSTEM-031 — the 84 base shapes the paging bar's frozen recording (6a25c8d) is captured from,
// and the matrix the live paging bar is checked against. Capture and check import THIS one module. The
// matrix is moved here unchanged from TablePagination.labels.test.tsx:58-66, 68-74 at 96fdf08 (the base
// axes; the `labels` axis stays in the check spec, because capture never passes labels).

export const noop = (): void => {};

// useId-derived ids differ between two renders of the same tree; the shape around them must not.
export const normaliseIds = (html: string): string =>
  html.replace(/(id|aria-controls|aria-labelledby)="[^"]*"/g, '$1="X"');

export const CELLS: ReadonlyArray<readonly [number, number, number]> = [
  [1, 25, 312],
  [7, 25, 312],
  [13, 25, 312],
  [4, 25, 100],
  [1, 25, 0],
  [13, 26, 313],
  [9, 25, 100],
];
export const PLACEMENTS = ["top", "bottom", undefined] as const;
export const PAGE_SIZES = [undefined, [10, 20]] as const;
export const CLASS_NAMES = [undefined, "extra"] as const;

export interface BaseShape {
  readonly key: string;
  readonly page: number;
  readonly pageSize: number;
  readonly totalCount: number;
  readonly placement: (typeof PLACEMENTS)[number];
  readonly pageSizes: (typeof PAGE_SIZES)[number];
  readonly className: (typeof CLASS_NAMES)[number];
}

/** Every base shape, keyed `c{cell}-p{placement}-s{sizes}-k{class}`: 7 × 3 × 2 × 2 = 84. */
export function baseShapes(): BaseShape[] {
  const out: BaseShape[] = [];
  CELLS.forEach(([page, pageSize, totalCount], ci) => {
    PLACEMENTS.forEach((placement, pi) => {
      PAGE_SIZES.forEach((pageSizes, si) => {
        CLASS_NAMES.forEach((className, ki) => {
          out.push({
            key: `c${ci}-p${pi}-s${si}-k${ki}`,
            page,
            pageSize,
            totalCount,
            placement,
            pageSizes,
            className,
          });
        });
      });
    });
  });
  return out;
}

export function baseProps(shape: BaseShape): {
  page: number;
  pageSize: number;
  totalCount: number;
  onChange: () => void;
  placement: BaseShape["placement"];
  pageSizes: BaseShape["pageSizes"];
  className: BaseShape["className"];
} {
  return {
    page: shape.page,
    pageSize: shape.pageSize,
    totalCount: shape.totalCount,
    onChange: noop,
    placement: shape.placement,
    pageSizes: shape.pageSizes,
    className: shape.className,
  };
}

/** The client DOM of one node, ids normalised. */
export function clientHtml(node: ReactElement): string {
  const r = render(node);
  const html = normaliseIds(r.container.innerHTML);
  r.unmount();
  return html;
}

/** The opened 'Rows per page' listbox for the one picker state the recording pins (page 2, 25 per page, 312). */
export async function openedListbox(node: (props: { page: number; pageSize: number; totalCount: number; onChange: () => void }) => ReactElement): Promise<string> {
  const user = userEvent.setup();
  render(node({ page: 2, pageSize: 25, totalCount: 312, onChange: noop }));
  await user.click(screen.getByRole("combobox", { name: "Rows per page" }));
  return normaliseIds(screen.getByRole("listbox").outerHTML);
}
