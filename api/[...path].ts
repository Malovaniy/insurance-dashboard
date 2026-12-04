import { createMockApi } from '../mock-api/app';

/** Vercel serverless entry: serves the same mock API under /api in production. */
export default createMockApi({ latencyMs: [200, 500] });
