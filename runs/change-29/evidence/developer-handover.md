# Developer handover — CR-DESIGN-SYSTEM-031

**Current state.** Built, green and closed out. The branch `change/cr-design-system-031` is pushed. No PR is open; the conductor opens it after the review gates clear and merges on green. The consumer pins do not move in this change.

**What is true now.** The header and paging-bar byte-identity specs compare against recorded output in `tests/components/fixtures/document-header-bb6c22e-html.ts` and `tests/fixtures/table-pagination-6a25c8d-html.ts`, not against frozen copies. The recordings are pure data and say in their header that they must not be regenerated. Their shared matrices are `document-header-bb6c22e-shapes.tsx` and `table-pagination-6a25c8d-shapes.tsx`. The design baseline is lowered (`quality/design-baseline.json`): eight `copies:*` keys gone, `open:RC-02` 8 → 0.

**Next action for the next agent.** None on this change. If the review or CI blocks the push, fix on the same branch with new commits that carry CR-DESIGN-SYSTEM-031 in the subject. Do not edit the locked tests (`cr-design-system-031-*`); they are checked byte for byte.

**Do not.**
- Re-add a frozen copy of a live component to the tests. It imports live primitives, so it cannot catch a change to them. The recording is the reference.
- Regenerate the recordings. If the header or paging bar changes deliberately, that is a reviewed change to what the screens draw.
- Write into the read-only sibling copies under `state/read-also/`.

**Where things are.**
- Plan: `runs/current/logic-plan/CR-DESIGN-SYSTEM-031.md`
- Test results and QA verdict: `runs/change-29/output/test-results.md`
- Known issues (K-1 to K-10) and technical debt (TD-1 to TD-4): `runs/change-29/output/known-issues.md`, `runs/change-29/technical-debt.md`
- Decision log entry: `source-documents/active/DECISION_LOG_CHANGE_CONTROL.md`

**Open choices for the owner (in the plan's brief).** Candidate 1 was built. Candidates 2 (split `DocumentHeader()`) and 3 (the `index.ts` barrel) remain for a later month, if the owner picks them.
