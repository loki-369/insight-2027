/* Offline cache for INSIGHT 5.0 Campus Guide (/campus-guide/).
 * Bump CACHE_VERSION whenever any file in /campus-guide/ or its logos change. */
'use strict';

var CACHE_VERSION = 'insight-cg-v3';
var PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './cg-mobile.css',
  './assets/index-Dtm1QOoC.js?v=2',
  './assets/index-P6J2c0wJ.css',
  './fonts/dmsans-var.woff',
  './fonts/inter-Regular.woff',
  './fonts/inter-SemiBold.woff',
  './fonts/inter-Bold.woff',
  '../assets/logos/mes.webp',
  '../assets/logos/kshec.webp',
  '../assets/logos/insight-5-0.webp',
  '../assets/favicon-64.png',
  '../assets/apple-touch-icon.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(function (cache) { return cache.addAll(PRECACHE_URLS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(
          keys.filter(function (k) { return k.indexOf('insight-cg-') === 0 && k !== CACHE_VERSION; })
              .map(function (k) { return caches.delete(k); })
        );
      })
      .then(function () { return self.clients.claim(); })
  );
});

function isHashedOrFont(url) {
  return url.pathname.indexOf('/campus-guide/assets/') === 0 ||
         url.pathname.indexOf('/campus-guide/fonts/') === 0;
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* HTML navigations: network-first so updates arrive promptly, fall back to cached map */
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            caches.open(CACHE_VERSION).then(function (cache) { cache.put(req, copy); });
          }
          return res;
        })
        .catch(function () {
          return caches.match('./index.html').then(function (hit) {
            return hit || caches.match('./');
          });
        })
    );
    return;
  }

  /* Hashed JS/CSS and fonts: cache-first for instant offline loads */
  if (isHashedOrFont(url)) {
    event.respondWith(
      caches.match(req).then(function (cached) {
        if (cached) return cached;
        return fetch(req).then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            caches.open(CACHE_VERSION).then(function (cache) { cache.put(req, copy); });
          }
          return res;
        });
      })
    );
    return;
  }

  /* Other same-origin files (cg-mobile.css, manifest, logos, icons): stale-while-revalidate */
  if (url.pathname.indexOf('/campus-guide/') === 0 || url.pathname.indexOf('/assets/') === 0) {
    event.respondWith(
      caches.match(req).then(function (cached) {
        var net = fetch(req).then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            caches.open(CACHE_VERSION).then(function (cache) { cache.put(req, copy); });
          }
          return res;
        }).catch(function () { return cached; });
        return cached || net;
      })
    );
  }
});
