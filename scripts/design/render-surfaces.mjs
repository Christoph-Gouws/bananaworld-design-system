// The design-match render command for the kit (owner 2026-12-13, CR-DESIGN-SYSTEM-027: the kit had no screens, so a layout
// pick on a kit change was refused). Estate contract: organization/scripts/epic-runner/README.md, "The design match".
//
//   node scripts/design/render-surfaces.mjs --out <dir> --width <px> --surfaces <id,id,...>
//
// Writes <dir>/<surface-id>.png for each id the gallery draws (scripts/design/gallery/surfaces.tsx), at that viewport width,
// deviceScaleFactor 1. An id with no entry is skipped and reported, never a crash. Exit 0 unless the script is misused (2) or
// broken (1). It builds the gallery with Vite into .render-gallery/, serves it from this process on 127.0.0.1, and needs no
// database, no Docker and no secret.
import { createReadStream, existsSync, mkdirSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join, normalize, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

const ID_RE = /^[a-z0-9][a-z0-9._-]*$/i;
const USAGE = "usage: node scripts/design/render-surfaces.mjs --out <dir> --width <px> --surfaces <id,id,...>";
const MIN_WIDTH_PX = 200;
const MAX_WIDTH_PX = 4000;
const PAGE_READY_MS = 30_000;
const WIDE_FROM_PX = 900; // at this width and up the viewport is WIDE_HEIGHT_PX tall, below it PHONE_HEIGHT_PX
const WIDE_HEIGHT_PX = 900;
const PHONE_HEIGHT_PX = 844;
const GALLERY_DIR = ".render-gallery";
const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
};

/** Reads the command line. A bad id is reported and skipped, never thrown; a missing or unknown flag is a misuse. */
export function parseArgs(argv) {
  const flags = { out: undefined, width: undefined, surfaces: undefined };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg !== "--out" && arg !== "--width" && arg !== "--surfaces") return { ok: false, error: `unknown argument: ${arg}` };
    const value = argv[i + 1];
    if (value === undefined || value.startsWith("--")) return { ok: false, error: `${arg} needs a value` };
    flags[arg.slice(2)] = value;
    i += 1;
  }
  if (!flags.out?.trim()) return { ok: false, error: "--out is required" };
  const width = Number(flags.width);
  if (!/^\d+$/.test(flags.width ?? "") || width < MIN_WIDTH_PX || width > MAX_WIDTH_PX)
    return { ok: false, error: `--width must be a whole number of pixels from ${MIN_WIDTH_PX} to ${MAX_WIDTH_PX}` };
  if (flags.surfaces === undefined) return { ok: false, error: "--surfaces is required" };
  const parts = [...new Set(flags.surfaces.split(",").map((part) => part.trim()).filter(Boolean))];
  if (parts.length === 0) return { ok: false, error: "--surfaces names no surface id" };
  return {
    ok: true,
    out: flags.out,
    width,
    ids: parts.filter((id) => ID_RE.test(id)),
    skipped: parts.filter((id) => !ID_RE.test(id)),
  };
}

/** Builds the gallery into .render-gallery/ with this checkout's own Vite. */
async function buildGallery(root) {
  const { build } = await import(pathToFileURL(createRequire(join(root, "package.json")).resolve("vite")).href);
  await build({ configFile: join(root, "scripts", "design", "gallery", "vite.config.mjs") });
}

/** The file a request asks for inside the built gallery, or null when the path leaves it. */
export function galleryFile(dir, urlPath) {
  const path = decodeURIComponent(urlPath.split("?")[0] ?? "/");
  const file = normalize(join(dir, path === "/" ? "index.html" : path));
  return file.startsWith(dir + sep) && existsSync(file) ? file : null;
}

/** Serves the built gallery on a free 127.0.0.1 port. → { server, base } */
function serveGallery(dir) {
  const server = createServer((request, response) => {
    const file = galleryFile(dir, request.url ?? "/");
    if (!file) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { "content-type": CONTENT_TYPES[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(response);
  });
  return new Promise((done, fail) => {
    server.on("error", fail);
    server.listen(0, "127.0.0.1", () => done({ server, base: `http://127.0.0.1:${server.address().port}` }));
  });
}

/** One full-page picture per surface id; an id the gallery has no entry for is skipped. */
async function shoot(root, base, { out, width, ids }) {
  const { chromium } = createRequire(join(root, "package.json"))("@playwright/test");
  const browser = await chromium.launch();
  const rendered = [];
  const skipped = [];
  try {
    const height = width >= WIDE_FROM_PX ? WIDE_HEIGHT_PX : PHONE_HEIGHT_PX;
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: "reduce" });
    for (const id of ids) {
      const page = await context.newPage();
      await page.goto(`${base}/index.html?surface=${encodeURIComponent(id)}`, { waitUntil: "load" });
      await page.waitForSelector("[data-render-ready], [data-render-missing]", { state: "attached", timeout: PAGE_READY_MS });
      if (await page.$("[data-render-missing]")) {
        skipped.push(id);
        console.log(`skipped ${id}: the gallery has no entry for this surface id`);
      } else {
        await page.evaluate(() => globalThis.document.fonts.ready);
        await page.screenshot({ path: join(out, `${id}.png`), fullPage: true });
        rendered.push(id);
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
  return { rendered, skipped };
}

async function render(root, args) {
  const out = resolve(args.out);
  mkdirSync(out, { recursive: true });
  await buildGallery(root);
  const { server, base } = await serveGallery(join(root, GALLERY_DIR));
  try {
    return await shoot(root, base, { out, width: args.width, ids: args.ids });
  } finally {
    server.close();
  }
}

async function main(argv) {
  const args = parseArgs(argv);
  if (!args.ok) {
    console.error(`${args.error}\n${USAGE}`);
    return 2;
  }
  for (const id of args.skipped) console.log(`skipped ${id}: not a surface id`);
  const root = process.cwd();
  if (!existsSync(join(root, "package.json"))) {
    console.error("run from the checkout root (no package.json here)");
    return 2;
  }
  try {
    const { rendered, skipped } = await render(root, args);
    const all = [...skipped, ...args.skipped];
    console.log(`rendered ${rendered.length}, skipped ${all.length}${all.length ? ` (${all.join(", ")})` : ""}`);
    return 0;
  } catch (error) {
    console.error(`render-surfaces: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`);
    return 1;
  }
}

const isMain = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) main(process.argv.slice(2)).then((code) => process.exit(code));
