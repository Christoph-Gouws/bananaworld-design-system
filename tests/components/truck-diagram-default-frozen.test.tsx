import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { TruckDiagram } from "../../src";
import { TRUCK_DIAGRAM_EEFC0C8 } from "./fixtures/truck-diagram-eefc0c8-html";
import { TRUCK_SHAPES } from "./fixtures/truck-diagram-eefc0c8-shapes";

// The default path of the truck diagram is byte-identical to the shipped 0.11.0 output (eefc0c8),
// recorded once. A reordered class in the default strings or a changed default check mark turns this red;
// the live-versus-live comparison in TruckDiagram.test.tsx cannot.

describe("TruckDiagram default path equals the eefc0c8 recording", () => {
  it("records every shape", () => {
    expect(Object.keys(TRUCK_DIAGRAM_EEFC0C8).sort()).toEqual(Object.keys(TRUCK_SHAPES).sort());
  });

  describe.each(Object.entries(TRUCK_SHAPES))("%s", (name, shape) => {
    it("with no density", () => {
      expect(renderToString(createElement(TruckDiagram, shape))).toBe(TRUCK_DIAGRAM_EEFC0C8[name]);
    });
    it('with density="default"', () => {
      expect(renderToString(createElement(TruckDiagram, { ...shape, density: "default" }))).toBe(
        TRUCK_DIAGRAM_EEFC0C8[name],
      );
    });
  });
});
