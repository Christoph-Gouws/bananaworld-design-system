# DC + CRM render re-check — NOT RUN, deferred by owner (CR-DESIGN-SYSTEM-033)

Not run. The owner accepted the same gap for CR-DESIGN-SYSTEM-027; the run belongs to each app's own pin-move change.

Read-only search of `read-also/design-system/dc` for the names added in kit 0.9.0–0.16.2 (BarChart, StatTile, TruckDiagram,
truckDiagramRows, PrintPreviewPanel, AppShell, UserMenu, PageHeader, AttentionItem, CountBadge, NavigationBusy*):
no import of any of them from `@bananaworld/design-system`. Every hit is a page-local component or type
(`components/charts/BarChart.tsx`, `browser-admin/UserMenu.tsx`, local `PageHeader` functions, `AttentionItem` fleet types).
CRM has no read-only copy here and was not searched. This is not a substitute for the app's own suite, build and screens.
