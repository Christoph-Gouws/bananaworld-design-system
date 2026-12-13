import type { TruckDiagramProps } from "../../../src/components/TruckDiagram";
import type { TruckSlot } from "../../../src/components/truck-diagram-layout";

// The six default-path shapes the truck diagram's frozen recording (eefc0c8, kit 0.11.0) is captured
// from. Capture and check import THIS one module, so they cannot drift apart.

const filled = (position: number, drop?: number): TruckSlot => ({
  position,
  state: "filled",
  label: `P${position}`,
  drop,
});
const range = (from: number, to: number, make: (p: number) => TruckSlot): TruckSlot[] =>
  Array.from({ length: to - from + 1 }, (_, i) => make(from + i));

const SHARED: TruckSlot[] = [
  ...range(1, 6, (p) => ({ position: p, state: "taken" as const, drop: 2 })),
  ...range(7, 11, (p) => filled(p, 1)),
  { position: 12, state: "selected", label: "P12", drop: 1 },
];
const BASE = { frontLabel: "Cab", backLabel: "Doors" } as const;
const NOOP = (): undefined => undefined;

export const TRUCK_SHAPES: Readonly<Record<string, TruckDiagramProps>> = {
  plain: { ...BASE, positions: 6, slots: [filled(1), { position: 2, state: "selected" }] },
  sharedInteractive: { ...BASE, positions: 30, slots: SHARED, onSlotTap: NOOP },
  threeDrops: {
    ...BASE,
    positions: 12,
    slots: [
      ...range(1, 4, (p) => filled(p, 3)),
      ...range(5, 8, (p) => filled(p, 2)),
      ...range(9, 11, (p) => filled(p, 1)),
    ],
  },
  overStandard: {
    ...BASE,
    positions: 34,
    slots: [filled(1), filled(33), { position: 34, state: "selected" }],
    standardPositions: 30,
  },
  zeroPositions: { ...BASE, positions: 0, slots: [] },
  portuguese: {
    ...BASE,
    positions: 12,
    slots: SHARED,
    words: { taken: "Ocupado", empty: "Vazio", selected: "Seleccionado", position: "Posição" },
    dropLabel: (d, end) => `Entrega ${d}${end === "cab" ? " · por último" : ""}`,
  },
};
