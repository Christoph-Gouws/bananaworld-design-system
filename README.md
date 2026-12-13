# @bananaworld/design-system

The **single shared design system** for the Bananaworld apps — **Bananaworld-DC** and
**Bananaworld-CRM**. One source of truth for look-and-feel; no fork (TECH-CON-004 / ADR-001).

Created at **Bananaworld-CRM EPIC-001-M001** by extracting Bananaworld-DC's `src/components/ui/`
(verbatim) plus the design-system internals it depends on (`cn`, the `data-surface` `SurfaceContext`,
formatters, and the design tokens). This is its own small neutral repository so both apps — which
deploy independently — can consume it identically.

## What's in it

- **28 pure UI primitives** (`src/components/`): Button, Input, Select, Combobox, Table, Modal,
  SlideOver, Sheet, Toast, Tooltip, StatusBadge, Skeleton, EmptyState, ErrorState, DataTableToolbar,
  RowActions, etc.
- **Design-system internals** (`src/lib/`): `cn` (Tailwind class composer), `SurfaceProvider` /
  `useSurface` (the `data-surface` per-surface variant mechanism), formatters, the pure
  `table-controls` engine, and `tokens.css` (the CSS-variable design tokens).

**Pure presentation only** — no network calls, no `warehouse_id`/`legal_entity` references, no
business rules, no permission logic (TECH-COMP-003). Three app-coupled components stay in each app and
are intentionally **not** here: `PermissionGate` (RBAC), `SyncStatusIndicator` + `SyncStatusDetail`
(offline-queue).

## Consuming it (both apps)

Both consumers are Next.js apps that ship this package's TypeScript source via `transpilePackages`:

```ts
// next.config.ts
const nextConfig = { transpilePackages: ["@bananaworld/design-system"] };
```

```ts
// app/globals.css  (import the tokens once, at the app root)
@import "@bananaworld/design-system/tokens.css";
```

```tsx
import { Button, Icon, useSurface } from "@bananaworld/design-system";
```

Set `data-surface="browser"` (or `"tablet"`) on the layout root (`<body>`) so per-surface variants
resolve. The package also requires the consumer's Tailwind theme to define the Bananaworld token scale
(the `bg`/`surface`/`accent`/… colours, radii, shadows) — see each app's `tailwind.config.ts`.

## Themes

A theme redeclares the **accent family only** (five colour tokens) and nothing else; sizes, shapes and every other
colour stay `tokens.css`'s. Themes are **opt-in**: an app sees one only if it BOTH imports the file AND sets the
attribute. No existing caller does either, so they render exactly as before.

```css
/* app/globals.css: tokens first, then the theme */
@import "@bananaworld/design-system/tokens.css";
@import "@bananaworld/design-system/themes/packhouse.css";
```

```tsx
<html data-theme="packhouse"> {/* on <html>, with data-surface on <body> as usual */}
```

**Placement:** put `data-theme` on `<html>`. The focus halo (`--shadow-focus`) is resolved where `tokens.css` declares
it, so a theme attribute on a tablet-surface element with no themed ancestor keeps the yellow halo.

| Theme | Source | `--color-accent` | `-hover` | `-subtle` | `--color-fg-on-accent` | `--color-ring` |
|---|---|---|---|---|---|---|
| `packhouse` (teal) | packhouse DLC-DEC-054, option B | `#0F766E` | `#0B5F58` | `#D5F3EF` | `#FFFFFF` | `#0F766E` |

## Navigation busy signal

A thin accent bar across the top of the content area, plus a small spinner on the clicked `Link`, while a client
navigation is in flight. **Opt-in per app:** until an app mounts `NavigationBusyProvider`, every kit `Link` renders
exactly as before.

```tsx
// app/(console)/layout.tsx — a client boundary or a client child component
<NavigationBusyProvider>
  <Sidebar />                                  {/* kit <Link>s: each gets the spinner automatically */}
  <main aria-busy={useNavigationBusy()}>       {/* read the hook in a client child */}
    <NavigationBusyBar />                      {/* first child of the scrolling content area, outside its padding */}
    <div className="p-6">{children}</div>
  </main>
</NavigationBusyProvider>
```

- Fed by `useLinkStatus` from `next/link` (**next 15.3+**; on older `next` the bar simply never shows). Needs no
  Suspense boundary and no `loading.tsx`, and makes no request (tablet keeps `prefetch={false}`).
