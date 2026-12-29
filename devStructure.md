# Managely — UI Developer Structure

A map of the Managely user interface: where things live, how they fit together, and what to know before changing or wiring them. The UI spec is `description.md` (it calls the product "OpsPilot"; the product name in code is **Managely**).

> The UI is complete enough to demo, but all data is mocked. Every screen reads typed fixtures from `src/lib/mock/*` and every action resolves locally with a toast. Section 9 explains how to swap in the backend.

---

## 1. Stack

| Concern | Choice | Notes |
|---|---|---|
| Framework | Next.js 16 (App Router), React 19 | Async `params`/`searchParams` (`PageProps<'/route'>`). Run `npx next typegen` after adding routes so route types exist. |
| Styling | Tailwind CSS v4 | Tokens and custom utilities live in `src/app/globals.css`. Container queries (`@container`, `@xl:`, `@max-xl:`) are used for modules whose width varies. |
| Primitives | shadcn (`base-nova` style) on `@base-ui/react` | In `src/components/ui`. Triggers use the `render={<Button/>}` prop, not `asChild`. |
| Icons | `lucide-react` (v1 names, e.g. `UserGroup`, `BuildingComplex`) | One icon set only. |
| Theme | `next-themes` | `class` strategy, Light / Dark / System, no flash. Defaults to **Light** regardless of the device setting; changes only when the user picks a theme (Settings → General or the user menu). |
| Motion | `motion` (`motion/react`) | Wrapped in `<MotionConfig reducedMotion="user">`. |
| Drag & drop | `@dnd-kit/core` + `@dnd-kit/sortable` | Pointer, touch and keyboard sensors. |
| Dates | `date-fns` | Helpers in `src/lib/date.ts`. |
| Charts | `recharts` via `src/components/ui/chart.tsx` | Reports only. **No charts on the Dashboard** (spec §12.1). |
| Workflow canvas | `@xyflow/react` (React Flow v12) | Automation builder; themed via `.mg-flow` CSS variables in `globals.css`. |
| Classes | `cn` package (clsx + tailwind-merge) | Re-exported from `@/lib/utils`. |

---

## 2. Routes

All authenticated pages live under `src/app/(product)/u/` and share the app shell.

| URL | Page component | Notes |
|---|---|---|
| `/u` | redirect | → `/u/dashboard` |
| `/u/dashboard` | `DashboardPageComp` | Customizable module grid |
| `/u/ai` | `AIAssistantComp` | Live: conversations, client/project scopes and the viewer from the DAL; replies stream from `POST /api/chat`. `?q=` sends a prompt on load. The demo passes no `live` prop and uses the mock. |
| `/u/clients` | `ClientsPageComp` | |
| `/u/clients/[clientId]` | `ClientWorkspaceComp` | `?tab=overview\|projects\|contacts\|tasks\|documents\|activity\|notes\|ai` Header "Invite to portal" opens `PortalInviteDialog` (`elements/clients`): email prefilled from the primary contact, calls `createPortalInviteAction`, then shows the one-time link with copy |
| `/u/projects` | `ProjectsPageComp` | List / Board view |
| `/u/projects/[projectId]` | `ProjectWorkspaceComp` | `?tab=overview\|board\|tasks\|timeline\|documents\|team\|client\|activity\|ai` |
| `/u/tasks` | `TasksPageComp` | My / Team / All · List, Board, Calendar |
| `/u/documents` | `DocumentsPageComp` | List / Grid, processing strip, upload |
| `/u/documents/[documentId]` | `DocumentViewerComp` | Viewer + AI / Details / Versions; `#page-N` deep links |
| `/u/automations` | `AutomationsPageComp` | Workflow cards with on/off (real data; owners/admins manage, others view) |
| `/u/automations/new`, `/u/automations/[automationId]` | `AutomationBuilderComp` | Builder (Workflow · Run history · Configuration) |
| `/u/reports` | `ReportsPageComp` | Charts allowed here; AI analysis panel |
| `/u/team` | `TeamPageComp` | Member drawer with work, activity, permissions |
| `/u/billing` | `BillingPageComp` | `?tab=overview\|usage\|invoices`; `?state=failing` shows payment failure |
| `/u/settings` | `SettingsPageComp` | `?tab=general\|profile\|team\|security\|notifications\|ai\|integrations\|data` |
| `/u/notifications` | `NotificationsPageComp` | Notification center |

Route-level files in `/u`: `layout.tsx` (shell, reads the sidebar cookie), `loading.tsx` (top progress bar + page skeleton), `error.tsx` (error state with retry + reference), `not-found.tsx`.

### Public, auth, onboarding, portal and admin routes

