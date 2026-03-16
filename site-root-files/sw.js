/* Sedirads Service Worker (root scope) */
const CACHE_VERSION = 'sedirads-v19';
const CORE_ASSETS = [
  '/',
  '/offline.html',
  '/manifest.webmanifest',
  '/pwa/icons/icon-192.png',
  '/pwa/icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_VERSION).then((cache) => cache.addAll(CORE_ASSETS)).catch(()=>{}));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => (k !== CACHE_VERSION ? caches.delete(k) : null)));
    } catch(e) {}
    await self.clients.claim();
  })());
});

const PULL_URL = '/index.php?page=ajax&action=runhook&hook=sedirads_pull&ajaxRequest=1&nolog=1';
const ACK_URL  = '/index.php?page=ajax&action=runhook&hook=sedirads_ack&ajaxRequest=1&nolog=1';

function stripLeadingHtmlComment(text) {
  return (text || '').replace(/^\s*<!--[\s\S]*?-->\s*/,'').trim();
}
function parseJsonLoose(text){
  let clean = stripLeadingHtmlComment(text || '');
  clean = clean.replace(/^\uFEFF/, '');
  const a = clean.indexOf('{');
  const b = clean.lastIndexOf('}');
  if(a >= 0 && b > a) clean = clean.slice(a,b+1);
  try { return JSON.parse(clean); } catch(e) { return null; }
}

async function pullNotificationPayload() {
  const sub = await self.registration.pushManager.getSubscription();
  if (!sub || !sub.endpoint) return null;

  const url = PULL_URL + (PULL_URL.indexOf('?')>=0?'&':'?') + '_=' + Date.now();
  const res = await fetch(url, {
    method: 'POST',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', 'Accept':'application/json', 'X-Requested-With':'XMLHttpRequest', 'Cache-Control':'no-cache' },
    body: JSON.stringify({ endpoint: sub.endpoint })
  });

  const text = await res.text().catch(()=> '');
  const data = parseJsonLoose(text);
  if (!res.ok || !data || !data.title) return null;
  return data;
}

async function ackNotification(campaignId) {
  try {
    const sub = await self.registration.pushManager.getSubscription();
    if (!sub || !sub.endpoint) return;

    const url = ACK_URL + (ACK_URL.indexOf('?')>=0?'&':'?') + '_=' + Date.now();
    await fetch(url, {
      method: 'POST',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', 'Accept':'application/json', 'X-Requested-With':'XMLHttpRequest', 'Cache-Control':'no-cache' },
      body: JSON.stringify({ endpoint: sub.endpoint, campaign_id: campaignId })
    });
  } catch(e) {}
}

self.addEventListener('push', (event) => {
  event.waitUntil((async () => {
    const payload = await pullNotificationPayload();
    if (!payload) return;

    const title = payload.title || 'إشعار جديد';
    const options = {
      body: payload.body || '',
      icon: payload.icon || '/pwa/icons/icon-192.png',
      badge: payload.badge || '/pwa/icons/icon-192.png',
      image: payload.image || undefined,
      data: { url: payload.url || '/', campaign_id: payload.campaign_id || 0 }
    };

    await self.registration.showNotification(title, options);
    if (payload.campaign_id) await ackNotification(payload.campaign_id);
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification && event.notification.data && event.notification.data.url) ? event.notification.data.url : '/';
  event.waitUntil((async () => {
    const allClients = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of allClients) {
      if ('focus' in c) {
        try { await c.navigate(url); } catch(e) {}
        return c.focus();
      }
    }
    return clients.openWindow(url);
  })());
});
