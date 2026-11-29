#!/usr/bin/env node
/**
 * design-ratchet.mjs — "this change may not make the code base's design worse", as a CI gate.
 *
 * WHY THIS EXISTS. `quality-sensors.mjs` measures design debt across a WHOLE repo, but nothing acted
 * on it: every runner gate looks at one change's diff, and the Stage 05 scorecards are self-scored
 * and warn-only for product lanes. So debt piled up BETWEEN changes, where no gate looks. A
 * 2026-09-26 audit of bananaworld-dc found `errorResponse()` copied into 33 route files in three
 * different behaviours, and a business rule CR-DC-085 retired still live in a fifth copy it missed
 * (fixed by DC PR #423). Each change had passed its own gates.
 *
 * WHAT IT DOES. It scans every git-tracked source file with `quality-sensors.mjs` and turns the result
 * into a few COUNTS: open findings per sensed dimension, copies per duplicated helper, and files the
 * sensor could not parse. Those counts are compared with a committed baseline
 * (`quality/design-baseline.json`). Any count HIGHER than the baseline fails. That is the whole rule:
 * no change makes the counts worse. It does not demand that existing debt be paid first.
 *
 * WHY COUNTS AND NOT FINDING IDENTITIES. A finding's identity (file + function name) changes on every
 * refactor that MOVES code, which is exactly the refactoring this gate should encourage. A count
 * survives a move. What a count lets through is a change that fixes one finding and adds another of
 * the same kind: "no worse" is the promise, not "better".
 *
 * THE LINE ONLY MOVES DOWN. `--update` lowers the baseline to today's counts and REFUSES to raise
 * one. In CI, the check compares against the baseline on the BASE branch, not the PR's own copy, so
 * a PR cannot pass by editing the file upward; and it requires the PR's copy to EQUAL today's counts,
 * so a PR that removes debt must lock the gain in (otherwise the slack it leaves lets the next PR add
 * that debt back). Raising the line is an owner decision: edit the file by hand and merge as admin.
 *
 * THE GATE IS READ FROM THE BASE BRANCH TOO. A PR could otherwise switch parts of it off by editing
 * the settings it reads (`duplicateIgnoreNames`, `ignoreDirs`, the component/wiring globs) or the
 * scripts themselves. So CI runs main's copy of these scripts with main's `quality-sensors.json`
 * (`--config`); a PR's edits to either take effect only after it merges, and the report names them
 * so the reviewer sees the change.
 *
 * THE VALVE IS `QUALITY-JUSTIFY` (REFACTORING_GUIDE.md §4), unchanged. A justified finding is not
 * open, so it does not count. New justifications are LISTED in the output, never blocked: the valve
 * is legitimate, and judging a waiver belongs to the independent review, not to a counter.
 *
 * 🔴 A COUNT CANNOT SEE A LONG FUNCTION GETTING LONGER (2026-11-29, owner-approved). An over-limit
 * function that grows is still ONE finding, so the count stays put and the change passes: DC's
 * `BrowserReceivingForm` went 1,083 -> 1,092 lines under this gate, and `listDispatchableOrders` was
 * edited in 15 sessions without ever shrinking. So with `--changed-since <ref>` (which CI and both
 * runners' build prompts always pass) each changed file is also compared with its version at the
 * merge base: an UNJUSTIFIED RC-04 / RC-01 finding whose function, matched by name in the same file,
 * measured less there fails the check if this change pushed it over the line, or grew it by more than
 * `GROWTH_ALLOWANCE` while it was already over (5+ lines; any extra nesting level). It deliberately does NOT cover a function with no namesake
 * at the base (new, renamed, or moved to another file): that is the count rule's job, and treating a
 * move as growth would punish exactly the extraction this gate exists to encourage. No baseline file
 * change is needed: the comparison is against git, so nothing new has to be kept in step.
 *
 * CANONICAL HERE. Every opted-in app carries a VERBATIM copy of this file and of `quality-sensors.mjs`
 * under `scripts/quality/` (the env-guard / ci-baseline convention: six repos, no shared package).
 * Fix it here, then `node organization/estate-local/scripts/sync-guard.mjs`; `--check` reports drift.
 *
 * Usage (from the app repo root):
 *   node scripts/quality/design-ratchet.mjs                    # compare against quality/design-baseline.json
 *   node scripts/quality/design-ratchet.mjs --against <file>   # compare against another baseline (CI: the base branch's)
 *   node scripts/quality/design-ratchet.mjs --changed-since <ref>   # also: fail grown functions, list findings in files changed since <ref>
 *   node scripts/quality/design-ratchet.mjs --update           # lower the baseline to today's counts (never raises)
 *   node scripts/quality/design-ratchet.mjs --init             # write the first baseline (refuses if one exists)
 *   node <main's copy>/design-ratchet.mjs --project . --config <main's quality-sensors.json> --against <main's baseline>   # CI
 * Exit: 0 no worse · 1 worse, a grown function, or the baseline file breaks its bounds · 2 usage error or a scan that could not run.
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

import { runScan, SENSED, SENSOR_STATUS, DEFAULT_IGNORE, CODE_EXT, stripNonCode, scanFunctions } from './quality-sensors.mjs';

export const DEFAULT_BASELINE = 'quality/design-baseline.json';
export const DEFAULT_CONFIG = 'quality-sensors.json';
/** Where an app carries the verbatim copies. Never scanned: syncing a new sensor must not move counts. */
export const OWN_DIR = 'scripts/quality';
/** The files that make up the gate. A PR touching one is named in the report. */
export const GATE_FILES = [DEFAULT_CONFIG, DEFAULT_BASELINE, `${OWN_DIR}/design-ratchet.mjs`, `${OWN_DIR}/quality-sensors.mjs`];

