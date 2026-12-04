# Insurance Dashboard — Implementation Plan

**Goal:** Build a pixel-close Angular 22 implementation of the _Dashboard_ and _Account_ screens from the provided designs, scoring on every rubric item of the test assignment (architecture, RxJS data layer, forms, a11y, quality, tests, CI, hosting).

**Architecture:** Standalone, zoneless, `OnPush` Angular 22 app split into `core/`, `shared/`, `features/`. Each lazy feature route provides its own NgRx **SignalStore** plus a thin **Facade**; components talk only to the facade (read‑only signals + intent methods). All data comes over real HTTP (`HttpClient` + functional interceptors) from a **json-server** mock API that runs locally and as a Vercel serverless function in production.

**Tech stack:** Angular 22.3 · `@ngrx/signals` 22 · `@angular/cdk` 22 (dialog, overlay/menu, a11y) · RxJS 7 · SCSS + CSS custom properties · Vitest + `@testing-library/angular` · Playwright · ESLint (`angular-eslint` 22) · json-server 0.17.4 · GitHub Actions · Vercel.

**Spec:** `Test_Assignment_Frontend.pdf` + `DASHBOARD_1.svg`, `ACCOUNT_GENERAL_1.svg` (rendered references in `docs/design/`).

---

## Global Constraints

- All code, comments, commits, PRs, README in **English**.
- Angular 22, standalone only, `@if/@for/@switch`, `@for` always with `track`.
- `strict: true` + `strictTemplates`; **no `any`** (ESLint `@typescript-eslint/no-explicit-any: error`).
- **No `setTimeout` / `setInterval`** anywhere in app code — use RxJS (`timer`, `delay`, `debounceTime`). Enforced with ESLint `no-restricted-globals`.
- No hard-coded data arrays in components; every domain value comes from the API.
- Components never inject a store or `HttpClient` directly — only their feature **Facade** (or plain `input()`s for presentational components).
- Signals out of state: facade exposes `Signal<T>` only; no `.subscribe()` in components except form streams, and those use `takeUntilDestroyed()`.
- Modern APIs: `inject()`, `input()/output()/model()`, `viewChild()`, `computed()`, `linkedSignal()`, `@let`, `host` metadata (no `@HostBinding`), functional guards/resolvers/interceptors.
- File naming per Angular v20+ style guide: `account-header.ts` / class `AccountHeader`, models keep `.model.ts`.
- Responsive: desktop ≥ 1280 px (design is 1920), tablet 768–1279 px.
- Unit tests ≥ 10, e2e ≥ 1 happy path; `lint`, `test`, `build`, `e2e` npm scripts all green.

## Key decisions (go into README)

| Topic           | Decision                                                                                                  | Why                                                                                                       |
| --------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| State           | `@ngrx/signals` SignalStore provided **per lazy route** + Facade                                          | Signal-native, scoped per feature (spec: "avoid implicit global state"), RxJS side-effects via `rxMethod` |
| Facade          | Thin injectable next to the store                                                                         | Components depend on an intent API, not on store internals; store can be swapped                          |
| Requests        | `rxMethod` + `switchMap` (list loads), `exhaustMap` (submit), `concatMap` (optimistic writes)             | Spec: cancellation / last request wins                                                                    |
| Caching         | `shareReplay({ bufferSize: 1, refCount: false })` for reference data (news, goals) + per-id account cache | Spec: dedupe/caching                                                                                      |
| Forms           | **Reactive Forms** (not Signal Forms)                                                                     | Spec explicitly asks for Reactive Forms; Signal Forms listed as next step                                 |
| HTTP            | `HttpClient` + functional interceptors, not `httpResource`                                                | Needs switchMap/shareReplay control the spec grades                                                       |
| Mock API        | json-server 0.17 (custom routes need 0.17; v1 dropped them) wrapped in an Express app                     | Same code runs locally (`start:api`) and on Vercel as a serverless function → real HTTP in prod too       |
| Latency in mock | RxJS `timer()` middleware on the server                                                                   | Makes skeletons/cancellation visible; no `setTimeout`                                                     |
| URL state       | Query params are the **source of truth** for dashboard filters; store reacts to them                      | Reload/back/forward restore state                                                                         |
| Styling         | Hand-written SCSS with design tokens, no UI kit theme                                                     | Pixel match; spec forbids ready-made admin themes                                                         |
| Charts          | Own small SVG components                                                                                  | Spec allows Canvas/SVG; zero deps                                                                         |
| Font            | Manrope (closest match to the outlined design text) via `@fontsource-variable/manrope`                    | Self-hosted, no layout shift                                                                              |

