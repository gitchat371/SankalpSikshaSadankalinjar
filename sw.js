const CACHE_NAME = "sankalp-school-v1";

const APP_FILES = [
  "./",
  "./index.html",
  "./app.js",
  "./config.js",
  "./manifest.json"
];

self.addEventListener("install", function (event) {

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) {
        return cache.addAll(APP_FILES);
      })
  );

  self.skipWaiting();

});


self.addEventListener("activate", function (event) {

  event.waitUntil(
    caches.keys().then(function (keys) {

      return Promise.all(
        keys
          .filter(function (key) {
            return key !== CACHE_NAME;
          })
          .map(function (key) {
            return caches.delete(key);
          })
      );

    })
  );

  self.clients.claim();

});


self.addEventListener("fetch", function (event) {

  event.respondWith(

    fetch(event.request)
      .catch(function () {
        return caches.match(event.request);
      })

  );

});