import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  _resetPwaManagerForTests,
  canInstallPwa,
  detectClientPlatform,
  enqueueHybridSyncTask,
  flushHybridSyncQueue,
  getHybridSyncQueue,
  initPwaManager,
  requestSecurityPushPermission,
  triggerPwaInstall,
} from '../utils/pwaManager';

const ROOT = path.resolve(__dirname, '../..');

function createStorageMock() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, val: string) => {
      store.set(key, String(val));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => store.clear(),
  };
}

describe('manifest.webmanifest', () => {
  it('preserves Workezzy branding and includes required PWA fields & shortcuts', () => {
    const raw = fs.readFileSync(path.join(ROOT, 'public/manifest.webmanifest'), 'utf8');
    const manifest = JSON.parse(raw);

    expect(manifest.name).toBe('Workezzy');
    expect(manifest.short_name).toBe('Workezzy');
    expect(manifest.id).toBe('/');
    expect(manifest.scope).toBe('/');
    expect(manifest.start_url).toBe('/app');
    expect(manifest.display).toBe('standalone');

    const maskableIcon = manifest.icons.find(
      (icon: { purpose?: string }) => icon.purpose === 'any maskable'
    );
    expect(maskableIcon).toBeDefined();

    const shortcutUrls = manifest.shortcuts.map((s: { url: string }) => s.url);
    expect(shortcutUrls).toEqual(
      expect.arrayContaining(['/cybershield/dashboard', '/ai-chiefs', '/hiring', '/hiresmart'])
    );
  });

  it('provides independent installable manifests & icons for Cyber THaD, HireSmart, and AI Boardroom', () => {
    const specs = [
      { file: 'manifest-cybershield.webmanifest', id: '/cybershield', startUrl: '/cybershield/dashboard', icon: '/pwa-cybershield.svg' },
      { file: 'manifest-hiresmart.webmanifest', id: '/hiresmart', startUrl: '/hiresmart', icon: '/pwa-hiresmart.svg' },
      { file: 'manifest-aichiefs.webmanifest', id: '/ai-chiefs', startUrl: '/ai-chiefs', icon: '/pwa-aichiefs.svg' },
    ];
    for (const s of specs) {
      const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', s.file), 'utf8'));
      expect(m.id).toBe(s.id);
      expect(m.start_url).toBe(s.startUrl);
      expect(m.display).toBe('standalone');
      expect(m.icons.some((i: { src: string }) => i.src === s.icon)).toBe(true);
      expect(fs.existsSync(path.join(ROOT, 'public', s.icon.slice(1)))).toBe(true);
    }
  });
});

