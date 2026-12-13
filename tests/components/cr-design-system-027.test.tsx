import type { CSSProperties, ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { Scale } from "lucide-react";

import { Link, NavigationBusyProvider, StatTile, StatTileRow } from "../../src";
import { resetPending, setPending } from "./fixtures/next-link-mock";

// CR-DESIGN-SYSTEM-027 — locked acceptance tests, written by the independent test writer from the
// approved plan (layout A) before any code for this change existed. Finding numbers are the plan's
// §2 table: #1 = CR-022 F1 (Link ring after hidden text), #5 = CR-026 F1 (figure never cut, pick A),
// #6 = CR-026 F2 (unit may wrap), #7 = CR-026 F3 (the two missing StatTile specs).

vi.mock("next/link", async () => await import("./fixtures/next-link-mock"));

afterEach(() => {
  cleanup();
  resetPending();
});

// ---------------------------------------------------------------------------------------------
// #1 — CR-022 F1: the waiting ring of an out-of-flow link must not be placed after hidden text.
// happy-dom has no layout, so (as plan §3.1 says) the boxes are stubbed: the sr-only span is a
// 1×1 box while its text's own range rect is the full text width — exactly what a browser reports.
// ---------------------------------------------------------------------------------------------

type Box = { left: number; top: number; width: number; height: number };

function rect(b: Box): DOMRect {
  return {
    x: b.left,
    y: b.top,
    left: b.left,
    top: b.top,
    width: b.width,
    height: b.height,
    right: b.left + b.width,
    bottom: b.top + b.height,
    toJSON: () => b,
  } as DOMRect;
}

const ANCHOR: Box = { left: 100, top: 200, width: 80, height: 20 }; // end edge x = 180, middle y = 210
const MARK: Box = { left: 150, top: 195, width: 0, height: 0 }; // the mark's own static position
const DEFAULT_BOX: Box = { left: 0, top: 0, width: 50, height: 20 };
// Where the ring must go when the link has no visible text: the anchor's end edge, its middle.
const END_EDGE: [number, number] = [180 - MARK.left, 210 - MARK.top];

// Tailwind's sr-only, spelled inline so a reading of computed style sees it too.
const SR_ONLY: CSSProperties = {
  position: "absolute",
  width: "1px",
  height: "1px",
  padding: 0,
  margin: "-1px",
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  borderWidth: 0,
};

let boxes: Record<string, Box> = {};
let texts: Record<string, Box> = {};

function boxOf(el: Element): Box {
  if (el.hasAttribute("data-link-pending")) return MARK;
  if (el.parentElement?.hasAttribute("data-link-pending")) {
    return { left: MARK.left + 4, top: MARK.top - 6, width: 12, height: 12 };
  }
  const key = el.getAttribute("data-geo");
  return (key ? boxes[key] : undefined) ?? DEFAULT_BOX;
}

function textBoxOf(range: Range): Box | null {
  const key = (range.startContainer.textContent ?? "").trim();
  return texts[key] ?? null;
}

const patched: Array<[object, string, PropertyDescriptor | undefined]> = [];

function patch(target: object, key: string, desc: PropertyDescriptor): void {
  patched.push([target, key, Object.getOwnPropertyDescriptor(target, key)]);
  Object.defineProperty(target, key, { configurable: true, ...desc });
}

function unpatchAll(): void {
  for (const [target, key, before] of patched.splice(0).reverse()) {
    if (before) Object.defineProperty(target, key, before);
    else delete (target as Record<string, unknown>)[key];
  }
}

function installGeometry(): void {
  const elementRect = {
    value: function (this: Element): DOMRect {
      return rect(boxOf(this));
    },
  };
  const elementRects = {
    value: function (this: Element): DOMRectList {
      const b = boxOf(this);
      return (b.width || b.height ? [rect(b)] : []) as unknown as DOMRectList;
    },
  };
  patch(Element.prototype, "getBoundingClientRect", elementRect);
  patch(HTMLElement.prototype, "getBoundingClientRect", elementRect);
  patch(Element.prototype, "getClientRects", elementRects);
  patch(HTMLElement.prototype, "getClientRects", elementRects);
  patch(HTMLElement.prototype, "offsetWidth", {
    get: function (this: HTMLElement): number {
      return boxOf(this).width;
    },
  });
  patch(HTMLElement.prototype, "offsetHeight", {
    get: function (this: HTMLElement): number {
      return boxOf(this).height;
    },
  });
  patch(Range.prototype, "getClientRects", {
    value: function (this: Range): DOMRectList {
      const b = textBoxOf(this);
      return (b ? [rect(b)] : []) as unknown as DOMRectList;
    },
  });
  patch(Range.prototype, "getBoundingClientRect", {
    value: function (this: Range): DOMRect {
      return rect(textBoxOf(this) ?? { left: 0, top: 0, width: 0, height: 0 });
    },
  });
}

const pendingMark = () => document.querySelector("[data-link-pending]") as HTMLElement | null;

function waitOn(children: ReactNode): void {
  render(
    <NavigationBusyProvider>
      <Link href="/a" style={{ display: "inline-flex" }} data-geo="anchor">
        {children}
      </Link>
    </NavigationBusyProvider>,
  );
  act(() => setPending("/a", true));
  act(() => void vi.advanceTimersByTime(160));
}

/** The ring's shift from its own static position, read from the mark's transform. */
function shift(): [number, number] {
  const m = pendingMark();
  expect(m).not.toBeNull();
  expect(m!.getAttribute("data-link-pending-placement")).toBe("out-of-flow");
  const parsed = /translate\(\s*(-?[\d.]+)px\s*,\s*(-?[\d.]+)px\s*\)/.exec(m!.style.transform);
  expect(parsed, `transform was "${m!.style.transform}"`).not.toBeNull();
  return [Number(parsed![1]), Number(parsed![2])];
}

describe("#1 CR-022 F1 — the waiting ring skips screen-reader-only text (Link.firstTextRect)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    boxes = { anchor: ANCHOR };
    texts = {};
    installGeometry();
  });
  afterEach(() => {
    unpatchAll();
    vi.useRealTimers();
  });

  it("AC-#1 fail case 1: an icon-only link named by sr-only 'Settings' puts the ring at the link's end edge, not ~55px past the icon", () => {
    boxes.icon = { left: 108, top: 202, width: 20, height: 16 };
    boxes.hidden = { left: 130, top: 205, width: 1, height: 1 };
    texts.Settings = { left: 130, top: 202, width: 55, height: 16 }; // overflows its 1px box
    waitOn(
      <>
        <svg data-geo="icon" />
        <span className="sr-only" style={SR_ONLY} data-geo="hidden">
          Settings
        </span>
      </>,
    );
    const [x, y] = shift();
    // Today's defect: x = 185 - 150 = 35 (after the invisible word), outside the link.
    expect(x).toBeCloseTo(END_EDGE[0], 3);
    expect(y).toBeCloseTo(END_EDGE[1], 3);
  });

  it("AC-#1 fail case 2: a leading sr-only prefix ('Go to') is skipped; the ring lands just after the visible 'Orders'", () => {
    boxes.hidden = { left: 100, top: 205, width: 1, height: 1 };
    texts["Go to"] = { left: 100, top: 202, width: 40, height: 16 };
    texts.Orders = { left: 108, top: 202, width: 48, height: 16 }; // right edge 156
    waitOn(
      <>
        <span className="sr-only" style={SR_ONLY} data-geo="hidden">
          Go to
        </span>
        {" Orders"}
      </>,
    );
    const [x, y] = shift();
    // Today's defect: x = 140 - 150 = -10 (over the visible label). Not the end edge either (30).
    expect(x).toBeCloseTo(156 - MARK.left, 3);
    expect(y).toBeCloseTo(202 + 8 - MARK.top, 3);
  });

  it("AC-#1 the skip looks at every element between the text and the link: text nested inside the hidden box is skipped too", () => {
    boxes.icon = { left: 108, top: 202, width: 20, height: 16 };
    boxes.hidden = { left: 130, top: 205, width: 1, height: 1 };
    boxes.inner = { left: 130, top: 202, width: 55, height: 16 }; // its own box is wide
    texts.Settings = { left: 130, top: 202, width: 55, height: 16 };
    waitOn(
      <>
        <svg data-geo="icon" />
        <span className="sr-only" style={SR_ONLY} data-geo="hidden">
          <b data-geo="inner">Settings</b>
        </span>
      </>,
    );
    const [x, y] = shift();
    expect(x).toBeCloseTo(END_EDGE[0], 3);
    expect(y).toBeCloseTo(END_EDGE[1], 3);
  });

  it("AC-#1 a box 1px high (however wide) also counts as hidden", () => {
    boxes.icon = { left: 108, top: 202, width: 20, height: 16 };
    boxes.flat = { left: 130, top: 210, width: 55, height: 1 };
    texts.Settings = { left: 130, top: 202, width: 55, height: 16 };
    waitOn(
      <>
        <svg data-geo="icon" />
        <span data-geo="flat" style={{ display: "block", height: "1px", overflow: "hidden" }}>
          Settings
        </span>
      </>,
    );
    const [x, y] = shift();
    expect(x).toBeCloseTo(END_EDGE[0], 3);
    expect(y).toBeCloseTo(END_EDGE[1], 3);
  });

  it("AC-#1 no change elsewhere: visible text in a normal-sized span still places the ring just after it", () => {
    boxes.icon = { left: 108, top: 202, width: 20, height: 16 };
    boxes.label = { left: 132, top: 202, width: 40, height: 16 };
    texts.Orders = { left: 132, top: 202, width: 40, height: 16 }; // right edge 172
    waitOn(
      <>
        <svg data-geo="icon" />
        <span data-geo="label">Orders</span>
      </>,
    );
    const [x, y] = shift();
    expect(x).toBeCloseTo(172 - MARK.left, 3);
    expect(y).toBeCloseTo(210 - MARK.top, 3);
  });

  it("AC-#1 no change elsewhere: the link's markup and visible words are untouched by the fix", () => {
    boxes.hidden = { left: 100, top: 205, width: 1, height: 1 };
    waitOn(
      <>
        <span className="sr-only" style={SR_ONLY} data-geo="hidden">
          Go to
        </span>
        {" Orders"}
      </>,
    );
    const anchor = pendingMark()!.parentElement as HTMLElement;
    expect(anchor.tagName).toBe("A");
    expect(anchor.textContent).toBe("Go to Orders");
    expect([...anchor.children].map((c) => c.tagName)).toEqual(["SPAN", "SPAN"]);
    expect(pendingMark()!.getAttribute("aria-hidden")).toBe("true");
  });
});

