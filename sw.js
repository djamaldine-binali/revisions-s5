const CACHE = "revisions-s5";
const SHELL = [
  "./",
  "index.html",
  "app.css",
  "stars.css",
  "labo.css",
  "app.js",
  "dom.js",
  "cheer.js",
  "stars.js",
  "labo.js",
  "labos/index.js",
  "labos/figure.js",
  "labos/text.js",
  "labos/aplysie.js",
  "labos/blocs.js",
  "labos/cloche.js",
  "labos/complots.js",
  "labos/conditions.js",
  "labos/droite.js",
  "labos/fixer.js",
  "labos/gain.js",
  "labos/groupes.js",
  "labos/habitude.js",
  "labos/labyrinthe.js",
  "labos/lecture.js",
  "labos/lien.js",
  "labos/liste.js",
  "labos/memoires.js",
  "labos/moderation.js",
  "labos/parents.js",
  "labos/plusieurs.js",
  "labos/scenes.js",
  "labos/synapse.js",
  "labos/trace.js",
  "labos/volume.js",
  "data.js",
  "quizzes.js",
  "exams.js",
  "trame.js",
  "programme.js",
  "docs/pages.js",
  "docs/glossary.js",
  "manifest.webmanifest",
  "blots/ter.png",
  "blots/cli.png",
  "blots/soc.png",
  "blots/ppo.png",
  "blots/neu.png",
  "blots/mep.png",
  "blots/sta.png",
  "blots/ang.png",
  "stars/star.webp",
  "stars/light.webp",
  "stars/small.webp",
  "stars/badge-cli.webp",
  "stars/badge-soc.webp",
  "stars/badge-ppo.webp",
  "stars/badge-neu.webp",
  "stars/badge-mep.webp",
  "stars/badge-sta.webp",
  "stars/badge-ang.webp",
  "rewards/tarte.webp",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

// Drops what an older version cached and no longer uses (like the old font).
async function prune() {
  const keep = new Set(SHELL.map((path) => new URL(path, self.registration.scope).href));
  const cache = await caches.open(CACHE);
  for (const request of await cache.keys()) {
    const url = new URL(request.url);
    if (!url.pathname.endsWith(".jpg") && !keep.has(url.origin + url.pathname)) await cache.delete(request);
  }
}

self.addEventListener("activate", (event) => event.waitUntil(prune().then(() => self.clients.claim())));

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  // Sheet images carry their version in ?v=, so a cached copy is never stale.
  if (url.pathname.endsWith(".jpg") && url.searchParams.has("v")) {
    event.respondWith(caches.match(request).then((cached) => cached ?? fetch(request)));
    return;
  }
  event.respondWith(networkFirst(event));
});

// Network first so a new plan shows up as soon as the tablet is online.
async function networkFirst(event) {
  const { request } = event;
  try {
    const response = await fetch(request, { cache: "no-cache" });
    if (response.ok) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy)));
    }
    return response;
  } catch {
    const cached = await caches.match(request, { ignoreSearch: request.mode === "navigate" });
    return cached ?? Response.error();
  }
}

self.addEventListener("message", (event) => {
  if (event.data === "save-docs") event.waitUntil(saveDocs());
});

// Keeps every sheet on the tablet so it can be read offline, and drops old versions.
async function saveDocs() {
  const response = await fetch("docs/files.json", { cache: "no-cache" });
  const wanted = new Set((await response.json()).map((file) => new URL(file, self.registration.scope).href));
  const cache = await caches.open(CACHE);

  for (const request of await cache.keys()) {
    const url = new URL(request.url);
    if (url.pathname.endsWith(".jpg") && !wanted.has(url.href)) await cache.delete(request);
  }

  const missing = [];
  for (const url of wanted) {
    if (!(await cache.match(url))) missing.push(url);
  }
  // A failed image is simply fetched again the next time the app opens.
  await Promise.allSettled(missing.map((url) => cache.add(url)));
}

// A reward ticket was used: only the phones that asked for it on admin.html get this.
self.addEventListener("push", (event) => {
  const { title, body } = event.data.json();
  event.waitUntil(self.registration.showNotification(title, { body, icon: "icons/icon-192.png" }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow("admin.html"));
});