### Design fixes (documented in README)

Typos fixed: "Prorerty" → Property, "DESICION" → Decision, "Meduim" → Medium, `client&#39;s` → client's. Dates normalised to one locale format. Policy cards and the policies table come from the same data, so the totals are consistent (the design's "6.9%" total rate change is recomputed).

---

## Folder structure

```
insurance-dashboard/
├─ .github/workflows/ci.yml
├─ api/[...path].ts                 # Vercel function → mock-api/app
├─ mock-api/
│  ├─ db.json                       # seed (extended)
│  ├─ app.ts                        # express + json-server router + middlewares
│  ├─ middlewares.ts                # latency, auth check, check-unique, fault injection
│  └─ server.ts                     # local entry (port 3001)
├─ e2e/happy-path.spec.ts
├─ docs/ (plan.md, design/*.png)
├─ proxy.conf.json                  # /api → localhost:3001
├─ vercel.json                      # SPA rewrites + /api function
└─ src/
   ├─ styles/ (_tokens.scss, _typography.scss, _mixins.scss, styles.scss)
   └─ app/
      ├─ app.ts / app.html / app.config.ts / app.routes.ts
      ├─ core/
      │  ├─ api/ api-url.ts (InjectionToken), auth-header-interceptor.ts, http-error-interceptor.ts, http-error-messages.ts
      │  ├─ session/ session-store.ts (role, user), role-guard.ts
      │  ├─ notifications/ toast-store.ts, toast-outlet.ts
      │  ├─ data/ accounts-api.ts, policies-api.ts, work-queue-api.ts, insights-api.ts, messages-api.ts
      │  ├─ models/ account.model.ts, policy.model.ts, work-item.model.ts, news.model.ts, goals.model.ts, winnability.model.ts, message.model.ts, paging.model.ts
      │  └─ layout/ shell.ts, top-bar.ts, main-nav.ts, user-menu.ts
      ├─ shared/
      │  ├─ ui/ card, pill-button, tab-group (segmented), status-dot, badge, avatar, icon (+ sprite),
      │  │      progress-gauge, progress-bar, winnability-dots, skeleton, empty-state, error-state, search-input
      │  ├─ charts/ line-chart.ts, bar-meter.ts
      │  └─ pipes/ compact-currency.ts, signed-percent.ts
      └─ features/
         ├─ dashboard/
         │  ├─ dashboard.routes.ts, dashboard.ts
         │  ├─ data-access/ dashboard-store.ts, dashboard-facade.ts, accounts-query.ts
         │  └─ components/ work-queue, portfolio-goals, quick-actions, market-intelligence,
         │                 my-accounts, accounts-toolbar, accounts-table, accounts-paginator
         ├─ account/
         │  ├─ account.routes.ts, account-page.ts, account-resolver.ts
         │  ├─ data-access/ account-store.ts, account-facade.ts, policy-aggregates.ts
         │  ├─ forms/ policy-form-dialog.ts, policy-number-unique.ts (async validator), policy-validators.ts
         │  └─ components/ account-header, needs-attention, performance-metrics, policy-cards,
         │                 account-status, compliance-checklist, decision-support-nav,
         │                 winnability-panel, recommendations, communication, message-card,
         │                 reply-form, policies-table
         └─ coming-soon/ coming-soon.ts   # Brokers, Submissions, … nav targets
```

---

## Mock API

**Seed (`mock-api/db.json`)** — extends the spec seed, keeps its field names:

