/* =========================================================
   FITELA/ELE - SERVICE WORKER

   Estratégia:
   - Arquivos do próprio app (html, css, js, manifest):
     "rede primeiro, cache como reserva" -> sempre tenta
     buscar a versão mais nova; só usa cache se estiver
     offline. Assim, atualizar CACHE_NAME já é suficiente
     para forçar a versão nova, sem precisar apagar cache
     manualmente no DevTools.

   - Outros recursos (ícones, imagens etc.):
     "cache primeiro" -> mais rápido, já que raramente mudam.
   ========================================================= */

const CACHE_NAME = "fitela-ele-v2";

const APP_FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./manifest.json"
];


/* =========================================================
   INSTALL
========================================================= */

self.addEventListener("install", event => {

    event.waitUntil(

        caches
            .open(CACHE_NAME)
            .then(cache => {

                return cache.addAll(APP_FILES);

            })

    );

    self.skipWaiting();

});


/* =========================================================
   ACTIVATE
========================================================= */

self.addEventListener("activate", event => {

    event.waitUntil(

        caches.keys().then(keys => {

            return Promise.all(

                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))

            );

        })

    );

    self.clients.claim();

});


/* =========================================================
   FETCH
========================================================= */

function isAppFile(url) {

    return (
        url.endsWith("/") ||
        url.endsWith("index.html") ||
        url.endsWith("style.css") ||
        url.endsWith("script.js") ||
        url.endsWith("manifest.json")
    );
}

self.addEventListener("fetch", event => {

    const url = event.request.url;

    /*
       O Supabase e outras APIs externas
       não serão colocados no cache.
    */

    if (
        url.includes("supabase.co") ||
        url.includes("youtube.com") ||
        url.includes("googleapis.com") ||
        url.includes("jsdelivr.net")
    ) {

        return;

    }


    /*
       Arquivos do próprio app: rede primeiro.
       Garante que uma atualização do script.js
       (ou de qualquer arquivo do app) apareça
       imediatamente, sem cache travando a versão antiga.
    */

    if (isAppFile(url)) {

        event.respondWith(

            fetch(event.request)
                .then(response => {

                    if (
                        response &&
                        response.status === 200
                    ) {

                        const responseClone =
                            response.clone();

                        caches
                            .open(CACHE_NAME)
                            .then(cache => {

                                cache.put(
                                    event.request,
                                    responseClone
                                );

                            });

                    }

                    return response;

                })
                .catch(() => {

                    /*
                       Offline: usa o que tiver em cache.
                    */

                    return caches
                        .match(event.request)
                        .then(cachedResponse => {

                            return (
                                cachedResponse ||
                                caches.match("./index.html")
                            );

                        });

                })

        );

        return;

    }


    /*
       Outros arquivos (ícones, imagens): cache primeiro,
       já que raramente mudam e isso deixa o app mais rápido.
    */

    event.respondWith(

        caches
            .match(event.request)
            .then(cachedResponse => {

                if (cachedResponse) {

                    return cachedResponse;

                }


                return fetch(event.request)
                    .then(response => {

                        if (
                            !response ||
                            response.status !== 200 ||
                            response.type === "opaque"
                        ) {

                            return response;

                        }


                        const responseClone =
                            response.clone();


                        caches
                            .open(CACHE_NAME)
                            .then(cache => {

                                cache.put(
                                    event.request,
                                    responseClone
                                );

                            });


                        return response;

                    })
                    .catch(() => {

                        return caches.match(
                            "./index.html"
                        );

                    });

            })

    );

});