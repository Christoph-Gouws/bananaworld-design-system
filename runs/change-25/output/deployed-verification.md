# Deployed verification — CR-DESIGN-SYSTEM-027 (Stage 04)

**Not applicable: no deployment.** `@bananaworld/design-system` is a shared UI library consumed by pin. This change deploys nothing, moves no pin, and runs no migration.

What the consumers will verify when they move their pin (not this change's job; the consumer's own change):

- The packhouse (the only app that draws `StatTile`) pins the merged sha and checks the summary row at 390 px against its own picture.
- Org Admin (wires `NavigationBusyProvider`) checks the menu waiting circle on icon-only links.
- DC does not use the changed parts (`evidence/dc-crm-recheck.md`).

Rendered evidence in this repo, from the built render gallery: `runs/change-25/evidence/frames/render-390/`, `render-1440/`, and the browser frames `browser-*.png`.
