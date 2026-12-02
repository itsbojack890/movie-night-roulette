

const CACHE = "movie-night-v4";

const FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./Movie%20Night%20Roullete.png"
];


self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key =>
          key.startsWith("movie-night-") &&
          key !== CACHE
        ).map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  const allowed = FILES.map(file =>
    new URL(file, self.registration.scope).href
  );

  if (!allowed.includes(url.href)) return;

  event.respondWith(
    fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE)
          .then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(async () => {
      return await caches.match(request) ||
        Response.error();
    })
  );
});
