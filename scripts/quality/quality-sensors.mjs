#!/usr/bin/env node
/**
 * quality-sensors.mjs — the DESIGN sensors, the ones no linter in the estate owns.
 *
 * WHY THIS EXISTS. Every project here already has strong sensors for CORRECTNESS — eslint +
 * sonarjs (cognitive complexity 15), tsc, semgrep, gitleaks, the test tiers, `ci-gate.mjs`. It has
 * none at all for DESIGN. Readable Code Scorecard dimensions 1/2/4/5 and every Centrality dimension
 * are counts with a pass threshold of 0, and nothing has ever counted them: a 2026-08-29 scan of
 * bananaworld-dc found `num()` defined 41 times in FOUR different behaviours (`num("abc")` is 0 in
 * dispatch/repository.ts and NaN in fuel/repository.ts) after twenty-plus milestone gates, and 225
 * files over the 300-line threshold with not one recorded justification. Nobody gamed a metric —
 * there was no metric. Each milestone authored its own criteria list and scored itself green.
 *
 * 🔴 WHAT THIS FILE IS, AND WHAT IT IS NOT. It is a SENSOR: it measures and reports, and every
 * finding carries the `guidanceId` of its `REFACTORING_GUIDE.md` entry so the reasoning travels WITH
 * the diagnosis rather than waiting to be looked up. It is deliberately NOT a gate — it exits 0 with
 * findings unless `--strict` is passed, and no close gate consumes it yet (phase 4). A sensor wired
 * to block before its guidance is in front of the agent is how you teach metric-gaming.
 *
 * HONEST COVERAGE (AX-15/16 — the estate's own rule turned on this file). Nineteen scorecard
 * dimensions exist; this file senses TEN of them and says so out loud. `SENSOR_STATUS` carries a
 * verdict per dimension — `sensed`, `partial`, or `judgment`/`eslint` with the reason — and
 * `--status` prints it. A sensor that quietly covered half its dimensions while reporting "0
 * findings" would read as a clean bill of health it never earned.
 *
 * PARSING, AND ITS ONE HONEST LIMIT. TypeScript, no parser dependency (stdlib-only, like every other
 * script here). `stripNonCode` blanks comments, strings, template literals and regex literals before
 * anything is counted, so a brace in a string cannot move a depth counter. The regex-literal
 * heuristic (a `/` in operand position starts a regex) is the one place this can be wrong — so the
 * scan SELF-CHECKS: if a file does not end at brace depth 0, its structural findings are suppressed
 * and it is reported as `parse-unreliable`. A file we could not read correctly is never reported as
 * clean, which is `ci-gate.mjs`'s rule ("a verdict we could not read is not a pass") applied here.
 *
 * THE JUSTIFICATION VALVE (REFACTORING_GUIDE.md §4). `// QUALITY-JUSTIFY RC-04 — <reason>` above the
 * flagged code clears the finding. Two rules from the guide are mechanised: the id must MATCH the
 * dimension (a justification for RC-05 does not excuse RC-04), and a justification that only restates
 * the threshold is not one — under 8 words of reason is reported as `justification-weak`, not honoured.
 *
 * Usage:
 *   node organization/scripts/quality-sensors.mjs --project <dir> [--changed a.ts b.ts]
 *                                                [--json <out>] [--status] [--strict]
 * Exit: 0 report-only (default) · 1 with `--strict` and unjustified findings · 2 on a usage error.
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// Repo-root-relative, never a hard-coded drive (the GE-EPIC-000-M03 lesson: an absolute path crashed
// everywhere but one machine, including CI).
const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

// =================================================================================================
// The dimension registry — id → threshold + the REFACTORING_GUIDE.md entry that explains it.
// One row per Readable Code / Centrality dimension, INCLUDING the ones no sensor can decide, because
// the honest denominator is 19 and a table that listed only what it measures would hide that.
// =================================================================================================
export const SENSOR_STATUS = {
  'RC-01': { sensed: true, threshold: 3, title: 'Control-flow nesting depth' },
  'RC-02': { sensed: true, threshold: 0, title: 'Divergent duplicate helpers' },
  'RC-03': { sensed: false, why: 'judgment — "does this name communicate purpose" is not countable; Stage 05 owns it', title: 'Names communicate purpose' },
  'RC-04': { sensed: true, threshold: 50, title: 'Function size' },
  'RC-05': { sensed: true, threshold: 300, title: 'File size' },
  'RC-06': { sensed: false, why: 'eslint — @typescript-eslint/no-unused-vars + no-unreachable already fail CI at --max-warnings=0', title: 'Dead code' },
  'RC-07': { sensed: true, threshold: 0, title: 'Commented-out code' },
  'RC-08': { sensed: false, why: 'judgment — "carries business meaning" cannot be decided from the literal alone; a bare-number scan is noise', title: 'Magic values' },
  'RC-09': { sensed: true, threshold: 0, title: 'Wiring-point discipline (QUALITY-DI-001)' },
  'RC-10': { sensed: false, why: 'partial — needs the per-service seam map from TECHNICAL_ARCHITECTURE.md §13; config carries no vendor list yet', title: 'One seam per vendor (QUALITY-DI-002)' },
  'RC-11': { sensed: false, why: 'judgment — deciding a rule is TIME-BOUNDARY is semantic; a bare new Date() scan flags every correct injection site', title: 'Injected clock (QUALITY-DI-003)' },
  'CE-01': { sensed: true, threshold: 0, title: 'Design tokens in components' },
  'CE-02': { sensed: false, why: 'judgment — an inline role comparison is findable, but "should this have gone through the permission module" is not', title: 'Role and permission rules' },
  'CE-03': { sensed: false, why: 'judgment — an inline validator is only a violation if a central schema should own it', title: 'Validation schemas' },
  'CE-04': { sensed: false, why: 'covered indirectly by RC-02 (divergent duplicates); a semantic "same calculation, different code" detector is not in scope', title: 'Business calculations' },
  'CE-05': { sensed: true, threshold: 0, title: 'API clients in components' },
  'CE-06': { sensed: true, threshold: 0, title: 'Swallowed errors' },
  'CE-07': { sensed: false, why: 'judgment — a status literal is only wrong when an enum should own it', title: 'Constants and enumerations' },
  'CE-08': { sensed: true, threshold: 0, title: 'Environment access outside wiring' },
};

/** dimension id → the guide entry that explains it. The join that makes a finding teachable. */
export const guidanceIdFor = (rule) => `GUIDE-${rule}`;

/** The dimensions this file actually decides. */
export const SENSED = Object.keys(SENSOR_STATUS).filter((k) => SENSOR_STATUS[k].sensed);