- Nothing shows for a navigation shorter than 150 ms. Reduced motion: the bar is a still full-width line, the spinner
  a still ring. While busy the bar is `role="progressbar"` (indeterminate); idle, it is `aria-hidden`.
- `<Link pendingIndicator={false}>` hides that link's spinner; it still feeds the bar.
- Only kit `Link`s feed the signal (plain `next/link` does not). `router.push` and back/forward are not covered.
- The bar uses core Tailwind utilities only (no custom keyframes), but the app's Tailwind `content` must scan this
  package's `src/`.

## Translating the paging bar

`TablePagination` takes an optional `labels` prop. Every key is optional; a missing one stays English.

```tsx
<TablePagination
  {...paging}
  labels={{
    previous: "Anterior",
    next: "Seguinte",
    rowsPerPage: "Linhas por página",
    listPaging: "Paginação da lista",
    listPagingEnd: "Paginação da lista, fim da lista",
    range: ({ position, total }) => (
      <>
        {"A mostrar "}
        <span className="font-medium text-fg">{position}</span>
        {" de "}
        <span className="font-medium text-fg">{total}</span>
      </>
    ),
  }}
/>
```

- Use `position`, not `from`–`to`: it keeps "312–312" literal and an empty list as "0" (D-8).
- Pass the same `labels` to the top and bottom bar.
- Never pass an empty string for a word; the kit does not police content.

### Changelog

- **0.16.0** — `StatTile` gains optional `tone` (`warning` / `danger` / `success`), `labelCase="normal"` and, on a
  linked tile, `linkLabel`. New `AttentionList` + `AttentionItem` (needs-attention rows) and `CountBadge` (a number
  bubble for a heading). Additive: a `StatTile` that passes none of the new props renders exactly the HTML of 0.15.0
  (proved against frozen HTML). Three new runtime names, six new type names. CR-DESIGN-SYSTEM-035.
- **0.15.0** — `AppShell` gains an optional `topItems` (type `AppMenuTopItem`): links drawn above the first heading in
  the open menu, as an icon with tooltip in the 64 px rail (no flyout), and first in the slide-out. Additive: an app
  that passes no `topItems` renders exactly the HTML of 0.14.0 (proved against frozen HTML). One new type name.
- **0.14.0** — `AppShell`, `UserMenu`, `PageHeader`: the shared office app frame (grouped accordion side menu with
  count badges, 64 px icon rail with hover/keyboard flyouts remembered per device, fixed header with breadcrumb,
  tools and a name menu, slide-out menu under 1024 px, one scrolling page area at full width). New names only; two
  new dependencies (`@radix-ui/react-accordion`, `@radix-ui/react-navigation-menu`). CR-DESIGN-SYSTEM-032.
- **0.13.0** — `PrintPreviewPanel`: the body of a print screen for a Sheet or SlideOver (preview, Download, Print);
  never opens a window or tab; caller-supplied words and files. `PrintPreview` unchanged. CR-DESIGN-SYSTEM-030.
- **0.12.0** — `TruckDiagram` gets an optional `density="compact"`: slim one-line 40 px spaces below
  640 px (phones), beating the tablet surface there; tablet, desk, print, the DOM, names and
  `truckDiagramRows` unchanged; absent = today. CR-DESIGN-SYSTEM-029.
- **0.11.0** — `TruckDiagram` (+ `truckDiagramRows`, the same layout as plain data for a PDF): a truck from above,
  two spaces wide, numbered from the cab, drop blocks with labelled dividers, a warning past the standard count.
  New names only. CR-DESIGN-SYSTEM-028.
- **0.10.0** — `StatTile` / `StatTileRow`: a read-only headline figure (label + optional icon, one large value,
  optional unit and sub-line, optional theme-colour top rule, optional link); a dash when the app passes `null`;
  2-up on phone and tablet, up to 4-up on desk. New names only. CR-DESIGN-SYSTEM-026.
- **0.9.0** — `BarChart`: horizontal bars of labelled values, amount and share printed, optional total, a dash when
  empty, theme accent, readable at 390 px, read by screen readers as a table. New names only. CR-DESIGN-SYSTEM-025.
