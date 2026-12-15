// Service worker: po pierwszym otwarciu cała aplikacja jest w pamięci telefonu i działa bez internetu.
// Listę plików i numer wersji wpisuje scripts/sw-lista.mjs po zbudowaniu.
const WERSJA = "323242b43e25";
const PLIKI = ["./","./assets/archivo-latin-ext-wdth-normal-7khWdh9v.woff2","./assets/archivo-latin-wdth-normal-DY7AcnAa.woff2","./assets/fraunces-latin-ext-wght-italic-D03cWsDL.woff2","./assets/fraunces-latin-wght-italic-CgrjoJOe.woff2","./assets/index-DxWq3SgT.css","./assets/index-ENOTAw_I.js","./ikona-180.png","./ikona-192.png","./ikona-512.png","./ikona-maska-512.png","./ikona.svg","./index.html","./manifest.webmanifest"];
// Nazwa pamięci zawiera adres tej kopii aplikacji: dwie kopie pod jedną domeną (np. /i1/ i /i2/) nie kasują sobie plików.
const PREFIKS = 'trzy-odbicia:' + new URL(self.registration.scope).pathname + ':';
const NAZWA = PREFIKS + WERSJA;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(NAZWA).then((c) => c.addAll(PLIKI)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((klucze) => Promise.all(klucze.filter((k) => k.startsWith(PREFIKS) && k !== NAZWA).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const zadanie = e.request;
  if (zadanie.method !== 'GET' || new URL(zadanie.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.open(NAZWA).then((pamiec) => pamiec.match(zadanie, { ignoreSearch: true }).then((zPamieci) => {
      if (zPamieci) return zPamieci;
      // nawigacja bez sieci dostaje stronę główną z pamięci
      return fetch(zadanie).catch(() => (zadanie.mode === 'navigate' ? pamiec.match('./index.html').then((r) => r || Response.error()) : Response.error()));
    })),
  );
});
