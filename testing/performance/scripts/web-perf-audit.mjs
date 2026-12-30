/**
 * Executable frontend Web Vitals & route-transition performance audit using Playwright.
 * Collects real FCP, DOM load, transfer size, and route timing metrics against a local server.
 *
 * Output: testing/performance/reports/web-perf-report.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const reportDir = path.resolve(__dirname, '../reports');
fs.mkdirSync(reportDir, { recursive: true });

const BASE_URL = process.env.WEB_BASE_URL || 'http://127.0.0.1:5173';

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  // Lightweight mock so authenticated routes can be benchmarked cleanly without external DB
  await page.route('**/api/**', async (route) => {
    const p = new URL(route.request().url()).pathname;
    if (p === '/api/user/userdashboard') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ userData: { user: { _id: 'u1', name: 'Perf User', email: 'p@test.local', age: 22, role: 'user' }, teamInformation: null } }),
      });
    }
    if (p === '/api/owner/tournamentlist') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ tournamentData: [] }) });
    }
    if (p === '/api/owner/matches') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [] }) });
    }
    if (p === '/api/owner/registerdteam') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ registerData: [] }) });
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({}) });
  });

  const metrics = {};

  for (const route of ['/login', '/signup']) {
    const start = Date.now();
    await page.goto(`${BASE_URL}${route}`, { waitUntil: 'load' });
    const nav = await page.evaluate(() => {
      const e = performance.getEntriesByType('navigation')[0];
      const fcp = performance.getEntriesByName('first-contentful-paint')[0];
      const domNodes = document.querySelectorAll('*').length;
      return {
        domContentLoadedMs: e ? Math.round(e.domContentLoadedEventEnd) : null,
        loadEventMs: e ? Math.round(e.loadEventEnd) : null,
        fcpMs: fcp ? Math.round(fcp.startTime) : null,
        transferSizeBytes: e ? e.transferSize : null,
        domNodes,
      };
    });
    metrics[route] = { wallMs: Date.now() - start, ...nav };
  }

  // Authenticated routes
  await page.evaluate(() => {
    localStorage.setItem('storingToken', 'perf-mock-token');
    localStorage.setItem('userRole', 'user');
  });

  for (const route of ['/home', '/tournaments', '/matches']) {
    const start = Date.now();
    await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' });
    const domNodes = await page.evaluate(() => document.querySelectorAll('*').length);
    metrics[route] = { wallMs: Date.now() - start, domNodes };
  }

  await browser.close();

  const report = {
    generatedAt: new Date().toISOString(),
    target: BASE_URL,
    note: 'Single-user synthetic Chromium measurement on local server (not multi-user backend load).',
    metrics,
  };

  const outPath = path.join(reportDir, 'web-perf-report.json');
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}

main().catch((err) => {
  console.error('Web perf audit failed:', err.message);
  process.exit(1);
});
