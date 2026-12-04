"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const port = Number(process.env['MOCK_API_PORT'] ?? 3001);
const latencyMax = Number(process.env['MOCK_API_LATENCY'] ?? 700);
(0, app_1.createMockApi)({ latencyMs: [Math.min(300, latencyMax), latencyMax], logger: true }).listen(port, () => {
    console.log(`Mock API listening on http://localhost:${port}/api`);
});
