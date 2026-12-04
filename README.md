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