| Collection             | Key fields                                                                                                                                                                                                                              | Size             |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| `me`                   | `name`, `initials`, `openTasks`                                                                                                                                                                                                         | 1                |
| `accounts`             | `id, name, type, line, broker, renewalDate, premium, ratedPremium, lossRatio, appetite (High/Medium/Cautious), status (Active/Under review), triage, winnability {score, label}, segment, owner, address, accountNo, underwriter, logo` | ~24 (pagination) |
| `policies`             | spec fields + `expiringTech, expiringPremium, renewalToTech, renewalTech, renewalPremium, lossRatio` (`premium` = renewal premium)                                                                                                      | ~60              |
| `workQueue`            | spec fields + `queue (assigned/pending/referrals), originator, client, line, status, created, accountId`                                                                                                                                | ~25              |
| `news`                 | spec fields + `severity (high/medium/low)`                                                                                                                                                                                              | 6                |
| `portfolioGoals`       | loss ratio / retention gauges, new business & GWP targets                                                                                                                                                                               | 1                |
| `attention`            | `accountId, title, subtitle, linkLabel`                                                                                                                                                                                                 | 3 per account    |
| `performance`          | `accountId, lossRatioTarget, premiumGrowth, premiumActual, premiumTarget, lossRatioHistory[]`                                                                                                                                           | per account      |
| `winnability`          | `accountId, score, history[{month, score}], marketAvg, topCompetitor, increasing[], decreasing[]`                                                                                                                                       | per account      |
| `recommendations`      | `accountId, title, description, applied`                                                                                                                                                                                                | 2 per account    |
| `stages`, `compliance` | `accountId, stage`, `accountId, items[{label, done}]`                                                                                                                                                                                   | per account      |
| `messages`             | `accountId, subject, author, date, preview, attachments, status (new/responded), replies[]`                                                                                                                                             | 4 per account    |

**Endpoints** (json-server conventions + custom):

- `GET /api/accounts?q=&status=&appetite=&_sort=&_order=&_page=&_limit=` → `X-Total-Count`
- `GET /api/accounts/:id`, `GET /api/policies?accountId=`, `POST/PATCH/DELETE /api/policies/:id`
- `GET /api/workQueue?queue=`, `GET /api/news`, `GET /api/portfolioGoals`, account sub-resources by `accountId`
- `GET /api/policies/check-unique?policyNo=` → `{ unique: boolean }` (custom)
- `PATCH /api/recommendations/:id`, `POST /api/messages/:id/replies` (custom)

**Middlewares:** 300–700 ms latency (`timer`), `401` when `Authorization` header is missing, fault injection: any write whose `policyNo` starts with `FAIL-` or header `x-mock-fail: 1` → `500` (demonstrates rollback + error toast).

---

## Routing

```
''                → redirect 'dashboard'
'dashboard'       → loadChildren dashboard.routes   (providers: DashboardStore, DashboardFacade)
'accounts/:id'    → loadChildren account.routes     (providers: AccountStore, AccountFacade; resolve: account)
   'policies/new'          → PolicyFormDialog route  canActivate: roleGuard('underwriter')
   'policies/:policyId'    → PolicyFormDialog route  canActivate: roleGuard('underwriter')
'admin'           → coming-soon, canActivate: roleGuard('underwriter')
'brokers' | 'submissions' | 'organizations' | 'goals' → coming-soon
'**'              → not-found
```

`provideRouter(routes, withComponentInputBinding(), withViewTransitions(), withInMemoryScrolling())`. Role is switched in the avatar (`AR`) menu and persisted in `localStorage`; viewer → guard redirects back with a toast, edit buttons hidden.

Dashboard URL: `/dashboard?queue=assigned&q=acme&status=Active&appetite=High&sort=renewalDate&dir=asc&page=2&size=10`.

---

## Tasks

Each task ends green on `npm run lint && npm test && npm run build` and is one meaningful commit (Conventional Commits). Milestones M1–M5 each land as a PR into `main` so CI runs on PRs.

### M1 — Foundation

**Task 1: Scaffold & tooling**

- `npx @angular/cli@latest new insurance-dashboard --style=scss --routing --ssr=false --zoneless --ai-config=none --interactive=false` (in the existing repo folder).
- Add `@ngrx/signals`, `@angular/cdk`, `@fontsource-variable/manrope`, `angular-eslint`, `@testing-library/angular`, `@playwright/test`, `json-server@0.17.4`, `tsx`, `concurrently`.
- ESLint rules: no-explicit-any, no-restricted-globals (setTimeout/setInterval), `@angular-eslint/prefer-on-push-component-change-detection`, `prefer-signals`, template a11y rules.
- Scripts: `start` (ng serve + proxy), `start:api`, `dev` (both), `build`, `lint`, `test` (vitest, single run), `e2e`.
- `.github/workflows/ci.yml`: on `pull_request` + push to `main`: `npm ci → lint → test → build`, separate `e2e` job (Playwright, chromium).
- **Done when:** CI green on first PR.

**Task 2: Mock API**

- Files: `mock-api/*`, `api/[...path].ts`, `vercel.json`, `proxy.conf.json`.
- Interfaces produced: endpoints table above.
- Smoke check: `curl :3001/api/accounts?_page=1&_limit=5 -i` shows `X-Total-Count`; `check-unique` returns `{unique:false}` for `PL-2025-0001`.

