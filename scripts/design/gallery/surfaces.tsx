// The kit's render gallery: one entry per surface id a change's mockup names (data-surface-id). Each draws real kit parts
// with sample values, so the design match compares the built kit with the picked layout. A change that adds a surface to its
// mockup adds the entry here, with the same id. Import parts by file, not through the barrel, so a surface pulls only what it draws.
import type { ReactNode } from "react";
import { Settings } from "lucide-react";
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
  // CR-DESIGN-SYSTEM-027: two summary tiles on a phone; the second figure is wider than its tile.
  "stat-row-phone": {
    theme: "packhouse",
    draw: () => (
      <div className="p-4">
        <StatTileRow>
          <StatTile label="Pallets packed" value="2 814,00" unit="pal." sub="since 06:00" accent />
          <StatTile label="Bunches in" value="12 345 678" sub="since 06:00" accent />
        </StatTileRow>
      </div>
    ),
  },
  // CR-DESIGN-SYSTEM-027: a menu link with only an icon (its name hidden) and one with words, both while the next page loads.
  "link-waiting": {
    linksWaiting: true,
    settleMs: 400,
    draw: () => (
      <NavigationBusyProvider>
        <nav className="flex flex-col gap-2 p-4">
          <Link href="/settings" className="relative flex items-center gap-2 rounded-md px-2 py-1.5 text-fg">
            <Settings aria-hidden="true" className="h-4 w-4" />
            <span className="sr-only">Settings</span>
          </Link>
          <Link href="/orders" className="relative flex items-center gap-2 rounded-md px-2 py-1.5 text-fg">
            <span>Orders</span>
          </Link>
        </nav>
      </NavigationBusyProvider>
    ),
  },
};