// =================================================================================================
// Pure core — no disk, no git. Everything the suite pins lives here.
// =================================================================================================

/**
 * The counts a scan reduces to. Keys are stable strings so a baseline diff reads plainly:
 *   `open:RC-04`          open findings on one sensed dimension
 *   `copies:errorResponse` files one duplicated helper is copied into
 *   `unparseable`         files the sensor could not parse (their structural findings are suppressed,
 *                         so an unparseable file would otherwise HIDE debt — it counts on its own)
 */
export function metricsFrom({ findings, notes }) {
  const open = findings.filter((f) => !f.justified);
  const metrics = {};
  for (const rule of SENSED) metrics[`open:${rule}`] = open.filter((f) => f.rule === rule).length;
  for (const f of open) {
    if (f.rule === 'RC-02' && f.name) metrics[`copies:${f.name}`] = f.measured;
  }
  metrics.unparseable = notes.filter((n) => /parse-unreliable/.test(n.note)).length;
  return metrics;
}

/** Every key that is higher now than in `baseline` (a key the baseline lacks counts as 0 there). */
export function worsened(current, baseline) {
  return Object.keys(current)
    .filter((k) => current[k] > (baseline[k] ?? 0))
    .sort()
    .map((key) => ({ key, was: baseline[key] ?? 0, now: current[key] }));
}

/** Every key that is lower now — the improvements `--update` would lock in. */
export function improved(current, baseline) {
  return Object.keys(baseline)
    .filter((k) => (current[k] ?? 0) < baseline[k])
    .sort()
    .map((key) => ({ key, was: baseline[key], now: current[key] ?? 0 }));
}

/**
 * The lowered baseline: each key at min(baseline, current). Keys at 0 are dropped, except the
 * per-dimension ones, which stay so the file always names every dimension it gates.
 * Returns null when any key would have to RISE — `--update` never raises the line.
 */
export function lowered(current, baseline) {
  if (worsened(current, baseline).length > 0) return null;
  const out = {};
  for (const k of new Set([...Object.keys(current), ...Object.keys(baseline)])) {
    const v = Math.min(current[k] ?? 0, baseline[k] ?? 0);
    if (v > 0 || k.startsWith('open:')) out[k] = v;
  }
  return sortKeys(out);
}

/**
 * The committed baseline must EQUAL the code, and never be looser than the base branch. Looser than
 * the base would loosen the gate for everyone after the merge; looser than the code leaves slack the
 * next PR can spend on new debt; tighter than the code fails main the moment this merges.
 */
export function outOfBounds(committed, { current, base }) {
  const problems = [];
  for (const k of new Set([...Object.keys(committed), ...Object.keys(base), ...Object.keys(current)])) {
    const c = committed[k] ?? 0;
    const b = base[k] ?? 0;
    const now = current[k] ?? 0;
    if (c > b) problems.push(`${k}: the baseline was raised from ${b} to ${c}. Only the owner raises the line.`);
    else if (c !== now && now <= b) {
      problems.push(`${k}: the baseline says ${c} but the code has ${now}. Run \`node scripts/quality/design-ratchet.mjs --update\` and commit the baseline.`);
    }
  }
  return problems.sort();
}

