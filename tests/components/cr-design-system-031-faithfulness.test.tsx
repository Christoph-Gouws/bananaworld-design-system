import { renderToString } from "react-dom/server";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { cleanup } from "@testing-library/react";

import { DocumentHeader as FrozenHeader } from "./fixtures/DocumentHeader.frozen-bb6c22e";
import { TablePaginationAt6a25c8d as FrozenPagination } from "../fixtures/TablePagination.at-6a25c8d";
import { DOCUMENT_HEADER_BB6C22E } from "./fixtures/document-header-bb6c22e-html";
import { TABLE_PAGINATION_6A25C8D } from "../fixtures/table-pagination-6a25c8d-html";
import {
  expectedHeaderKeys,
  headerProps,
  markup,
} from "./fixtures/document-header-bb6c22e-shapes";
import {
  baseProps,
  baseShapes,
  clientHtml,
  openedListbox,
} from "../fixtures/table-pagination-6a25c8d-shapes";

// CR-DESIGN-SYSTEM-031 — TEMPORARY faithfulness check (step 1 only; removed in step 2 with the frozen
// copies it reads). It proves the committed recordings equal what the frozen copies render, in BOTH
// directions: every frozen shape has a recorded key, and every recorded key has a frozen shape.

beforeAll(() => {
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

describe("faithfulness: document header recording (bb6c22e)", () => {
  it("has exactly the 90 matrix keys, none missing, none extra", () => {
    const expected = expectedHeaderKeys().sort();
    expect(Object.keys(DOCUMENT_HEADER_BB6C22E).sort()).toEqual(expected);
    expect(expected).toHaveLength(90);
  });

  it("every recorded shape equals what the frozen copy renders", () => {
    for (const key of expectedHeaderKeys()) {
      const m = /^n(\d+)-d(\d+)-e(\d+)$/.exec(key)!;
      const frozen = markup(
        <FrozenHeader {...headerProps(Number(m[1]), Number(m[2]), Number(m[3]))} />,
      );
      expect(frozen, key).toBe(DOCUMENT_HEADER_BB6C22E[key]);
    }
  });
});

describe("faithfulness: paging bar recording (6a25c8d)", () => {
  it("has exactly the 84 base keys plus the listbox, none missing, none extra", () => {
    const keys = baseShapes().map((s) => s.key);
    expect(keys).toHaveLength(84);
    expect(Object.keys(TABLE_PAGINATION_6A25C8D).sort()).toEqual([...keys, "listbox"].sort());
  });

  it("every recorded base shape equals what the frozen copy renders (server and client)", () => {
    for (const shape of baseShapes()) {
      const props = baseProps(shape);
      const recorded = TABLE_PAGINATION_6A25C8D[shape.key as keyof typeof TABLE_PAGINATION_6A25C8D] as {
        server: string;
        client: string;
      };
      expect(renderToString(<FrozenPagination {...props} />), `${shape.key} server`).toBe(
        recorded.server,
      );
      expect(clientHtml(<FrozenPagination {...props} />), `${shape.key} client`).toBe(
        recorded.client,
      );
    }
  }, 60_000);

  it("the recorded opened listbox equals the frozen copy's", async () => {
    const listbox = await openedListbox((p) => <FrozenPagination {...p} />);
    expect(listbox).toBe(TABLE_PAGINATION_6A25C8D.listbox);
  });
});
