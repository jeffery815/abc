
const CACHE_NAME = 'military-quiz-v4';

const FILES_TO_CACHE = [
    './',
    './index.html',
    './manifest.json'
];

// 安裝離線快取
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(FILES_TO_CACHE))
            .then(() => self.skipWaiting())
    );
});

// 清除舊版本快取
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys
                    .filter(key =>
                        key.startsWith('military-quiz-') &&
                        key !== CACHE_NAME
                    )
                    .map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

// 優先讀取網路最新版，沒有網路時使用離線快取
self.addEventListener('fetch', event => {
    if (
        event.request.method !== 'GET' ||
        new URL(event.request.url).origin !== self.location.origin
    ) return;

    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);

        try {
            const response = await fetch(event.request);

            if (response.ok) {
                await cache.put(
                    event.request,
                    response.clone()
                );
            }

            return response;

        } catch (error) {
            return await cache.match(event.request) ||
                (
                    event.request.mode === 'navigate'
                    ? await cache.match('./index.html')
                    : null
                ) ||
                Response.error();
        }
    })());
});