| URL | Component | Notes |
|---|---|---|
| `/` | `HomeSections` → `HomePage` (Hero + `Showcase` tabs, logo/stat marquee, `AICompanion`, colour-blocked feature panels, `ControlSection` dark band, testimonials, resources, `FinalCTA`) | Clay-led design (clay.com primary, launchdarkly.com secondary; layout and feel only, no copied assets). `(marketing)` layout wraps everything in `.mk` with `MarketingHeader` + `MarketingFooter` (dark, giant wordmark) + `RevealObserver`. Customer names/quotes/stats are placeholders |
| `/pricing` | `PricingSections` + `FinalCTA` | Home-style hero (left at xl + companion cluster), monthly/annual toggle with AI tip, plan cards on pastel art stages (Growth in ink), Enterprise strip, "Included in every plan" tiles, grouped comparison table, FAQ |
| `/terms`, `/privacy`, `/security`, `/docs`, `/help` | `(marketing)/[slug]` | Lightweight info pages (replace copy) |
| 404 (`app/not-found.tsx`, `(marketing)/not-found.tsx`) | `NotFoundSection` | Unmatched URLs get the public shell (header/footer) + giant "4 [companion] 4" (orb as the zero, puzzled, eyes follow the pointer), lost work objects, home/dashboard buttons, four popular destinations. Unknown marketing slugs use the marketing layout's shell. `/u` and `/admin` keep their in-app not-found pages |
| `/login`, `/signup` | `LoginSection`, `SignupSection` in `AuthCardFrame` + `AuthBackdrop` | Owner's original form and fonts kept. Art hugs the card border (objects behind the edges, companion on the top-right corner, speech bubble from xl); the screen layer is only the gradient/dot grid/glows plus a few far accents. Cards are `w-full max-w-md/lg`, no horizontal overflow |
| `/login/verifytoken`, `/signup/verifytoken`, `/forgot-password`, `/reset-password` | `VerifyTokenPage`, `ForgotPasswordSection`, `ResetPasswordSection` in `SoftCardFrame` + `AuthBackdropSoft` | Subtle version: dimmed base, one 3D object + two icons per screen tucked at the card edges (otp: envelope/key/shield · forgot: envelope/padlock/key · reset: keyring/shield/padlock), companion on the corner (no bubble) |
| `/login/verifytoken`, `/signup/verifytoken` | `VerifyTokenPage` | `?email=`; countdown, resend after 30s, change email, auto-verify; "000000" demos an invalid code; signup → `/onboarding`, login → `/u/dashboard` |
| `/forgot-password`, `/reset-password` | `PasswordResetSection` | Request → "check inbox"; new password → success |
| `/onboarding` | `OnboardingComp` | Organization → Team → First client → Finish |
| `/signup/complete-profile` | `OAuthProfileSection` | First/last name step for OAuth sign-ups. `?email=&name=` prefill (Google only); takes an optional `action(formData)` prop (fields `first`, `last`) returning `{ error? }`; without it, continues to `/onboarding` |
| `/invite/[token]` | `InviteLandingComp` | Shareable invite links. Kinds: `team` (role + permission summary → `/signup?invite=&email=` or `/login?invite=`), `client` (portal owner → `/portal/login?invite=`), `contact` (project collaborator, external label). States: pending / expired / accepted / revoked + unknown token + client-side "declined". Demo tokens: `team-7f3k2`, `client-globex`, `contact-umbrella`; `?state=expired\|accepted\|revoked`. Fixtures in `lib/mock/invites.ts`, types `Invite*` in `src/types` |
| `/portal/login` | redirect | Sends to `/login`: client contacts use the normal Auth.js sign-in, then land on `/portal` (`PortalLogin` is unused for now) |
| `/portal`, `/portal/approvals`, `/portal/documents`, `/portal/profile`, `/portal/projects/[projectId]` | `PortalPages` in `PortalShell` + `PortalProvider` | Client-only scope; approvals shared across pages via `usePortal()`. Real data from `server/dal/portal.ts` (guard: `requireClientViewer`; budgets, tasks and internal doc refs stripped). Deliverables, messages and activity are empty until those tables exist |
| `/admin`, `/admin/organizations`, `/admin/organizations/[orgId]`, `/admin/ai-quality` | `AdminPages` | `AppShell variant="admin"` (own nav, "Platform admin" marker, no New menu); gate server-side |

### Demo states

Pages accept `?state=` so every state can be shown without a backend:

| Value | Where | Shows |
|---|---|---|
| `loading` | dashboard, clients, projects | Skeletons + AI loader |
| `error` | dashboard (one module fails = partial failure), clients, projects | Error state with retry + reference |
| `empty` | dashboard, clients, projects, client & project workspaces, AI, tasks, documents, automations, team, billing, notifications | Every section's empty state |
| `failing` | billing | Failed-payment banner |

URL filters: `/u/clients?health=at-risk` or `?status=active` pre-applies filters (used by Reports drill-downs).

Other demo hooks: an AI prompt containing **"fail"** shows the generation-failed state (retry succeeds). Uploading a file with **"fail"** in its name shows a processing failure + retry.

---

## 3. Folder structure