const sortKeys = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));

/** Plain words for a key, for the report. */
export function describe(key) {
  if (key.startsWith('open:')) {
    const rule = key.slice(5);
    return `${rule} ${SENSOR_STATUS[rule]?.title ?? ''}`.trim();
  }
  if (key.startsWith('copies:')) return `${key.slice(7)}() copied into N files`;
  if (key === 'unparseable') return 'files the sensor could not parse';
  return key;
}

/** Which findings to show beside a worsened key: those sitting in the files this change touched. */
export function blameFor(key, findings, changed) {
  const inChanged = (f) => changed.has(f.file) || (f.sites ?? []).some((s) => changed.has(s.replace(/:\d+$/, '')));
  if (key.startsWith('open:')) return findings.filter((f) => !f.justified && f.rule === key.slice(5) && inChanged(f));
  if (key.startsWith('copies:')) return findings.filter((f) => f.rule === 'RC-02' && f.name === key.slice(7));
  return [];
}

/** The dimensions that belong to ONE FUNCTION, and which of its measurements each one reads. */
export const GROWTH_RULES = { 'RC-04': 'lines', 'RC-01': 'maxDepth' };

/**
 * How much an ALREADY over-the-line function may grow before the check fails (owner ruling
 * 2026-11-29: "allow up to 4 lines"). A replay of the last 40 merges blocked 11 in DC and 5 in CRM
 * under a zero allowance, many for 1-2 lines (117 -> 118, 1123 -> 1125). A gate that stops a milestone
 * for one line teaches agents to cram lines together, which is worse design that measures better.
 * Crossing the line is never allowed (48 -> 51 fails): that is new debt, not creep. Nesting has no
 * allowance, because one level deeper is never a rounding error.
 */
export const GROWTH_ALLOWANCE = { 'RC-04': 4, 'RC-01': 0 };

/**
 * Over-the-line functions this change made bigger — the case a count cannot see (header). PURE.
 *   findings      the current scan's findings
 *   baseFunctions Map(file -> [{ name, lines, maxDepth }]) for each changed file as it was at the base.
 *                 A file absent from the map (new at the base, or unreadable there) is left to the count rule.
 * Returns each grown finding with `was`, its namesake's largest measurement at the base.
 */
export function grownFunctions(findings, baseFunctions) {
  const out = [];
  for (const f of findings) {
    const key = GROWTH_RULES[f.rule];
    if (!key || f.justified || !baseFunctions.has(f.file)) continue;
    const name = (String(f.detail).match(/^(\S+)\(\)/) || [])[1];
    const namesakes = baseFunctions.get(f.file).filter((h) => h.name === name);
    if (!name || namesakes.length === 0) continue; // new, renamed or moved: the count rule's job
    const was = Math.max(...namesakes.map((h) => h[key]));
    const crossed = was <= f.threshold && f.measured > f.threshold;
    if (crossed || f.measured - was > GROWTH_ALLOWANCE[f.rule]) out.push({ ...f, was });
  }
  return out.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}

// =================================================================================================
// Disk + git.
// =================================================================================================