- **0.8.0** — `TablePagination` accepts optional `labels` (with `DEFAULT_TABLE_PAGINATION_LABELS` and the
  `TablePaginationLabels` type) to translate every word, including the two screen-reader names. Without `labels` it
  renders byte-identically. CR-DESIGN-SYSTEM-024.
- **0.7.1** — `Link` inside a `NavigationBusyProvider`: the waiting ring no longer moves anything in a link laid out
  as a row (flex/grid), a block or a tile; it sits just after the link's words. Links in running text are unchanged.
  An inline `<a>` that wraps block children and has no display class still gets the in-flow ring: give it `block`.
  Also: the grid filter's three open lists share one chrome constant (same classes). Behaviour fix, CR-DESIGN-SYSTEM-022.
- **0.7.0** — `LinkedRecords` / `LinkedRecordsItem` (a one-line "Linked · Dispatches DSP-00131 7 Oct" list with a
  summary card) and one optional `linked` prop on `DocumentHeader`. New names and a new optional prop only; a header
  without `linked` renders byte-identically, and `DOCUMENT_HEADER_SLOTS` is untouched.
- **0.6.0** — `Keypad` (on-screen whole-number pad, 64 px keys on touch) and `ActionTile` (large icon-and-label
  button or link). New names only; nothing existing changed. A figure card is `ListCard` with your own caption,
  number and sub-text.
- **0.5.0** — `ExportButton` accepts optional `href` and `fileName`. With a link it renders a plain browser download
  (`<a download>`); with a link and `disabled`/`inflight`, a disabled button. Without a link it renders exactly as
  before (the 'coming soon' toast). No export, default or existing prop changed.
- **0.3.1** — Behaviour fix: a `Button` with `inflight` is now always disabled, even when the caller passes
  `disabled={false}` (it used `disabled ?? inflight`, so `false` kept it clickable and a second tap double-submitted).
  Callers that passed both will see the button grey while in flight, like every other busy button. No new prop, export
  or default.
- **0.3.0** — Navigation busy signal (`NavigationBusyProvider`, `NavigationBusyBar`, `useNavigationBusy`, and a
  `pendingIndicator` prop on `Link`). Opt-in: an app that does not mount the provider renders every `Link` as before.
- **0.2.0** — Opt-in packhouse theme (`./themes/packhouse.css`). DC and CRM unaffected: neither imports the file nor
  sets the attribute. `tokens.css` unchanged.

## Bar chart

```tsx
<BarChart
  label="Packout by class"
  items={[
    { label: "Classe 1", value: 412.5, valueText: "412,50 kg", percentText: "62,3%" },
    { label: "Classe 2", value: 180, valueText: "180,00 kg", percentText: "27,2%" },
    { label: "Ainda sem mapa", value: 69.5, valueText: "69,50 kg", percentText: "10,5%", tone: "warning" },
  ]}
  total={{ label: "Total embalado", valueText: "662,00 kg" }}
  words={{ item: "Classe", amount: "Quantidade", share: "Parte", empty: "Sem valores" }}
/>
```

One line per item: name, bar, amount · share. Pass `valueText`/`percentText` whenever a table on the same screen
shows the same figures: the kit never re-rounds or reads a locale (defaults are `String(value)` and one decimal).
`value` only sets the bar length; `total.value` is the base (default: the sum), so pass the same base your own
percentages use. Nothing yet (base 0, or no items) shows dashes and no bars, even over caller text. A `warning` line
must still say so in its label. The card heading is yours; `label` names the table for screen readers. Colours are
the theme tokens (`bg-accent`, one `warning`), so the chart follows each app's theme. Renders on the server.

## Headline figures

```tsx
<StatTileRow>
  <StatTile accent icon={<Scale />} label="Cachos entrados" value="1 240" sub="12 caídos" />
  <StatTile accent icon={<Package />} label="Paletes embaladas" value="156" unit="pal." sub="2 814,00 unidades de 18 kg" />
  <StatTile accent label="Desperdício" value={null} words={{ empty: "Nada registado" }} />
  <StatTile accent label="À espera" value="7" href="/waiting" />
</StatTileRow>
```