**Task 3: Design system**

- `_tokens.scss` (colors sampled from SVG: bg `#121622`, card `#1F2433`-ish, primary `#3B82F6`, success, warning, danger; radii, spacing, type scale), background glow ellipses, focus ring.
- Shared UI: `Card`, `PillButton`, `TabGroup` (roving tabindex via CDK `FocusKeyManager`, `role="tablist"`), `StatusDot`, `Badge`, `Avatar`, `Icon` (inline SVG sprite, Lucide MIT), `Skeleton`, `EmptyState`, `ErrorState`, `SearchInput`, `WinnabilityDots`, `ProgressBar`, `ProgressGauge`.
- Pipes: `CompactCurrency` (`2300000 → $2.3M`, `875000 → $875K`), `SignedPercent`.
- **Tests:** `compact-currency.spec.ts` (boundaries 999→$999, 1000→$1K, 2_300_000→$2.3M, 28_400_000→$28.4M); `tab-group.spec.ts` (ArrowRight moves focus + selection, `aria-selected`).

**Task 4: Core — HTTP, session, toasts, shell**

- `API_URL` token; `authHeaderInterceptor` adds `Authorization: Bearer mock-<role>-token`; `httpErrorInterceptor` maps status → message (`0` offline, `401`, `404`, `409`, `5xx`) and pushes a toast unless `HttpContextToken SKIP_ERROR_TOAST` is set.
- `ToastStore` (signal list; auto-dismiss via `timer` in `rxMethod`), `ToastOutlet` (`aria-live="polite"`).
- `SessionStore` (root, the only global state: user + role), `roleGuard(role): CanActivateFn`.
- Shell: `TopBar` (greeting "Hi Arthur, welcome! You have N open tasks." from `me`), `MainNav` (horizontal scroll with arrow buttons, `routerLinkActive`, keyboard scroll), `UserMenu` (CDK menu: switch role).
- **Tests:** `auth-header-interceptor.spec.ts`, `http-error-interceptor.spec.ts` (500 → toast text "Something went wrong on our side…"), `role-guard.spec.ts` (viewer → `UrlTree('/dashboard')`).

### M2 — Dashboard

**Task 5: Dashboard data-access**

- `accounts-query.ts`: `AccountsQuery` type + `parseAccountsQuery(params: ParamMap): AccountsQuery` / `toQueryParams(q): Params` (defaults omitted from URL, invalid values fall back).
- `DashboardStore` (`signalStore` with `withState`, `withComputed`, `withMethods`, `withHooks`):
  - state: `accounts`, `total`, `accountsStatus: 'idle'|'loading'|'success'|'error'`, `workQueue` per tab, `goals`, `news`.
  - `loadAccounts = rxMethod<AccountsQuery>(pipe(debounceTime(250) for q only, distinctUntilChanged(deepEqual), switchMap(...)))`.
  - computed: `queueCounts` (Assigned 12 / Pending 8 / Referrals 3), `pageCount`, `isEmpty`.
- `DashboardFacade`: reads `ActivatedRoute.queryParamMap` → `toSignal` → feeds store; intent methods `setSearch`, `toggleFilter`, `setSort`, `setPage`, `selectQueue` that **navigate** (`router.navigate([], { queryParams, queryParamsHandling: 'merge', replaceUrl })`).
- **Tests:** `accounts-query.spec.ts` (round-trip, defaults, garbage input); `dashboard-store.spec.ts` (two quick queries → first request cancelled, only second result stored, via `HttpTestingController`).

**Task 6: Dashboard UI** (match `DASHBOARD_1.svg`)

- `WorkQueue` (tabs with counts, table, row highlight, kebab menu, skeleton rows), `PortfolioGoals` (gauge bars with target markers), `QuickActions` (New Submission → opens policy dialog for the first account / others → coming-soon), `MarketIntelligence` (severity dot list), `MyAccounts` = `AccountsToolbar` (search, Filter CDK menu with checkboxes, Sort menu, Group by status/appetite, + New) + `AccountsTable` (sticky header, sortable headers with `aria-sort`, row → `/accounts/:id`, Enter/Space opens, active row highlight) + `AccountsPaginator`.
- Loading/empty/error states for every block.
- **Test:** `accounts-table.spec.ts` (renders rows, clicking "Renewal date" header emits sort, `aria-sort` updates).

### M3 — Account page

**Task 7: Account data-access**