function git(root, args) {
  const r = spawnSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${(r.stderr || '').trim()}`);
  return r.stdout;
}

/**
 * The files to scan, from a git-TRACKED file list: a walk of the directory would also count a
 * developer's untracked scratch files and give a different answer on every machine than in CI.
 *
 * 🔴 `ignoreDirs` MATCHES A TOP-LEVEL FOLDER ONLY. The sensor's own walk skips a folder of that name
 *    at any depth, which in DC hid real app code: `runs` is ignored for the governance archive at the
 *    root, and so `app/api/logistics/runs/…` was never scanned. Build output is never tracked, so
 *    nothing needs a deeper match here.
 */
export function selectSources(tracked, config) {
  const ignore = new Set(config.ignoreDirs || DEFAULT_IGNORE);
  return tracked
    .filter((f) => f && CODE_EXT.test(f))
    .filter((f) => !ignore.has(f.split('/')[0]))
    .filter((f) => !f.startsWith(`${OWN_DIR}/`));
}

/** Scan the repo. CRLF is normalised so Windows and Linux CI count identically. */
export function scanRepo(root, configPath = join(root, DEFAULT_CONFIG)) {
  const config = existsSync(configPath) ? JSON.parse(readFileSync(configPath, 'utf8')) : {};
  const tracked = git(root, ['ls-files', '-z']).split('\0');
  const files = selectSources(tracked, config)
    .filter((f) => existsSync(join(root, f)))
    .map((f) => ({ file: f, text: readFileSync(join(root, f), 'utf8').replace(/\r\n/g, '\n') }));
  const scan = runScan({ files, config });
  return { ...scan, metrics: metricsFrom(scan) };
}

export function readBaseline(path) {
  const raw = JSON.parse(readFileSync(path, 'utf8'));
  return raw.counts ?? {};
}

function writeBaseline(path, counts) {
  mkdirSync(dirname(path), { recursive: true });
  const body = {
    _readme: [
      'The design ratchet\'s line (organization/scripts/design-ratchet.mjs in the estate repo).',
      'CI fails any change that makes one of these counts HIGHER. Lower them with',
      '`node scripts/quality/design-ratchet.mjs --update` after fixing debt; never edit upward by hand.',
      'Raising a count is an owner decision, merged by the owner as admin.',
    ],
    counts: sortKeys(counts),
  };
  writeFileSync(path, `${JSON.stringify(body, null, 2)}\n`, 'utf8');
}

export function changedSince(root, ref) {
  const base = git(root, ['merge-base', ref, 'HEAD']).trim();
  return new Set(git(root, ['diff', '--name-only', base]).split('\n').filter(Boolean));
}

/**
 * Each changed source file's functions as they were at the merge base with `ref` — the other half of
 * `grownFunctions`. A file that did not exist there is simply absent. A base version the sensor could
 * not parse is absent too: comparing against a measurement we do not trust would invent growth.
 */
export function baseFunctionsFor(root, ref, changed) {
  const base = git(root, ['merge-base', ref, 'HEAD']).trim();
  const out = new Map();
  for (const file of changed) {
    if (!CODE_EXT.test(file)) continue;
    const shown = spawnSync('git', ['show', `${base}:${file}`], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    if (shown.status !== 0) continue;
    const { functions, balanced } = scanFunctions(stripNonCode(shown.stdout.replace(/\r\n/g, '\n')).code);
    if (balanced) out.set(file, functions);
  }
  return out;
}

// =================================================================================================
// The three modes, and the report.
// =================================================================================================

/**
 * The check's report. PURE: takes the verdict pieces, returns the text, so the suite pins the words
 * a runner session reads when the gate fails.
 */
export function renderReport({ filesScanned, worse, bounds, gains, waivers, findings, changed, baselineSize, grown = [] }) {
  const out = [`# Design ratchet — ${filesScanned} tracked source file(s) scanned`, ''];
  const gate = GATE_FILES.filter((f) => changed.has(f));
  if (gate.length) {
    out.push(`NOTE — this change edits the gate itself: ${gate.join(', ')}. CI checks it with main's copy; the edit takes effect after merge. Reviewer: judge it.`, '');
  }
  if (worse.length) {
    out.push(`FAIL — ${worse.length} count(s) went UP. This change makes the code base's design worse:`, '');
    for (const w of worse) {
      out.push(`- ${describe(w.key)}: ${w.was} -> ${w.now}   [${w.key}]`);
      for (const f of blameFor(w.key, findings, changed).slice(0, 12)) {
        out.push(`    ${f.file}:${f.line} — ${f.detail} (${f.guidanceId})`);
      }
    }
    out.push('', 'Fix the design (read the GUIDE-* entry for each), or justify a genuine exception with a',
      '`QUALITY-JUSTIFY <id> — <reason>` comment above the code (REFACTORING_GUIDE.md §4).');
  }
  if (grown.length) {
    if (out.length > 2) out.push('');
    out.push(`FAIL — ${grown.length} function(s) over the line got BIGGER in this change (pushed over it, or grown 5+ lines / any deeper). A count cannot see this, so it is checked on its own:`, '');
    for (const g of grown.slice(0, 25)) {
      const unit = g.rule === 'RC-04' ? 'lines' : 'deep';
      out.push(`- ${g.file}:${g.line} — ${String(g.detail).match(/^(\S+\(\))/)?.[1] ?? g.detail} ${g.was} -> ${g.measured} ${unit} (limit ${g.threshold}) (${g.guidanceId})`);
    }
    out.push('', 'Put the new work in its own well-named function instead of growing this one (and do not just cut',
      'it in half: read the GUIDE-* entry). If the size is genuinely right, say why in a',
      '`QUALITY-JUSTIFY <id> — <reason>` comment above the function; the reviewer sees every one.');
  }
  for (const p of bounds) out.push(`FAIL — ${p}`);
  if (gains.length) {
    out.push('', `${gains.length} count(s) went DOWN: ${gains.map((g) => `${g.key} ${g.was}->${g.now}`).join(', ')}.`,
      'Lock the gain in: `node scripts/quality/design-ratchet.mjs --update`, and commit the baseline.');
  }
  if (waivers.length) {
    out.push('', `${waivers.length} QUALITY-JUSTIFY waiver(s) in the files this change touched (not blocking; the reviewer judges them):`);
    for (const f of waivers.slice(0, 25)) out.push(`  ${f.file}:${f.line} — ${f.rule} ${f.detail}`);
  }
  if (!worse.length && !bounds.length && !grown.length) out.push('', `PASS — no count is higher than the baseline (${baselineSize} counts), and no over-the-line function grew.`);
  return out.join('\n');
}

