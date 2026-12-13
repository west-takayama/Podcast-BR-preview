// Retires the service worker of the earlier preview at this path. It deletes no cache:
// the origin is shared with the production app, whose service worker manages its own caches.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", event => event.waitUntil(self.registration.unregister()));