/** Where the reasoning lives. One definition, so the hook and any other consumer read the same file. */
export const GUIDE_PATH = join(REPO_ROOT, 'teams', 'AI Dev Team 6', '_config', 'governance', 'REFACTORING_GUIDE.md');

/**
 * The two fields of a guide entry worth carrying WITH a finding: what the smell usually means, and
 * the named cheats. PURE (takes the guide text), so the suite needs no disk.
 *
 * 🔴 THE "WHAT NOT TO DO" CLAUSE IS THE PAYLOAD. An agent handed "this function is 80 lines, the
 * limit is 50" cuts it at line 40 and names the halves part1/part2. An agent handed the same number
 * plus "do not split at the midpoint, do not name the pieces after their position, do not raise the
 * threshold" has to engage with the design. Everything else in the entry is context; that clause is
 * the behaviour change, so it is never the field that gets trimmed for length.
 *
 * @returns {{means: string, avoid: string, title: string}|null}
 */
export function guidanceFor(id, guideText) {
  const text = String(guideText ?? '');
  const start = text.indexOf(`## ${guidanceIdFor(id)} —`);
  if (start < 0) return null;
  const after = text.indexOf('\n## ', start + 1);
  const entry = text.slice(start, after < 0 ? text.length : after);
  const field = (label) => {
    const m = entry.match(new RegExp(`\\*\\*${label}[.:]?\\*\\*([\\s\\S]*?)(?=\\n\\s*\\n(?:🔴 )?\\*\\*|\\n---|$)`));
    if (!m) return '';
    // Unwrap the prose but KEEP the bullets on their own lines: several entries carry their cheats as
    // a list, and a list flattened into one paragraph is markedly harder to act on — which matters,
    // because this field is the one the hook injects.
    return m[1].split('\n').map((l) => l.trim()).filter(Boolean).join('\n').replace(/\n(?!- )/g, ' ').trim();
  };
  const title = (entry.match(/^## \S+ — (.+)$/m) || [])[1] || id;
  return { title, means: field('What it usually means'), avoid: field('What NOT to do') };
}

// =================================================================================================
// Lexing. Everything below counts CODE, never prose — a brace in a comment or a string is not a brace.
// =================================================================================================

/**
 * Blank every comment, string, template literal and regex literal, preserving length and newlines so
 * every offset and line number still lines up with the original. Returns { code, comments } where
 * `comments` is the line-indexed comment text (the justification scanner reads it).
 *
 * The regex-literal rule is the heuristic: a `/` is a regex only in OPERAND position, i.e. when the
 * last non-space code character was one of `(,=:[!&|?{};+-*%~^<>` or nothing. Division follows a
 * value, a regex follows an operator. This is the standard lexer shortcut and it is right almost
 * always — `scanFile` verifies the outcome (final depth 0) rather than trusting it.
 */
// QUALITY-JUSTIFY RC-01 — a single-pass lexer: the comment, string, template and regex states nest by nature, and flattening them would hide which state each branch belongs to
// QUALITY-JUSTIFY RC-04 — one job (blank non-code while keeping offsets): splitting it means helpers sharing the cursor and every state flag, which the guide calls hiding the problem
export function stripNonCode(text) {
  const src = String(text ?? '');
  const code = new Array(src.length);
  // 🔴 `comments` IS LINE-ALIGNED WITH THE SOURCE BY CONSTRUCTION — every newline in the file is a
  //    newline here, so `comments.split('\n')[k]` is always source line k+1. It used to be filled
  //    with spaces and given a newline only INSIDE a `/* */` block, so the stream broke lines almost
  //    nowhere: a run of `// …` lines collapsed into one, and so did every stretch of ordinary code.
  //    Both consumers read line numbers off this string — `scanJustifications` and the RC-07 scan —
  //    so both drifted, and a QUALITY-JUSTIFY more than five `//` lines below a header stopped
  //    clearing its finding at all. The valve failed silently, in exactly the files written to house
  //    style, which is the worst possible place for a gate to go quiet.
  const comments = new Array(src.length);
  for (let k = 0; k < src.length; k++) comments[k] = src[k] === '\n' ? '\n' : ' ';
  let i = 0;
  let lastCode = '';
  const OPERAND_BEFORE = new Set(['', '(', ',', '=', ':', '[', '!', '&', '|', '?', '{', '}', ';', '+', '-', '*', '%', '~', '^', '<', '>', 'return']);
  const blank = (from, to, into) => { for (let k = from; k < to; k++) into[k] = src[k] === '\n' ? '\n' : ' '; };

  while (i < src.length) {
    const c = src[i];
    const next = src[i + 1];
    if (c === '/' && next === '/') {
      let j = i; while (j < src.length && src[j] !== '\n') j++;
      blank(i, j, code); for (let k = i; k < j; k++) comments[k] = src[k];
      // The newline at `j` is left alone: the pre-fill above already made it a newline, which is
      // what keeps a run of `// …` lines from collapsing into one.
      i = j; continue;
    }
    if (c === '/' && next === '*') {
      let j = i + 2; while (j < src.length && !(src[j] === '*' && src[j + 1] === '/')) j++;
      j = Math.min(j + 2, src.length);
      blank(i, j, code); for (let k = i; k < j; k++) comments[k] = src[k] === '\n' ? '\n' : src[k];
      i = j; continue;
    }
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1;
      while (j < src.length) {
        if (src[j] === '\\') { j += 2; continue; }
        if (src[j] === c) { j++; break; }
        j++;
      }
      blank(i, j, code); i = j; lastCode = 'x'; continue;
    }
    if (c === '/' && OPERAND_BEFORE.has(lastCode)) {
      let j = i + 1; let closed = false; let inClass = false;
      while (j < src.length && src[j] !== '\n') {
        if (src[j] === '\\') { j += 2; continue; }
        if (src[j] === '[') inClass = true;
        else if (src[j] === ']') inClass = false;
        else if (src[j] === '/' && !inClass) { j++; closed = true; break; }
        j++;
      }
      if (closed) { blank(i, j, code); i = j; lastCode = 'x'; continue; }
    }
    code[i] = c;
    if (!/\s/.test(c)) lastCode = c;
    i++;
  }
  for (let k = 0; k < src.length; k++) if (code[k] === undefined) code[k] = src[k];
  // `literals` = the source with COMMENTS blanked but strings intact. Needed because some dimensions
  // live inside string literals by nature: a hardcoded colour is `"#ff0000"` or a className, so a
  // scan of `code` (strings blanked) could never see one and CE-01 would report zero forever. Caught
  // by the suite, not in production — which is the whole argument for the suite.
  const literals = new Array(src.length);
  for (let k = 0; k < src.length; k++) literals[k] = comments[k] === ' ' ? src[k] : (src[k] === '\n' ? '\n' : ' ');
  return { code: code.join(''), comments: comments.join(''), literals: literals.join('') };
}

const CONTROL_KEYWORD = /\b(if|for|while|switch|try|catch|else|do)\b/;

/**
 * Top-level functions with their line span and CONTROL-FLOW nesting depth.
 *
 * ⚠ Depth counts CONTROL braces only, not every brace. Raw brace depth is the obvious implementation
 * and it is wrong for this dimension: an object literal or a `.map(r => ({...}))` inflates it, so a
 * flat function full of row-mapping reports depth 5 and a genuinely tangled one reports the same.
 * The scorecard says "control-flow nesting", and that is what this counts.
 *
 * 🔴 THE KEYWORD IS LOOKED FOR SINCE THE LAST STATEMENT BOUNDARY, NOT ON THE `{`'s OWN LINE. The
 * first cut tested only the text preceding `{` on its line, so the extremely common
 *
 *     if (
 *       a && b
 *     ) {
 *
 * scored as a NON-control brace — the line reads `) {`. A nesting sensor blind to multi-line
 * conditions under-reports exactly the functions most likely to be over-nested, and it under-reports
 * SILENTLY, which is the failure mode this whole pack exists to stop.
 */
// QUALITY-JUSTIFY RC-04 — one pass over the braces that must track function boundaries and control depth together; separate passes would disagree on where a function ends
export function scanFunctions(codeText) {
  const fns = [];
  let depth = 0;             // total brace depth (function boundaries)
  let control = 0;           // control-flow depth
  let maxControl = 0;
  const stack = [];          // per-open-brace: was it a control brace?
  let cur = null;
  let line = 1;
  let since = '';            // code since the last statement boundary ({ } ;)
  const lines = codeText.split('\n');
  const START = /^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)|^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*(?::[^=]+)?=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*(?::[^=]*)?=>/;

  // Line 1 never follows a '\n', so it is matched before the loop rather than inside it.
  const first = (lines[0] ?? '').match(START);
  if (first) cur = { name: first[1] || first[2], start: 1 };

  for (let i = 0; i < codeText.length; i++) {
    const ch = codeText[i];
    if (ch === '\n') {
      line++;
      if (depth === 0 && !cur) {
        const m = (lines[line - 1] ?? '').match(START);
        if (m) { cur = { name: m[1] || m[2], start: line }; maxControl = 0; }
      }
      since += ' ';
      continue;
    }
    if (ch === '{') {
      const isControl = CONTROL_KEYWORD.test(since);
      stack.push(isControl);
      depth++;
      if (isControl) { control++; if (control > maxControl) maxControl = control; }
      since = '';
      continue;
    }
    if (ch === '}') {
      const wasControl = stack.pop();
      depth = Math.max(0, depth - 1);
      if (wasControl) control = Math.max(0, control - 1);
      since = '';
      if (cur && depth === 0) {
        cur.end = line;
        cur.lines = cur.end - cur.start + 1;
        cur.maxDepth = maxControl;
        fns.push(cur);
        cur = null;
      }
      continue;
    }
    if (ch === ';') { since = ''; continue; }
    since += ch;
  }
  return { functions: fns, balanced: depth === 0 };
}

