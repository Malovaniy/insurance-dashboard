import { createMockApi } from '../mock-api/app';

/**
 * Vercel serverless entry: serves the same mock API under /api in production.
 * `vercel.json` rewrites every /api/* path here; Express sees the original URL.
 */
export default createMockApi({ latencyMs: [200, 500] });