describe('public/sw.js security invariants', () => {
  function loadServiceWorkerHarness() {
    const swCode = fs.readFileSync(path.join(ROOT, 'public/sw.js'), 'utf8');
    const listeners = new Map<string, (event: unknown) => void>();
    const cachePutSpy = vi.fn();
    const cacheMatchSpy = vi.fn(async () => undefined);
    const cacheAddSpy = vi.fn(async () => undefined);
    const showNotificationSpy = vi.fn(async () => undefined);
    const skipWaitingSpy = vi.fn();
    const postMessageSpy = vi.fn();

    const mockCache = {
      put: cachePutSpy,
      match: cacheMatchSpy,
      add: cacheAddSpy,
    };

    const selfMock = {
      location: { origin: 'https://workezzy.example' },
      addEventListener: (type: string, fn: (event: unknown) => void) => {
        listeners.set(type, fn);
      },
      skipWaiting: skipWaitingSpy,
      registration: {
        showNotification: showNotificationSpy,
      },
      clients: {
        claim: vi.fn(async () => undefined),
        matchAll: vi.fn(async () => [{ postMessage: postMessageSpy, focus: vi.fn() }]),
        openWindow: vi.fn(async () => undefined),
      },
    };

    const cachesMock = {
      open: vi.fn(async () => mockCache),
      match: cacheMatchSpy,
      keys: vi.fn(async () => []),
      delete: vi.fn(async () => true),
    };

    const fetchMock = vi.fn(async () => ({
      ok: true,
      type: 'basic',
      headers: new Headers(),
      clone: () => ({ ok: true, type: 'basic', headers: new Headers() }),
    }));

    const context = vm.createContext({
      self: selfMock,
      caches: cachesMock,
      fetch: fetchMock,
      URL,
      Response: { error: () => ({ ok: false, status: 500 }) },
      Promise,
    });
    vm.runInContext(swCode, context);

    return {
      listeners,
      cachePutSpy,
      cacheMatchSpy,
      showNotificationSpy,
      skipWaitingSpy,
      postMessageSpy,
      fetchMock,
    };
  }

  it('never intercepts or caches /api/, auth headers, tokens, financial, or private security reports', async () => {
    const { listeners, cachePutSpy, fetchMock } = loadServiceWorkerHarness();
    const fetchHandler = listeners.get('fetch')!;
    expect(fetchHandler).toBeDefined();

    const sensitiveRequests = [
      { url: 'https://workezzy.example/api/cybershield/scan', method: 'GET', headers: new Headers() },
      { url: 'https://workezzy.example/api/auth/session', method: 'GET', headers: new Headers() },
      {
        url: 'https://workezzy.example/assets/app.js',
        method: 'GET',
        headers: new Headers({ Authorization: 'Bearer secret-jwt' }),
      },
      { url: 'https://workezzy.example/payment/checkout', method: 'GET', headers: new Headers() },
      { url: 'https://workezzy.example/security-report/123', method: 'GET', headers: new Headers() },
      { url: 'https://workezzy.example/index.html?token=abc', method: 'GET', headers: new Headers() },
    ];

    for (const req of sensitiveRequests) {
      const respondWith = vi.fn();
      fetchHandler({ request: req, respondWith });
      expect(respondWith).not.toHaveBeenCalled();
    }

    expect(cachePutSpy).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('caches safe static shell assets and supports SKIP_WAITING, push, and ONLINE relay', async () => {
    const { listeners, cachePutSpy, skipWaitingSpy, showNotificationSpy, postMessageSpy } =
      loadServiceWorkerHarness();

    const fetchHandler = listeners.get('fetch')!;
    let respondedPromise: Promise<unknown> | undefined;
    fetchHandler({
      request: {
        url: 'https://workezzy.example/assets/main.js',
        method: 'GET',
        mode: 'cors',
        headers: new Headers(),
      },
      respondWith: (p: Promise<unknown>) => {
        respondedPromise = p;
      },
    });
    expect(respondedPromise).toBeDefined();
    await respondedPromise;
    expect(cachePutSpy).toHaveBeenCalledTimes(1);

    const messageHandler = listeners.get('message')!;
    messageHandler({ data: { type: 'SKIP_WAITING' } });
    expect(skipWaitingSpy).toHaveBeenCalledTimes(1);

    let syncWait: Promise<unknown> | undefined;
    messageHandler({
      data: { type: 'ONLINE' },
      waitUntil: (p: Promise<unknown>) => {
        syncWait = p;
      },
    });
    await syncWait;
    expect(postMessageSpy).toHaveBeenCalledWith({ type: 'HYBRID_SYNC_FLUSH', source: 'ONLINE' });

    const pushHandler = listeners.get('push')!;
    let pushWait: Promise<unknown> | undefined;
    pushHandler({
      data: { json: () => ({ title: 'Alert', body: 'Phishing blocked', url: '/cybershield/dashboard' }) },
      waitUntil: (p: Promise<unknown>) => {
        pushWait = p;
      },
    });
    await pushWait;
    expect(showNotificationSpy).toHaveBeenCalledWith(
      'Alert',
      expect.objectContaining({
        body: 'Phishing blocked',
        data: { url: '/cybershield/dashboard' },
      })
    );
  });
});

describe('pwaManager.ts', () => {
  let windowListeners: Map<string, Array<(e?: unknown) => void>>;
  let onlineState: boolean;

  beforeEach(() => {
    _resetPwaManagerForTests();
    windowListeners = new Map();
    onlineState = true;

    const storage = createStorageMock();
    vi.stubGlobal('localStorage', storage);
    vi.stubGlobal('navigator', {
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Edg/120.0.0.0',
      get onLine() {
        return onlineState;
      },
    });
    vi.stubGlobal('window', {
      addEventListener: (type: string, fn: (e?: unknown) => void) => {
        const list = windowListeners.get(type) || [];
        list.push(fn);
        windowListeners.set(type, list);
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('detects OS and browser accurately from userAgent', () => {
    expect(
      detectClientPlatform(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36 Edg/122.0.0.0'
      )
    ).toEqual({ os: 'Windows', browser: 'Edge' });

    expect(
      detectClientPlatform(
        'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/122.0.0.0 Mobile Safari/537.36'
      )
    ).toEqual({ os: 'Android', browser: 'Chrome' });

    expect(
      detectClientPlatform(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_3 like Mac OS X) AppleWebKit/605.1.15 Version/17.3 Mobile/15E148 Safari/604.1'
      )
    ).toEqual({ os: 'iOS', browser: 'Safari' });

    expect(
      detectClientPlatform(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.2 Safari/605.1.15'
      )
    ).toEqual({ os: 'macOS', browser: 'Safari' });

    expect(
      detectClientPlatform('Mozilla/5.0 (X11; Linux x86_64; rv:123.0) Gecko/20100101 Firefox/123.0')
    ).toEqual({ os: 'Linux', browser: 'Firefox' });
  });

  it('captures beforeinstallprompt and triggers PWA install cleanly', async () => {
    initPwaManager();
    expect(canInstallPwa()).toBe(false);

    const promptMock = vi.fn(async () => undefined);
    const preventDefault = vi.fn();
    const handlers = windowListeners.get('beforeinstallprompt') || [];
    expect(handlers.length).toBe(1);

    handlers[0]({
      preventDefault,
      platforms: ['web'],
      prompt: promptMock,
      userChoice: Promise.resolve({ outcome: 'accepted', platform: 'web' }),
    });

    expect(preventDefault).toHaveBeenCalledTimes(1);
    expect(canInstallPwa()).toBe(true);

    const outcome = await triggerPwaInstall();
    expect(outcome).toBe('accepted');
    expect(promptMock).toHaveBeenCalledTimes(1);
    expect(canInstallPwa()).toBe(false);
  });

  it('sanitizes sensitive fields from offline sync queue and flushes when online', async () => {
    initPwaManager();

    const task = enqueueHybridSyncTask({
      type: 'cybershield_telemetry_ping',
      payload: {
        deviceType: 'desktop',
        token: 'secret-token-must-be-stripped',
        authorization: 'Bearer 123',
        password: 'pw',
        cardNumber: '4111',
        alertCount: 2,
      },
    });

    expect(task.payload).toEqual({ deviceType: 'desktop', alertCount: 2 });
    expect(getHybridSyncQueue()).toHaveLength(1);

    onlineState = false;
    const offlineResult = await flushHybridSyncQueue();
    expect(offlineResult).toEqual({ flushed: 0, remaining: 1 });

    onlineState = true;
    const onlineHandlers = windowListeners.get('online') || [];
    expect(onlineHandlers.length).toBe(1);
    onlineHandlers[0]();

    await new Promise((r) => setTimeout(r, 0));
    expect(getHybridSyncQueue()).toHaveLength(0);
  });

  it('handles push notification permission requests', async () => {
    expect(await requestSecurityPushPermission()).toBe('unsupported');

    const requestPermission = vi.fn(async () => 'granted' as NotificationPermission);
    vi.stubGlobal('window', {
      Notification: { permission: 'default', requestPermission },
      addEventListener: vi.fn(),
    });
    vi.stubGlobal('Notification', { permission: 'default', requestPermission });

    expect(await requestSecurityPushPermission()).toBe('granted');
    expect(requestPermission).toHaveBeenCalledTimes(1);
  });
});