// =================================================================================================
// The justification valve — REFACTORING_GUIDE.md §4.
// =================================================================================================

/** `QUALITY-JUSTIFY <RULE> — <reason>` records, by line. Reason word-count is kept: §4 rule 2 says a
 *  justification that merely restates the threshold is not one. */
export function scanJustifications(commentText) {
  const out = [];
  // /\r?\n/ (2026-12-01): a CRLF line kept its \r, so `(.*)$` never matched and every justification in a
  // Windows-checked-out file was ignored. scanFile() also normalises; this guards direct callers.
  commentText.split(/\r?\n/).forEach((line, idx) => {
    const m = line.match(/QUALITY-JUSTIFY\s+((?:RC|CE)-\d{2})\s*[—:-]+\s*(.*)$/);
    if (m) out.push({ rule: m[1], line: idx + 1, reason: m[2].trim(), words: m[2].trim().split(/\s+/).filter(Boolean).length });
  });
  return out;
}

const MIN_JUSTIFICATION_WORDS = 8;

/** The justification governing `line` for `rule`: the nearest matching record in the 6 lines above. */
function justificationFor(justifications, rule, line) {
  return justifications
    .filter((j) => j.rule === rule && j.line <= line && line - j.line <= 6)
    .sort((a, b) => b.line - a.line)[0] ?? null;
}

// =================================================================================================
// Per-file scan.
// =================================================================================================

const finding = (rule, file, line, measured, detail, extra = {}) => ({
  rule,
  guidanceId: guidanceIdFor(rule),
  file,
  line,
  measured,
  threshold: SENSOR_STATUS[rule].threshold,
  detail,
  ...extra,
});

// `**` matches any depth, `*` matches one path segment. Two-step, because expanding `*` first would
// eat both stars: `**` is parked under a sentinel token, single `*` is expanded, then restored.
// 🔴 `**/` MATCHES ZERO DIRECTORIES TOO. `**/*.config.ts` must match root-level `next.config.ts`, not
// only `a/b/next.config.ts`. Compiling `**/` to `.*/` (the obvious reading) silently excluded every
// root-level file, which is how five config files at the repo root were reported as centrality
// violations while the config that was supposed to exempt them looked correct.
const DEEP_SLASH = '<<globstarslash>>';
const DEEP = '<<globstar>>';
const globToRe = (g) => new RegExp(
  '^' + String(g)
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .split('**/').join(DEEP_SLASH)
    .split('**').join(DEEP)
    .replace(/\*/g, '[^/]*')
    .split(DEEP_SLASH).join('(?:.*/)?')
    .split(DEEP).join('.*') + '$');
const matchesAny = (rel, globs) => (globs || []).some((g) => globToRe(g).test(rel));

/**
 * One file, every path-independent dimension plus the configured path-dependent ones.
 *
 * A rule whose config is absent is reported as `not-configured` on the run summary and produces NO
 * findings — never a silent pass. Guessing which folder is a "component" or a "wiring module" is how
 * a sensor reports zero because it looked nowhere.
 */
