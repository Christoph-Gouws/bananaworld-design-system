# Stage 05 revision review — CR-DESIGN-SYSTEM-017

**Reviewed:** the four files in `changed-files.md` (`package.json`, `pnpm-lock.yaml`, `.github/dependabot.yml`, `.github/workflows/ci.yml`). Scorecards are in `readable-code-scorecard.md` and `centrality-scorecard.md` (both PASS; all judgment rows answered; no source code in scope).

**Simplified / done:**
- postcss handled as one override line plus one note, the same shape as the existing `next` and `nanoid` floors.
- Dependabot: three `ignore:` items, each `update-types: semver-major`. No `versions:` range, so minor and patch releases still flow.
- SAST: the Docker action replaced by one pip install and one `semgrep scan` step. Same three packs, `--error`, job id and name unchanged.

**Considered and rejected:**
- `semgrep ci` (what the old action ran internally). Rejected: the locked test and the plan both name `semgrep scan`/`--config` with `--error`, and `scan` states its blocking flags explicitly.
- Extending `auditConfig.ignoreGhsas` for postcss. Rejected: an ignore is an accepted-risk entry; the plan and the estate's standing remedy (D-12, CR-009, CR-013 D-4) take the fix as an override.
- Floor 8.5.23 (the highest first-patched of all open postcss alerts, including the two medium ones). Not needed: the lock resolves to 8.5.32 after the change, above every open postcss alert. Floor kept at the plan's P = 8.5.18.
- Retiring the two postcss ignores. Rejected as out of scope: the plan says retirement is its own change.
- Pinning semgrep to a floating `1.x`. Rejected: a pin keeps the scan's rules and engine reproducible between runs; Dependabot does not track pip here, so the pin is re-set by hand.
- Refreshing the stale header comment in `ci.yml` about the pricing suite. Left as is; it is a comment and out of the plan's file list.

**Verdict:** no finding requires a change beyond the above. Stage 05 done.
