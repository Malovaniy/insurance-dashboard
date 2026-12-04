import express, { type Express } from 'express';
import jsonServer from 'json-server';
import seed from './db.json';
import {
  faultInjection,
  latency,
  rejectViewerWrites,
  requestLogger,
  requireBearerToken,
} from './middlewares';

interface Options {
  /** Simulated latency range in milliseconds. */
  latencyMs?: [number, number];
  /** Log requests to stdout. */
  logger?: boolean;
}

interface PolicyRecord {
  id: number;
  policyNo: string;
}

interface MessageRecord {
  id: number;
  replies: { id: number; author: string; body: string; sentAt: string }[];
  status: string;
}

interface WorkItemRecord {
  queue: string;
  status: string;
}

/**
 * Builds the mock REST API. The database lives in memory (a fresh copy of the
 * seed per app instance) so every start is deterministic and the same app can
 * run locally and inside a serverless function with a read-only filesystem.
 */
export function createMockApi({ latencyMs = [300, 700], logger = false }: Options = {}): Express {
  const app = express();
  const router = jsonServer.router(structuredClone(seed));
  const db = router.db;
  const api = express.Router();

  if (logger) {
    api.use(requestLogger);
  }
  /** Public readiness probe (used by Playwright's webServer and uptime checks). */
  api.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  api.use(jsonServer.bodyParser);
  api.use(latency(...latencyMs));
  api.use(requireBearerToken);
  api.use(rejectViewerWrites);
  api.use(faultInjection);

  /** Current user with the number of open tasks in the assigned queue. */
  api.get('/me', (_req, res) => {
    const openTasks = (db.get('workQueue').value() as WorkItemRecord[]).filter(
      (item) => item.queue === 'assigned',
    ).length;
    res.json({ ...(db.get('me').value() as object), openTasks });
  });

  /** Async-validator endpoint: is a policy number still free? */
  api.get('/policies/check-unique', (req, res) => {
    const policyNo = String(req.query['policyNo'] ?? '')
      .trim()
      .toUpperCase();
    const excludeId = Number(req.query['excludeId'] ?? NaN);
    const taken = (db.get('policies').value() as PolicyRecord[]).some(
      (policy) => policy.policyNo.toUpperCase() === policyNo && policy.id !== excludeId,
    );
    res.json({ policyNo, unique: policyNo.length > 0 && !taken });
  });

  /** Replies are nested inside a message, which json-server cannot create on its own. */
  api.post('/messages/:id/replies', (req, res) => {
    const message = db
      .get('messages')
      .find({ id: Number(req.params['id']) })
      .value() as MessageRecord | undefined;
    const body: unknown = req.body;
    const text =
      typeof body === 'object' && body !== null && 'body' in body ? String(body.body).trim() : '';
    if (!message) {
      res.status(404).json({ message: 'Message not found.' });
      return;
    }
    if (!text) {
      res.status(422).json({ message: 'Reply text is required.' });
      return;
    }
    const reply = {
      id: message.replies.reduce((max, item) => Math.max(max, item.id), 0) + 1,
      author: 'Arthur Reed',
      body: text,
      sentAt: new Date().toISOString(),
    };
    message.replies.push(reply);
    message.status = 'responded';
    db.write();
    res.status(201).json(reply);
  });

  api.use(router);
  app.use('/api', api);
  return app;
}
