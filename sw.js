/* LEONIDA som app: service worker.
   Rör aldrig localStorage (journal, bockar, egna nålar, inställningar): en service worker kommer inte åt den.
   Sidans filer: nätet först, sparad kopia när nätet saknas (nya avläsningar syns direkt).
   Kartbitar i repot och bibliotek från cdnjs/Google Fonts: sparad kopia först (de ändras inte).
   Open GTA 6 Maps data: nätet först, sparad kopia offline. Opaka svar (bilder utan CORS) sparas inte. */
var VERSION = "leonida-app-3";
var SKAL = VERSION + "-skal", BITAR = VERSION + "-kartbitar", EXTERNT = VERSION + "-externt";
var MAX_BITAR = 4000;

var SKAL_FILER = [
  "./", "index.html", "manifest.webmanifest",
  "css/stil.css", "css/konst.css", "css/bilder.css",
  "data/spellogg.js", "data/fordonstyp.js", "data/gtatown-fordon.js",
  "js/journal.js", "js/egna.js", "js/ikoner.js", "js/symboler.js", "js/karta.js", "js/app.js",
  "img/app/ikon-192.png", "img/app/ikon-512.png", "img/app/apple-touch-icon.png",
  "img/app/favicon.ico", "img/app/favicon-32.png", "img/app/favicon-16.png",
  "img/konst/bakgrund.jpg", "img/konst/bakgrund-mobil.jpg"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(SKAL).then(function (c) {
    // en fil i taget: en saknad fil stoppar inte installationen
    return Promise.all(SKAL_FILER.map(function (f) { return c.add(f).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (nycklar) {
    return Promise.all(nycklar.filter(function (k) { return k.indexOf("leonida-app-") === 0 && k.indexOf(VERSION + "-") !== 0; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function spara(cache, req, svar) {
  if (svar && svar.ok && svar.type !== "opaque") caches.open(cache).then(function (c) { c.put(req, svar); });
}

function natetForst(req, cache, nyckel) {
  return fetch(req).then(function (svar) { spara(cache, nyckel || req, svar.clone()); return svar; })
    .catch(function () {
      return caches.match(nyckel || req, { ignoreSearch: true }).then(function (s) {
        if (s) return s;
        if (req.mode === "navigate" && nyckel) return caches.match("index.html");
        return Response.error();
      });
    });
}

var antalBitar = 0;
function trimma() {
  caches.open(BITAR).then(function (c) {
    c.keys().then(function (k) {
      var for_mycket = k.length - MAX_BITAR;
      for (var i = 0; i < for_mycket; i++) c.delete(k[i]);
    });
  });
}

function sparadForst(req, cache) {
  return caches.match(req).then(function (s) {
    if (s) return s;
    return fetch(req).then(function (svar) {
      spara(cache, req, svar.clone());
      if (cache === BITAR && ++antalBitar % 200 === 0) trimma();
      return svar;
    });
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  var egen = url.origin === self.location.origin;

  if (egen) {
    if (url.pathname.indexOf("/tiles/") !== -1) { e.respondWith(sparadForst(req, BITAR)); return; }
    // appens start (./ eller ./index.html, flikarna ligger i #) sparas som index.html; andra sidor under egen adress
    var start = new URL("./", self.registration.scope).pathname;
    if (req.mode === "navigate" && (url.pathname === start || url.pathname === start + "index.html")) {
      e.respondWith(natetForst(req, SKAL, new URL("index.html", self.registration.scope).href)); return;
    }
    e.respondWith(natetForst(req, SKAL));
    return;
  }
  if (url.hostname === "cdnjs.cloudflare.com" || url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(sparadForst(req, EXTERNT)); return;
  }
  if (url.hostname === "fbritoferreira.github.io" && url.pathname.indexOf("/gta6/data/") !== -1) {
    e.respondWith(natetForst(req, EXTERNT)); return;
  }
  // allt annat (GTA Towns kort, bilder från andra sidor) går orört till nätet
});