```text
src/
├── app/
│   ├── globals.css              Design tokens, themes, glass/canvas utilities, keyframes
│   ├── layout.tsx               Fonts + <AppProviders>; site metadata (metadataBase from APP_URL, Open Graph, X card)
│   ├── opengraph-image.tsx      Link-preview image (1200×630, built at build time; fonts from /assets/fonts). Public pages set their own preview title/description/URL with `pageMeta()` (lib/seo.ts), which re-adds this image
│   ├── apple-icon.tsx           180px PNG app icon for iOS / iMessage previews
│   ├── icon.svg                 Favicon (Managely mark)
│   ├── ui/fonts.ts              next/font declarations
│   └── (product)/u/…            Routes (see §2)
├── components/
│   ├── ui/                      shadcn/base-ui primitives (+ tabs.tsx, switch.tsx added)
│   ├── providers/AppProviders   Theme, motion, tooltip, toast providers
│   ├── shell/                   App shell (variants "app" | "admin"): sidebar, top bar, search, menus, quick create
│   ├── marketing/               Public site (Clay-led, light with dark bands): header/footer, home & pricing sections
│   │   ├── marketing.css        `.mk` scoped design system: brand tokens, pastel tones (`.mk-tone-blue|mint|peach|gold|lilac` → `--tone-bg/chip/ink`; gold = AI only), type (`mk-h1/h2/h3`, `mk-serif` = Fraunces soft italic accent, `mk-mono` = Space Mono labels), buttons, eyebrow pills, panels/stages, dark band, pricing/auth-agnostic bits live in `art.css`
│   │   ├── Shapes.tsx           SVG primitives with studio lighting: Ball, Cube, Ring, Pill, Arch, Sparkle, Sheets, Shadow, Hills (+ `TONES`, `Svg`)
│   │   ├── art.css              Shared art layer, scoped `:is(.mk, .mk-art)`: bob/float, companion orb, loaders, tip bubble; motion off under reduced motion
│   │   ├── AuthBackdrop.tsx     Auth art: `AuthBackdrop` / `AuthBackdropSoft` (screen layer), `AuthCardFrame` (login/signup) and `SoftCardFrame` (OTP, forgot/reset password) arrange art around the card's border per breakpoint
│   │   ├── NotFoundSection.tsx  404 content (used by app/not-found.tsx and (marketing)/not-found.tsx)
│   │   ├── Objects.tsx          Clay-style work objects (extruded): ContractDoc, TaskTile, Board, Calendar, Gear, Bolt, Envelope, Folder, ClientBadge, IconToken (app icon on a glass tile)
│   │   ├── Companion.tsx        Managely AI companion: `CompanionOrb` (breathes, blinks, looks at targets/cursor, orbiting sparkle), `SparkLoader` (3D flip + star morph), `OrbitLoader`, `ThinkingText` (shimmer), `CompanionTip` (thinks, then speaks when scrolled into view)
│   │   ├── AICompanion.tsx      `#ai` centrepiece: orb surrounded by work satellites it visits in turn (working → found → suggested action), capability cards, `AskBox`
│   │   ├── Showcase.tsx         Hero tabs (Projects & tasks, Contracts & docs, Managely AI, Automations, Client portal) switching code-built product screens + floating cards + companion tip
│   │   ├── Scenes.tsx           Feature-panel stages (objects + UI card + icon token + companion tip)
│   │   ├── ControlSection.tsx   Dark "Stay in control" band: sticky heading; cards pin and stack (lg+), and the active number switches exactly when a card locks in
│   │   ├── AskBox.tsx           "Ask Managely AI" prompt → `/signup?ask=`
│   │   └── RevealObserver.tsx   Adds `is-in` to `.mk [data-reveal]` on intersection
│   ├── portal/                  Client portal shell, approval context/drawer, sign in
│   ├── generalUIcomp/           Shared app-level building blocks (cards, chips, tables…)
│   ├── loaders/                 Spinner/skeletons, AI loader, step progress, route progress
│   ├── elements/
│   │   ├── dashboard/           Dashboard modules
│   │   ├── clients/             Client workspace pieces
│   │   ├── projects/            Project workspace pieces
│   │   ├── tasks/               Task table, board, detail drawer, menus
│   │   ├── documents/           Dropzone, upload queue, document rows/table
│   │   ├── board/               Generic Kanban (dnd-kit)
│   │   ├── ai/                  AI chat, blocks, citations, proposed actions, history
│   │   ├── create/              Create/edit drawers (client, project, task, upload, invite)
│   │   ├── automations/         React Flow canvas, node palette, step settings panel, run history
│   │   ├── reports/             Chart primitives (recharts) + chart/table toggle
│   │   ├── settings/            Settings sections
│   │   ├── team/                Workload bar
│   │   └── Logo*, Auth*, Login/SignupSection   (pre-existing)
│   └── pagecomponents/          One composition component per page
├── context/                     sidebar, breadcrumbs, quick-create contexts
├── lib/
│   ├── mock/                    Fixtures + lookup helpers (replace with API)
│   ├── date.ts                  Date formatting + relative labels
│   ├── hooks.ts                 useMediaQuery, useLocalStorage, useHydrated
│   ├── notify.ts                Toast helper with Undo
│   ├── useTabParam.ts           Tab state mirrored to ?tab=
│   └── constants.ts             Cookie names
└── types/index.ts               All domain types used by the UI
```

**Convention:** `app/**/page.tsx` files are server components that load data (mock today) and pass it as props to a `pagecomponents/*Comp` client component. Page components only compose; reusable sections live in `elements/` or `generalUIcomp/`.

---

## 4. Design system

### 4.1 Palette (`@theme` in `globals.css`, unchanged from the original)

`deep-sapphire #123A63`, `midnight-navy #081C33`, `primary-blue #2563A8`, `primary-gold #C9A45C`, `porcelain #F7F9FC`, `ink #172333`, `slate #637286`, `silver-slate #DCE3EC`, `emerald #16866A`, `amber #D28A24`, `crimson #C74747`.

### 4.2 Semantic tokens (themed; use these in components)

| Token / utility | Light | Dark | Use |
|---|---|---|---|
| `bg-background` | porcelain | `#061527` | Page canvas |
| `text-foreground` / `text-heading` | ink / midnight-navy | light slate / near-white | Body / headings |
| `bg-card`, `bg-popover` | white | navy surfaces | Solid surfaces |
| `text-muted-foreground`, `text-subtle` | slate tones | | Secondary / tertiary text |
| `primary` | primary-blue | lighter blue | Actions, active states |
| `success` `warning` `danger` `info` | emerald, amber, crimson, blue | brighter variants | Status (always with text/icon) |
| `ai` | primary-gold | lighter gold | **Reserved for AI** (mark, labels, recommendations) |
| `bg-sidebar` / `bg-topbar` | silver-slate tint | navy tint | Shell surfaces (top bar matches the sidebar) |

Use opacity modifiers for tints (e.g. `bg-danger/12 text-danger`). Avoid raw hex values and Tailwind palette colours (`red-400`, `gray-500`) in new code.

### 4.3 Surfaces (custom utilities)

| Utility | What it is | Use for |
|---|---|---|
| `app-canvas` | Porcelain/navy + faint blue/gold/sapphire colour fields | Shell background (gives glass something to blur) |
| `surface` | Solid card + subtle edge shadow | Dense content: tables, lists, forms |
| `glass` | Translucent + blur + inner highlight | KPI cards, floating toolbars, quick actions, context panels |
| `glass-strong` | Near-opaque glass | Menus, popovers, toasts, command search, bottom nav |
| `glass-ai` | Glass with blue tint + gold corner spark | AI surfaces only |
| `elev-1` … `elev-4`, `lift` | Elevation (see 4.3.1) | Add explicitly; materials carry no drop shadow |
| `dot-grid` | Miro-style dot canvas | Boards, AI context panel, dropzones |
| `tabular` | Instrument Sans + tabular numerals | Numbers |
| `ai-text-shimmer` | Gold shimmer text | AI loader stage text |

Rule of thumb: glass is an accent. Dense data stays on `surface`. Never nest translucent panels.

Glass is deliberately light-touch (owner request, 2026-11): `--glass-bg` is ~86% opaque (light) / 82% (dark), blur 10–12px, saturation 120%, and the canvas colour fields are faint. Keep it that way; don't raise transparency again.

#### 4.3.1 Elevation (shadows)

Materials (`surface`, `glass`, `glass-strong`, `glass-ai`) give only a hairline edge (+ glass highlight). Drop shadow comes from an explicit level, chosen by what the element *does*:

| Level | Class | Use for |
|---|---|---|
| 0 | none | In-page sections, tables, static cards, filter bars, KPI tiles at rest |
| 1 | `elev-1` | Items you can grab or open, at rest: Kanban cards, workflow nodes, calendar pills |
| 2 | `elev-2` / `hover:lift` | Hover on clickable cards; docked tools over content (AI composer, viewer toolbar, customize handles) |
| 3 | `elev-3` | Floats over content: menus, popovers, select, tooltips/chart tooltips, toasts, floating action bars, test-run panel, node toolbar |
| 4 | `elev-4` | Modal layer: drawers/side panels, dialogs, command search, drag overlays, overlaying sidebar |

Shadows compose with Tailwind rings (they write `--tw-shadow`), so `ring-*` focus/selection states work on any surface. Don't use Tailwind `shadow-*` sizes or coloured glows on app components; if something needs separation without elevation, use spacing or a hairline.

### 4.4 Typography roles

| Role | Font | Class |
|---|---|---|
| Body / UI | Instrument Sans | default (`font-sans`) |
| Headings, top bar | Poppins | `font-heading` |
| **Any bold run** (`font-semibold`/`font-bold`, `b`, `strong`, `h1`–`h6`) | Poppins | automatic (base-layer rule in `globals.css`); `font-normal`/`font-medium` children switch back to Instrument Sans |
| Navigation | Instrument Sans | `font-nav` |
| Numbers / KPIs | Instrument Sans (bold figures → Poppins) | `tabular` or `font-num` |
| Keys, IDs | Geist Mono | `font-mono` |

Marketing (`.mk`) uses Poppins + Instrument Sans too, plus Fraunces (soft italic accent words) and Space Mono (labels), both loaded in `ui/fonts.ts`. Legacy classes on the auth screens (`font-noto`, `font-open-sans`, `font-geist-sans`, `font-montserrat`, `font-work`) are remapped to this pair in `@theme`.

### 4.5 Shape, spacing and motion

- `--radius: 0.5rem`; cards use `rounded-lg`, chips are the only pills.
- Borders only where they clarify; prefer `surface` shadow and spacing.
- Motion: micro 120–180 ms, overlays 180–260 ms, larger changes 250–400 ms. `prefers-reduced-motion` disables animations globally.
- Filter bars and the client/project workspace tab bars scroll with the content (owner request): don't make them sticky.
- Z-order: canvas → sticky content (10) → top bar (20) → sidebar (30) → floating bars (40) → overlays/toasts (50).

---

## 5. App shell (`components/shell`)

| Component | Responsibility |
|---|---|
| `AppShell` | Viewport-locked layout. Only `<main id="content">` scrolls; sidebar and top bar never move. Provides sidebar, breadcrumb and quick-create contexts; mounts `MobileNav`, `KeyboardInset` and `QuickCreateHost`. Height is `var(--app-h, 100dvh)`. |
| `KeyboardInset` | While the phone keyboard is open, sets `--app-h` (visible height) and `data-keyboard` on `<html>`; the `keyboard:` Tailwind variant (globals.css) hides the bottom bar and demo pill and drops their padding |
| `AppSidebar` | Logo, `OrgSwitcher`, grouped nav (`nav.ts`), profile footer. lg+: 16rem ↔ 4rem rail (persisted in `mg-sidebar` cookie, read server-side). md–lg: rail; expanding overlays content. <md: slide-out drawer. Tooltips + active indicator in rail mode. |
| `TopBar` | Logo mark on phones (links home), back/forward, breadcrumbs (`PageCrumbs` overrides), search trigger, New menu, notifications, help (+ shortcuts dialog), user menu. Absolutely positioned over the scroll area (`--topbar-h`). |
| `CommandSearch` | Ctrl/⌘ K. Grouped results (Clients, People, Projects, Tasks, Documents, Notes, Activity), keyboard navigation, recent searches, no-results state. |
| `QuickCreate` | `QuickCreateMenu` (top bar) + `QuickCreateHost` (drawers). Open from anywhere: `useQuickCreate().openCreate("task", { projectId })`. |
| `NotificationsPopover` | Unread badge, category filter, mark read / all, link to notification centre. Sample notifications only under /demo; real workspaces start empty until notifications are built. |
| `UserMenu` + `ThemeSwitcher` | Profile actions; Light / Dark / System. |
| `MobileNav` | Bottom bar (Dashboard, Clients, Projects, AI, More); hidden while the keyboard is open. |
| `nav.ts` | Single source of navigation items and groups for both variants (`navGroups`, `adminNavGroups`, `shellNav(variant)`). |
| `context/shellContext` | `ShellVariantProvider` / `useShellNav()` — sidebar, top bar breadcrumbs and mobile nav read their nav from here. |
| Area identities | `shell/nav.ts` `areaFor(pathname)` → `<main data-area>` in `AppShell`. `globals.css` defines `--area`, `--area-ink`, `--area-soft`, `--area-chip`, `--area-line` per area (Tailwind: `bg-area`, `text-area-ink`, `bg-area-soft`, `bg-area-chip`, `ring-area-line`). Projects blue, Clients purple, Tasks tangerine, Documents red, Automations green, AI gold, Reports indigo, Team teal; Dashboard/Billing/Settings stay brand. Put `data-area="…"` on any element to recolour it locally (quick-action tiles, KPI cards). Primary buttons stay brand blue. Utilities: `mg-hero`, `mg-stage-dots`, `mg-page-in`. |
| Demo workspace | `/demo/u/**` mirrors every `/u` route with `src/lib/mock` data (shared viewer/options in `app/demo/u/data.ts`, floating `components/demo/DemoBadge`). No session or DB. `shell/AppLink` replaces `next/link` + `useRouter`/`usePathname` in product UI: inside `/demo` it prefixes `/u/…` links, reports `/u/…` pathnames and makes `router.refresh()` a no-op; outside it behaves like Next's own. Product UI imports server actions from `components/demo/actions` (a guard: real action in `/u`; in `/demo` edits "keep", creates/deletes "block" with `DEMO_NOTE`, which `notify` shows as a friendly toast). **Add new UI-called actions there.** Homepage "Try demo" → `DEMO_HREF` (`/demo/u/dashboard`). |
| Admin & portal areas | Admin: Overview brand, Organizations purple (`clients`), AI Quality gold. Portal (`portalNavGroups` in nav.ts): Home brand, Approvals tangerine (`tasks`), Documents red, projects blue; `PortalShell` sets `<main data-area>`. Portal login, invite landing and onboarding use `AuthBackdropSoft` + `SoftCardFrame` (variants portal/invite/onboarding). Dashboards (product + admin overview) stay brand-only: no per-area tints. |

---

## 6. Shared components (`components/generalUIcomp`)

| Component | Purpose |
|---|---|
| `PageHeader`, `CountBadge`, `PageContainer` | Page hero (`variant="hero"` default: area-tinted `mg-hero` panel + eyebrow + clay scene on lg+; `"plain"` for a bare title row; phones drop the eyebrow and clamp the description to 2 lines), count, standard padding/width |
| `AreaArt` | `useArea()`, `AreaEyebrow` (area icon + nav group pill), `AreaScene` (per-area clay objects for heroes) |
| `SectionCard` | Module container (`solid` / `glass` / `ai` variants; icon sits on an area-tinted tile, description, link, actions, footer) |
| `MetricCard` | KPI tile (value, delta, trend, tone, optional `area` colouring, optional drill-down) — no charts. Figures count up via `CountUp`; text values (e.g. a client name) wrap to two lines |
| `CountUp` | Counts the first number in a formatted string up from 0 when it scrolls into view; keeps prefix/suffix/decimals; respects reduced motion |
| `Chips` | `Chip` + `HealthChip`, `PriorityChip`, `PriorityBars`, `TaskStatusChip`, `ProjectStatusChip`, `ClientStatusChip`, `DocumentStatusChip`, `ExternalBadge` |
| `UserAvatar`, `AvatarStack`, `PersonLabel` | People. External collaborators get a gold ring + label. |
| `ClientLogo` | Tinted initials tile per client tone |
| `ProgressBar`, `UsageMeter` | Progress / consumed-vs-limit |
| `DataTable` | Sortable, selectable, paginated table with hover actions, column visibility, responsive column hiding and a compact mobile list |
| `FilterToolbar` + `applyFilters` | Glass filter bar in the page flow (not sticky) with animated active-filter chips; search is optional. Phones: search + view switcher (icon-only) on one row, filters as one sideways-scrolling row |
| `FloatingBar`, `BulkActionBar` | Floating glass action pill (bulk actions, customize mode) |
| `SidePanel`, `PanelSection`, `Field` | Right drawer with sticky header/footer (full-screen on mobile) and form layout |
| `LoadingButton`, `useSubmit` | Width-preserving loading button; placeholder async submit |
| `States` | `EmptyState`, `ErrorState` (data-safe note, retry, reference), `NoResults`, `PermissionDenied` |
| `ActivityFeed` | The one activity/timeline component (list or timeline rail, AI actor, built-in empty state) |
| `Kbd` | Keyboard hint |
| `CardNavLink` | "Section >" link (pre-existing; now a styled link, not a button inside a link) |

---

## 7. Loaders (`components/loaders`)

| Loader | When |
|---|---|
| `Spinner`, `SkeletonCard`, `SkeletonRows`, `SkeletonMetricRow`, `PageSkeleton` | Ordinary data/UI loading |
| `AILoader` (+ `StreamingCaret`) | **Only** for AI work: pulsing AI mark, rotating stage text, shimmer lines. `bare` hides the mark when the surrounding UI already shows it. |
| `StepProgress` | Document processing (`kind="document"`) and automation runs (`kind="automation"`): ✓ done · • active · ○ pending · ✕ failed |
| `RouteProgress` | Thin top bar during route transitions (`loading.tsx`) |

---

## 8. Feature modules

### Dashboard (`elements/dashboard`, `DashboardPageComp`)
Header (greeting, summary, date range, refresh, customize) → `DashboardGrid` of modules: KPI row, Quick actions, Needs attention, AI business brief (`DashAIInsights`), Project health, Today's work, Upcoming deadlines, Recent client activity (grouped by client company, collapsible), Team activity, Recent documents, Automations. Customize mode: drag to reorder (mouse or keyboard), hide/show, reset; stored per user in `localStorage` (`mg.dashboard.layout.<userId>`). Module rows use container queries, so they fit any column.

### Clients
`ClientsPageComp` (filters, columns, bulk actions, add/edit drawer) and `ClientWorkspaceComp` (header, KPI strip, 8 tabs). Notes are internal-only and styled distinctly (amber + lock).

### Projects
`ProjectsPageComp` (List / Board), `ProjectWorkspaceComp` (header with facts strip, 9 tabs). `TaskBoard` (Kanban on a dot grid, colour-edged cards, dependency rule blocks moving to Done, undo toast), `TaskTable`, `ProjectTimeline` (Gantt, milestones, today line, delayed hatching, drag or arrow-key due-date changes), `ProjectTeam` (internal vs external), `ClientVisiblePreview`.

### Tasks
`TaskDetailPanel` (properties, AI quick actions, attachments, comments, activity), `TaskMenus` (status / reassign submenus), `CompleteToggle`.

### Kanban (`elements/board/KanbanBoard`)
Generic over item type. Live cross-column preview, muted source card, valid-column highlight, invalid-drop reason, drop flash, undo toast, screen-reader announcements. Keyboard: focus a card → Space → arrows → Space.

### AI (`elements/ai`)
| Piece | Role |
|---|---|
| `useAIConversation` | Message state: thinking → streaming → done / error / stopped; retry keeps the prompt; stop. With `live` it reads newline-delimited JSON from `/api/chat` (`text`, `tool`, `done`, `error`) and `getConversationId` creates the conversation on the first message; without it, `mockRespond` (demo). |
| `AIMarkdown` | Renders live replies (markdown + GFM tables, no raw HTML) |
| `AIChat` | Message stream, empty state with suggestions, composer (Enter / Shift+Enter, stop, attach, context chip). Empty state stays scrolled to the top; phones list suggestions as rows, answers use the full width, and `contextSlot` puts the context picker in the composer |
| `AIBlocks` | Structured answers: paragraph, **Found in your data** (facts), **Recommended next step** (suggestions), status cards, table, proposed action. Inline `[n]` citations link to records. |
| `ProposedActionCard` | Pending → Approved (executed) / Dismissed; Review opens an editable drawer. Nothing runs without approval. |
| `AIQuickActions` | Contextual AI buttons with inline results (task panel, project overview) |
| `ScopedAIChat` | AI tab inside client/project workspaces with inherited context. Live in the real app (needs `scope.id`): the first message saves a conversation scoped to the record, which then shows in the AI Assistant history; the demo uses the mock. |
| `ConversationHistory`, `AIContextPanel` | AI Assistant side columns (become drawers below lg/xl). Live: rename/delete go through `actions/ai-actions.ts`; archive is hidden (no backend). |
| `AIMark`, `AIGeneratedLabel` | AI identity marks (the mark is a spark over square glasses; the `CompanionOrb` avatar wears matching glasses) |

### Tasks (page)
`TasksPageComp` scopes My / Team / All, shares filters across `TaskTable`, `TaskBoard` and `TaskCalendar` (month grid → agenda list on mobile). Edits from a filtered view merge back into the full list.

### Documents
`DocumentsPageComp` (filters, list/grid, persistent processing strip with `StepProgress`, empty state with inline dropzone). `DocumentViewerComp`: `DocumentPreview` (page nav, zoom, find-in-document with highlights, fullscreen, download; pages have `id="page-N"`), `DocumentAIPanel` (quick actions + ask box; answers cite `#page-N`), details with processing steps + activity, version history with open/compare. **Live mode** (`live` prop, real app only): `FilePreview` shows the stored file (PDFs in the browser's own viewer, images directly, other kinds download-only) using a signed link fetched on mount via `documentFile.ts` (`getDocumentUrl`, `downloadDocumentFile`; links last 60s, so they're never kept in page data); the AI tab is a document-scoped `ScopedAIChat`; delete opens a confirm dialog and calls `deleteDocumentAction`; the page polls while the file is still processing. Versions show only v1 and activity is empty until those tables exist. `DocumentTable`'s download button uses `downloadDocumentFile` in the real app.

### Automations
`WorkflowCanvas` (React Flow): custom `StepNode` coloured by kind (trigger/condition/action/AI), hover `NodeToolbar` (configure / duplicate / delete), connection validation (no edges into triggers, no self-loops, duplicates or cycles; handles turn green/red while connecting), dot-grid background, controls, minimap, `readOnly` for viewers. `NodePalette` lists the real steps from `lib/automation-flow.ts` `PALETTE` (AI steps shown as "Soon"). The canvas is drawn as a graph but saved as a **linear rule** (one trigger → conditions → actions): `graphToRule` / `ruleToGraph` in `lib/automation-flow.ts` convert between them and reject branches, loose steps and conditions after actions. `StepSettings` (side panel) edits each step's real config (trigger picker; condition field/operator/value with member/project/client pickers from `useOrgOptions`; Create task / Update task / Notify user fields). `AutomationBuilderComp` saves through `createAutomationAction` / `updateAutomationAction` (zod messages name the step to fix), toggles and deletes for real, and keeps the animated **test run** as a preview. Run history (`RunHistory`) shows success / failed / skipped runs with their steps. Rule shapes, labels and per-trigger field whitelists live in `lib/schemas/automations.ts`.

### Reports
`elements/reports/Charts.tsx`: `TrendChart` (area + 2px line, crosshair tooltip), `RankedBars` (sorted horizontal bars, value at tip, click to drill down, optional reference line), `ColumnChart` (1–n series, legend for ≥2), `ChartFrame` (Chart / Table toggle). Series colours are `--chart-1…4`, validated with the dataviz validator against the card surface in both themes: light `#2563A8 #eb6834 #169f6e #6250d6`, dark `#3987e5 #d95926 #199e70 #9085e9`. Use them in that order; never status colours or AI gold for series. Stat tiles drill down to filtered lists. "Analyze this report with AI" opens an AI side panel.

### Team, Billing, Settings, Notifications
`TeamPageComp` (KPIs, workload meter, role changes with undo, member drawer: projects, work, activity, permissions). `BillingPageComp` (plan card, plan switcher monthly/annual, cancel/resume with confirmation, usage meters with explanations — no charts, invoices). `SettingsPageComp` + `SettingsSections` (organization + appearance previews, profile, permission matrix, password/2FA/sessions/security events, notification matrix + digest, AI preferences/usage/knowledge, integrations connect/reconnect/disconnect, export/import/retention/danger zone with type-to-confirm). `NotificationsPageComp` (category tabs with unread counts, unread-only, mark read/unread, mark all with undo).

### Create flows (`elements/create`)
`ClientFormDrawer` (also edit), `ProjectFormDrawer` (team, client collaboration + permissions), `TaskFormDrawer`, `UploadDocumentDrawer` (`UploadDropzone` + `UploadQueue` with processing stages; accepts pre-picked `files`, e.g. from the AI chat's paperclip, which upload once a project is chosen), `InviteMemberDrawer` (role + permission summary). Inline validation on blur/submit.

---

## 9. Data & backend handoff

- **Types:** `src/types/index.ts` — `Client`, `Contact`, `Project`, `Milestone`, `Task`, `DocumentItem`, `ActivityItem` (with `clientId` for grouping), `AttentionItem`, `Deadline`, `Kpi`, `AutomationSummary`, `NotificationItem`, `Person` (`external` marks client-side people), AI types (`AIMessage`, `AIBlock`, `AICitation`, `AIProposedAction`, `AIScope`, `AIConversation`).
- **Fixtures:** `lib/mock/people.ts`, `workspace.ts` (+ lookup helpers such as `getClient`, `tasksForProject`), `activity.ts`, `ai.ts` (`mockRespond`, suggestions, brief), `search.ts` (`searchAll`), `documents.ts` (pages, versions), `automations.ts` (workflows, runs, node library), `organization.ts` (team, roles/permissions, plans, usage, invoices, integrations, sessions), `reports.ts` (report series).
- **Pass 3 fixtures:** `marketing.ts` (feature panels, placeholder customer logos/stats/testimonials, grouped pricing comparison, FAQs), `portal.ts` (viewer, deliverables, client-visible activity, messages), `admin.ts` (orgs, platform KPIs, MRR/AI series, ops health, failed jobs, AI generations).
- **More types:** `Automation`, `AutomationNode`, `AutomationEdge`, `AutomationRun`, `TeamMember`, `Role`, `Plan`, `Invoice`, `UsageMeterData`, `Integration`, `Session`, `DocumentPage`, `DocumentVersion`.
- **Where to swap:**
  1. `app/**/page.tsx` — replace mock imports with fetches; keep the prop shapes.
  2. `useSubmit` (`generalUIcomp/LoadingButton.tsx`) — form saves.
  3. `useUploadQueue` (`elements/documents/UploadQueue.tsx`) — upload progress + processing status. Uploads send `indexed: false`; the indexing job sets it. The project, client and `/u/documents` pages load real rows from `listDocuments` (`server/dal/document.ts`) and their page components call `useRefreshWhileProcessing` (same folder), which runs `router.refresh()` every 4s while any row is uploading, processing or indexing (live app only). Its "AI index" column shows Indexed, Indexing…, Not supported (not PDF/Word) or Not yet.
  4. `useAIConversation` (`elements/ai/useAIConversation.ts`) — AI streaming (live on `/u/ai` and the client/project AI tabs; mock in the demo).
  5. `searchAll` (`lib/mock/search.ts`) — global search.
  6. `notify(...)` calls — keep them; call your mutation first and use `onUndo` to revert.
- **Client state that should move server-side later:** dashboard layout (`localStorage`), sidebar preference (cookie), notification read state.

---

## 10. Patterns to follow

1. Check `generalUIcomp/` and `elements/` before creating a component.
2. Use semantic tokens and opacity modifiers; add new tokens to `globals.css` for both themes.
3. Every list or section needs a loading, empty and error state (`EmptyState compact` inside modules).
4. Reversible actions → toast with `onUndo`. Irreversible → `AlertDialog` confirmation.
5. AI output is always labelled (`AIGeneratedLabel`), distinguishes facts from recommendations, cites sources, and never executes without approval.
6. Use `SidePanel` for contextual work and `Dialog`/`AlertDialog` for interruptions.
7. Status is never colour-only: chips carry text and/or an icon.
8. Server pages must not pass functions/components to client components (e.g. pass `icon` only from client files).
9. Accessibility: visible focus rings, labelled icon buttons, keyboard alternatives for drag, `aria-current` on nav, dialogs trap focus (base-ui).
10. Small screens: modules size to their own width with container queries (`@container`), not the viewport. Rows wrap instead of overflowing (actions drop to their own line, right-aligned), flex children that hold truncated text need `min-w-0`, and secondary decoration (avatar stacks, hints) is hidden before primary text is truncated. Check 320, 375, 768 and 1024px. Boards snap column by column on phones/tablets (touch: press and hold to pick a card up).

---

## 11. Build status

| Area | Status |
|---|---|
| Shell, design system, loaders, create drawers | Done |
| Dashboard, Clients, Projects, AI Assistant | Done |
| Tasks, Documents (+ viewer), Automations (+ builder), Reports, Team, Billing & Usage, Settings, Notifications | Done |
| Public site, Pricing, Auth additions (verify, reset), Onboarding, Client portal, Platform admin | Done |

Checks: `npx tsc --noEmit`, `npm run lint` (remaining warnings/errors are in pre-existing auth files and shadcn's `carousel.tsx`).

## Emails (src/emails/components)

`EmailLayout` is the shared frame: hosted PNG logo (`public/brand/managely-email-logo.png`, since email clients block SVG), white card with a tinted hero band (eyebrow pill + title, `tone` blue or gold), body, footer. Helpers: `EmailButton`, `EmailDetail`. Poppins headings load from `/fonts/Poppins-SemiBold.ttf` where clients allow web fonts. Emails: `OtpEmail` (digits in separate boxes), `InviteEmail`, `TaskAssignmentEmail`, `AutomationNotifyEmail`. Image and link URLs come from `APP_URL`.