// ---------------------------------------------------------------------------------------------
// #5 — CR-026 F1, owner pick A: a figure is never cut. The tile root loses `overflow-hidden`; the
// accent rule keeps its rounded corners through its own aria-hidden clip layer.
// ---------------------------------------------------------------------------------------------

const CLIPPING = [
  "overflow-hidden",
  "overflow-x-hidden",
  "overflow-clip",
  "overflow-x-clip",
  "truncate",
  "text-ellipsis",
  "text-clip",
];

/** Classes on `el` or any ancestor up to and including `root` that would cut the figure. */
function clippersOf(el: Element, root: Element): string[] {
  const found: string[] = [];
  for (let n: Element | null = el; n; n = n.parentElement) {
    for (const c of CLIPPING) if (n.classList.contains(c)) found.push(`${n.tagName}.${c}`);
    if (n === root) break;
  }
  return found;
}

// The pre-change markup of two shapes with no accent and no unit (from the CR-035 frozen capture,
// tests/components/fixtures/stat-tile-035-frozen.ts "plain" and "nullValue"), with only
// `overflow-hidden ` removed from the root — plan §3.8: no other byte may change.
const ROOT_A =
  "relative block h-full min-w-0 rounded-lg border border-border bg-surface px-4 py-3 text-left text-fg " +
  "[[data-surface=tablet]_&amp;]:px-5 [[data-surface=tablet]_&amp;]:py-4";