- `accountResolver: ResolveFn<Account>` (404 → redirect `/dashboard` + toast).
- `AccountStore`: `account` (from resolver via `withComponentInputBinding` → `facade.init(account)`), `policies`, `performance`, `winnability`, `recommendations`, `messages`, `stage`, `compliance`; parallel loads with `forkJoin`; per-slice status.
- `policy-aggregates.ts` (pure): `rateChange(p)`, `policyTotals(policies)`, `exposureDistribution(policies)` (premium share per line) — used by `computed`.
- Optimistic writes (`concatMap`): `savePolicy`, `applyRecommendation`, `replyToMessage` — apply locally, call API, on error restore snapshot + toast.
- **Tests:** `policy-aggregates.spec.ts` (Marine Cargo 605k→625k = 3.3%, totals); `account-store.spec.ts` (optimistic add then 500 → list restored); `account-resolver.spec.ts` (404 → `UrlTree('/dashboard')`).

**Task 8: Account UI** (match `ACCOUNT_GENERAL_1.svg`)

- Breadcrumbs, `AccountHeader`, `NeedsAttention`, `PerformanceMetrics` (winnability, loss ratio vs target, premium growth, exposure bars from aggregates), `PolicyCards` (horizontal scroll), `AccountStatus` (stepper, `aria-current="step"`), `ComplianceChecklist`, `DecisionSupportNav` (left nav, Winnability active; other sections → empty states), `WinnabilityPanel` (score + `LineChart` trend + position `BarMeter`s + increasing/decreasing factors), `Recommendations` (Apply → optimistic), `Communication` (search/filter, `MessageCard`, inline `ReplyForm`), `PoliciesTable` (totals row via `computed`, row actions menu: Edit).
- `@defer (on viewport)` for Communication and Policies table with skeleton placeholders.

**Task 9: Policy form**

- `PolicyFormDialog` (CDK Dialog opened by the child route; closing navigates back; focus trapped and restored).
- Reactive form: `policyNo` (required, pattern `^[A-Z]{2}-\d{4}-\d{4}$`, async `policyNumberUnique` with `timer(400)` debounce + `switchMap`, skips own number on edit), `lob` (select), `effective`/`expiration` (required, group validator `expiration > effective`), premiums (required, min 0).
- UX: inline errors after touch, `aria-describedby`, pending spinner on async check, submit disabled while invalid/pending, submit-loading, optimistic insert + rollback.
- **Tests:** `policy-number-unique.spec.ts` (debounce: 3 rapid values → 1 request; taken → `{ policyNoTaken: true }`); `policy-form-dialog.spec.ts` (Testing Library: invalid dates show message, submit disabled).

### M4 — Quality

**Task 10: Responsive & a11y pass**

- Tablet layout (dashboard side column wraps below, tables scroll horizontally with sticky first column), visible focus, skip link, landmark roles, `aria-label` on icon buttons, colour contrast check, `prefers-reduced-motion`.

**Task 11: E2E happy path**

- `e2e/happy-path.spec.ts`: open dashboard → type "Maritime" → URL has `q=Maritime` → reload keeps filter → open account → "Add policy" → fill form (unique check passes) → save → row appears in policies table and totals update.
- Playwright `webServer` starts API + app.

### M5 — Ship

**Task 12: Deploy & README**

- Connect repo to Vercel (user, once), verify `/api/*` function + SPA rewrites, set URL in README.
- README: stack & versions, run instructions, architecture diagram, state choice reasoning, data fetching/caching/error strategy, a11y notes, design fixes, AI/tools used and where, done / not done / next steps (Signal Forms migration, SSR, i18n, real auth).
- Optional: Loom script.

---

## Review Focus

1. **Rapid filter changes / back-forward navigation** — URL and table must always agree; stale responses never overwrite newer ones (store test in Task 5 + e2e reload check).
2. **Invalid query params** (`page=-1`, `sort=foo`) — fall back to defaults, never blank screen (`accounts-query.spec.ts`).
3. **Failed write** — optimistic change is rolled back and a toast explains why (`account-store.spec.ts`, `FAIL-` policy numbers).
4. **Keyboard-only use** — tabs, menus, table rows, dialog all operable and focus returns to the trigger (`tab-group.spec.ts`, manual pass in Task 10).
5. **Unknown account id** — resolver redirects with a toast instead of rendering an empty page (resolver test in Task 7).

## Execution & time

~12 tasks, roughly in the order above. I implement them in this session (native mode), verifying each with lint/test/build and screenshots against the design, then run one independent code review over the whole branch before the final PR.
