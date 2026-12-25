// The arcade without internet (players' page, peasant-s-bargain.github.io/vp-planner/).
// Everything is asked from the network first, so a new version always shows at once. Without a connection, or when
// it takes more than WAIT, the copy kept from last time is used. The games are on another address and keep themselves
// there (sw.js and shared/offline.js in the site repo).
'use strict';
var CACHE = 'vb-arcade-1', WAIT = 3000;
var THUMBS = 'https://kallejandersson.github.io/planner/thumbs/';
var slowUntil = 0; // after one slow answer the rest of the page doesn't wait too

// The page, with all it loads, read from the page itself so there is no list to keep up to date.
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (cache) {
    return fetch('./', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('no page');
      var copy = r.clone();
      return r.text().then(function (html) {
        var files = [], m, find = /(?:src|href)="((?:css|js|icons)\/[^"]+|manifest\.webmanifest)"/g;
        while ((m = find.exec(html))) files.push(m[1]);
        return Promise.all([cache.put('./', copy), cache.addAll(files.concat('css/fonts/silkscreen-400.woff2', 'data/seed.json'))]);
      });
    });
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return /^vb-arcade-/.test(k) && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function save(key, res) {
  var copy = res.clone();
  return caches.open(CACHE).then(function (c) { return c.put(key, copy); }).catch(function () { /* full: never mind */ });
}

self.addEventListener('fetch', function (e) {
  var req = e.request, url = req.url.split(/[?#]/)[0];
  if (req.method !== 'GET') return;
  if (url.indexOf(THUMBS) === 0) {
    // Pictures: the kept one right away, and a fresh one for next time. A new one shows while it
    // comes in, not when it is saved. Asked for with CORS, as others count as huge.
    var fresh = fetch(url, { mode: 'cors', credentials: 'omit' }).then(function (r) { if (r.ok) kept = save(url, r); return r; }), kept;
    e.waitUntil(fresh.then(function () { return kept; }).catch(function () {}));
    e.respondWith(caches.match(url).then(function (had) { return had || fresh; }));
    return;
  }
  if (url.indexOf(self.registration.scope) !== 0) return;
  if (/\/index\.html$/.test(url)) url = url.replace(/index\.html$/, '');
  var net = fetch(req).then(function (r) { return r.status === 200 ? save(url, r).then(function () { return r; }) : r; });
  e.waitUntil(net.catch(function () {}));
  e.respondWith(caches.match(url).then(function (had) {
    if (!had) return net;
    if (Date.now() < slowUntil) return had;
    return Promise.race([
      net.then(function (r) { return r.status >= 500 ? had : r; }, function () { return had; }),
      new Promise(function (done) { setTimeout(function () { slowUntil = Date.now() + 20000; done(had); }, WAIT); })
    ]);
  }));
});
