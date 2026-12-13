# Defect log — CR-DESIGN-SYSTEM-017

| # | Found by | Where | Defect | Status |
|---|---|---|---|---|
| 1 | Build (own edit) | `package.json` | A temporary local script used to drop the postcss `ignoreGhsas` entries re-serialised the file and removed the space in one `//overrides-radix-dismissable-layer` line. Caught in `git diff`. | Fixed: restored from the pre-test copy and the line put back. `git diff package.json` is now 2 added lines only. |

No open defects.