Presentation only: the value is printed exactly as given (the kit never formats a number or reads a locale), so keep
it short — it is never broken or truncated. `null` or `""` draws a dash (read as `words.empty`) and hides the unit;
`"0"` prints 0, so the app decides "nothing recorded" versus a real zero by passing `null`. `icon` is an element
(`icon={<Scale />}`), not a component type, so a server component can render it; it takes the label colour — pass
`className="text-accent"` on the element for a coloured one. `href` makes the whole tile a link (a chevron shows it);
pass no `href` when the viewer may not open the target. A warning belongs in the `sub` words, not colour alone.
`StatTileRow` is 2-up on phone and tablet and, from `lg`, one column per tile up to four; the tile sets no grid
itself. Tailwind `content` must scan the package `src/`. Renders on the server.

**Tone, label case and link label (0.16.0, all optional).** `tone="warning" | "danger" | "success"` tints the tile
(border and soft fill from the theme's own warning / danger / success tokens; the icon is amber for warning, the icon
and value red for danger; a dash stays subtle). `labelCase="normal"` draws the label exactly as given, with no capitals
or letter spacing (the kit never re-cases text — pass sentence case). `linkLabel="Cold rooms"` on a linked tile draws
those words with a small arrow at the foot; the tile stays one link, the words are part of its visible name, and the
top-right chevron is not drawn. Words stay dark and only the arrow takes the theme accent (accent text is unreadable in
some themes). A caller's own colour classes on a toned tile are unsupported.

## Attention list and count badge

```tsx
<h2>Needs your attention <CountBadge count={3} tone="warning" /></h2>
<AttentionList aria-label="Needs your attention">
  <AttentionItem href="/waste" tone="danger" title="Waste is over the level" detail="Room 3" actionLabel="Cold rooms" />
  <AttentionItem href="/aged" tone="warning" title="Pallets waiting over 48 hours" detail="2 pallets" />
</AttentionList>
```

Each row is one kit `Link` (one Tab stop) with a tone chip (grey, amber or red; `icon` draws an element in it, else
warning and danger draw a small square), a bold title, a muted second line and the action words with an arrow on the
right, hidden under 480 px. The link's name is its visible words, title first (WCAG label in name), so keep `detail` short. Every
string comes from the app — the kit has no words here. `CountBadge` draws nothing for `null`, `undefined`, 0 or less
(the same rule as the menu count); it is a plain number on a soft fill, not a status. Use `AttentionItem` only inside
`AttentionList`.

## Truck loading picture

```tsx
<TruckDiagram
  frontLabel="Cabine"
  backLabel="Portas"
  positions={30}
  standardPositions={30}
  slots={[
    { position: 1, state: "taken", drop: 2 }, // another packhouse's space: never shows a number
    { position: 7, state: "filled", label: "1INC2546-01", drop: 1 },
    { position: 8, state: "selected", label: "1INC2546-02", drop: 1 },
  ]}
  onSlotTap={(position) => select(position)}
  dropLabel={(d, end) => (end === "cab" ? `Entrega ${d} · descarregada por último` : end === "doors" ? `Entrega ${d} · descarregada primeiro` : `Entrega ${d}`)}
  words={{ taken: "Ocupado", empty: "Vazio", selected: "Escolhido", position: "Posição" }}
/>
```

