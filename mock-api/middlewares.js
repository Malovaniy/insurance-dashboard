"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FAIL_PREFIX = void 0;
exports.latency = latency;
exports.requireBearerToken = requireBearerToken;
exports.rejectViewerWrites = rejectViewerWrites;
exports.faultInjection = faultInjection;
exports.requestLogger = requestLogger;
const rxjs_1 = require("rxjs");
/** Policy numbers starting with this prefix make write requests fail (rollback demo). */
exports.FAIL_PREFIX = 'FAIL-';
/**
 * Adds a random delay to every response so loading states and request
 * cancellation are observable. Implemented with RxJS instead of timers.
 */
function latency(minMs, maxMs) {
    return (_req, _res, next) => {
        if (maxMs <= 0) {
            next();
            return;
        }
        const delay = minMs + Math.round(Math.random() * (maxMs - minMs));
        (0, rxjs_1.timer)(delay).subscribe(() => next());
    };
}
/** Rejects requests without the mock bearer token set by the Angular interceptor. */
function requireBearerToken(req, res, next) {
    const header = req.header('authorization') ?? '';
    if (!/^Bearer mock-[a-z]+-token$/.test(header)) {
        res.status(401).json({ message: 'Missing or invalid mock token.' });
        return;
    }
    next();
}
/** Viewers have a read-only token: block writes server-side as well. */
function rejectViewerWrites(req, res, next) {
    const isWrite = req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS';
    if (isWrite && req.header('authorization') === 'Bearer mock-viewer-token') {
        res.status(403).json({ message: 'Viewers cannot modify data.' });
        return;
    }
    next();
}
/**
 * Fault injection: `x-mock-fail: 1` or a policy number with the FAIL- prefix
 * produces a 500 so the client can demonstrate optimistic rollback.
 */
function faultInjection(req, res, next) {
    const body = req.body;
    const policyNo = typeof body === 'object' && body !== null && 'policyNo' in body ? String(body.policyNo) : '';
    if (req.header('x-mock-fail') === '1' || policyNo.toUpperCase().startsWith(exports.FAIL_PREFIX)) {
        res.status(500).json({ message: 'Simulated server failure.' });
        return;
    }
    next();
}
/** Minimal access log: method, url, status and duration. */
function requestLogger(req, res, next) {
    const started = Date.now();
    res.on('finish', () => {
        console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - started}ms`);
    });
    next();
}