const LABEL_HTML =
  "flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-fg-muted " +
  "[overflow-wrap:anywhere] [[data-surface=tablet]_&amp;]:text-sm";
const VALUE_HTML =
  "mt-1 block text-2xl font-bold leading-tight tabular-nums whitespace-nowrap sm:text-3xl " +
  "[[data-surface=tablet]_&amp;]:text-4xl";
const PLAIN_A =
  `<div class="${ROOT_A}"><p class="m-0"><span class="${LABEL_HTML}"><span>Pallets</span></span> ` +
  `<span class="${VALUE_HTML}">156</span></p></div>`;
const NULL_A =
  `<div class="${ROOT_A}"><p class="m-0"><span class="${LABEL_HTML}"><span>Waste</span></span> ` +
  `<span class="${VALUE_HTML} text-fg-subtle"><span aria-hidden="true">—</span>` +
  `<span class="sr-only">Nothing recorded yet</span></span></p>` +
  `<p class="m-0 mt-1 text-xs text-fg-muted [[data-surface=tablet]_&amp;]:text-sm">No shift opened yet</p></div>`;

describe("#5 CR-026 F1 (pick A) — a too-wide figure is never cut", () => {
  const shapes: Array<[string, ReactNode]> = [
    ["read-only", <StatTile key="r" label="Bunches in" value="12 345 678" />],
    ["accented", <StatTile key="a" accent label="Bunches in" value="12 345 678" />],
    ["with unit", <StatTile key="u" label="Bunches in" value="12 345 678" unit="pal." />],
    ["linked", <StatTile key="l" label="Bunches in" value="12 345 678" href="/b" />],
    [
      "linked with linkLabel",
      <StatTile key="f" label="Bunches in" value="12 345 678" href="/b" linkLabel="Open" />,
    ],
    ["danger tone", <StatTile key="d" tone="danger" label="Bunches in" value="12 345 678" />],
    [
      "tablet",
      <div key="t" data-surface="tablet">
        <StatTile accent label="Bunches in" value="12 345 678" unit="pal." />
      </div>,
    ],
  ];

  it.each(shapes)(
    "AC-#5 %s: nothing between the figure '12 345 678' and the tile edge hides or ellipsises it",
    (_name, node) => {
      const { container } = render(<>{node}</>);
      const root = container.querySelector("a, div:not([data-surface])") as HTMLElement;
      const figure = screen.getByText("12 345 678");
      expect(root.contains(figure)).toBe(true);
      expect(clippersOf(figure, root)).toEqual([]);
      expect(root.classList.contains("overflow-hidden")).toBe(false);
      // The whole figure is there to be shown, with no "…" (pick B was not chosen).
      expect(container.textContent).toContain("12 345 678");
      expect(container.innerHTML).not.toContain("text-ellipsis");
    },
  );

  it("AC-#5 a phone row of two (the layout A frame) keeps both figures whole", () => {
    const { container } = render(
      <StatTileRow>
        <StatTile accent label="Pallets packed" value="2 814,00" unit="pal." sub="since 06:00" />
        <StatTile accent label="Bunches in" value="12 345 678" sub="since 06:00" />
      </StatTileRow>,
    );
    const tiles = Array.from(container.firstElementChild!.children);
    expect(tiles).toHaveLength(2);
    expect(clippersOf(screen.getByText("12 345 678"), tiles[1]!)).toEqual([]);
    expect(clippersOf(screen.getByText("pal."), tiles[0]!)).toEqual([]);
  });

  it("AC-#5 the accent rule keeps its rounded corners in its own aria-hidden clip layer, the bar itself unchanged", () => {
    for (const node of [
      <StatTile key="r" accent label="Bunches in" value="1 240" />,
      <StatTile key="l" accent label="Bunches in" value="1 240" href="/b" />,
    ]) {
      const { container } = render(node);
      const root = container.firstElementChild as HTMLElement;
      expect(root.classList.contains("overflow-hidden")).toBe(false);
      const bars = container.querySelectorAll("span.bg-accent");
      expect(bars).toHaveLength(1);
      const bar = bars[0] as HTMLElement;
      expect(bar.className).toBe("absolute inset-x-0 top-0 h-[3px] bg-accent");
      const clip = bar.parentElement as HTMLElement;
      expect(clip).not.toBe(root);
      expect(clip.parentElement).toBe(root);
      expect(clip.tagName).toBe("SPAN");
      expect(clip.getAttribute("aria-hidden")).toBe("true");
      for (const c of [
        "pointer-events-none",
        "absolute",
        "inset-0",
        "overflow-hidden",
        "rounded-[inherit]",
      ]) {
        expect(clip.classList.contains(c), c).toBe(true);
      }
      // The clip layer holds only the bar: no figure or label inside it.
      expect(clip.textContent).toBe("");
      cleanup();
    }
  });

  it("AC-#5 a tile with no accent draws no clip layer", () => {
    const { container } = render(<StatTile label="Pallets" value="156" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.querySelector(".inset-0")).toBeNull();
    expect(root.querySelector(".bg-accent")).toBeNull();
  });

  it("AC-#5 / §3.8 lane check: a tile with no accent and no unit differs from before only by the removed overflow-hidden", () => {
    const plain = render(<StatTile label="Pallets" value="156" />);
    expect(plain.container.innerHTML).toBe(PLAIN_A);
    cleanup();
    const empty = render(<StatTile label="Waste" value={null} sub="No shift opened yet" />);
    expect(empty.container.innerHTML).toBe(NULL_A);
  });
});

