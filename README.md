# Insurance Dashboard

Angular 22 implementation of an underwriting **Dashboard** and **Account** screen (test assignment).

> Work in progress. See [`docs/plan.md`](docs/plan.md) for the implementation plan. Full documentation lands with the final milestone.

## Scripts

| Script              | Purpose                                                                      |
| ------------------- | ---------------------------------------------------------------------------- |
| `npm start`         | Angular dev server on http://localhost:4200 (proxies `/api` to the mock API) |
| `npm run start:api` | Mock REST API (json-server) on http://localhost:3001                         |
| `npm run dev`       | Both of the above                                                            |
| `npm run build`     | Production build                                                             |
| `npm run lint`      | ESLint (TypeScript + templates)                                              |
| `npm test`          | Unit tests (Vitest)                                                          |
| `npm run e2e`       | End-to-end tests (Playwright)                                                |

## Mock API

`npm run start:api` serves an in-memory [json-server](https://github.com/typicode/json-server/tree/v0) API under `http://localhost:3001/api`, seeded from `mock-api/db.json` (regenerate with `npm run seed`). The same Express app runs as a Vercel serverless function in production (`api/[...path].ts`), so the deployed app talks to a real HTTP API as well.

| Endpoint                                                                                                                         | Notes                                                            |
| -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `GET /api/accounts?q=&status=&appetite=&_sort=&_order=&_page=&_limit=`                                                           | Filters, full-text search, sorting, pagination (`X-Total-Count`) |
| `GET /api/policies?accountId=` · `POST/PATCH/DELETE /api/policies/:id`                                                           | Policies CRUD                                                    |
| `GET /api/policies/check-unique?policyNo=&excludeId=`                                                                            | Async validator endpoint → `{ policyNo, unique }`                |
| `GET /api/workQueue?queue=assigned\|pending\|referrals`                                                                          | Dashboard work queue                                             |
| `GET /api/news`, `GET /api/portfolioGoals`, `GET /api/me`                                                                        | Dashboard widgets, current user                                  |
| `GET /api/{performance,winnability,compliance}/:accountId`                                                                       | Account insights                                                 |
| `GET /api/{attention,recommendations,messages}?accountId=` · `PATCH /api/recommendations/:id` · `POST /api/messages/:id/replies` | Account blocks                                                   |

Behaviour built in for demos: 300–700 ms latency (`MOCK_API_LATENCY` to change, `0` disables), `401` without the mock bearer token, `403` for writes with the viewer token, and `500` for any write whose policy number starts with `FAIL-` (shows optimistic rollback).
