'use strict';

const CACHE_VERSION = 'xiva-v1.0.10';
const SHELL_CACHE = CACHE_VERSION + '-shell';
const DATA_CACHE = 'xiva-data';
const IMAGE_CACHE = 'xiva-images';
const MAX_IMAGE_ENTRIES = 100;
const SHELL_URLS = [
    './',
    './index.html',
    './manifest.webmanifest',
    './assets/css/xiva.css',
    './assets/css/fontawesome-all.min.css',
    './assets/js/config.js',
    './assets/js/site.js',
    './assets/images/favicon.svg',
    './assets/images/icon.svg',
    './assets/images/icon-192.png',
    './assets/images/icon-512.png',
    './assets/webfonts/fa-brands-400.woff2',
    './assets/webfonts/fa-solid-900.woff2'
];

self.addEventListener('install', function (event) {
    event.waitUntil(caches.open(SHELL_CACHE).then(function (cache) {
        return cache.addAll(SHELL_URLS);
    }));
});

self.addEventListener('activate', function (event) {
    event.waitUntil(caches.keys().then(function (keys) {
        return Promise.all(keys.filter(function (key) {
            return key.indexOf('xiva-') === 0 && key !== SHELL_CACHE && key !== DATA_CACHE && key !== IMAGE_CACHE;
        }).map(function (key) { return caches.delete(key); }));
    }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('message', function (event) {
    if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', function (event) {
    const request = event.request;
    const url = new URL(request.url);
    if (request.method !== 'GET' || url.origin !== self.location.origin) return;

    const path = url.pathname;
    if (/\/data\/items\.json$/.test(path) || /\/i18n\/[^/]+\.json$/.test(path)) {
        event.respondWith(staleWhileRevalidate(request, DATA_CACHE));
        return;
    }
    if (/\/images\/(fulls|thumbs)\//.test(path)) {
        event.respondWith(cacheImage(request));
        return;
    }
    if (request.mode === 'navigate') {
        event.respondWith(cacheFirst(request, SHELL_CACHE, './index.html'));
        return;
    }
    if (path.indexOf('/assets/') !== -1 || /\/manifest\.webmanifest$/.test(path)) {
        event.respondWith(cacheFirst(request, SHELL_CACHE));
    }
});

function cacheFirst(request, cacheName, fallbackUrl) {
    return caches.open(cacheName).then(function (cache) {
        return cache.match(request).then(function (cached) {
            if (cached) return cached;
            return fetch(request).then(function (response) {
                if (!response.ok) return response;
                return cache.put(request, response.clone()).then(function () { return response; });
            }).catch(function () {
                return fallbackUrl ? cache.match(fallbackUrl) : Promise.reject(new Error('Offline'));
            });
        });
    });
}

function staleWhileRevalidate(request, cacheName) {
    return caches.open(cacheName).then(function (cache) {
        return cache.match(request).then(function (cached) {
            const update = fetch(request).then(function (response) {
                if (!response.ok) return response;
                return cache.put(request, response.clone()).then(function () { return response; });
            });
            if (cached) {
                update.catch(function () { return cached; });
                return cached;
            }
            return update.catch(function () {
                return new Response('Offline and no cached copy is available.', { status: 503, statusText: 'Offline' });
            });
        });
    });
}

function cacheImage(request) {
    return caches.open(IMAGE_CACHE).then(function (cache) {
        return cache.match(request).then(function (cached) {
            if (cached) return cached;
            return fetch(request).then(function (response) {
                if (!response.ok) return response;
                return response.clone().blob().then(function (blob) {
                    return cache.put(request, new Response(blob, {
                        status: response.status,
                        statusText: response.statusText,
                        headers: response.headers
                    })).then(function () { return trimImageCache(cache); }).then(function () { return response; });
                });
            });
        });
    });
}

function trimImageCache(cache) {
    return cache.keys().then(function (requests) {
        const excess = requests.length - MAX_IMAGE_ENTRIES;
        if (excess <= 0) return Promise.resolve();
        return Promise.all(requests.slice(0, excess).map(function (request) { return cache.delete(request); }));
    });
}