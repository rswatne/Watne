const CACHE_NAME = "watne-shell-v10";
const APP_SHELL = [
  "/",
  "/manifest.json",
  "/style.css",
  "/beta-all.css",
  "/forside.css",
  "/cnc-mobil.css",
  "/fonts.css",
  "/assets/lucide.min.js",
  "/assets/pdfjs/pdf.min.mjs",
  "/assets/pdfjs/pdf.worker.min.mjs",
  "/js/pdfjs-loader.js?v=1",
  "/js/calculation-core.js?v=2",
  "/js/tax-rates.js?v=1",
  "/js/pwa-install.js?v=1",
  "/js/pwa.js?v=1",
  "/js/app-shell.js?v=5",
  "/js/salary-app.js?v=3",
  "/js/cnc-tools-app.js?v=1",
  "/js/app.js?v=20261201-split-modules",
  "/js/manual-library.js?v=20261201-local-pdfjs",
  "/js/production-addons.js?v=20261227-cnc-mobil",
  "/js/amount-planner.js?v=20261020-lazy-tab-calculations",
  "/js/datetime-tools.js?v=20261201-tested-date-core",
  "/js/garden-tools.js?v=1",
  "/js/forside.js?v=1",
  "/js/cnc-mobil.js?v=1",
  "/js/skattekalkulator.js?v=11",
  "/js/lonn-faktabokser.js?v=1",
  "/js/personal-finance.js?v=20261201-tested-loan-payment",
  "/js/salary-comparison.js?v=20261201-local-pdfjs",
  "/beta-layout.js?v=14",
  "/logo.png",
  "/logo.svg",
  "/assets/fonts/inter-latin-400-normal.woff2",
  "/assets/fonts/inter-latin-500-normal.woff2",
  "/assets/fonts/inter-latin-600-normal.woff2",
  "/assets/fonts/inter-latin-700-normal.woff2",
  "/assets/fonts/inter-latin-800-normal.woff2",
  "/assets/fonts/barlow-condensed-latin-500-normal.woff2",
  "/assets/fonts/barlow-condensed-latin-600-normal.woff2",
  "/assets/fonts/barlow-condensed-latin-700-normal.woff2",
  "/assets/fonts/barlow-condensed-latin-800-normal.woff2",
  "/assets/fonts/jetbrains-mono-latin-400-normal.woff2",
  "/assets/fonts/jetbrains-mono-latin-500-normal.woff2",
  "/assets/fonts/jetbrains-mono-latin-700-normal.woff2"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key !== CACHE_NAME)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || Response.error()))
  );
});
