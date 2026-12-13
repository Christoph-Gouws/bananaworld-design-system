# Gitleaks — CR-DESIGN-SYSTEM-027 finding CR-022 F2 (step 0 of plan §3.2)

**Verdict: NO LONGER HOLDS (proved by the nightly full-history scan). No `.gitleaks.toml` edit was needed.**

Evidence (read with `gh run view` in this session):

- Workflow `.github/workflows/secret-scan.yml`: `gitleaks/gitleaks-action@v3`, `fetch-depth: 0`, `GITLEAKS_CONFIG: .gitleaks.toml`, daily 03:17 UTC plus manual dispatch.
- Newest scheduled run **49061745471** (2026-12-13 03:29 UTC, `headSha` `0c1d989e6a0255b374be0ebd25f02d376954073d`, conclusion **success**). Its gitleaks step logged: `56 commits scanned`, `no leaks found`, `No leaks detected`.
- The two prior nightly runs were also green: **48925151466** (2026-12-12) and **48706061733** (2026-12-11).
- The commit that introduced the finding is `820c980` (CR-DESIGN-SYSTEM-015, the packhouse theme test with the SHA-256 constant `e641cb32…`). `git merge-base --is-ancestor 820c980 0c1d989e…` → **ancestor: yes**. So the scanned history contains `820c980`.
- The scanned tree's `.gitleaks.toml` carries the value allowlist entry `e641cb32a15f0e94cd400496a6441568f1289726b7fdd3c48cb133520803ea17` (`git show 0c1d989e…:.gitleaks.toml`, one match).

Not run: a local `gitleaks git` run (the binary is not installed in this sandbox) and a manual `secret-scan.yml` dispatch on the branch. The nightly is the stronger evidence here: it is the full-history scan the finding was raised against, and it has run green on the commit that carries the allowlist.

Residual: the nightly checks `main`, not this branch. The first nightly after this change merges is the next proof.
