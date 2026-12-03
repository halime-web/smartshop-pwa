const CACHE_NAME = "smartshop-v3";

const STATIC_FILES = [
    "./",
    "./index.html",
    "./css/style.css",
    "./js/app.js",
    "./manifest.json",
    "./icons/icon-128.png",
    "./icons/icon-512.png"
];
self.addEventListener("install", function (event) {

    event.waitUntil(

        caches.open(CACHE_NAME)

            .then(async function (cache) {

                await Promise.all(

                    STATIC_FILES.map(async function (file) {

                        const request = new Request(file);
                        const updateURL = new URL(request.url);

                        updateURL.searchParams.set(
                            "__sw",
                            CACHE_NAME
                        );

                        const response = await fetch(updateURL);

                        if (!response.ok) {
                            throw new Error(
                                `Önbelleğe alınamadı: ${file} (${response.status})`
                            );
                        }

                        await cache.put(request, response);

                    })

                );

            })

            .then(function () {

                return self.skipWaiting();

            })

    );

});
self.addEventListener("activate", function (event) {

    event.waitUntil(

        caches.keys()

            .then(function (cacheNames) {

                return Promise.all(

                    cacheNames

                        .filter(function (name) {

                            return name.startsWith("smartshop-")
                                && name !== CACHE_NAME;

                        })

                        .map(function (name) {

                            return caches.delete(name);

                        })

                );

            })

            .then(function () {

                return self.clients.claim();

            })

    );

});
self.addEventListener("fetch", function (event) {

    if (event.request.method !== "GET") {
        return;
    }

    const url = new URL(event.request.url);

    if (
        url.origin === "https://dummyjson.com"
        && url.pathname.startsWith("/products")
    ) {

        event.respondWith(networkFirst(event.request));

    } else if (event.request.mode === "navigate") {

        event.respondWith(networkFirst(event.request));

    } else {

        event.respondWith(cacheFirst(event.request));

    }

});
async function networkFirst(request) {

    const cache = await caches.open(CACHE_NAME);

    try {

        const response = await fetch(request);

        if (!response.ok) {
            throw new Error("Ağ yanıtı başarısız");
        }

        await cache.put(request, response.clone());

        return response;

    } catch (error) {

        const cachedResponse = await cache.match(request);

        if (cachedResponse) {
            return cachedResponse;
        }

        if (request.mode === "navigate") {

            const fallback = await cache.match("./index.html");

            if (fallback) {
                return fallback;
            }

        }

        return new Response(
            "İnternet bağlantısı bulunamadı.",
            { status: 503 }
        );

    }

}
async function cacheFirst(request) {

    const cache = await caches.open(CACHE_NAME);

    const cachedResponse = await cache.match(request);

    if (cachedResponse) {
        return cachedResponse;
    }

    try {

        const response = await fetch(request);

        if (
            response.ok
            || (
                request.destination === "image"
                && response.type === "opaque"
            )
        ) {

            try {

                await cache.put(request, response.clone());

            } catch (cacheError) {

                console.warn("Önbellekleme hatası:", cacheError);

            }

        }

        return response;

    } catch (error) {

        return new Response(
            "Dosya çevrim dışı kullanılamıyor.",
            { status: 503 }
        );

    }

}