Two spaces wide, position 1 at the cab (top), doors at the bottom. The app decides every state, label and `drop`;
the kit only draws. `standardPositions` has no default (the 30 is the packhouse's): spaces past it get a warning
style and words. A pallet is never hidden: the count is the larger of `positions` and the highest slot. `taken` never
shows a label. On a back-loaded reefer the app puts the last drop at the cab and the first by the doors; the kit draws
what it is given and never reorders. Fewer than two drops draw no lines; the odd space of a row shared by two drops
carries its own drop tag. No `onSlotTap` means read-only (nothing focusable), which suits server rendering and print;
a `taken` space is never a button. A React-PDF note cannot draw this component: map `truckDiagramRows` instead.
`density="compact"` is for phones: below 640 px each space is a slim 40 px row (an owner-approved exception to the
48 px floor: wide targets, and a wrong tap is undone by tapping again) and it beats the tablet surface there; from
640 px up and in print it looks exactly like the default. Absent = today.
Tailwind `content` must scan the package `src/`.

## Print panel

```tsx
<Sheet open={open} onOpenChange={setOpen}>
  <SheetContent>
    <SheetHeader><SheetTitle>{noteNumber}</SheetTitle></SheetHeader>
    <SheetBody>
      <PrintPreviewPanel
        load={() => fetchPdf("preview")}        // Promise<Blob> typed application/pdf
        print={() => recordAndFetch("print")}   // Promise<Blob | null>; null = refused, panel opens nothing
        download={() => recordAndFetch("download")}
        fileName="delivery-note-0042.pdf"
        words={{ print: "Imprimir", download: "Descarregar", noViewer: "Este dispositivo não mostra PDF.", loading: "A carregar…", failed: "Não foi possível." }}
      />
    </SheetBody>
  </SheetContent>
</Sheet>
```

The same body works in a `SlideOver` (`SlideOverContent` > `SlideOverBody` > `<PrintPreviewPanel … />`, with
`SlideOverTitle` and `SlideOverDescription` in the header).

Body only: the host (Sheet or SlideOver) supplies the frame, focus trap and Escape. Print loads the returned file in the
preview frame and calls `contentWindow.print()` on its load; no window or tab is ever opened. When
`navigator.pdfViewerEnabled === false` the preview shows `words.noViewer` and Print saves the file instead (still via
`print()`). `null` from `print()` / `download()` = refused: nothing opens or saves, and nothing is said (the caller
explains). All five words come from the caller; there are no defaults. The kit makes no network call. A page that sets a
Content-Security-Policy must allow `frame-src blob:`. The older `PrintPreview` (a Modal) is unchanged.

## Export button download link

`ExportButton` has three shapes. No `href` (or `""`): the "coming soon" toast; needs a `ToastProvider`. `href` (+
optional `fileName`): a real `<a href download>` — the browser does the download, the kit makes no network call, no
provider needed, the ref is not attached. `href` + `disabled`/`inflight`: a disabled `<button>` (add your own
tooltip). Pass `children` to translate the label. `download` only saves for same-origin URLs or a reply with
`Content-Disposition: attachment`; otherwise browsers navigate.

## Linked records

```tsx
<DocumentHeader {...headerProps} linked={
  <LinkedRecords label="Linked" emptyText="Nothing linked to this document yet" state="ready"
    groups={[{ key: "dsp", label: "Dispatches", more: <span>+2 more</span>, items: [
      { key: "1", link: <DrillLink href="/dispatches/1">DSP-00131</DrillLink>, text: "DSP-00131", date: "7 Oct",
        summary: { type: "Dispatch", number: "DSP-00131", status: "Posted", rows: [{ label: "Customer", value: "Acme" }] } },
      { key: "2", link: null, text: "CM-00009", refusedLabel: "You can't open crate corrections" },
    ] }]} />
} />
```

Presentation only: you hand in formatted text, your own link node and (for a document the viewer may not open) a
`refusedLabel`; a refused item shows a lock and its number, never a date, card or button. Mount `TooltipProvider`
once at the shell (the card is the kit `Tooltip`; a tooltip outside a provider throws). Your link needs no
`forwardRef`: the kit wraps it in a span. On a device that cannot hover (`hover: none`) each item with a summary also
shows a 40 px info button that opens the card in a bottom `Sheet` with your link again. `words` translates Summary
of / Close / Open / error / Retry. `DocumentHeader linked` puts the line under the four slots, inside the same frame
and outside the `<dl>`; pass nothing (or a node that renders `null`) for an unsaved document and the strip hides.

## Tablet counting and big buttons

```tsx
const [crates, setCrates] = useState("");
<Keypad value={crates} onChange={setCrates} maxDigits={4} label="Standard Crate" target={40} />

<div className="grid grid-cols-3 gap-2">   {/* the grid is the app's; the tile sets none */}
  <ActionTile icon={PackageMinus} label="Crates out" variant="primary" />
  <ActionTile icon={PackageCheck} label="Crates in" count={3} />
  <ActionTile icon={UserPlus} label="New client" href="/clients/new" />
</div>

{/* A read-only figure is StatTile — see "Headline figures". */}
<StatTile label="Crates on the floor" value="412" />
```

`Keypad` is controlled (you own the string) and counts whole numbers only. A leading zero is dropped, a digit past
`maxDigits` (default 4) is ignored, and `onChange` fires only when the value changes. With focus on a key, the
keyboard types `0`–`9`, `Backspace` deletes the last digit and `Delete` clears. The pad never rounds, never parses and
never decides whether a count is allowed — that is your rule. `words` translates Clear / Delete last digit / empty.
`ActionTile` is a `<button>`, or the kit `Link` when `href` is given (`href` + `disabled` is a disabled button). Its
accessible name is its visible text (label, count, hint).

## App frame

`AppShell` (with `UserMenu` and `PageHeader`) is the office layout: side menu, icon rail, header, one scrolling page.
The app passes its own menu, words and colours (tokens); the kit reads no router and decides no permission.

```tsx
<AppShell
  brand={{ name: "Packhouse", mark: <Logo /> }}
  menu={groups}                       // AppMenuGroup[]: { id, label, icon, items: [{ id, label, href, count?, hidden?, exact? }] }
  footItems={[{ id: "help", label: "Help", href: "/help", icon: <CircleHelp />, hidden: !helpOn }]}
  pathname={usePathname()}            // the app's router; current screen and open heading follow it
  breadcrumb={<Crumbs />}
  compactTitle={<h2>…</h2>}           // optional: shown instead of the breadcrumb under 1024 px
  tools={<TraceBox />}
  user={<UserMenu name="…" initials="AS" triggerLabel="Account menu" rolesLine="…" secondStep="2-step sign-in on"
          settings={{ href: "/settings", label: "My settings" }}
          language={{ label: "Language", value, options, onChange }} signOut={{ label: "Sign out", onSelect }} />}
  words={{ menu, openMenu, closeMenu, collapseMenu, expandMenu }}   // every word is required; there is no English default
>
  <PageHeader title="Loads" description="…" actions={<Button>New</Button>} />
  {empty ? <EmptyState heading="…" /> : <Page />}
</AppShell>
```

- **One `<main>`.** `AppShell` owns it (`overflow-auto p-6`, no max-width). Pages must not render a second `<main>`,
  a width cap or their own outer padding. The header and menu never move.
- **`hidden` is the app's word.** Hidden items are never drawn or counted; a heading left with no visible item is not
  shown. Keep the server-side route checks: the menu is presentation only.
- **Top items (0.15.0).** `topItems={[{ id, label, href, icon, exact?, hidden? }]}` (`AppMenuTopItem`: a foot item plus
  `exact`) draws links above the first heading: a heading-style row with its icon, no chevron and no count (open menu
  and slide-out); an icon with its label as tooltip and accessible name, with no flyout (rail). The current one is chosen
  like a menu item (`aria-current="page"`, the item "on" style) and `hidden` ones are never drawn. Set `exact: true` on a
  top item whose path prefixes other screens (a Dashboard at `/` or `/dashboard`), or it is marked together with the
  screen under its heading. Foot items still match the path exactly; that is unchanged. Absent, `[]` or all hidden draws nothing.
- **Counts.** An item's `count` shows when above 0; a heading shows its own `count` if given, else the sum of its
  visible items. The accessible name reads "Loads 2" (the visible words).
- **Memory.** Open or rail is kept in `localStorage` under `storageKey` (default `bw.app-shell.menu`), read after mount;
  nothing remembered means open, so a rail user may see the open menu for one frame at first load.
- **Narrow.** Under 1024 px (`lg`) the menu button in the header opens the same menu in a left slide-out; choosing a
  screen, Esc or a tap outside closes it and focus returns to the button.
- **Colours** come from the token classes only. The count pill uses the `warning` tokens.
- **Dependencies.** `@radix-ui/react-accordion` and `@radix-ui/react-navigation-menu` (pinned exactly
  to 1.2.14, the tested version). 1.2.14 declares `react-dismissable-layer` 1.1.11 while the other Radix
  packages resolve 1.1.12, which would leave two copies; this repo's override lifts it to 1.1.12. A consumer's
  lock is its own, so add the same override (`"@radix-ui/react-dismissable-layer@<1.1.12": "1.1.12"`) in the
  change that moves your pin, and confirm one copy with `pnpm why @radix-ui/react-dismissable-layer`.
- **Consumers move their own pin to the MERGED sha**, never a branch sha.

## Local development

Linked locally via a `file:` dependency (`"@bananaworld/design-system": "file:../bananaworld-design-system"`).
For independent CI/Vercel builds the consumers resolve it from this repo (git dependency or a published
package) — see each app's DevOps notes.

## Governance

Changes here are change-controlled in **both** apps (it is shared infrastructure). Keep it pure: if a
component needs app state (auth, offline queue, routing logic), it belongs in the app, not here.
