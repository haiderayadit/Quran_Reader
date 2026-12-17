/* Quran Reader V5.5 - offline shell.
   Caches the text (markup, styles, font, scripts) so the mushaf opens without a
   connection. Audio and tafsir stay network-only on purpose: they are large and
   change, and a partial audio cache is worse than an honest failure.
   Bump CACHE_VERSION when any shell file changes; activation deletes older caches. */
'use strict';

const CACHE_VERSION = '5.5.0';
const CACHE_NAME = 'quran-reader-shell-' + CACHE_VERSION;
const SHELL = [
  './',
  './index.html',
  './style.css',
  './amiri.woff2',
  './amiri-quran.woff2',
  './geometry.svg',
  './quran.js',
  './surah-names.js',
  './icons.js',
  './catalog.js',
  './web-player.js',
  './reader.js',
  './features.js',
  './ambient.js',
  './archive.js',
  './gallery.js',
  './scroll-top.js',
  './site-meta.js',
  './volume-control.js',
  './media-actions.js',
  './seasons.js',
  './theme-init.js',
  './sw-register.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // recitation audio, tafsir, visit counter

  // Pages: fresh copy when online, cached shell when not.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('./index.html', {ignoreSearch: true})));
    return;
  }

  // Same-origin assets: cached copy first, refreshed in the background of a miss.
  event.respondWith(
    caches.match(request, {ignoreSearch: true}).then(cached => cached || fetch(request).then(response => {
      if (response.ok && response.type === 'basic') {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }))
  );
});
