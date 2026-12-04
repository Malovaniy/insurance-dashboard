"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createMockApi = createMockApi;
const express_1 = __importDefault(require("express"));
const json_server_1 = __importDefault(require("json-server"));
const db_json_1 = __importDefault(require("./db.json"));
const middlewares_1 = require("./middlewares");
/**
 * Builds the mock REST API. The database lives in memory (a fresh copy of the
 * seed per app instance) so every start is deterministic and the same app can
 * run locally and inside a serverless function with a read-only filesystem.
 */
function createMockApi({ latencyMs = [300, 700], logger = false } = {}) {
    const app = (0, express_1.default)();
    const router = json_server_1.default.router(structuredClone(db_json_1.default));
    const db = router.db;
    const api = express_1.default.Router();
    if (logger) {
        api.use(middlewares_1.requestLogger);
    }
    /** Public readiness probe (used by Playwright's webServer and uptime checks). */
    api.get('/health', (_req, res) => {
        res.json({ status: 'ok' });
    });
    api.use(json_server_1.default.bodyParser);
    api.use((0, middlewares_1.latency)(...latencyMs));
    api.use(middlewares_1.requireBearerToken);
    api.use(middlewares_1.rejectViewerWrites);
    api.use(middlewares_1.faultInjection);
    /** Current user with the number of open tasks in the assigned queue. */
    api.get('/me', (_req, res) => {
        const openTasks = db.get('workQueue').value().filter((item) => item.queue === 'assigned').length;
        res.json({ ...db.get('me').value(), openTasks });
    });
    /** Async-validator endpoint: is a policy number still free? */
    api.get('/policies/check-unique', (req, res) => {
        const policyNo = String(req.query['policyNo'] ?? '')
            .trim()
            .toUpperCase();
        const excludeId = Number(req.query['excludeId'] ?? NaN);
        const taken = db.get('policies').value().some((policy) => policy.policyNo.toUpperCase() === policyNo && policy.id !== excludeId);
        res.json({ policyNo, unique: policyNo.length > 0 && !taken });
    });
    /** Replies are nested inside a message, which json-server cannot create on its own. */
    api.post('/messages/:id/replies', (req, res) => {
        const message = db
            .get('messages')
            .find({ id: Number(req.params['id']) })
            .value();
        const body = req.body;
        const text = typeof body === 'object' && body !== null && 'body' in body ? String(body.body).trim() : '';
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