function runInit(root, baselinePath, current) {
  if (existsSync(baselinePath)) {
    console.error(`design-ratchet: ${relative(root, baselinePath)} already exists. --init writes the FIRST baseline only; use --update to lower it.`);
    return 2;
  }
  writeBaseline(baselinePath, current);
  console.log(`design-ratchet: wrote the first baseline (${Object.keys(current).length} counts) to ${relative(root, baselinePath)}.`);
  return 0;
}

function runUpdate(baselinePath, current, committed) {
  const next = lowered(current, committed);
  if (next === null) {
    console.error('design-ratchet: --update refuses to RAISE the line. These are worse than the baseline:');
    for (const w of worsened(current, committed)) console.error(`  ${w.key}: ${w.was} -> ${w.now}`);
    return 1;
  }
  const gains = improved(current, committed);
  writeBaseline(baselinePath, next);
  console.log(gains.length
    ? `design-ratchet: lowered ${gains.length} count(s): ${gains.map((g) => `${g.key} ${g.was}->${g.now}`).join(', ')}.`
    : 'design-ratchet: nothing to lower; the baseline already matches the code.');
  return 0;
}

function runCheck({ root, scan, committed, againstPath, since }) {
  const current = scan.metrics;
  const against = againstPath ? readBaseline(resolve(againstPath)) : committed;
  let changed = new Set();
  let grown = [];
  if (since) {
    try {
      changed = changedSince(root, since);
      grown = grownFunctions(scan.findings.filter((f) => changed.has(f.file)), baseFunctionsFor(root, since, changed));
    } catch (e) { console.error(`design-ratchet: --changed-since ${since} could not be resolved — ${e.message}`); return 2; }
  }
  const worse = worsened(current, against);
  // The bounds only mean something against ANOTHER baseline: with none given, committed IS the line.
  const bounds = againstPath ? outOfBounds(committed, { current, base: against }) : [];
  console.log(renderReport({
    filesScanned: scan.summary.filesScanned,
    worse,
    bounds,
    gains: improved(current, against),
    waivers: scan.findings.filter((f) => f.justified && changed.has(f.file)),
    findings: scan.findings,
    changed,
    baselineSize: Object.keys(against).length,
    grown,
  }));
  return worse.length || bounds.length || grown.length ? 1 : 0;
}

// =================================================================================================
// CLI.
// =================================================================================================

function main(argv) {
  const arg = (name) => { const i = argv.indexOf(name); return i > -1 ? argv[i + 1] : null; };
  const has = (name) => argv.includes(name);
  const root = resolve(arg('--project') ?? '.');
  const baselinePath = resolve(root, arg('--baseline') ?? DEFAULT_BASELINE);

  let scan;
  const configPath = arg('--config') ? resolve(arg('--config')) : join(root, DEFAULT_CONFIG);
  try { scan = scanRepo(root, configPath); }
  catch (e) { console.error(`design-ratchet: the scan could not run — ${e.message}`); return 2; }

  if (has('--init')) return runInit(root, baselinePath, scan.metrics);
  if (!existsSync(baselinePath)) {
    console.error(`design-ratchet: no baseline at ${relative(root, baselinePath)}. Run with --init once to create it.`);
    return 2;
  }
  const committed = readBaseline(baselinePath);
  if (has('--update')) return runUpdate(baselinePath, scan.metrics, committed);
  return runCheck({ root, scan, committed, againstPath: arg('--against'), since: arg('--changed-since') });
}

const invokedDirectly = process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('design-ratchet.mjs');
if (invokedDirectly) process.exit(main(process.argv.slice(2)));