export function scanFile({ file, text: raw, config = {} }) {
  // ONE line-ending form for everything below (2026-12-01). A Windows checkout (core.autocrlf) hands every
  // file over with CRLF; the trailing \r hid every QUALITY-JUSTIFY from scanJustifications and made the habit
  // push gate report already-justified findings. Normalising here covers every caller (CLI, runScan,
  // design-ratchet) and keeps line numbers identical — a \r\n pair is one line either way.
  const text = String(raw ?? '').replace(/\r\n?/g, '\n');
  const findings = [];
  const notes = [];
  const { code, comments, literals } = stripNonCode(text);
  const lines = text.split('\n');
  const justifications = scanJustifications(comments);
  const isTest = /\.(test|spec)\.[tj]sx?$/.test(file) || /(^|\/)tests?\//.test(file);

  // ---- RC-05 file size ---------------------------------------------------------------------------
  if (lines.length > SENSOR_STATUS['RC-05'].threshold && !isTest) {
    const j = justificationFor(justifications, 'RC-05', Math.min(40, lines.length));
    findings.push(finding('RC-05', file, 1, lines.length, `${lines.length} lines`, verdictOf(j)));
  }

  // ---- RC-04 function size + RC-01 nesting -------------------------------------------------------
  const { functions, balanced } = scanFunctions(code);
  if (!balanced) {
    notes.push({ file, note: 'parse-unreliable — brace depth did not return to 0; structural findings suppressed for this file' });
  } else if (!isTest) {
    for (const fn of functions) {
      if (fn.lines > SENSOR_STATUS['RC-04'].threshold) {
        const j = justificationFor(justifications, 'RC-04', fn.start);
        findings.push(finding('RC-04', file, fn.start, fn.lines, `${fn.name}() is ${fn.lines} lines`, verdictOf(j)));
      }
      if (fn.maxDepth > SENSOR_STATUS['RC-01'].threshold) {
        const j = justificationFor(justifications, 'RC-01', fn.start);
        findings.push(finding('RC-01', file, fn.start, fn.maxDepth, `${fn.name}() nests control flow ${fn.maxDepth} deep`, verdictOf(j)));
      }
    }
  }

  // ---- RC-07 commented-out code ------------------------------------------------------------------
  // A comment line is CODE, not prose, when it ends in a code terminator or opens a block. Three or
  // more consecutive such lines is the signal; one is a disabled line somebody explained.
  //
  // 🔴 A BULLETED LIST IS PROSE, however it ends. House style documents behaviour as `//   - …`
  //    lists, and those items end in a semicolon as often as not:
  //        //   - reference uniqueness per DC (repository pre-check + UNIQUE backstop);
  //    which ends in `;` and does not start with a capital, so it read as code. The capital-letter
  //    guard beside it exists for exactly this reason — a prose sentence — and a list marker is the
  //    same signal wearing different punctuation. No statement form begins `- ` or `1. `.
  //
  //    The marker set is the one this estate's comments actually use (`-`, `*`, `•`, `·`, an en or
  //    em dash, and `1.` / `1)` numbering), not a guess at every bullet in Unicode.
  //
  //    This surfaced only when the `//` newline fix above let each comment line be seen separately
  //    for the first time; before that a whole header collapsed into one line and never matched.
  //    The mis-detection was always here, masked by a second defect.
  let run = [];
  comments.split('\n').forEach((raw, idx) => {
    const c = raw.replace(/^\s*(\/\/|\/\*|\*)\s?/, '').trim();
    const looksCode = c.length > 0 && /[;{}]$/.test(c)
      && !/^[A-Z\u{1F300}-\u{1FAFF}]/u.test(c)
      && !/^([-*•·–—]|\d+[.)])\s/.test(c);
    if (looksCode) run.push(idx + 1);
    else { if (run.length >= 3) findings.push(finding('RC-07', file, run[0], run.length, `${run.length} consecutive commented-out code lines`)); run = []; }
  });
  if (run.length >= 3) findings.push(finding('RC-07', file, run[0], run.length, `${run.length} consecutive commented-out code lines`));

  // ---- CE-06 swallowed errors --------------------------------------------------------------------
  // An empty catch, or one whose body is only a return of null/undefined with no comment, is the
  // "system reports success for work it did not do" case the guide calls the worst version.
  const catchRe = /catch\s*(?:\([^)]*\))?\s*\{([^{}]*)\}/g;
  let m;
  while ((m = catchRe.exec(code)) !== null) {
    const body = m[1].trim();
    if (body !== '') continue;
    const line = code.slice(0, m.index).split('\n').length;
    const explained = /\S/.test((comments.split('\n')[line - 1] ?? '')) || /\S/.test((comments.split('\n')[line] ?? ''));
    if (!explained) findings.push(finding('CE-06', file, line, 1, 'empty catch block with no explanation'));
  }

  // ---- path-dependent dimensions -----------------------------------------------------------------
  // 🔴 A TEST IS NOT PRODUCTION CODE ON THESE DIMENSIONS. A test reading `process.env` or building a
  // client is the test doing its job — the centrality rules govern where the SHIPPED system reads its
  // configuration. The first run against bananaworld-dc reported 322 CE-08 violations of which 279
  // were in `tests/`; a sensor whose loudest signal is its own false positives is one nobody reads.
  const isComponent = !isTest && config.componentGlobs ? matchesAny(file, config.componentGlobs) : null;
  const isWiring = !isTest && config.wiringGlobs ? matchesAny(file, config.wiringGlobs) : null;

  if (isComponent === true) {
    lineHits(code, /\b(?:fetch|axios(?:\.\w+)?)\s*\(/g).forEach((h) =>
      findings.push(finding('CE-05', file, h.line, 1, `direct ${h.text.trim()} in a component`)));
    // `literals`, not `code` — a colour is a string by nature, and `code` has strings blanked.
    lineHits(literals, /#[0-9a-fA-F]{3,8}\b/g).forEach((h) =>
      findings.push(finding('CE-01', file, h.line, 1, `hardcoded colour ${h.text} in a component`)));
  }
  if (isWiring === false) {
    lineHits(code, /process\.env\b/g).forEach((h) =>
      findings.push(finding('CE-08', file, h.line, 1, 'process.env read outside a wiring module')));
    lineHits(code, /\bnew\s+Pool\s*\(|\bcreateClient\s*\(/g).forEach((h) =>
      findings.push(finding('RC-09', file, h.line, 1, `outside-world client constructed here (${h.text.trim()})`)));
  }

  return { findings, notes };
}

function lineHits(code, re) {
  const out = [];
  let m;
  const rx = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
  while ((m = rx.exec(code)) !== null) out.push({ line: code.slice(0, m.index).split('\n').length, text: m[0] });
  return out;
}

/** A justification clears a finding only if it is a real one (guide §4 rule 2). */
function verdictOf(j) {
  if (!j) return {};
  if (j.words < MIN_JUSTIFICATION_WORDS) return { justification: j.reason, justified: false, weak: true };
  return { justification: j.reason, justified: true };
}

// =================================================================================================
// RC-02 — the cross-file dimension. This is the one that found num() x41.
// =================================================================================================

/**
 * Token-overlap similarity (Dice) of two normalised bodies. 1 = identical token multiset.
 */
export function similarity(a, b) {
  const tok = (s) => String(s).toLowerCase().match(/[a-z_$][\w$]*|[^\sa-z_$]/gi) || [];
  const A = tok(a), B = tok(b);
  if (!A.length || !B.length) return 0;
  const count = (xs) => xs.reduce((m, t) => m.set(t, (m.get(t) || 0) + 1), new Map());
  const ca = count(A), cb = count(B);
  let shared = 0;
  for (const [t, n] of ca) shared += Math.min(n, cb.get(t) || 0);
  return (2 * shared) / (A.length + B.length);
}

/** Two bodies are the SAME HELPER when their token overlap clears this. Tuned against the live tree:
 *  it keeps num/parseError/getJson/nullableNum (real copied helpers) and drops save/submit/handler
 *  (unrelated functions that merely share a common verb). */
export const SAME_HELPER_SIMILARITY = 0.6;

/**
 * Same identifier, defined in more than one file, from the SAME original body.
 *
 * 🔴 A SHARED NAME IS NOT DUPLICATION. The first cut reported any identifier defined in ≥2 files with
 * ≥2 distinct bodies, and on the live tree that produced `save() is defined in 16 files in 16
 * different behaviours` — sixteen unrelated form handlers that happen to be called `save`. That is
 * noise, and noise is how a sensor gets muted: it buries `num()`, which is the real finding, under
 * two hundred that are not. So a group is only duplication when at least one PAIR of its bodies is
 * similar enough to be the same helper (`SAME_HELPER_SIMILARITY`) — a copy, or a copy that drifted.
 *
 * Copies that AGREE are a maintenance cost. Copies that DISAGREE are already a defect: the same call
 * gives different answers depending on which file it was written in, and no test in either file can
 * see it. Both are reported; the divergent ones are marked, because that is what an owner triages on.
 */
/**
 * Identifiers the FRAMEWORK names, not the author. Two route files both exporting `POST` are not a
 * copied helper — the name is a contract with the router, and every project has dozens. Left in, they
 * took the top four rows of the Blocking Items list on the first real scorecard run (`GET()` "copied
 * into 53 files") and pushed the genuine findings below the fold. Extend per project with
 * `duplicateIgnoreNames` in the config, never by loosening the identical-pair proof.
 */
export const FRAMEWORK_NAMES = new Set([
  'GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS',
  'default', 'middleware', 'generateMetadata', 'generateStaticParams', 'generateViewport',
]);

export function scanDuplicates(files, { ignoreNames = [] } = {}) {
  const ignore = new Set([...FRAMEWORK_NAMES, ...ignoreNames]);
  const defs = new Map(); // name → [{file, line, body}]
  const DEF = /^\s*(?:export\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*(?:<[^>]*>)?\s*\(/;
  for (const { file, text } of files) {
    if (/\.(test|spec)\.[tj]sx?$/.test(file)) continue;
    const { code } = stripNonCode(text);
    const lines = code.split('\n');
    lines.forEach((line, idx) => {
      const m = line.match(DEF);
      if (!m || ignore.has(m[1])) return;
      let depth = 0, started = false, body = [];
      for (let k = idx; k < lines.length && k < idx + 60; k++) {
        for (const ch of lines[k]) {
          if (ch === '{') { depth++; started = true; }
          else if (ch === '}') depth--;
        }
        body.push(lines[k]);
        if (started && depth <= 0) break;
      }
      const norm = body.join(' ').replace(/\s+/g, ' ').trim();
      if (!defs.has(m[1])) defs.set(m[1], []);
      defs.get(m[1]).push({ file, line: idx + 1, body: norm });
    });
  }
  const findings = [];
  for (const [name, sites] of defs) {
    if (new Set(sites.map((s) => s.file)).size < 2) continue;

    // 🔴 PROOF OF COPYING IS AN IDENTICAL PAIR, NOT A FAMILY RESEMBLANCE. Requiring only "similar
    // enough" still reported `save()` across 16 component files — sixteen form handlers that share a
    // try/setBusy/await shape and nothing else. Two byte-identical bodies cannot happen by
    // convergence; somebody copied. That pair is the evidence, and the drifted variants around it are
    // what the finding is FOR (`num()`: 34 identical copies + 4 that drifted away from them).
    const bodyCounts = sites.reduce((m, s) => m.set(s.body, (m.get(s.body) || 0) + 1), new Map());
    const copiedBodies = [...bodyCounts.keys()].filter((body) =>
      new Set(sites.filter((s) => s.body === body).map((s) => s.file)).size > 1);
    if (copiedBodies.length === 0) continue;

    // The group is EVERY proven copy plus every variant close enough to have come from one of them.
    // 🔴 EVERY, NOT THE FIRST FOUND. Taking the first proven body made the count depend on the order
    //    files were read: a name with two copied clusters reported one or the other (`Field` read 9
    //    or 6), and two decoy files holding a second identical pair could shrink `errorResponse` from
    //    33 to 2. design-ratchet.mjs gates on this number, so it must be order-free. Sites keep file
    //    order, sorted, so the reported first site is stable too.
    const kin = sites
      .filter((s) => copiedBodies.some((body) => s.body === body || similarity(s.body, body) >= SAME_HELPER_SIMILARITY))
      .sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
    const files = new Set(kin.map((s) => s.file));
    if (files.size < 2) continue;

    const bodies = new Set(kin.map((s) => s.body));
    findings.push({
      rule: 'RC-02',
      guidanceId: guidanceIdFor('RC-02'),
      // The helper's own name, as data: design-ratchet.mjs keys its copy count on it.
      name,
      file: kin[0].file,
      line: kin[0].line,
      measured: files.size,
      threshold: 0,
      divergent: bodies.size > 1,
      detail: bodies.size > 1
        ? `${name}() is copied into ${files.size} files in ${bodies.size} DIFFERENT behaviours — the same call returns different answers depending on the file`
        : `${name}() is copied identically into ${files.size} files`,
      sites: kin.map((s) => `${s.file}:${s.line}`),
    });
  }
  return findings.sort((a, b) => (Number(b.divergent) - Number(a.divergent)) || (b.measured - a.measured));
}

// =================================================================================================
// Run.
// =================================================================================================

export const DEFAULT_IGNORE = ['node_modules', '.next', 'dist', 'build', 'coverage', '.git', '.turbo', 'playwright-report', 'out'];
export const CODE_EXT = /\.(ts|tsx|js|jsx|mjs)$/;

export function collectFiles(root, ignore = DEFAULT_IGNORE) {
  const out = [];
  const walk = (dir) => {
    let entries;
    try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (ignore.includes(e.name)) continue;
      const full = join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (CODE_EXT.test(e.name)) out.push(full);
    }
  };
  walk(root);
  return out;
}

/**
 * The whole run, seam-injected so the suite drives it with synthetic files and no disk.
 * @returns {{findings, notes, summary, unconfigured}}
 */
export function runScan({ files, config = {}, read }) {
  const loaded = files.map((f) => ({ file: typeof f === 'string' ? f : f.file, text: typeof f === 'string' ? read(f) : f.text }));
  const findings = [];
  const notes = [];
  for (const f of loaded) {
    const r = scanFile({ file: f.file, text: f.text, config });
    findings.push(...r.findings);
    notes.push(...r.notes);
  }
  findings.push(...scanDuplicates(loaded, { ignoreNames: config.duplicateIgnoreNames }));

  const unconfigured = [];
  if (!config.componentGlobs) unconfigured.push('CE-01, CE-05 — no `componentGlobs` in config; component dimensions NOT scanned');
  if (!config.wiringGlobs) unconfigured.push('CE-08, RC-09 — no `wiringGlobs` in config; wiring dimensions NOT scanned');

  const open = findings.filter((f) => !f.justified);
  const summary = {
    filesScanned: loaded.length,
    findings: findings.length,
    open: open.length,
    justified: findings.length - open.length,
    weakJustifications: findings.filter((f) => f.weak).length,
    byRule: Object.fromEntries(SENSED.map((r) => [r, open.filter((f) => f.rule === r).length])),
  };
  return { findings, notes, summary, unconfigured };
}

// =================================================================================================
// Scorecard filling (guidance pack phase 3b) — the reason the sensor exists.
//
// 🔴 THE TEMPLATE IS FILLED, NOT REWRITTEN (MWP Rule 9, artifact mechanics). Every milestone before
// this authored its OWN criteria list — "Names say what the thing is", "The diff is proportionate" —
// and scored itself green against it, because the contract's inputs were dead pointers into an empty
// folder. The scorecard's eleven mechanical dimensions were never counted by anyone. So this mode
// takes the REAL scorecard, keeps every row and every threshold byte-identical, and fills only the
// two empty columns the form leaves for an answer.
//
// A SECOND MODE OF THIS SCRIPT, NOT A SECOND SCRIPT (the create-project.mjs precedent + the Stage 05
// simplification gate): a `fill-scorecard.mjs` whose only caller is this file earns nothing.
// =================================================================================================

/** output name → { template, prefix, dimensions }. The numbering is 1:1 with the scorecards. */
export const SCORECARDS = {
  'readable-code-scorecard.md': { template: '08_READABLE_CODE_SCORECARD.md', prefix: 'RC', dimensions: 11 },
  'centrality-scorecard.md': { template: '09_CENTRALITY_SCORECARD.md', prefix: 'CE', dimensions: 8 },
};

const pad2 = (n) => String(n).padStart(2, '0');

/**
 * Fill one scorecard template from a finished scan. PURE — no disk, no clock.
 *
 * 🔴 THE MACHINE MAY NEVER WRITE **PASS**. A scorecard has rows this sensor cannot decide (nine of
 * nineteen, named in `SENSOR_STATUS`), so a green verdict from the tool alone would be exactly the
 * self-awarded PASS this whole pack was built to stop — with a machine's authority behind it. The
 * status this returns is therefore one of:
 *   BLOCKED    — a sensed dimension failed. Final; the session cannot argue it away, only fix it.
 *   INCOMPLETE — every sensed dimension passed and judgment rows are still open. The session fills
 *                those rows and only then may the overall status become PASS.
 * PASS is reachable only when a scorecard's dimensions are ALL sensed, which none is today.
 */
export function fillScorecard({ template, prefix, dimensions, findings, meta = {} }) {
  // ⚠ NORMALISE THE LINE ENDINGS FIRST, RESTORE THEM LAST. The scorecard templates are CRLF, and a
  // multi-line pattern written with `\n` matches NOTHING against `\r\n` — silently, so the section
  // simply comes out unfilled and looks like a template nobody touched. The Stage 05 contracts hit
  // exactly this in phase 1; it is a two-line fix and a whole class of invisible failure.
  const crlf = String(template).includes('\r\n');
  const source = crlf ? String(template).replace(/\r\n/g, '\n') : String(template);

  const open = findings.filter((f) => !f.justified);
  const rows = [];
  let blocked = 0;
  let passing = 0;
  let judgment = 0;

  const lines = source.split('\n').map((line) => {
    const m = line.match(/^\|\s*(\d+)\s*\|/);
    if (!m) return line;
    const n = Number(m[1]);
    if (n < 1 || n > dimensions) return line;
    const id = `${prefix}-${pad2(n)}`;
    const status = SENSOR_STATUS[id];
    const cells = line.split('|');
    if (cells.length < 8) return line; // not the checks table
    const hits = open.filter((f) => f.rule === id);

    let actual;
    let verdict;
    if (status && status.sensed) {
      actual = String(hits.length);
      if (hits.length === 0) { verdict = 'PASS'; passing++; }
      else { verdict = '**BLOCKED**'; blocked++; }
      rows.push({ id, sensed: true, count: hits.length, hits });
    } else {
      actual = '—';
      verdict = `JUDGMENT · \`${guidanceIdFor(id)}\``;
      judgment++;
      rows.push({ id, sensed: false, why: status ? status.why : 'unknown dimension' });
    }
    cells[cells.length - 3] = ` ${actual} `;
    cells[cells.length - 2] = ` ${verdict} `;
    return cells.join('|');
  });

  let text = lines.join('\n');
  const overall = blocked > 0 ? 'BLOCKED' : (judgment > 0 ? 'INCOMPLETE' : 'PASS');

  // Result block — the template's own placeholders, filled.
  text = text
    .replace(/\| Dimensions passing \| \[X\] of (\d+) \|/, `| Dimensions passing | ${passing} of $1 machine-decided; ${judgment} awaiting judgment |`)
    .replace(/\| Dimensions blocked \| \[Y\] \|/, `| Dimensions blocked | ${blocked} |`)
    .replace(/\| \*\*Status\*\* \| \*\*PASS \/ BLOCKED\*\* \|/, `| **Status** | **${overall}** |`);

  for (const [k, v] of Object.entries(meta)) {
    text = text.replace(new RegExp(`\\[${k}\\]`, 'g'), () => v);
  }

  // Blocking Items — the findings themselves, each carrying its guide entry. NO SILENT CAP: if the
  // list is trimmed the line says by how much, because a truncated list reads as a complete one.
  const CAP = 20;
  const blockingBody = blocked === 0
    ? 'None from the machine-decided dimensions. The judgment dimensions above are still owed an answer.'
    : rows.filter((r) => r.sensed && r.count > 0).map((r) => {
      const shown = r.hits.slice(0, CAP);
      const head = `**${r.id} — ${SENSOR_STATUS[r.id].title}: ${r.count} item(s).** Read \`${guidanceIdFor(r.id)}\` in \`REFACTORING_GUIDE.md\` BEFORE proposing a fix — its "what NOT to do" clause is the point.`;
      const list = shown.map((f) => `- \`${f.file}:${f.line}\` — ${f.detail}`).join('\n');
      const more = r.count > CAP ? `\n- …and ${r.count - CAP} more (full list in the sensor's \`--json\` output; this table is trimmed, the count above is not).` : '';
      return `${head}\n\n${list}${more}`;
    }).join('\n\n');

  text = text.replace(
    /## Blocking Items\n\nFor each failing dimension, list the specific items that triggered the failure\.\n\nIf none: "None\."/,
    `## Blocking Items\n\n${blockingBody}`,
  );

  const banner = [
    '> 🔴 **MACHINE-FILLED — the template is filled, never rewritten (MWP Rule 9).** The `Actual` and',
    '> `Status` cells of the machine-decided rows were produced by `organization/scripts/quality-sensors.mjs`',
    '> and must not be edited by hand; a disagreement with a count is a bug in the sensor, and it gets',
    '> fixed there. The rows marked **JUDGMENT** are NOT decided and are the session\'s to answer — with',
    // The verdict lives in ONE place: the Result table's **Status** row. The banner used to restate it
    // ("Overall status is **INCOMPLETE**"), and sessions that answered every judgment row updated the
    // Status row but not the banner: bananaworld-ph EPIC-009 M-01, M-03 and M-04 each lost a CI round
    // to the project's scorecard-verdicts test finding the two disagreeing. Stated once, it cannot.
    '> the finding, not with a fresh criterion of its own. The one verdict is the **Status** row of the Result table' +
    (overall === 'INCOMPLETE' ? ': it stays INCOMPLETE until every judgment row carries a verdict, then the session sets it to PASS or BLOCKED there, and nowhere else.' : '.'),
    '',
  ].join('\n');
  text = text.replace(/^(# .*\n)/, `$1\n${banner}`);

  return { text: crlf ? text.replace(/\n/g, '\r\n') : text, overall, passing, blocked, judgment, rows };
}

// -------------------------------------------------------------------------------------------------
// CLI
// -------------------------------------------------------------------------------------------------
function renderStatus() {
  const rows = Object.entries(SENSOR_STATUS).map(([id, s]) =>
    `| ${id} | ${s.title} | ${s.sensed ? `**sensed** (threshold ${s.threshold})` : `not sensed — ${s.why}`} |`);
  return ['| Dimension | Title | Sensor status |', '|---|---|---|', ...rows,
    '', `**${SENSED.length} of ${Object.keys(SENSOR_STATUS).length} dimensions are mechanically sensed.** The rest stay with Stage 05's judgment or an existing linter, named above.`].join('\n');
}

/**
 * The paths named by `--changed`, accepting BOTH separators.
 *
 * WHY THIS IS NOT A ONE-TOKEN READ (CR-DC-132 review, F1). The flag was documented comma-separated
 * and read with a single-token `arg()`, then split on commas. Every generated evidence script passes
 * a SPACE-separated list, because that is what `git diff --name-only` emits — so the scan took the
 * first path and dropped the rest without a word. CR-DC-132's Stage 05 scorecards were computed over
 * ONE of its 58 changed files and reported PASS on that basis.
 *
 * 🔴 A SCAN THAT QUIETLY NARROWS ITS OWN SCOPE IS WORSE THAN NO SCAN. It produces a green verdict
 *    that reads exactly like a real one, and the gate it feeds is then measuring nothing. That is the
 *    same rule `ci-gate.mjs` states as "a verdict we could not read is not a pass", applied to scope
 *    rather than to outcome — which is why the caller is told what was skipped (main), not just what
 *    was scanned.
 *
 * Returns `null` when the flag is absent (⇒ scan the whole tree), otherwise the list — possibly
 * empty, which main() treats as a usage error rather than as "scan everything".
 */
export function changedArgPaths(argv) {
  const i = argv.indexOf('--changed');
  if (i === -1) return null;
  const out = [];
  // Consume every token up to the next flag: `--changed a.ts b.ts --json out` takes a.ts and b.ts.
  for (let k = i + 1; k < argv.length && !String(argv[k]).startsWith('--'); k++) {
    for (const part of String(argv[k]).split(',')) {
      const p = part.trim();
      if (p) out.push(p);
    }
  }
  return out;
}

const USAGE = [
  'usage: quality-sensors.mjs --project <dir> [options]',
  '  --config <file>       per-project config (default <project>/quality-sensors.json)',
  '  --changed a.ts b.ts   scan only these files (space- OR comma-separated; the Stage 05 scope)',
  '  --json <file>         write the full findings as JSON',
  '  --scorecard <dir>     FILL the Stage 05 scorecards into <dir> (readable-code + centrality)',
  '  --templates <dir>     scorecard templates (default: AI Dev Team 6 _config/scorecards)',
  '  --epic/--milestone/--date/--name   header values stamped into the filled scorecards',
  '  --status              print which dimensions are sensed and which are not, and why',
  '  --strict              exit 1 when there are open findings (nothing wires this yet)',
].join('\n');

/** The per-project config at `configPath` ({} when there is none). → { config } | { error } */
function loadConfig(configPath) {
  if (!existsSync(configPath)) return { config: {} };
  try { return { config: JSON.parse(readFileSync(configPath, 'utf8')) }; }
  catch (e) { return { error: `config unreadable (${configPath}): ${e.message}` }; }
}

/**
 * Which files this run scans. A requested path that cannot be read is REPORTED, never dropped in
 * silence. A changed-files list legitimately contains deletions and renames, so this is not an error —
 * but the difference between "58 requested" and "57 scanned" has to reach the reader, because that gap
 * is exactly the defect this flag shipped with.
 *
 * A requested path that is not CODE is also reported, never scanned. Every sensed dimension is a code
 * measure (nesting, function and file length, duplicate helpers), and the whole-tree walk has always
 * kept to CODE_EXT — but --changed took whatever it was handed, so a Stage 05 run fed
 * `git diff --name-only` measured a milestone's decision log as a 310-line "file" and BLOCKED RC-05 on a
 * markdown ledger (xero-app-engine EPIC-001-M-01, 2026-09-29). The two scopes must mean the same thing:
 * code only.
 */
function resolveScanFiles(root, requested, config) {
  const skipped = [];
  const notCode = [];
  const absFiles = [];
  if (!requested) return { absFiles: collectFiles(root, config.ignoreDirs || DEFAULT_IGNORE), skipped, notCode };
  for (const raw of requested) {
    const abs = resolve(root, raw);
    if (!CODE_EXT.test(abs)) notCode.push(raw);
    else if (existsSync(abs) && statSync(abs).isFile()) absFiles.push(abs);
    else skipped.push(raw);
  }
  return { absFiles, skipped, notCode };
}

/** --scorecard: fill the two Stage 05 forms into `outDir`. → null on success, or the usage error to print. */
function writeScorecards({ outDir, templatesDir, findings, meta }) {
  if (!existsSync(templatesDir)) return `no scorecard templates at ${templatesDir} — pass --templates <dir> (a team's _config/scorecards)`;
  if (!existsSync(outDir)) return `no such output directory: ${outDir}`;
  for (const [outName, sc] of Object.entries(SCORECARDS)) {
    const tpl = join(templatesDir, sc.template);
    if (!existsSync(tpl)) return `missing template ${tpl}`;
    const filled = fillScorecard({
      template: readFileSync(tpl, 'utf8'), prefix: sc.prefix, dimensions: sc.dimensions, findings, meta,
    });
    writeFileSync(join(outDir, outName), filled.text, 'utf8');
    console.log(`wrote ${join(outDir, outName)} — ${filled.overall} (${filled.passing} machine-PASS, ${filled.blocked} blocked, ${filled.judgment} awaiting judgment)`);
  }
  return null;
}

/** The markdown report on stdout: scope warnings, the per-dimension table, then the worst findings. */
function printReport({ label, requested, skipped, notCode, unconfigured, notes, summary, findings }) {
  console.log(`# Quality sensors — ${label}\n`);
  console.log(`Scanned **${summary.filesScanned}** file(s)${requested ? ` of **${requested.length}** requested` : ''}. **${summary.open}** open finding(s), ${summary.justified} justified, ${summary.weakJustifications} weak justification(s).\n`);
  if (skipped.length) {
    console.log(`- [!] **${skipped.length} requested path(s) could not be read and were NOT scanned** (deleted, renamed or mistyped): ${skipped.map((s) => `\`${s}\``).join(', ')}\n`);
  }
  if (notCode.length) {
    console.log(`- [~] ${notCode.length} requested path(s) are not code and were not measured (the sensors measure code only): ${notCode.map((s) => `\`${s}\``).join(', ')}\n`);
  }
  for (const u of unconfigured) console.log(`- [~] ${u}`);
  for (const n of notes) console.log(`- [~] ${n.file}: ${n.note}`);
  if (unconfigured.length || notes.length) console.log('');

  console.log('| Dimension | Open |\n|---|---|');
  for (const [r, n] of Object.entries(summary.byRule)) console.log(`| ${r} ${SENSOR_STATUS[r].title} | ${n} |`);

  // Divergent duplicates first — a helper that answers differently per file is a live hazard, and a
  // long tail of oversized files must not push it off the report.
  const RANK = { 'RC-02': 0, 'CE-06': 1, 'RC-01': 2, 'RC-09': 3, 'CE-08': 4, 'CE-05': 5, 'CE-01': 6, 'RC-07': 7, 'RC-04': 8, 'RC-05': 9 };
  const worst = findings.filter((f) => !f.justified)
    .sort((a, b) => (Number(Boolean(b.divergent)) - Number(Boolean(a.divergent)))
      || (RANK[a.rule] - RANK[b.rule])
      || (b.measured - a.measured))
    .slice(0, 25);
  if (worst.length) {
    console.log('\n## Top findings (guidance id travels with the finding)\n');
    console.log('| Dimension | Guide | Where | Measured | Detail |\n|---|---|---|---|---|');
    for (const f of worst) console.log(`| ${f.rule} | \`${f.guidanceId}\` | ${f.file}:${f.line} | ${f.measured} | ${f.detail} |`);
  }
  console.log(`\n${summary.open === 0 ? 'CLEAN — no open findings on the sensed dimensions.' : `${summary.open} open finding(s). Read the \`GUIDE-*\` entry before changing anything: the guide's anti-gaming clause is the point.`}`);
}

/** The CLI: read the arguments, scan, write what was asked for, report. (Split 2026-12-01 — RC-04.) */
function main(argv) {
  const arg = (name, dflt = null) => { const i = argv.indexOf(name); return i > -1 ? argv[i + 1] : dflt; };
  const has = (name) => argv.includes(name);

  if (has('--status')) { console.log(renderStatus()); return 0; }

  const project = arg('--project');
  if (!project) { console.error(USAGE); return 2; }
  const root = resolve(project);
  if (!existsSync(root)) { console.error(`no such project directory: ${root}`); return 2; }

  const { config, error } = loadConfig(arg('--config', join(root, 'quality-sensors.json')));
  if (error) { console.error(error); return 2; }

  const requested = changedArgPaths(argv);
  if (requested && requested.length === 0) {
    console.error('--changed was given no paths. Name the changed files (space- or comma-separated), or drop the flag to scan the whole project.');
    return 2;
  }
  const { absFiles, skipped, notCode } = resolveScanFiles(root, requested, config);

  const rel = (f) => relative(root, f).split(sep).join('/');
  const files = absFiles.map((f) => ({ file: rel(f), text: readFileSync(f, 'utf8') }));
  const { findings, notes, summary, unconfigured } = runScan({ files, config });

  const jsonOut = arg('--json');
  if (jsonOut) {
    // `scope` travels with the evidence: a later reader can tell what the scan was ASKED to cover,
    // not only what it managed to read.
    const scope = { requested: requested ? requested.length : null, scanned: summary.filesScanned, skipped, notCode };
    writeFileSync(jsonOut, JSON.stringify({ project: root, scope, summary, unconfigured, notes, findings }, null, 2), 'utf8');
    console.log(`wrote ${jsonOut}`);
  }

  const scorecardOut = arg('--scorecard');
  if (scorecardOut) {
    const problem = writeScorecards({
      outDir: scorecardOut,
      templatesDir: arg('--templates', join(REPO_ROOT, 'teams', 'AI Dev Team 6', '_config', 'scorecards')),
      findings,
      meta: {
        'PROJECT-NAME': arg('--name', rel(root) || root),
        'EPIC-ID': arg('--epic', 'n/a'),
        'MILESTONE-ID': arg('--milestone', 'n/a'),
        'YYYY-MM-DD': arg('--date', 'unset — fill at Stage 05'),
        'AGENT-NAME': 'quality-sensors.mjs (machine rows) + Code Reviewer and Refactor Agent (judgment rows)',
      },
    });
    if (problem) { console.error(problem); return 2; }
  }

  printReport({ label: rel(root) || root, requested, skipped, notCode, unconfigured, notes, summary, findings });
  return has('--strict') && summary.open > 0 ? 1 : 0;
}

const invokedDirectly = process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('quality-sensors.mjs');
if (invokedDirectly) process.exit(main(process.argv.slice(2)));
