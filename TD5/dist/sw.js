const CACHE_NAME = "boussole-3d-v1";
const APP_SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png"];
const MODEL_HOSTS = ["storage.googleapis.com", "tfhub.dev", "kaggle.com"];

function isModelFile(url) {
  return MODEL_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`));
}

const ASSET_REFERENCE = /(?:src|href)="(\.\/assets\/[^"]+)"/g;

async function cacheAppShell() {
  const cache = await caches.open(CACHE_NAME);
  await cache.addAll(APP_SHELL);
  const indexResponse = await cache.match("./index.html");
  const html = indexResponse ? await indexResponse.text() : "";
  const assets = [...html.matchAll(ASSET_REFERENCE)].map((match) => match[1]);
  await cache.addAll(assets);
}

async function putInCache(request, response) {
  const cache = await caches.open(CACHE_NAME);
  await cache.put(request, response);
}

async function networkFirst(event) {
  const { request } = event;
  try {
    const response = await fetch(request);
    event.waitUntil(putInCache(request, response.clone()));
    return response;
  } catch {
    return (
      (await caches.match(request)) ?? (await caches.match("./index.html")) ?? Response.error()
    );
  }
}

async function cacheFirst(event) {
  const { request } = event;
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) event.waitUntil(putInCache(request, response.clone()));
  return response;
}

async function deleteOldCaches() {
  const names = await caches.keys();
  await Promise.all(names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name)));
}

self.addEventListener("install", (event) => {
  event.waitUntil(cacheAppShell().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(deleteOldCaches().then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (request.mode === "navigate") {
    event.respondWith(networkFirst(event));
    return;
  }
  if (url.origin === self.location.origin || isModelFile(url)) {
    event.respondWith(cacheFirst(event));
  }
});
