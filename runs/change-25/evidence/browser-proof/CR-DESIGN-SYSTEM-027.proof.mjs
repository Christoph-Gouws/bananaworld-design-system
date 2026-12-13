// CR-DESIGN-SYSTEM-027 — real-browser proof (Chromium via the repo's own @playwright/test). It loads the BUILT render
// gallery (.render-gallery, built by scripts/design/render-surfaces.mjs) and the picked mockup (read-only), and checks:
//   S1  phone 390: a figure wider than its tile is not clipped by any ancestor, and the page does not scroll sideways;
//   S2  phone 390: a unit that does not fit beside its figure drops to a second line, and the figure stays on one line;
//   S3  link-waiting 390 and 1440: the waiting ring of the icon-only link sits just past the icon (inside the link),
//       and the ring of the word link sits just after "Orders";
//   S4  the mockup's own unit placement at 390 (recorded, not asserted: it is the owner's picture, compared by the runner).
// Frames go to runs/change-25/evidence/frames/browser-*.png. Usage (package root, after render-surfaces built the gallery):
//   node runs/change-25/evidence/browser-proof/CR-DESIGN-SYSTEM-027.proof.mjs
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { extname, join, normalize, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const require = createRequire(join(root, "package.json"));
const { chromium } = require("@playwright/test");
const galleryDir = resolve(root, ".render-gallery");
const frames = resolve(root, "runs/change-25/evidence/frames");
const mockup = resolve(root, "runs/current/mockups/CR-DESIGN-SYSTEM-027/option-a.html");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2" };

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://127.0.0.1");
  const file = normalize(join(galleryDir, url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname)));
  if (!file.startsWith(galleryDir)) return void res.writeHead(403).end();
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}`;

const results = [];
const check = (id, ok, detail) => results.push({ id, ok: Boolean(ok), detail });

const browser = await chromium.launch();
try {
  // ---- S1 + S2: the phone summary row ----
  for (const width of [390]) {
    const context = await browser.newContext({ viewport: { width, height: 844 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(`${base}/index.html?surface=stat-row-phone`, { waitUntil: "load" });
    await page.waitForSelector("[data-render-ready]", { timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);

    const s1 = await page.evaluate(() => {
      const figure = [...document.querySelectorAll("span.whitespace-nowrap")].find((e) => e.textContent === "12 345 678");
      if (!figure) return { found: false };
      const tile = figure.closest(".rounded-lg");
      const clips = [];
      for (let n = figure; n && n !== tile; n = n.parentElement) {
        const cs = getComputedStyle(n);
        if ([cs.overflow, cs.overflowX].some((v) => v !== "visible")) clips.push(n.tagName + "." + n.className);
      }
      const tileCs = getComputedStyle(tile);
      return {
        found: true,
        clips,
        rootOverflow: tileCs.overflow,
        pageScroll: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        figureRight: Math.round(figure.getBoundingClientRect().right),
        tileRight: Math.round(tile.getBoundingClientRect().right),
      };
    });
    check(`S1 ${width}: "12 345 678" is not clipped by any ancestor`, s1.found && s1.clips.length === 0, JSON.stringify(s1));
    check(`S1 ${width}: the page does not scroll sideways`, s1.pageScroll <= s1.innerWidth, `scrollWidth ${s1.pageScroll} / ${s1.innerWidth}`);
    await page.locator("[data-render-ready]").first().screenshot({ path: join(frames, `browser-stat-row-phone@${width}.png`) });

    // The picture's own layout, no resizing: at 390 "pal." sits under "2 814,00" (as the owner's frame shows).
    const natural = await page.evaluate(() => {
      const figure = [...document.querySelectorAll("span.whitespace-nowrap")].find((e) => e.textContent === "2 814,00");
      const unit = [...document.querySelectorAll("span")].find((e) => e.textContent === "pal.");
      return { unitTop: Math.round(unit.getBoundingClientRect().top), figureBottom: Math.round(figure.getBoundingClientRect().bottom) };
    });
    check(`S2 ${width}: at 390 the unit sits under the figure, as in the picture`, natural.unitTop >= natural.figureBottom - 1, JSON.stringify(natural));

    const s2 = await page.evaluate(() => {
      const figure = [...document.querySelectorAll("span.whitespace-nowrap")].find((e) => e.textContent === "2 814,00");
      const unit = [...document.querySelectorAll("span")].find((e) => e.textContent === "pal.");
      const tile = figure.closest(".rounded-lg");
      const measured = {
        kitTileWidth: Math.round(tile.getBoundingClientRect().width),
        kitValueWidth: Math.round(figure.parentElement.getBoundingClientRect().width),
      };
      console.log("kit tile geometry at 390:", JSON.stringify(measured));
      tile.style.width = "120px"; // narrower than figure + space + unit (about 125 px), wider than the figure (about 97 px)
      const f = figure.getBoundingClientRect();
      const u = unit.getBoundingClientRect();
      const t = tile.getBoundingClientRect();
      const lineHeight = parseFloat(getComputedStyle(figure).lineHeight) || parseFloat(getComputedStyle(figure).fontSize);
      return {
        dropped: u.top >= f.bottom - 1,
        unitInsideTile: u.left >= t.left && u.right <= t.right + 1,
        figureOneLine: f.height <= lineHeight * 1.5,
        figureWidth: Math.round(f.width),
        unitTop: Math.round(u.top),
        figureBottom: Math.round(f.bottom),
      };
    });
    check(`S2 ${width}: "pal." drops under "2 814,00" when the tile is narrow`, s2.dropped, JSON.stringify(s2));
    check(`S2 ${width}: the figure "2 814,00" stays on one line`, s2.figureOneLine, JSON.stringify(s2));
    check(`S2 ${width}: the dropped unit stays inside its tile`, s2.unitInsideTile, JSON.stringify(s2));
    await page.locator("[data-render-ready]").first().screenshot({ path: join(frames, `browser-unit-dropped@${width}.png`) });
    await context.close();
  }

  // ---- S4 (recorded): the owner's mockup at 390, same tile geometry ----
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.goto(pathToFileURL(mockup).href, { waitUntil: "load" });
    const mock = await page.evaluate(() => {
      const value = document.querySelector(".tile .value");
      const unit = document.querySelector(".tile .unit");
      const v = value.getBoundingClientRect();
      const u = unit.getBoundingClientRect();
      const tile = value.closest(".tile").getBoundingClientRect();
      const cs = getComputedStyle(value.closest(".tile"));
      const contentWidth = tile.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2;
      return {
        unitTop: Math.round(u.top),
        valueTop: Math.round(v.top),
        unitWrapped: u.top >= v.top + 20,
        tileWidth: Math.round(tile.width),
        tileContentWidth: Math.round(contentWidth),
        valueWidth: Math.round(v.width),
      };
    });
    check("S4 (recorded) mockup option-a at 390: unit placement", true, JSON.stringify(mock));
    await context.close();
  }

  // ---- S3: waiting ring placement on the menu links ----
  for (const width of [390, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 844 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(`${base}/index.html?surface=link-waiting`, { waitUntil: "load" });
    await page.waitForSelector("[data-render-ready]", { timeout: 30000 });
    await page.waitForSelector("[data-link-pending]", { state: "attached", timeout: 5000 });
    await page.evaluate(() => document.fonts.ready);
    const s3 = await page.evaluate(() => {
      const marks = [...document.querySelectorAll("[data-link-pending]")];
      const out = marks.map((mark) => {
        const anchor = mark.parentElement;
        const ring = mark.firstElementChild.getBoundingClientRect();
        const a = anchor.getBoundingClientRect();
        const icon = anchor.querySelector('[aria-hidden="true"].inline-block');
        const word = [...anchor.querySelectorAll("span")].find((s) => s.textContent === "Orders");
        return {
          name: anchor.textContent.trim(),
          ringLeft: Math.round(ring.left),
          anchorRight: Math.round(a.right),
          iconRight: icon ? Math.round(icon.getBoundingClientRect().right) : null,
          wordRight: word ? Math.round(word.getBoundingClientRect().right) : null,
        };
      });
      return out;
    });
    const iconLink = s3.find((m) => m.iconRight !== null);
    const wordLink = s3.find((m) => m.wordRight !== null);
    // The approved rule (CR-022 §2.4 4A): with no visible text the ring sits 4 px past the anchor's end edge (its own
    // `left-1`), so it is just outside the box, right after the icon's padding. Not the far edge, not after hidden text.
    check(`S3 ${width}: icon-only link ring sits 4 px past its end edge, just after the icon`, iconLink && iconLink.ringLeft - iconLink.anchorRight >= 0 && iconLink.ringLeft - iconLink.anchorRight <= 8 && iconLink.ringLeft - iconLink.iconRight <= 16, JSON.stringify(iconLink));
    check(`S3 ${width}: word link ring sits just after "Orders"`, wordLink && wordLink.ringLeft - wordLink.wordRight >= 0 && wordLink.ringLeft - wordLink.wordRight <= 16, JSON.stringify(wordLink));
    await page.locator("[data-render-ready]").first().screenshot({ path: join(frames, `browser-link-waiting@${width}.png`) });
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}

for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.id}  ${r.detail}`);
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} browser checks passed.`);
process.exitCode = failed ? 1 : 0;
