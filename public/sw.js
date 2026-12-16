/* SeeU service worker: push notifications, static files cached, offline page. */
const CACHE = "seeu-v2";
const OFFLINE_URL = "/offline";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll([OFFLINE_URL, "/icons/icon-192.png"]))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return; // Supabase & co: never cached

  if (req.mode === "navigate") {
    event.respondWith(fetch(req).catch(() => caches.match(OFFLINE_URL).then((r) => r || Response.error())));
    return;
  }

  // Hashed Next.js files and icons never change: cache first.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
            }
            return res;
          })
      )
    );
  }
});

// Messages sent by the `dispatch` Edge Function through FCM: { notification: { title, body }, data: { url, kind } }.
self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data ? event.data.json() : {};
  } catch {
    /* not ours: a generic notification (browsers require one) */
  }
  const { title, body } = message.notification || {};
  const { url, kind } = message.data || {};
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(title || "SeeU", {
        body: body || "",
        icon: "/icons/icon-192.png",
        badge: "/icons/badge-96.png",
        tag: `${kind || "seeu"}-${url || ""}`,
        renotify: true,
        data: { url: url || "/" },
      }),
      // Open windows refresh their data.
      self.clients.matchAll({ type: "window" }).then((list) => list.forEach((c) => c.postMessage({ type: "push" }))),
    ])
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/", self.location.origin);
  if (target.origin !== self.location.origin) return;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (list) => {
      const client = list[0];
      if (!client) return self.clients.openWindow(target.href);
      // The app moves by itself (keeps its state); see PwaRegister.
      client.postMessage({ type: "open", url: target.pathname + target.search + target.hash });
      return client.focus();
    })
  );
});
