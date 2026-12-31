export type DetectedOS = 'Windows' | 'Android' | 'macOS' | 'Linux' | 'iOS' | 'Other';
export type DetectedBrowser = 'Edge' | 'Chrome' | 'Firefox' | 'Safari' | 'Other';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

export interface HybridSyncTask {
  id: string;
  type: string;
  payload?: Record<string, string | number | boolean>;
  createdAt: number;
}

const HYBRID_SYNC_STORAGE_KEY = 'workezzy_hybrid_sync_queue_v1';
const SENSITIVE_FIELD_PATTERN =
  /^(auth|authorization|token|access_token|refresh_token|password|secret|apikey|api_key|cookie|session|card|cardnumber|cvv|pin|upipin|accountnumber|balance|salary|financial)$/i;

let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;
let initialized = false;

/**
 * Detect client OS and browser from a user-agent string.
 */
export function detectClientPlatform(
  userAgent: string = typeof navigator !== 'undefined' ? navigator.userAgent : ''
): { os: DetectedOS; browser: DetectedBrowser } {
  const ua = userAgent || '';

  let os: DetectedOS = 'Other';
  if (/iPhone|iPad|iPod/i.test(ua)) {
    os = 'iOS';
  } else if (/Android/i.test(ua)) {
    os = 'Android';
  } else if (/Windows/i.test(ua)) {
    os = 'Windows';
  } else if (/Macintosh|Mac OS X/i.test(ua)) {
    os = 'macOS';
  } else if (/Linux/i.test(ua)) {
    os = 'Linux';
  }

  let browser: DetectedBrowser = 'Other';
  if (/Edg\/|EdgA\/|EdgiOS\/|Edge\//i.test(ua)) {
    browser = 'Edge';
  } else if (/Firefox\/|FxiOS\//i.test(ua)) {
    browser = 'Firefox';
  } else if (/Chrome\/|CriOS\//i.test(ua)) {
    browser = 'Chrome';
  } else if (/Safari\//i.test(ua)) {
    browser = 'Safari';
  }

  return { os, browser };
}

/**
 * Returns true if a deferred PWA install prompt is currently available.
 */
export function canInstallPwa(): boolean {
  return deferredInstallPrompt !== null;
}

/**
 * Triggers the captured beforeinstallprompt dialog if available.
 */
export async function triggerPwaInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferredInstallPrompt) {
    return 'unavailable';
  }
  const promptEvent = deferredInstallPrompt;
  deferredInstallPrompt = null;
  await promptEvent.prompt();
  const choice = await promptEvent.userChoice;
  return choice.outcome;
}

function sanitizeSyncPayload(
  payload?: Record<string, unknown>
): Record<string, string | number | boolean> | undefined {
  if (!payload || typeof payload !== 'object') return undefined;
  const clean: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (SENSITIVE_FIELD_PATTERN.test(key)) continue;
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      clean[key] = value;
    }
  }
  return Object.keys(clean).length > 0 ? clean : undefined;
}

