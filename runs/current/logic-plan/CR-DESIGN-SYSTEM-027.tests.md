# CR-DESIGN-SYSTEM-027 — locked acceptance tests (independent test writer)

Written 2026-12-13 from the approved plan (`CR-DESIGN-SYSTEM-027.md`, owner pick **A**) and the picked layout
(`runs/current/mockups/CR-DESIGN-SYSTEM-027/option-a.html`), before any code for this change existed.

One file: `tests/components/cr-design-system-027.test.tsx`. It is in the vitest `components` project
(`tests/components/**/*.test.tsx`, happy-dom), which `pnpm test` / CI already runs. No feature switch, no skip.
It uses only what the repo has: vitest, @testing-library/react, react-dom/server, lucide-react, and the
existing `tests/components/fixtures/next-link-mock.tsx`.

Finding numbers are the plan's §2 table.

## Test → what it proves

| Test (describe › it) | Finding / plan section | Red on today's code? |
|---|---|---|
| #1 › AC-#1 fail case 1: icon-only link named by sr-only 'Settings' → ring at the link's end edge | #1 CR-022 F1, §3.1 fail case 1 (CR-022 §2.4 4A) | Yes (ring placed 35px, not 30px) |
| #1 › AC-#1 fail case 2: leading sr-only 'Go to' is skipped; ring just after 'Orders' | #1, §3.1 fail case 2 | Yes |
| #1 › AC-#1 text nested inside the hidden box is skipped too | #1, §3.1 "any element on that path" | Yes |
| #1 › AC-#1 a box 1px high (however wide) also counts as hidden | #1, §3.1 "≤ 1 px wide **or** ≤ 1 px high" | Yes |
| #1 › AC-#1 no change elsewhere: visible text still places the ring after it | #1, §3.1 "No change elsewhere" (guards over-skipping) | No (guard) |
| #1 › AC-#1 no change elsewhere: markup and words untouched | #1, §3.1 "the markup is unchanged" | No (guard) |
| #5 › AC-#5 (7 shapes: read-only, accented, unit, linked, linkLabel, danger, tablet): nothing between '12 345 678' and the tile edge hides or ellipsises it | #5 CR-026 F1, §3.5 pick A, D-7/R2; mutant M10 | Yes |
| #5 › AC-#5 a phone row of two (layout A frame) keeps both figures whole | #5 + #6, layout A `stat-row-phone` | Yes |
| #5 › AC-#5 accent rule in its own aria-hidden clip layer, bar unchanged | #5, §3.5 A (`pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]`) | Yes |
| #5 › AC-#5 a tile with no accent draws no clip layer | #5, §3.5/§3.8 ("the accent clip layer") | No (guard) |
| #5 › AC-#5 / §3.8 lane check: no-accent, no-unit tile differs only by the removed overflow-hidden (exact HTML for the CR-035 "plain" and "nullValue" shapes) | Lane rule, §1, §3.8 "no other byte may change" | Yes |
| #6 › AC-#6 '2 814,00 pal.': no element holding the unit forbids wrapping; the figure's own span does | #6 CR-026 F2, §3.6; mutant M11 | Yes |
| #6 › AC-#6 the wrap point is the space between figure and unit; unit look unchanged | #6, §3.6 | Yes |
| #6 › AC-#6 the block keeps the big-figure look and has `whitespace-normal` | #6, §3.6 "VALUE with whitespace-nowrap swapped for whitespace-normal" | Yes |
| #6 › AC-#6 what is read is unchanged ('Pallets packed 2 814,00 pal.'; linked name 'Waiting 7 pal. 2 old') | #6, §3.6 "text content and accessible name are identical" | No (guard) |
| #6 › AC-#6 value/unit table (4 cases): figure unbroken, unit free to wrap | #6, §3.6 | Yes |
| #6 › AC-#6 a danger tile's figure stays red with a unit | #6 (behaviour preserved through the restructure) | Yes (no element is exactly "9" today) |
| #6 › AC-#6 with no unit the figure is the single nowrap value span, as before | #6, §3.6 "no-unit path stays exactly as today" | No (guard) |
| #6 › AC-#6 an empty value still draws the dash and hides the unit | #6 (unchanged empty path) | No (guard) |
| #7 › AC-#7 (block / flex linkLabel / inline tile): after 150 ms the pending mark is a direct child of the `<a>`, not inside the value `<p>` | #7 CR-026 F3, §3.7.1, CR-026 D-4 | No — guard, as §3.7 says |
| #7 › AC-#7 no ring before 150 ms, none after the wait ends | #7, §3.7.1 ">150 ms" | No (guard) |
| #7 › AC-#7 renderToString of a row of four, one linked: the `<a href="/waiting"`, every figure, the aria-hidden chevron, `lg:grid-cols-4` | #7, §3.7.2 | No — guard, as §3.7 says |

How #1 is measured: happy-dom has no layout, so (as plan §3.1 prescribes) the test stubs
`getBoundingClientRect` / `getClientRects` / `offsetWidth` / `offsetHeight` on elements and
`getClientRects` / `getBoundingClientRect` on `Range`, keyed by `data-geo` attributes and by text. The sr-only
span is a 1×1 box (its inline style is also Tailwind's sr-only, so a computed-style reading agrees) while its
text's range rect is the full text width — the browser behaviour the reviewer described. Every stub is restored
after each test. The ring's position is read from the mark's `translate(...)`, using `placeAfterText`'s
existing formula (end edge = anchor right; middle = top + height/2), which the plan does not change.

## Not tested here, and why

| Plan item | Why no automated test in this suite |
|---|---|
| #2 CR-022 F2 — full-history gitleaks proof (§3.2) | Only a real gitleaks run over git history can see it; the plan itself says no unit spec can (§3.2 step 2). Evidence is a run id in `runs/change-NN/evidence/gitleaks.md`. The existing toml-content spec stays. |
| #3 CR-024 F1 / #8 CR-026 F4 — mutation batteries M1–M9 + M10–M12 (§3.3) | A battery is a build-time proof script under `runs/`, not a spec. This file supplies the specs M10 (#5 tests), M11 (#6 tests) and M12 (#1 fail cases) should turn red, and the §3.7 mutants (mark moved into the `<p>`; a broken server render) turn the #7 tests red. |
| #4 CR-025 F1 / #8 — DC + CRM re-check (§3.4) | Needs fresh clones of other apps, their own suites and screenshots; outside this package's test runner by design. |
| Pixel-identical fitting tiles, accent corners, 390/768/1280 px, `scrollWidth === innerWidth`, unit actually dropping a line, Link shapes 6–7 geometry (§3.5, §3.6, §5.4) | Needs a real browser with Tailwind CSS. The repo has no browser suite in CI (the Edge proof is a driver under `runs/`). The unit tests pin the class and DOM structure that produce that behaviour. |
| §3.7.2 "correct the comment at StatTile.test.tsx:139-140" | A comment; nothing to observe. |
| §3.8 frozen-fixture update | The fixture is the builder's mechanical edit. Independently, the lane-check test here pins two of its shapes (no accent, no unit) byte for byte against the pre-change capture minus `overflow-hidden `. |
| Property tests | No stock, money or quantity rule in this change (a presentation package with no data). The value/unit table in #6 covers a range of figure shapes instead. |

The test file uses the stubs only through `Object.defineProperty` with save-and-restore, so it cannot leak
into other spec files.
