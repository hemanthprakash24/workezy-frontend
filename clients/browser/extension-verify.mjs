import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

const extDir = path.resolve('clients/browser');
const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cybershield-ext-'));

const server = http.createServer((_req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Legitimate site OK');
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const legitUrl = `http://127.0.0.1:${port}/`;

async function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const freePort = typeof addr === 'object' && addr ? addr.port : 0;
      srv.close(() => resolve(freePort));
    });
  });
}

async function testSession(blockedUrl) {
  const cdpPort = await getFreePort();
  const proc = spawn(
    chromium.executablePath(),
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--enable-unsafe-extension-debugging',
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let browser;
  try {
    for (let i = 0; i < 40; i++) {
      try {
        browser = await chromium.connectOverCDP(`http://127.0.0.1:${cdpPort}`);
        break;
      } catch {
        await new Promise((r) => setTimeout(r, 200));
      }
    }
    if (!browser) {
      throw new Error(`Timed out connecting to Chromium CDP on port ${cdpPort}`);
    }

    const cdp = await browser.newBrowserCDPSession();
    await cdp.send('Extensions.loadUnpacked', { path: extDir });

    const ctx = browser.contexts()[0];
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
    if (browser) {
      await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 2000))]);
    }
    if (!proc.killed) {
      proc.kill();
    }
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