// ---------------------------------------------------------------------------------------------
// #6 — CR-026 F2: the unit may drop under the figure; the figure itself never breaks.
// ---------------------------------------------------------------------------------------------

/** Every element from `el` up to and including `root` that forbids wrapping. */
function noWrapOnPath(el: Element, root: Element): string[] {
  const found: string[] = [];
  for (let n: Element | null = el; n; n = n.parentElement) {
    if (n.classList.contains("whitespace-nowrap") || n.classList.contains("text-nowrap")) {
      found.push(n.tagName);
    }
    if (n === root) break;
  }
  return found;
}

describe("#6 CR-026 F2 — the unit can wrap under the figure", () => {
  it("AC-#6 '2 814,00 pal.': no element holding the unit forbids wrapping, and the figure's own span does", () => {
    const { container } = render(<StatTile label="Pallets packed" value="2 814,00" unit="pal." />);
    const root = container.firstElementChild as HTMLElement;
    const unit = screen.getByText("pal.");
    expect(noWrapOnPath(unit, root)).toEqual([]);
    const figure = screen.getByText("2 814,00");
    expect(figure.classList.contains("whitespace-nowrap")).toBe(true);
    expect(figure.contains(unit)).toBe(false);
  });

  it("AC-#6 the wrap point is the space between figure and unit; the unit's look is unchanged", () => {
    render(<StatTile label="Pallets packed" value="2 814,00" unit="pal." />);
    const figure = screen.getByText("2 814,00");
    const unit = screen.getByText("pal.");
    const space = figure.nextSibling;
    expect(space?.nodeType).toBe(Node.TEXT_NODE);
    expect(space?.textContent).toBe(" ");
    expect(space?.nextSibling).toBe(unit);
    expect(unit.className).toBe("text-sm font-semibold text-fg-muted");
  });

  it("AC-#6 the block holding figure and unit keeps the big-figure look and allows wrapping", () => {
    render(<StatTile label="Pallets packed" value="2 814,00" unit="pal." />);
    const block = screen.getByText("2 814,00").parentElement as HTMLElement;
    expect(block.contains(screen.getByText("pal."))).toBe(true);
    const look = ["mt-1", "block", "text-2xl", "font-bold", "tabular-nums", "whitespace-normal"];
    for (const c of look) expect(block.classList.contains(c), c).toBe(true);
    expect(block.classList.contains("whitespace-nowrap")).toBe(false);
  });

  it("AC-#6 what is read is unchanged: 'Pallets packed 2 814,00 pal.' in one paragraph; a linked tile's name too", () => {
    const { container } = render(
      <StatTile label="Pallets packed" value="2 814,00" unit="pal." sub="since 06:00" />,
    );
    const paras = container.querySelectorAll("p");
    expect(paras).toHaveLength(2);
    expect(paras[0]!.textContent?.replace(/\s+/g, " ").trim()).toBe(
      "Pallets packed 2 814,00 pal.",
    );
    cleanup();
    render(<StatTile label="Waiting" value="7" unit="pal." sub="2 old" href="/waiting" />);
    expect(screen.getByRole("link", { name: "Waiting 7 pal. 2 old" })).toBeTruthy();
  });

  it.each([
    ["156", "pal."],
    ["0", "kg"],
    ["2 814,00", "pal."],
    ["12 345 678", "bunches"],
  ])("AC-#6 value %j with unit %j: figure unbroken, unit free to wrap", (value, unitText) => {
    const { container } = render(<StatTile label="L" value={value} unit={unitText} />);
    const root = container.firstElementChild as HTMLElement;
    expect(screen.getByText(value).classList.contains("whitespace-nowrap")).toBe(true);
    expect(noWrapOnPath(screen.getByText(unitText), root)).toEqual([]);
  });

  it("AC-#6 a danger tile's figure stays red with a unit", () => {
    render(<StatTile label="Waste" value="9" unit="kg" tone="danger" />);
    expect(screen.getByText("9").closest(".text-danger")).not.toBeNull();
  });

  it("AC-#6 with no unit the figure is the single nowrap value span, as before", () => {
    render(<StatTile label="Pallets" value="156" />);
    const figure = screen.getByText("156");
    expect(figure.className).toBe(
      "mt-1 block text-2xl font-bold leading-tight tabular-nums whitespace-nowrap sm:text-3xl [[data-surface=tablet]_&]:text-4xl",
    );
    expect(figure.children).toHaveLength(0);
  });

  it("AC-#6 an empty value still draws the dash and hides the unit", () => {
    const { container } = render(<StatTile label="Waste" value={null} unit="kg" />);
    expect(container.textContent).toContain("Nothing recorded yet");
    expect(container.textContent).not.toContain("kg");
  });
});

