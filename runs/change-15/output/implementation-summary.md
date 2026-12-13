# Implementation summary — CR-DESIGN-SYSTEM-017

Plan premise: confirmed at fresh `main` (see `known-issues.md` premise check). One thing moved (a Design Ratchet job exists), approach still holds.

1. **postcss (`package.json`, `pnpm-lock.yaml`)**: `pnpm.overrides` gets `"postcss@<8.5.18": "^8.5.18"` and a `//overrides-postcss` note naming both GHSAs. Lock regenerated with `pnpm install`; postcss 8.4.31 is gone; one copy (8.5.32) remains. Audit ignores left in place. Proof: with the ignores removed, 0 postcss advisories.
2. **Dependabot (`.github/dependabot.yml`)**: `ignore:` on the npm entry for semver-major of `typescript`, `vitest`, `eslint`. github-actions entry untouched.
3. **SAST (`.github/workflows/ci.yml`, job `sast`)**: `returntocorp/semgrep-action@v1` removed. Checkout with `fetch-depth: 0`, `actions/setup-python@v7` (3.12), `pip install semgrep==1.189.0`, then `semgrep scan` with the same three packs, `--error`, `--metrics=off`, and `--baseline-commit <PR base>` on pull requests. Job id, name and permissions unchanged.
4. **Required checks**: no workflow change needed; the five names are the existing job names, recorded in the PR body for the owner.
5. **Postgres/ECR**: N/A — no postgres service in this repo's workflows.

No file under `src/` changed. No consumer pin moved. Existing callers unaffected (nothing they import changed).
