import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import axe from "axe-core";
import type { ReactElement } from "react";

import { DocumentHeader, DOCUMENT_HEADER_SLOTS } from "../../src/components/DocumentHeader";
import { DOCUMENT_HEADER_BB6C22E as RECORDED } from "./fixtures/document-header-bb6c22e-html";
import {
  DATES,
  EXTRAS,
  LINKED_ABSENT,
  NUMBERS,
  ORIGIN,
  expectedHeaderKeys,
  headerKey,
  headerProps,
  markup,
} from "./fixtures/document-header-bb6c22e-shapes";

// CR-DESIGN-SYSTEM-023 — `linked` is one optional prop. Without it the header renders exactly as it did at
// bb6c22e: the recorded output (CR-DESIGN-SYSTEM-031, captured from the frozen copy and checked by the
// shared shapes module), with it the line sits beneath the list, outside the <dl>.

afterEach(cleanup);

describe("without `linked` the header is byte-identical to the bb6c22e recording", () => {
  it("the recording holds exactly the 90 shapes (6 numbers × 5 dates × 3 extras): none missing, none extra", () => {
    expect(Object.keys(RECORDED).sort()).toEqual(expectedHeaderKeys().sort());
    expect(Object.keys(RECORDED)).toHaveLength(90);
  });

  for (const ni of NUMBERS.keys()) {
    for (const di of DATES.keys()) {
      it(`number #${ni} × date #${di} × extras × linked absent/undefined/null`, () => {
        for (const ei of EXTRAS.keys()) {
          for (const linked of LINKED_ABSENT) {
            const props = headerProps(ni, di, ei);
            expect(markup(<DocumentHeader {...props} {...linked} />)).toBe(
              RECORDED[headerKey(ni, di, ei)],
            );
          }
        }
      });
    }
  }

  it("the <dl> is the root element and keeps its exact class string", () => {
    const { container } = render(
      <DocumentHeader origin={ORIGIN} documentNumber={{ kind: "absent" }} />,
    );
    const root = container.firstElementChild!;
    expect(root.tagName).toBe("DL");
    expect(root.className).toBe(
      "grid grid-cols-1 gap-4 rounded-lg border border-border p-4 sm:grid-cols-2 lg:grid-cols-4",
    );
  });
});

describe("with `linked`", () => {
  function withLinked(node: ReactElement) {
    return render(
      <DocumentHeader origin={ORIGIN} documentNumber={{ kind: "absent" }} linked={node} />,
    );
  }

  it("the node follows the four slots inside the frame, OUTSIDE the <dl>", () => {
    const { container } = withLinked(<p data-testid="line">Linked</p>);
    const frame = container.firstElementChild!;
    expect(frame.tagName).toBe("DIV");
    expect(frame.className).toContain("rounded-lg border border-border p-4");
    const dl = frame.querySelector("dl")!;
    expect(dl.parentElement).toBe(frame);
    expect(dl.querySelector('[data-testid="line"]')).toBeNull();
    expect(dl.nextElementSibling!.contains(container.querySelector('[data-testid="line"]'))).toBe(
      true,
    );
  });

  it("the <dl> still has exactly four <dt>, in slot order, and four <div>s", () => {
    const { container } = withLinked(<p>Linked</p>);
    expect(container.querySelectorAll("dl > div")).toHaveLength(4);
    expect([...container.querySelectorAll("dt")].map((el) => el.textContent)).toEqual([
      ...DOCUMENT_HEADER_SLOTS,
    ]);
  });

  it("a node that renders nothing leaves the strip empty and hideable", () => {
    const { container } = withLinked(<></>);
    const strip = container.querySelector("dl")!.nextElementSibling!;
    expect(strip.childElementCount).toBe(0);
    expect(strip.textContent).toBe("");
    expect(strip.className).toContain("empty:hidden");
  });

  it("axe: 0 violations", async () => {
    const { container } = withLinked(<p>Linked</p>);
    const result = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });
    expect(result.violations.map((v) => v.id)).toEqual([]);
  });
});
