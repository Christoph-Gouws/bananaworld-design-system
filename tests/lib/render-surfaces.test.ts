// The kit's design-match render command (scripts/design/render-surfaces.mjs): its command line and the gallery file server.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error -- a plain .mjs script with no type declarations
import { galleryFile, parseArgs } from "../../scripts/design/render-surfaces.mjs";

describe("render-surfaces command line", () => {
  it("reads out, width and surface ids, skipping a malformed id", () => {
    expect(parseArgs(["--out", "o", "--width", "390", "--surfaces", "stat-row-phone,../x,link-waiting"])).toEqual({
      ok: true,
      out: "o",
      width: 390,
      ids: ["stat-row-phone", "link-waiting"],
      skipped: ["../x"],
    });
  });

  it("refuses a missing value, an unknown flag and a width out of range", () => {
    expect(parseArgs(["--out"]).ok).toBe(false);
    expect(parseArgs(["--rebuild"]).ok).toBe(false);
    expect(parseArgs(["--out", "o", "--width", "50", "--surfaces", "a"]).ok).toBe(false);
  });
});

describe("render-surfaces gallery server", () => {
  const dir = mkdtempSync(join(tmpdir(), "kit-gallery-"));
  writeFileSync(join(dir, "index.html"), "<!doctype html>");

  it("serves a file inside the built gallery, index.html for /", () => {
    expect(galleryFile(dir, "/index.html?surface=x")).toBe(join(dir, "index.html"));
    expect(galleryFile(dir, "/")).toBe(join(dir, "index.html"));
  });

  it("never serves a path that leaves the gallery, or a missing file", () => {
    expect(galleryFile(dir, "/../package.json")).toBeNull();
    expect(galleryFile(dir, "/%2e%2e/package.json")).toBeNull();
    expect(galleryFile(dir, "/missing.js")).toBeNull();
  });
});