function readQueueFromStorage(): HybridSyncTask[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HYBRID_SYNC_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeQueueToStorage(queue: HybridSyncTask[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(HYBRID_SYNC_STORAGE_KEY, JSON.stringify(queue));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Returns the currently queued non-sensitive offline sync tasks.
 */
export function getHybridSyncQueue(): HybridSyncTask[] {
  return readQueueFromStorage();
}

/**
 * Enqueues a non-sensitive sync task for hybrid offline-to-online delivery.
 * Auth tokens, secrets, and financial fields are stripped before persistence.
 */
export function enqueueHybridSyncTask(task: {
  type: string;
  payload?: Record<string, unknown>;
}): HybridSyncTask {
  const entry: HybridSyncTask = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type: task.type,
    payload: sanitizeSyncPayload(task.payload),
    createdAt: Date.now(),
  };

  const queue = readQueueFromStorage();
  queue.push(entry);
  writeQueueToStorage(queue);
  return entry;
}

/**
 * Flushes pending offline sync tasks when the client is online.
 */
export async function flushHybridSyncQueue(
  handler?: (task: HybridSyncTask) => Promise<boolean | void>
): Promise<{ flushed: number; remaining: number }> {
  const queue = readQueueFromStorage();
  if (queue.length === 0) {
    return { flushed: 0, remaining: 0 };
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { flushed: 0, remaining: queue.length };
  }

  const remainingTasks: HybridSyncTask[] = [];
  let flushed = 0;

  for (const task of queue) {
    try {
      const result = handler ? await handler(task) : true;
      if (result === false) {
        remainingTasks.push(task);
      } else {
        flushed += 1;
      }
    } catch {
      remainingTasks.push(task);
    }
  }

  writeQueueToStorage(remainingTasks);
  return { flushed, remaining: remainingTasks.length };
}

/**
 * Requests browser Push Notification permission for security alerts.
 */
export async function requestSecurityPushPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  return Notification.requestPermission();
}

export type PwaDivision = 'cybershield' | 'hiresmart' | 'aichiefs' | 'workezzy';

const DIVISION_MANIFEST_MAP: Record<
  PwaDivision,
  { manifest: string; themeColor: string; startUrl: string }
> = {
  cybershield: {
    manifest: '/manifest-cybershield.webmanifest',
    themeColor: '#064E3B',
    startUrl: '/cybershield/dashboard',
  },
  hiresmart: {
    manifest: '/manifest-hiresmart.webmanifest',
    themeColor: '#2563EB',
    startUrl: '/hiresmart',
  },
  aichiefs: {
    manifest: '/manifest-aichiefs.webmanifest',
    themeColor: '#4C1D95',
    startUrl: '/ai-chiefs',
  },
  workezzy: {
    manifest: '/manifest.webmanifest',
    themeColor: '#6246EA',
    startUrl: '/',
  },
};

export function resolvePwaDivision(pathname: string): PwaDivision {
  const p = (pathname || '/').toLowerCase();
  if (p.startsWith('/cybershield')) return 'cybershield';
  if (p.startsWith('/ai-chiefs') || p.startsWith('/ai-ceo') || p.startsWith('/ai-cso')) {
    return 'aichiefs';
  }
  if (
    p.startsWith('/hiresmart') ||
    p.startsWith('/agency') ||
    p.startsWith('/candidate') ||
    p.startsWith('/jobs')
  ) {
    return 'hiresmart';
  }
  return 'workezzy';
}

/**
 * Updates <link rel="manifest"> and <meta name="theme-color"> so each division
 * (Cyber THaD, HireSmart, AI Boardroom) can be installed as an independent PWA.
 */
export function syncDivisionManifest(pathnameOrDivision: string): PwaDivision {
  const division: PwaDivision =
    pathnameOrDivision === 'cybershield' ||
    pathnameOrDivision === 'hiresmart' ||
    pathnameOrDivision === 'aichiefs' ||
    pathnameOrDivision === 'workezzy'
      ? pathnameOrDivision
      : resolvePwaDivision(pathnameOrDivision);

  const meta = DIVISION_MANIFEST_MAP[division];
  if (typeof document !== 'undefined') {
    const link = document.querySelector('link[rel="manifest"]');
    if (link) {
      link.setAttribute('href', meta.manifest);
    }
    const theme = document.querySelector('meta[name="theme-color"]');
    if (theme) {
      theme.setAttribute('content', meta.themeColor);
    }
  }
  return division;
}

/**
 * Initializes PWA install prompt capture, service worker registration,
 * dynamic per-division manifest switching, and offline sync queue flushing.
 */
export function initPwaManager(): void {
  if (typeof window === 'undefined' || initialized) return;
  initialized = true;

  syncDivisionManifest(window.location?.pathname ?? '/');

  window.addEventListener('popstate', () => {
    syncDivisionManifest(window.location?.pathname ?? '/');
  });

  if (typeof history !== 'undefined') {
    const origPush = history.pushState.bind(history);
    const origReplace = history.replaceState.bind(history);
    history.pushState = (...args) => {
      origPush(...args);
      syncDivisionManifest(window.location?.pathname ?? '/');
    };
    history.replaceState = (...args) => {
      origReplace(...args);
      syncDivisionManifest(window.location?.pathname ?? '/');
    };
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event as BeforeInstallPromptEvent;
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
  });

  window.addEventListener('online', () => {
    void flushHybridSyncQueue();
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type: 'ONLINE' });
    }
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data?.type === 'HYBRID_SYNC_FLUSH') {
        void flushHybridSyncQueue();
      }
    });

    const isProd = typeof import.meta !== 'undefined' && (import.meta as { env?: { PROD?: boolean } }).env?.PROD;
    if (isProd) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
      });
    }
  }
}

export function _resetPwaManagerForTests(): void {
  deferredInstallPrompt = null;
  initialized = false;
}