// ---------------------------------------------------------------------------------------------
// #7 — CR-026 F3: the two specs the CR-026 plan named and the build left out.
// ---------------------------------------------------------------------------------------------

describe("#7 CR-026 F3 — a pending tile link's ring stays outside the figure", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const cases: Array<[string, Record<string, unknown>]> = [
    ["a block tile (chevron)", {}],
    ["a flex tile (linkLabel)", { linkLabel: "Open" }],
    ["an inline-displayed tile", { style: { display: "inline" } }],
  ];

  it.each(cases)(
    "AC-#7 %s: after 150 ms the mark is a direct child of the <a>, not inside the value <p>",
    (_name, extra) => {
      const { container } = render(
        <NavigationBusyProvider>
          <StatTile
            label="Waiting"
            value="7"
            unit="pal."
            href="/waiting"
            {...(extra as Record<string, never>)}
          />
        </NavigationBusyProvider>,
      );
      act(() => setPending("/waiting", true));
      act(() => void vi.advanceTimersByTime(160));
      const mark = pendingMark();
      expect(mark).not.toBeNull();
      const anchor = container.querySelector("a") as HTMLAnchorElement;
      expect(mark!.parentElement).toBe(anchor);
      for (const p of Array.from(anchor.querySelectorAll("p"))) {
        expect(p.contains(mark)).toBe(false);
      }
      // The figure's paragraph reads exactly as before while waiting.
      expect(anchor.querySelector("p")!.textContent?.replace(/\s+/g, " ").trim()).toBe(
        "Waiting 7 pal.",
      );
    },
  );

  it("AC-#7 no ring before 150 ms and none after the wait ends", () => {
    render(
      <NavigationBusyProvider>
        <StatTile label="Waiting" value="7" href="/waiting" />
      </NavigationBusyProvider>,
    );
    act(() => setPending("/waiting", true));
    act(() => void vi.advanceTimersByTime(100));
    expect(pendingMark()).toBeNull();
    act(() => void vi.advanceTimersByTime(60));
    expect(pendingMark()).not.toBeNull();
    act(() => setPending("/waiting", false));
    expect(pendingMark()).toBeNull();
  });
});

describe("#7 CR-026 F3 — server render of a row of four, one of them linked", () => {
  it("AC-#7 renderToString gives the link, every figure and the aria-hidden chevron", () => {
    const html = renderToString(
      <StatTileRow>
        <StatTile accent icon={<Scale />} label="Bunches in" value="1 240" />
        <StatTile label="Waste" value={null} />
        <StatTile label="Pallets packed" value="2 814,00" unit="pal." />
        <StatTile label="Waiting" value="7" href="/waiting" />
      </StatTileRow>,
    );
    expect(html).toContain('<a href="/waiting"');
    expect(html.match(/<a\s/g)).toHaveLength(1);
    for (const text of ["1 240", "Nothing recorded yet", "2 814,00", "pal.", "Waiting", ">7<"]) {
      expect(html, text).toContain(text);
    }
    expect(html).toContain("lg:grid-cols-4");
    const svgs = html.match(/<svg[^>]*>/g) ?? [];
    expect(
      svgs.some((tag) => tag.includes("lucide-chevron-right") && tag.includes('aria-hidden="true"')),
    ).toBe(true);
  });
});
