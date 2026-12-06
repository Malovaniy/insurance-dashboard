# Insurance Dashboard

An underwriting workspace built with Angular 22: a **Dashboard** with the underwriter's work queue, portfolio goals, market news and accounts, and an **Account** page with metrics, policies, winnability insights, broker communication and a full policies table.

- **Live demo:** https://insurance-dashboard-gamma.vercel.app
- **Repository:** https://github.com/Malovaniy/insurance-dashboard
- **Video walkthrough (3:21, no sound):** [demo.mp4 on MEGA](https://mega.nz/file/XF412LbL#o--CLQYOJacqD3a5_gF9wDnLAJVjHY_DRYoyLPjgHbA). It shows URL state, adding, editing and deleting a policy, the async validator, the rollback, the discard prompt, the viewer role and keyboard navigation.
- **Designs:** [`docs/design/dashboard.png`](docs/design/dashboard.png), [`docs/design/account.png`](docs/design/account.png)

**Try this in the demo**

- Switch the role in the user menu (avatar, top right): **Underwriter** can edit, **Viewer** is read-only. Editing controls disappear for viewers and the policy form routes are guarded.
- On the dashboard, filter, sort, group and page the accounts table, then reload the page or press Back. The state lives in the URL.
- On an account, click **Add policy** and type `MC-2026-0212`. The async validator reports it as taken.
- Save a policy whose number starts with `FAIL-` (for example `FAIL-2026-0001`). The mock API answers `500`: the optimistic row is rolled back and the form reopens with your entries.

---

## Tech stack

| Area      | Choice                                                                                                                                                |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework | **Angular 22.3**: standalone, zoneless, `OnPush`, new control flow, signal inputs/queries, `@defer`, functional guards/resolvers/interceptors         |
| State     | **@ngrx/signals 22** SignalStore per feature + facade, `rxMethod` for effects                                                                         |
| Async     | RxJS 7.8 (`switchMap`, `concatMap`, `exhaustMap`, `shareReplay`, `timer`)                                                                             |
| UI        | Hand-written SCSS with design tokens; **@angular/cdk** for Dialog, Menu and Overlay; own SVG charts; Lucide icons as a generated sprite; Manrope font |
| Forms     | Reactive Forms (typed), sync, cross-field and async validators                                                                                        |
| Mock API  | **json-server 0.17** inside an Express app (in-memory DB): local server and a Vercel serverless function                                              |
| Testing   | Vitest via `ng test` (78 unit/integration tests), **Playwright** e2e with axe-core accessibility checks                                               |
| Tooling   | TypeScript 6 strict + `strictTemplates`, ESLint (angular-eslint, template a11y rules), Prettier, GitHub Actions, Vercel                               |

## Running locally

Requires Node 22.

```bash
npm ci
npm run dev            # mock API on :3001 + app on http://localhost:4200
```

Or start each part separately:

```bash
npm run start:api      # mock API, http://localhost:3001/api
npm start              # Angular dev server, proxies /api to the mock API
```

| Script                                            | Purpose                                                               |
| ------------------------------------------------- | --------------------------------------------------------------------- |
| `npm start` / `npm run start:api` / `npm run dev` | App, mock API, or both                                                |
| `npm run build`                                   | Production build                                                      |
| `npm run lint`                                    | ESLint for TypeScript and templates                                   |
| `npm test`                                        | Unit and integration tests (Vitest)                                   |
| `npm run e2e`                                     | Playwright. Starts the API and the app itself, or reuses running ones |
| `npm run typecheck:api` / `npm run typecheck:e2e` | Type-check the mock API / e2e code                                    |
| `npm run seed`                                    | Regenerate `mock-api/db.json` from `mock-api/seed/generate.ts`        |
| `npm run icons`                                   | Rebuild the SVG icon sprite and the typed `IconName` union            |

The first Playwright run on a new machine needs a browser: `npx playwright install chromium`.

### Mock API

`mock-api/app.ts` wraps json-server's router in Express and adds custom routes and middleware. It runs locally (`mock-api/server.ts`) and on Vercel (`api/index.ts`), so the deployed app also talks to a real HTTP API. The database is an in-memory copy of the seed: every start is deterministic, and nothing is written to disk.

| Endpoint                                                                                                                         | Notes                                                  |
| -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `GET /api/accounts?q=&status=&appetite=&_sort=&_order=&_page=&_limit=`                                                           | Search, filters, sorting, pagination (`X-Total-Count`) |
| `GET /api/policies?accountId=` · `POST /api/policies` · `PATCH /api/policies/:id`                                                | Policies                                               |
| `GET /api/policies/check-unique?policyNo=&excludeId=`                                                                            | Async validator endpoint → `{ policyNo, unique }`      |
| `GET /api/workQueue?queue=assigned\|pending\|referrals`, `GET /api/news`, `GET /api/portfolioGoals`, `GET /api/me`               | Dashboard widgets, current user                        |
| `GET /api/{performance,winnability,compliance}/:accountId`                                                                       | Account insights                                       |
| `GET /api/{attention,recommendations,messages}?accountId=` · `PATCH /api/recommendations/:id` · `POST /api/messages/:id/replies` | Account blocks                                         |
| `GET /api/health`                                                                                                                | Readiness probe (public)                               |

Built-in demo behaviour:

- 300–700 ms latency, so skeletons and cancellation are visible. `MOCK_API_LATENCY=0` disables it.
- `401` without the mock bearer token.
- `403` for writes made with the viewer token.
- `500` for any write whose policy number starts with `FAIL-`.

---

## Architecture

```
src/app/
├─ core/                   app-wide singletons
│  ├─ api/                 API_URL token, auth + error interceptors, error → message mapping
│  ├─ data/                typed HTTP clients (AccountsApi, PoliciesApi, MarketApi, …)
│  ├─ models/              domain types (string unions from `as const` arrays)
│  ├─ session/             SessionStore (mock role), CurrentUserStore, roleGuard
│  ├─ notifications/       ToastStore + accessible toast outlet
│  └─ layout/              shell (skip link, landmarks), top bar, main nav, user menu
├─ shared/                 feature-agnostic building blocks
│  ├─ ui/                  card, badge, button directive, tab group, paginator, list toolbar,
│  │                       line chart, progress bar, winnability dots, skeleton, empty/error states, icon
│  ├─ pipes/ utils/        compact currency, signed percent, tones, line-of-business appearance
└─ features/               lazy-loaded, each with its own state
   ├─ dashboard/           dashboard.routes.ts, data-access/ (store, facade, URL query), components/
   └─ account/             account.routes.ts, resolvers, data-access/, components/, policy-form/
```

- **Lazy routes:**
  - `/dashboard`, `/accounts` (the accounts list) and `/accounts/:id` (account details) are separate chunks. The list page reuses the dashboard's accounts block, store and facade, so both share the same URL-synced filters; every row opens the details page.
  - The policy dialog (`policies/new`, `policies/:policyId/edit`) is its own lazy child route.
  - The lower account sections load with `@defer (on viewport)`.
- **Resolver:** `accountResolver` prefetches the account. A malformed id or a `404` redirects to the dashboard (via `RedirectCommand`) with a toast. `accountTitleResolver` sets the tab title from the same cached request.
- **Guard:** `roleGuard('underwriter', { fallback: 'parent' })` protects the policy form routes. A viewer following a deep link is sent back to the account page with an explanation. Other protected areas fall back to the dashboard.
- **Components:**
  - Only presentational inputs, or the feature **facade**: no component injects a store or `HttpClient`.
  - Shared UI is generic and typed: `ListToolbar<F, G>` uses `model.required<F>()` for its filter and grouping.

## State management: why SignalStore + facade

The brief allows plain Signals or NgRx/ComponentStore. I used **`@ngrx/signals` SignalStore, provided per lazy route, behind a thin facade**:

- **Signals all the way down.**
  - Templates read signals, and derived values are `computed`: totals, counters, exposure split, winnability level, filtered and grouped lists.
  - Nothing is recalculated by hand, and it fits zoneless change detection.
- **Scoped, not global.**
  - `DashboardStore` and `AccountStore` are in the route's `providers`, so they are created when the page opens and destroyed when it closes.
  - That also cancels their in-flight requests.
  - The only root-level state is the session role and the toast queue.
- **RxJS where it matters.** `rxMethod` keeps request orchestration in RxJS, which the brief grades: cancellation, ordering and debouncing. Signals remain the read model.
- **The facade is the component API.**
  - It exposes read-only signals and intent methods (`savePolicy`, `applyRecommendation`, `reply`, `retry…`).
  - Components never call `select`, `patchState` or store internals, so the store can be refactored or replaced without touching templates.
  - The facade can also combine stores: `AccountFacade` adds `canEdit` from the session.
- **Why not classic NgRx (actions/reducers/effects)?** It is heavier than this app needs. And why not bare signals in services? You end up re-inventing `patchState`, `rxMethod` and lifecycle hooks.

**URL as the source of truth (dashboard and Accounts list).**

- The accounts query (`q`, `status`, `appetite`, `sort`, `dir`, `page`, `size`, `group`) and the work queue tab live in query params.
- The facade parses them into a typed query: unknown values fall back to defaults.
- The store loads whenever the parsed query changes.
- Reload, Back/Forward and shared links all restore the exact view. Search typing is debounced before it touches the URL.

## Data fetching, caching and errors

| Concern            | Implementation                                                                                                                                                                                                                               |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Last request wins  | Every read goes through `rxMethod(switchMap(...))`: a newer query cancels the previous request (dashboard table, work-queue tabs, account sections).                                                                                         |
| Caching / dedupe   | `shareReplay({ bufferSize: 1, refCount: false })` for reference data (news, portfolio goals) and a per-id account cache. The resolver and the title resolver share one request. Failed requests are not cached.                              |
| Ordered writes     | Optimistic writes use `concatMap`: saves, deletes, recommendation toggles and replies reach the server in order.                                                                                                                             |
| Optimistic updates | Each write applies a change immediately: a temp row with a negative id is marked "Saving…" and its edit actions are hidden. The server copy then replaces it, or **exactly that change** is rolled back.                                     |
| Submit             | The policy form uses `exhaustMap`: a submit made while the uniqueness check is still running waits for it instead of firing twice.                                                                                                           |
| Async validation   | `policyNumberUnique` debounces with an RxJS `timer(400)`. Angular cancels stale validations, so only the last value reaches the API. Lookup failures don't block the form; the server still decides on save.                                 |
| Retries            | `retryInterceptor` retries failed **GET**s twice with exponential backoff (300 ms, 600 ms) on network errors, 429 and 502+. Writes are never retried. It sits after the error interceptor, so one toast appears after the last attempt.      |
| Auth               | `authHeaderInterceptor` adds `Authorization: Bearer mock-<role>-token`.                                                                                                                                                                      |
| Errors             | `httpErrorInterceptor` maps status codes to friendly toasts (offline, 401, 403, 404, 409, 4xx, 5xx). Requests whose UI renders its own error opt out with the `SKIP_ERROR_TOAST` context token.                                              |
| UI states          | Every section has loading (skeletons), empty and error (with **Try again**) states, driven by a `LoadStatus` union per slice.                                                                                                                |
| Subscriptions      | Components subscribe manually only for dialog flows: the policy form (submit, Escape/backdrop), the dialog route and the delete confirmation. Each ends with `takeUntilDestroyed` or `take(1)`. Store effects end with the store's injector. |
| No timers          | `setTimeout`/`setInterval` are banned by ESLint. Toast dismissal, debouncing, mock latency and the validator delay all use RxJS.                                                                                                             |

## Forms

The policy form is a CDK Dialog opened by a **route**, so it has a URL: it can be deep-linked and reloaded, and Back closes it.

- **Validators:**
  - Required fields.
  - Policy number format (`AA-2026-0001`, case-insensitive, normalised on save).
  - A cross-field date rule: both dates are required unless the policy is _Pending_, and expiration must be after effective.
  - Minimums on money fields and a range for the loss ratio.
  - An **async uniqueness check**; edits exclude their own id.
- **Error UX:**
  - Errors show after blur or submit. A server-confirmed duplicate shows as soon as the check returns.
  - Each error is linked to its field with `aria-describedby` and marked `aria-invalid`.
  - A summary near the submit button counts the fields that need attention.
  - After a failed submit, focus moves to the first invalid field.
  - A spinner and "Checking availability…" show while the check runs.
- **Unsaved edits:** Escape, the backdrop, ✕ and Cancel close an untouched form at once. With edits (or a restored draft) the footer asks "Discard your unsaved changes?" with **Keep editing** focused; a second Escape discards.
- **Delete:** row menu → **Delete policy** → a CDK `alertdialog` with Cancel focused. The row disappears at once and returns to its place if the server refuses.
- **Optimistic flow:** the dialog closes immediately and the table and cards show the new row. If the server rejects the save, the row is rolled back and the dialog reopens with the user's entries and an explanation.
- The broker reply form in Communication is a smaller reactive form with the same patterns.

Why Reactive Forms rather than Signal Forms: the brief asks for Reactive Forms, and Signal Forms are still experimental. In a zoneless app, form state that is not a signal must still reach the view: the dialog bridges `form.events` into a signal and derives its error messages from that.

## UI, accessibility and responsiveness

- **Layout:** desktop from 1280 px (the design is 1920) and tablet from 768 px. Wide tables and card rows scroll horizontally inside their own region, never the page.
- **Keyboard:**
  - A skip link and landmarks.
  - Visible focus rings everywhere.
  - Roving tab focus in tab groups.
  - CDK menus with arrow keys and focus return.
  - The dialog traps focus and restores it to the trigger.
  - Scrollable regions are focusable.
  - Sticky table headers.
  - Row highlighting: hover and keyboard focus tint the row. The active row gets a stronger tint while it is pressed or its actions menu is open. Policy rows have no link, so a click, Enter or Space marks one as active (`aria-current`), and it stays highlighted. While a policy is picked, an **Edit policy** button appears next to **Add policy** (underwriters only); a second click on the row clears the pick.
- **Semantics:**
  - Real tables with row headers, `aria-sort`, live result counts.
  - `role="meter"` for goal gauges.
  - Charts are `figure`s with an accessible data table.
  - Steppers use `aria-current="step"`.
  - Toasts are announced politely.
- **Colour contrast:** checked with axe (WCAG 2.2 AA). The design's brand blue `#3b82f6` behind white text measures 3.4:1, so filled surfaces use `#2563eb` and text links use `#60a5fa`. The look is the same, but the colours pass AA.
- **Motion:** `prefers-reduced-motion` disables animations and route view transitions.
- **Automated a11y checks:** the e2e suite runs axe on the dashboard and the account page and expects zero violations.

## Testing

- **Unit and integration:** 78 tests in 20 files (`npm test`).
  - Stores: optimistic add, edit, delete and rollback; recommendation rollback; last-request-wins.
  - Facade: URL ↔ query sync.
  - Query parsing and serialising.
  - Interceptors: auth header, error toasts and opt-out, GET retry with backoff.
  - Role guard, including the parent fallback.
  - Account resolver: success, 404 and malformed id.
  - Policy validators: format, debounced uniqueness, own number on edit, dates.
  - Policy dialog: inline errors, submit during async check, restored draft, confirm before discarding edits.
  - List filters, aggregates, pipes, toast store.
  - Components with Angular Testing Library: accounts table, policies table (filter, totals, active row and its Edit button, confirmed delete, viewer), work queue, tab group.
- **E2E (Playwright):** `e2e/policy-flow.spec.ts`
  1. Dashboard → account, rejected duplicate number, adding a policy, row and total update.
  2. `FAIL-` save: rollback and the form restored.
  3. Closing the restored form asks before discarding.
  4. A refused delete puts the policy back (the DELETE is failed in the browser, so the suite never deletes real data).
  5. Viewer redirected from the form route.
  6. A picked policy row stays active and opens in the form from the toolbar's Edit policy.
  7. axe audit of both pages.
- **Against the deployment:** `E2E_BASE_URL=https://insurance-dashboard-gamma.vercel.app npm run e2e` runs the same suite against production. All 7 tests pass there too.
- **CI:** `.github/workflows/ci.yml` runs on every PR and every push to `main` in two parallel jobs:
  - lint, type-check of the API, unit tests and build;
  - Playwright e2e, which uploads the HTML report on failure.

## Deployment

Vercel builds the app (`vercel.json`) and serves `dist/insurance-dashboard/browser` with an SPA fallback. `/api/*` is handled by the serverless function in `api/index.ts`, which mounts the same mock API.

The mock database lives in each function instance's memory. Changes made in the demo last until that instance is recycled, and they are not shared between instances.

## Deviations from the design

- **Typos fixed:** "Prorerty" → Property, "DESICION" → Decision, "Review details link" → Review details, `client&#39;s` → client's. Dates use one format, `MM/dd/yyyy`.
- **Policies table totals are computed from the rows.** The design shows a total rate change of 6.9% and a loss ratio of 58.3%, but these cannot be derived from its own rows. Here they are premium-weighted from the data: 5.4% and 41.7% for the seed.
- **Policy cards and the table show the same policies.** The design's cards include a pending _Property_ policy ($64,829.83) that is missing from the design's own table. Here both blocks read from one source, so the Property quote also appears in the table and the total counts five policies. It is seeded as an excess layer, so the exposure split stays at the design's 71.4% / 20% / 8.6%. Underwriters add policies from the **Add policy** button above the policies table.
- **Account logo:** the design uses a company logo image. Without a real asset, the app shows a line-of-business icon in the same white circle.
- **Exposure Distribution** bars are proportional to the real percentages. In the design they are drawn freehand.
- **Contrast:** as described above, the blue fills and links are slightly adjusted. The red rate-change text uses `#f07171` instead of `#cc0101`, which fails on the dark background. Secondary grey text is slightly lighter.
- **Message states:** the design shows a message with a Reply button but no "New" badge, which two states cannot express. Messages therefore have three states: `new`, `read` and `responded`.

## Done, not done, next steps

**Done.** Everything in "What needs to be implemented" and in Required Features A–H:

- both screens;
- lazy routes, URL state, resolver and guard;
- interceptors (auth, error toasts, GET retry with backoff), `switchMap`/`shareReplay`, loading/empty/error states;
- SignalStore + facade with derived state;
- reactive form with sync, cross-field and async validation, optimistic add/edit/delete with rollback, and a discard-changes guard;
- responsive desktop/tablet layout and accessibility;
- SVG charts;
- unit, e2e and accessibility tests;
- CI and hosting.

**Not done / trade-offs**

- Navigation targets outside the two screens (Brokers, Submissions, Organizations, Goals & Rules, Admin, Documents) are "Coming soon" pages. In Account Details only the **Winnability** panel is built; the other insight panels show a placeholder.
- Authentication is a mock role kept in `localStorage`; there is no login.
- Phones (< 768 px) are usable but not specifically designed.

**Next steps**

- Migrate the policy form to **Signal Forms** once stable, which removes the `form.events` → signal bridge.
- Use `httpResource` for simple read-only widgets.
- Visual regression tests (Playwright screenshots against the design).
- Optimistic concurrency (ETag / `409`) for policy edits.
- i18n and locale-aware formatting.
- A real backend or MSW for persistent demo data.

## AI and tools used

- **Claude Code** (Anthropic) was used as an AI pair programmer for the whole implementation. It helped with:
  - analysing the brief and the SVG designs, and planning the architecture;
  - writing components, stores, the mock API and tests;
  - visual checks: Playwright scripts that screenshot the app next to the design renders;
  - accessibility audits (axe) and this README.

  Every step was reviewed and approved before it was committed.

- **Angular CLI** and the official Angular AI skills (`angular-developer`, `angular-new-app`) were used to follow current Angular 22 conventions.
- **Lucide** icons, built into a sprite by `scripts/build-icons.ts`.
- **json-server**, **axe-core**, **Playwright**.

No Figma-to-code or design-to-code generators were used. The markup and styles are written by hand against the design renders.
