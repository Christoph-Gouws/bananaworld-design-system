// The kit's render gallery: one entry per surface id a change's mockup names (data-surface-id). Each draws real kit parts
// with sample values, so the design match compares the built kit with the picked layout. A change that adds a surface to its
// mockup adds the entry here, with the same id. Import parts by file, not through the barrel, so a surface pulls only what it draws.
import type { ReactNode } from "react";
import { Link } from "../../../src/components/Link";
import { NavigationBusyProvider } from "../../../src/components/NavigationBusy";
import { StatTile, StatTileRow } from "../../../src/components/StatTile";

export interface GallerySurface {
  /** The app look it is drawn in: the kit default, or a theme from src/lib/themes. */
  theme?: "packhouse";
  /** The kit's surface model: browser (default) or tablet. */
  surface?: "browser" | "tablet";
  /** Links in this surface report their page as loading. */
  linksWaiting?: boolean;
  /** How long to let timed parts settle before the picture (the waiting ring shows after 150 ms). */
  settleMs?: number;
  draw: () => ReactNode;
}

export const SURFACES: Record<string, GallerySurface> = {
  // Two summary tiles on a phone. The second figure is wider than its tile, so the picture shows a
  // figure running past the tile's edge whole, which is the state the layout is about.
  "stat-row-phone": {
    theme: "packhouse",
    draw: () => (
      // The picked frame: a bordered white panel with 16 px padding inside the 16 px gutter, as in option-a.html. The
      // panel's width is what makes "pal." drop under "2 814,00" on a phone.
      <div className="p-4">
        <div className="rounded-xl border border-border bg-surface p-4">
          <StatTileRow>
            <StatTile
              label="Pallets packed"
              value="2 814,00"
              unit="pal."
              sub="since 06:00"
              accent
            />
            <StatTile label="Bunches in" value="12 345 678 9" sub="since 06:00" accent />
          </StatTileRow>
        </div>
      </div>
    ),
  },
  // A menu link with only an icon (its name hidden) and one with words, both while the next page loads.
  "link-waiting": {
    linksWaiting: true,
    settleMs: 400,
    draw: () => (
      <NavigationBusyProvider>
        <nav className="flex flex-col gap-1 p-4">
          <Link
            href="/settings"
            className="relative inline-flex w-max items-center gap-2 rounded-md p-2 text-fg"
          >
            <span aria-hidden="true" className="inline-block h-5 w-5 rounded bg-fg-subtle" />
            <span className="sr-only">Settings</span>
          </Link>
          <Link
            href="/orders"
            className="relative inline-flex w-max items-center gap-2 rounded-md p-2 text-fg"
          >
            <span>Orders</span>
          </Link>
        </nav>
      </NavigationBusyProvider>
    ),
  },
};
