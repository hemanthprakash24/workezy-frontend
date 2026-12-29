import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

const extDir = path.resolve('c:/hemanth/workezy/shield-frontend/clients/browser');
const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cybershield-ext-'));

const server = http.createServer((_req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Legitimate site OK');
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const legitUrl = `http://127.0.0.1:${port}/`;

async function testSession(blockedUrl) {
  const ctx = await chromium.launchPersistentContext(userDataDir, {
    headless: true,
    channel: 'chromium',
    args: [
      `--disable-extensions-except=${extDir}`,
      `--load-extension=${extDir}`,
    ],
  });
  try {
    const page = await ctx.newPage();
    let blockedErr = '';
    try {
      await page.goto(blockedUrl, { timeout: 8000 });
    } catch (err) {
      blockedErr = String(err?.message || err);
    }
    if (!blockedErr.includes('ERR_BLOCKED_BY_CLIENT')) {
      throw new Error(`Expected ERR_BLOCKED_BY_CLIENT for ${blockedUrl}, got: ${blockedErr || 'page loaded'}`);
    }

    const legitPage = await ctx.newPage();
    const resp = await legitPage.goto(legitUrl, { timeout: 8000, waitUntil: 'domcontentloaded' });
    const body = await legitPage.textContent('body');
    if (!resp || resp.status() !== 200 || body?.trim() !== 'Legitimate site OK') {
      throw new Error(`Legitimate URL failed: status=${resp?.status()} body=${body}`);
    }
    return blockedErr.split('\n')[0];
  } finally {
    await Promise.race([ctx.close(), new Promise((r) => setTimeout(r, 2000))]);
  }
}

try {
  const first = await testSession('http://kyc-update-alert-verify.example/');
  const afterRestart = await testSession('http://sbi-kyc-blocked-urgent.example/');
  console.log(JSON.stringify({ ok: true, firstBlock: first, afterRestartBlock: afterRestart, legitStatus: 200 }));
} finally {
  server.closeAllConnections?.();
  server.close();
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
}
process.exit(0);
