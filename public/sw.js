const STATIC_CACHE = 'workezzy-shell-v1';
const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/workezzy-logo.png?v=3e5424f2',
];

const SENSITIVE_PATH_PATTERN =
  /\/(api|auth|token|session|payment|billing|invoice|wallet|upi|bank|financial|security-report|private-report|cybershield\/report)(\/|$)/i;
const SENSITIVE_QUERY_PATTERN = /(token|auth|secret|password|session|apikey|api_key|card|cvv|upi)=/i;
const STATIC_ASSET_PATTERN = /\.(js|css|png|jpg|jpeg|svg|webp|ico|woff2?|webmanifest|json)$/i;

function isNeverCacheRequest(request, url) {
  if (!request || request.method !== 'GET') return true;
  if (url.origin !== self.location.origin) return true;

  if (
    request.headers &&
    (request.headers.has('authorization') ||
      request.headers.has('x-auth-token') ||
      request.headers.has('cookie'))
  ) {
    return true;
  }

  if (url.pathname.startsWith('/api/') || url.pathname === '/api') return true;
  if (SENSITIVE_PATH_PATTERN.test(url.pathname)) return true;
  if (SENSITIVE_QUERY_PATTERN.test(url.search)) return true;

  return false;
}

function isStaticAsset(url) {
  return STATIC_ASSET_PATTERN.test(url.pathname) && !url.pathname.startsWith('/api/');
}

async function relayToClients(message) {
  const clientList = await self.clients.matchAll({
    type: 'window',
    includeUncontrolled: true,
  });
  for (const client of clientList) {
    client.postMessage(message);
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) =>
      Promise.allSettled(SHELL_ASSETS.map((asset) => cache.add(asset)))
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== STATIC_CACHE).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Security invariant: NEVER cache /api/, auth headers, tokens, financial data, or private security reports.
  if (isNeverCacheRequest(request, url)) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (
            response &&
            response.ok &&
            response.type === 'basic' &&
            !response.headers.get('set-cookie')
          ) {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(async () => {
          const cached = (await caches.match('/index.html')) || (await caches.match('/'));
          return cached || Response.error();
        })
    );
    return;
  }

  if (isStaticAsset(url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (
            response &&
            response.ok &&
            response.type === 'basic' &&
            !response.headers.get('set-cookie') &&
            !isNeverCacheRequest(request, url)
          ) {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      })
    );
  }
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (data.type === 'ONLINE' || data.type === 'HYBRID_SYNC') {
    event.waitUntil(relayToClients({ type: 'HYBRID_SYNC_FLUSH', source: data.type }));
  }
});

self.addEventListener('sync', (event) => {
  if (event.tag === 'workezzy-hybrid-sync' || event.tag === 'sync') {
    event.waitUntil(relayToClients({ type: 'HYBRID_SYNC_FLUSH', source: 'sync' }));
  }
});

self.addEventListener('push', (event) => {
  let payload = {};
  if (event.data) {
    try {
      payload = event.data.json();
    } catch {
      payload = { body: event.data.text() };
    }
  }

  const title = typeof payload.title === 'string' && payload.title ? payload.title : 'Workezzy CyberShield';
  const body =
    typeof payload.body === 'string' && payload.body
      ? payload.body
      : 'Security alert update available.';
  const targetUrl =
    typeof payload.url === 'string' && payload.url.startsWith('/')
      ? payload.url
      : '/cybershield/dashboard';

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: '/workezzy-logo.png?v=3e5424f2',
      badge: '/workezzy-logo.png?v=3e5424f2',
      data: { url: targetUrl },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || '/cybershield/dashboard';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          if ('navigate' in client && typeof client.navigate === 'function') {
            return client.navigate(targetUrl);
          }
          return client;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
