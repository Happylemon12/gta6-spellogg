/* GTA 6 Spellogg: kartan.
   Leaflet + Open GTA 6 Map (fbritoferreira, CC BY 4.0). Kartbitar och platser hämtas direkt från deras sida.
   En kategoriflik i taget. Varje punkt har ett av tre lägen: okänd (start), hittad eller ej hittad.
   Ett tryck på en markör öppnar bara inforutan. Läget ändras med knapparna i rutan, så att man aldrig bockar av något
   genom att bara titta på det.
   Lägena sparas i webbläsaren (localStorage). Det här är det enda stället på sidan där något går att ändra. */
(function () {
  "use strict";
  var S = window.SPELLOGG;
  var BAS = "https://fbritoferreira.github.io/gta6";
  var NYCKEL = "gta6-spellogg-bockar-v2";      // { id: "h" | "e" }, okänd sparas inte
  var NYCKEL_V1 = "gta6-spellogg-bockar-v1";   // äldre format: lista med hittade id
  var NYCKEL_FLIK = "gta6-spellogg-kartflik";
  var NYCKEL_NAMN = "gta6-spellogg-kartnamn";
  var VY = [[-775, 195], [-215, 585]];
  var HAV = { natt: "#040b1b", dag: "#035a8e" }; // kartbitarnas havsfärg, så att ramen inte får en avvikande remsa
  var LAGE = { h: "Hittad", e: "Ej hittad", o: "Okänd" };
  var BOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var tal = function (n) { return Number(n).toLocaleString("en-US"); };
  var norm = function (s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim(); };
  var allt = S.kategorier.concat(S.ovrigt);
  var hitta = function (id) { return allt.filter(function (k) { return k.id === id; })[0]; };
  var flikMed = function (lank) { return S.kartflikar.filter(function (x) { return x.lank === lank; })[0]; };

  var K = { map: null, startad: false, data: null, laddar: null, distrikt: [], punkter: {}, markorer: {}, flik: null,
            dolj: false, dag: false, tiles: null, lager: null, popup: null, lagen: {}, lagring: true,
            namn: true, namnData: null, namnLager: null, granser: null, hus: null, husData: null };

  /* ---------- Lägen: localStorage ---------- */
  function lasLagen() {
    K.lagen = {};
    try {
      var r = JSON.parse(localStorage.getItem(NYCKEL) || "null");
      if (r && typeof r === "object" && !Array.isArray(r)) {
        Object.keys(r).forEach(function (id) { if (r[id] === "h" || r[id] === "e") K.lagen[id] = r[id]; });
      } else {
        var gammal = JSON.parse(localStorage.getItem(NYCKEL_V1) || "[]");
        (Array.isArray(gammal) ? gammal : []).forEach(function (id) { if (typeof id === "string") K.lagen[id] = "h"; });
      }
    } catch (e) { K.lagring = false; }
  }
  function sparaLagen() {
    try { localStorage.setItem(NYCKEL, JSON.stringify(K.lagen)); K.lagring = true; }
    catch (e) { K.lagring = false; }
  }
  function minne(nyckel, v) {
    try { if (v === undefined) return localStorage.getItem(nyckel); localStorage.setItem(nyckel, v); } catch (e) { /* utan lagring */ }
    return null;
  }
  var lage = function (id) { return K.lagen[id] || "o"; };

  /* ---------- Område: källans fält "area", annars beräknat ur districts.json ---------- */
  function iRing(x, y, ring) {
    var inne = false;
    for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      var xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inne = !inne;
    }
    return inne;
  }
  function omrade(p) {
    if (p.area) return esc(p.area);
    var narmast = null, basta = Infinity;
    for (var d = 0; d < K.distrikt.length; d++) {
      var di = K.distrikt[d];
      for (var r = 0; r < di.rings.length; r++) {
        if (iRing(p.x, p.y, di.rings[r])) return esc(di.name) + " (beräknat)";
        for (var v = 0; v < di.rings[r].length; v++) {
          var dx = di.rings[r][v][0] - p.x, dy = di.rings[r][v][1] - p.y, a = dx * dx + dy * dy;
          if (a < basta) { basta = a; narmast = di.name; }
        }
      }
    }
    return narmast ? "närmast " + esc(narmast) + " (beräknat)" : "Område saknas i källan";
  }

  /* ---------- Punkter per flik ---------- */
  function punkt(l) {
    return { id: l.id, name: l.name, type: l.type || "", x: l.x, y: l.y, area: l.area || "", desc: l.description || "", delar: [], status: "" };
  }
  function byggPunkter(f) {
    var rader = K.data.filter(function (l) { return l.kind === f.kind && (!f.typ || l.type === f.typ); });
    if (!f.grupperaPerVrak) return rader.map(punkt);
    // Skattvrak: en punkt per vrak i stället för en per skatt.
    var grupper = {}, ut = [];
    rader.forEach(function (l) {
      var m = l.name.match(/\(([^)]+)\)\s*$/) || l.name.match(/^(.*?)\s+Treasure\b/);
      var v = m && S.vrak.filter(function (w) { return w.nyckel === norm(m[1]); })[0];
      if (!v) { ut.push(punkt(l)); return; }
      var g = grupper[v.nyckel];
      if (!g) {
        g = grupper[v.nyckel] = { id: "vrak:" + v.nyckel, name: v.namn, type: "Skattvrak", xs: [], ys: [], area: "", desc: "", delar: [],
          status: "Avläst i spelet: hittat " + v.hittat + " / " + v.av +
            (v.salt === null ? (v.not ? " (" + v.not + ")" : "") : ", sålt " + v.salt + " / " + v.av) + "." };
        ut.push(g);
      }
      g.xs.push(l.x); g.ys.push(l.y);
      if (l.area && !g.area) g.area = l.area;
      if (/\(/.test(l.name)) g.delar.push(l.name.replace(/\s*\([^)]*\)\s*$/, ""));
      else if (l.description && !g.desc) g.desc = l.description;
    });
    var snitt = function (a) { return a.reduce(function (s, v) { return s + v; }, 0) / a.length; };
    ut.forEach(function (g) { if (g.xs) { g.x = snitt(g.xs); g.y = snitt(g.ys); } });
    return ut;
  }
  // Antal per läge för en flik. total är null tills källans data är hämtad.
  function antal(lank) {
    var pts = K.punkter[lank], r = { h: 0, e: 0, o: 0, total: pts ? pts.length : null };
    (pts || []).forEach(function (p) { r[lage(p.id)]++; });
    return r;
  }

  /* ---------- Hämta källans data (en gång) ---------- */
  function ladda() {
    if (K.laddar) return K.laddar;
    var json = function (fil) { return fetch(BAS + "/data/" + fil).then(function (r) { if (!r.ok) throw new Error(fil + " " + r.status); return r.json(); }); };
    // Platserna krävs. Distrikten är bonus: utan dem visas bara källans eget områdesfält.
    K.laddar = Promise.all([json("locations.json"), json("districts.json").catch(function () { return null; })])
      .then(function (r) {
        K.data = r[0];
        K.distrikt = Array.isArray(r[1]) ? r[1].filter(function (d) { return d && d.name && Array.isArray(d.rings); }) : [];
        S.kartflikar.forEach(function (f) { K.punkter[f.lank] = byggPunkter(f); });
        return true;
      });
    K.laddar.catch(function () { K.laddar = null; });
    return K.laddar;
  }

  /* ---------- Markörer: hittad = fylld grön bock, ej hittad = röd ring, okänd = grå ring ---------- */
  function ikon(l) {
    return L.divIcon({ className: "", iconSize: [26, 26], iconAnchor: [13, 13],
      html: '<span class="km km-' + l + '">' + (l === "h" ? BOCK : "") + "</span>" });
  }
  function infoRuta(f, p) {
    var l = lage(p.id);
    return '<div class="kp"><h4>' + esc(p.name) + "</h4>" +
      '<div class="kt">' + esc(p.type || f.namn) + "</div>" +
      "<p>" + omrade(p) + "</p>" +
      '<div class="kval" role="group" aria-label="Välj läge">' + ["h", "e", "o"].map(function (x) {
        return '<button type="button" data-lage="' + x + '" data-pid="' + esc(p.id) + '" aria-pressed="' + (x === l) + '">' + LAGE[x] + "</button>";
      }).join("") + "</div>" +
      (p.status ? "<p>" + esc(p.status) + "</p>" : "") +
      (p.delar.length ? "<ul>" + p.delar.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + "</ul>" : "") +
      (p.desc ? '<p class="kd">' + esc(p.desc) + "</p>" : "") +
      // GTA Towns karta för samma kategori (adresserna är kontrollerade mot deras sitemap 2026-12-02).
      '<a class="kgt" href="https://gtatown.com/map' + (f.gtatown ? "/" + encodeURIComponent(f.gtatown) : "") +
        '" target="_blank" rel="noopener">Visa i GTA Town</a>' +
      "</div>";
  }
  function visaInfo(f, p, mk) {
    K.popup.setLatLng(mk.getLatLng()).setContent(infoRuta(f, p)).openOn(K.map);
  }
  // Sätter läget för en punkt. Anropas bara från knapparna i inforutan.
  function sattLage(f, p, mk, l) {
    if (l === "o") delete K.lagen[p.id]; else K.lagen[p.id] = l;
    sparaLagen();
    raknare();
    if (K.dolj && l === "h") { K.map.closePopup(); K.lager.removeLayer(mk); delete K.markorer[p.id]; return; }
    mk.setIcon(ikon(l));
    mk.setZIndexOffset(l === "h" ? -1000 : l === "e" ? 1000 : 0);
    mk.options.title = p.name + ": " + LAGE[l];
    if (K.lager.refreshClusters) K.lager.refreshClusters(mk);
    visaInfo(f, p, mk);
  }
  function nyttLager() {
    if (K.lager) K.map.removeLayer(K.lager);
    K.lager = L.markerClusterGroup
      ? L.markerClusterGroup({ maxClusterRadius: 46, disableClusteringAtZoom: 4, showCoverageOnHover: false, spiderfyOnMaxZoom: true, chunkedLoading: true,
          iconCreateFunction: function (c) {
            var barn = c.getAllChildMarkers(), n = barn.length, h = 0;
            barn.forEach(function (m) { if (lage(m.options.pid) === "h") h++; });
            var s = n < 10 ? 34 : n < 100 ? 40 : 46;
            return L.divIcon({ className: "", iconSize: [s, s], iconAnchor: [s / 2, s / 2],
              html: '<span class="kc' + (h === n ? " kc-klar" : "") + '" style="width:' + s + "px;height:" + s + 'px">' + n + "</span>" });
          } })
      : L.layerGroup();
    K.lager.addTo(K.map);
  }
  function rita() {
    var f = K.flik;
    if (!K.map) return;
    K.map.closePopup();
    nyttLager();
    K.markorer = {};
    var pts = K.punkter[f.lank] || [], nya = [];
    pts.forEach(function (p) {
      var l = lage(p.id);
      if (K.dolj && l === "h") return;
      var mk = L.marker([-p.y, p.x], { icon: ikon(l), pid: p.id, title: p.name + ": " + LAGE[l], keyboard: true,
        zIndexOffset: l === "h" ? -1000 : l === "e" ? 1000 : 0 });
      mk.on("click contextmenu", function () { visaInfo(f, p, mk); });
      K.markorer[p.id] = mk;
      nya.push(mk);
    });
    if (K.lager.addLayers) K.lager.addLayers(nya); else nya.forEach(function (m) { K.lager.addLayer(m); });
    msg(pts.length ? "" : "<b>" + esc(f.namn) + " saknas i källan än.</b><br>Open GTA 6 Map har inga punkter i den här kategorin, så inga platser visas.");
    raknare();
  }
  function raknare() {
    var f = K.flik;
    if (!f) return;
    var a = antal(f.lank), ref = hitta(f.ref);
    var spelet = ref ? tal(ref.har) + " / " + tal(ref.av) : "";
    var h;
    if (a.total === null) h = "<b>…</b>";
    else if (!a.total) h = "<b>" + spelet + "</b><span>i spelet · inga punkter på kartan</span>";
    else h = "<b>" + a.h + " / " + a.total + "</b><span>hittade på kartan" + (spelet ? " · spelet " + spelet : "") + "</span>";
    $("kRaknare").innerHTML = h;
    // Varför kartans och spelets antal skiljer sig står i rutans verktygstips, inte som löptext.
    $("kRaknare").title = a.total !== null && ref && a.total !== ref.av && f.skillnad ? f.skillnad : "";
    $("kSpelet").hidden = K.lagring;
    $("kSpelet").textContent = K.lagring ? "" : "Webbläsaren tillåter inte lagring, så bockarna sparas inte.";
    Array.prototype.forEach.call($("kFlikar").children, function (b) {
      var x = antal(b.getAttribute("data-lank"));
      b.querySelector("small").textContent = x.total === null ? "" : (x.total ? x.h + "/" + x.total : "saknas");
      b.classList.toggle("tom", x.total === 0);
    });
  }
  function flikknappar() {
    $("kFlikar").innerHTML = S.kartflikar.map(function (f) {
      return '<button type="button" class="kflik" role="tab" data-lank="' + esc(f.lank) + '" aria-selected="false">' +
        esc(f.namn) + "<small></small></button>";
    }).join("");
    $("kForklaring").innerHTML =
      '<span><i class="km km-h">' + BOCK + "</i>Hittad</span>" +
      '<span><i class="km km-e"></i>Ej hittad</span>' +
      '<span><i class="km km-o"></i>Okänd</span>';
  }
  function valjFlik(lank) {
    var f = flikMed(lank) || S.kartflikar[0];
    K.flik = f;
    minne(NYCKEL_FLIK, f.lank);
    Array.prototype.forEach.call($("kFlikar").children, function (b) {
      var vald = b.getAttribute("data-lank") === f.lank;
      b.setAttribute("aria-selected", vald ? "true" : "false");
      if (vald) $("kFlikar").scrollLeft = Math.max(0, b.offsetLeft - ($("kFlikar").clientWidth - b.offsetWidth) / 2);
    });
    if (K.data) rita(); else raknare();
  }
  function msg(html) { var m = $("kMsg"); m.hidden = !html; m.innerHTML = html || ""; }
  function tiles() {
    if (K.tiles) K.tiles.remove();
    $("kmap").style.background = K.dag ? HAV.dag : HAV.natt;
    // minZoom måste sättas här: annars ritar Leaflet inga kartbitar när kartan zoomar ut under noll, som på en smal mobilskärm.
    // På skärmar med hög upplösning (som en Surface) hämtas kartbitarna en nivå skarpare och ritas i halv storlek.
    // Annars förstoras 256-pixelsbitarna och kartan ser suddig ut.
    var skarp = (window.devicePixelRatio || 1) >= 1.5;
    K.tiles = L.tileLayer(BAS + "/tiles/" + (K.dag ? "day" : "night") + "/{z}/{z},{y},{x}.webp", {
      tileSize: skarp ? 128 : 256, zoomOffset: skarp ? 1 : 0, minNativeZoom: skarp ? -1 : 0, maxNativeZoom: skarp ? 4 : 5,
      minZoom: -3, maxZoom: 7, noWrap: true, bounds: [[-1024, 0], [0, 1024]],
      attribution: '<a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener">Open GTA 6 Map</a> (fbritoferreira), ' +
        '<a href="https://creativecommons.org/licenses/by/4.0/deed.sv" target="_blank" rel="noopener">CC BY 4.0</a>'
    }).addTo(K.map);
    stilHus();
  }

  /* ---------- Hus: byggnaderna ur källans surface.json, ritade ljusa ovanpå kartbitarna ----------
     I källans kartbitar har husen nästan samma färg som marken. Här ritas samma byggnader tydligt. */
  var HUS = {
    natt: { color: "#f2f4ff", weight: 1, opacity: 0.95, fillColor: "#b4c2ff", fillOpacity: 0.85 },
    dag: { color: "#5d4a86", weight: 0.8, opacity: 0.8, fillColor: "#a58fd0", fillOpacity: 0.65 }
  };
  function stilHus() { if (K.hus) K.hus.setStyle(HUS[K.dag ? "dag" : "natt"]); }
  function startaHus() {
    K.map.createPane("hus").style.zIndex = 340;
    var rit = L.canvas({ pane: "hus", padding: 0.3 });
    K.husData = fetch(BAS + "/data/surface.json").then(function (r) { if (!r.ok) throw new Error("surface " + r.status); return r.json(); })
      .then(function (d) {
        var lagret = L.featureGroup(); // featureGroup har setStyle, som behövs när dag/natt byts
        (d.features || []).forEach(function (f) {
          if (!f || !f.properties || f.properties.layer !== "building" || !f.geometry) return;
          var g = f.geometry, poly = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
          poly.forEach(function (rings) {
            lagret.addLayer(L.polygon(rings.map(function (ring) { return ring.map(function (pt) { return [-pt[1], pt[0]]; }); }),
              L.extend({ renderer: rit, pane: "hus", interactive: false, smoothFactor: 0.5 }, HUS[K.dag ? "dag" : "natt"])));
          });
        });
        K.hus = lagret;
        visaHus();
      }).catch(function () { /* utan hus: kartbitarna räcker */ });
    K.map.on("zoomend", visaHus);
  }
  // Husen syns från stadsnivå och inåt. Utzoomat blir de bara brus.
  function visaHus() {
    if (!K.hus) return;
    var syns = K.map.getZoom() >= 0;
    if (syns && !K.map.hasLayer(K.hus)) K.hus.addTo(K.map);
    if (!syns && K.map.hasLayer(K.hus)) K.map.removeLayer(K.hus);
  }
  function helaLeonida() { K.map.invalidateSize(); K.map.fitBounds(VY, { animate: false }); }


  /* ---------- Namn på kartan: regioner, stadsdelar, platser och vägnummer ----------
     Allt hämtas från Open GTA 6 Map: labels.json (regioner), districts.json (gränser), places.json (namngivna platser)
     och routes.json (vägskyltar). Inga namn skrivs in här. Stadsdelarnas läge räknas ut som mitten av källans
     platser med det områdesnamnet, så de etiketterna är ungefärliga. Vilka namn som visas beror på zoomnivån. */
  var SORT = { hotel: "Hotell", civic: "Polis, sjukhus och myndighet", transport: "Transport", building: "Byggnad eller landmärke",
    leisure: "Fritid och sport", safehouse: "Safehouse", nature: "Natur", food: "Mat, bar eller klubb", shop: "Butik eller tjänst",
    fence: "Fence eller Pay n Spray" };
  var VIKT = { building: 0, hotel: 1, civic: 2, transport: 3, leisure: 4, safehouse: 5, nature: 6, food: 7, shop: 8, fence: 9 };
  var ALLMAN = /^(Parking (Lot|Garage)|Bus Stop|Construction Site|Empty Lot|Park|Lake|Pond|Tennis Courts?|Basketball Courts?|Gas Station|Fence|Pay n Spray|Marina|Dock|Pier|Beach|Warehouse)s?\s*(\(.*\))?$/i;
  var GATA = /\b(St|Rd|Dr|Blvd|Hwy|Ave|Cswy|Route|Interstate|Highway|Ln|Way)\b/;
  function stadsdelar(platser, regioner) {
    var g = {};
    platser.forEach(function (p) {
      var delar = String(p.area || "").split(",").map(function (t) { return t.trim(); }).filter(Boolean);
      var n = delar[0];
      if (!n || delar.length > 2 || regioner[n] || /County|Leonida/.test(n) || GATA.test(n)) return;
      (g[n] = g[n] || []).push(p);
    });
    var median = function (a) { a = a.slice().sort(function (x, y) { return x - y; }); var m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
    var sd = function (a) { var m = a.reduce(function (s, v) { return s + v; }, 0) / a.length; return Math.sqrt(a.reduce(function (s, v) { return s + (v - m) * (v - m); }, 0) / a.length); };
    return Object.keys(g).filter(function (n) { return g[n].length >= 6; }).map(function (n) {
      var xs = g[n].map(function (p) { return p.x; }), ys = g[n].map(function (p) { return p.y; });
      return { name: n, x: median(xs), y: median(ys), n: g[n].length, spridd: Math.max(sd(xs), sd(ys)) };
    }).filter(function (d) { return d.spridd <= 20; });
  }
  function laddaNamn() {
    if (K.namnData) return K.namnData;
    var json = function (fil) { return fetch(BAS + "/data/" + fil).then(function (r) { if (!r.ok) throw new Error(fil + " " + r.status); return r.json(); }).catch(function () { return []; }); };
    K.namnData = Promise.all([json("labels.json"), json("places.json"), json("routes.json"), json("districts.json")]).then(function (r) {
      var regioner = {};
      (Array.isArray(r[0]) ? r[0] : []).forEach(function (l) { if (l && l.name) regioner[l.name] = l; });
      var platser = (Array.isArray(r[1]) ? r[1] : []).filter(function (p) { return p && p.name && isFinite(p.x) && isFinite(p.y); });
      // Egennamn före allmänna namn som "Parking Lot" och "Bus Stop", som bara visas längst in.
      platser.forEach(function (p) { p.allman = ALLMAN.test(p.name); });
      var vikt = function (p) { return (p.allman ? 100 : 0) + (VIKT[p.kind] === undefined ? 99 : VIKT[p.kind]); };
      platser.sort(function (a, b) { return vikt(a) - vikt(b); });
      return {
        regioner: Object.keys(regioner).map(function (k) { return regioner[k]; }),
        stadsdelar: stadsdelar(platser, regioner),
        platser: platser,
        vagar: (Array.isArray(r[2]) ? r[2] : []).filter(function (v) { return v && v.ref; }),
        distrikt: (Array.isArray(r[3]) ? r[3] : []).filter(function (d) { return d && Array.isArray(d.rings); })
      };
    });
    return K.namnData;
  }
  // Ungefärlig textbredd i pixlar, för att etiketter inte ska hamna ovanpå varandra.
  var bredd = function (t, px) { return t.length * px * 0.56 + 10; };
  function ritaNamn() {
    if (!K.map || !K.namnLager) return;
    K.namnLager.clearLayers();
    if (!K.namn || !K.namnInfo) return;
    var d = K.namnInfo, z = K.map.getZoom(), b = K.map.getBounds().pad(0.15), upptagen = [];
    var fri = function (pt, w, h, vanster) {
      var x1 = vanster ? pt.x - 6 : pt.x - w / 2;
      var r = { x1: x1, x2: x1 + w, y1: pt.y - h / 2, y2: pt.y + h / 2 };
      for (var i = 0; i < upptagen.length; i++) {
        var o = upptagen[i];
        if (r.x1 < o.x2 && r.x2 > o.x1 && r.y1 < o.y2 && r.y2 > o.y1) return false;
      }
      upptagen.push(r);
      return true;
    };
    var lagg = function (x, y, html, cls, w, h, klick) {
      var ll = L.latLng(-y, x);
      if (!b.contains(ll)) return;
      if (!fri(K.map.latLngToContainerPoint(ll), w, h, !!klick)) return;
      var m = L.marker(ll, { pane: "namn", interactive: !!klick, keyboard: false,
        icon: L.divIcon({ className: "kn " + cls, iconSize: null, html: html }) });
      if (klick) m.on("click", klick);
      K.namnLager.addLayer(m);
    };
    // Regionerna först, så att de får plats före allt annat.
    if (z < 3) d.regioner.forEach(function (r) {
      var px = z < 0.5 ? 13 : 16;
      lagg(r.x, r.y, "<span>" + esc(r.name) + "</span>", "kn-region", bredd(r.name, px) + 8, px + 10);
    });
    if (z >= 1.5 && z < 5) d.stadsdelar.forEach(function (s) {
      lagg(s.x, s.y, "<span>" + esc(s.name) + "</span>", "kn-stadsdel", bredd(s.name, 13) + 6, 22);
    });
    if (z >= 1.25 && z < 4.5) d.vagar.forEach(function (v) {
      lagg(v.x, v.y, "<span>" + esc(v.ref.replace(/^I-/, "")) + "</span>", "kn-vag kn-vag-" + esc(v.kind || "vag"), 30, 24);
    });
    if (z >= 3.5) {
      var max = z >= 5 ? 160 : z >= 4.25 ? 90 : 45, antalet = 0;
      for (var i = 0; i < d.platser.length && antalet < max; i++) {
        var p = d.platser[i];
        if (p.allman && z < 5) continue;
        var fore = upptagen.length;
        lagg(p.x, p.y, '<i class="kn-prick kn-' + esc(p.kind) + '"></i><span>' + esc(p.name) + "</span>", "kn-plats",
          bredd(p.name, 12) + 14, 20, platsInfo.bind(null, p));
        if (upptagen.length > fore) antalet++;
      }
    }
  }
  function platsInfo(p) {
    var om = p.area ? esc(p.area) : omrade(p);
    K.popup.setLatLng([-p.y, p.x]).setContent('<div class="kp"><h4>' + esc(p.name) + "</h4>" +
      '<div class="kt">' + esc(SORT[p.kind] || p.kind || "Plats") + "</div>" +
      "<p>Område: " + om + "</p>" +
      (p.real_life ? '<p class="kd">Förebild i verkligheten enligt källan: ' + esc(p.real_life) + "</p>" : "") +
      '<p class="kd">Namn och plats från Open GTA 6 Map' + (p.confidence === "unverified" ? ", inte bekräftat" : ", spelarrapport") + ".</p></div>").openOn(K.map);
  }
  function startaNamn() {
    K.map.createPane("granser").style.zIndex = 350;
    K.map.createPane("namn").style.zIndex = 450;
    K.namnLager = L.layerGroup().addTo(K.map);
    laddaNamn().then(function (d) {
      K.namnInfo = d;
      // Regiongränser som tunna streckade linjer, så att man ser var Vice City slutar och Vice Beach börjar.
      K.granser = L.layerGroup(d.distrikt.map(function (di) {
        return L.polygon(di.rings.map(function (ring) { return ring.map(function (pt) { return [-pt[1], pt[0]]; }); }),
          { pane: "granser", interactive: false, color: "#f6f2ff", weight: 1.5, opacity: 0.55, dashArray: "4 6", fill: false });
      }));
      if (K.namn) K.granser.addTo(K.map);
      ritaNamn();
    });
    var vantar = null;
    K.map.on("zoomend moveend", function () { clearTimeout(vantar); vantar = setTimeout(ritaNamn, 60); });
  }
  function vaxlaNamn(e) {
    K.namn = !K.namn;
    e.currentTarget.setAttribute("aria-pressed", K.namn);
    minne(NYCKEL_NAMN, K.namn ? "1" : "0");
    if (K.granser) { if (K.namn) K.granser.addTo(K.map); else K.granser.remove(); }
    ritaNamn();
  }

  /* ---------- Nollställ: alla punkter i fliken blir okända igen ---------- */
  function nollstall() {
    var f = K.flik;
    if (!f) return;
    var ids = (K.punkter[f.lank] || []).map(function (p) { return p.id; }).filter(function (id) { return K.lagen[id]; });
    if (!ids.length) { fraga("<span>Inget är markerat i " + esc(f.namn) + ".</span>" + '<button type="button" class="knapp tyst" data-val="avbryt">OK</button>'); }
    else fraga("<span>Gör alla " + ids.length + " markerade punkter i " + esc(f.namn) + " okända igen? Spara gärna en backup först.</span>" +
      '<button type="button" class="knapp" data-val="noll">Nollställ ' + esc(f.namn) + "</button>" +
      '<button type="button" class="knapp tyst" data-val="avbryt">Avbryt</button>');
    $("kFraga").onclick = function (e) {
      var b = e.target.closest ? e.target.closest("button[data-val]") : null;
      if (!b) return;
      if (b.getAttribute("data-val") === "noll") { ids.forEach(function (id) { delete K.lagen[id]; }); sparaLagen(); if (K.data) rita(); }
      fraga("");
    };
  }

  /* ---------- Backup: spara och läsa in en fil ---------- */
  function sparaBackup() {
    var d = new Date(), tva = function (n) { return (n < 10 ? "0" : "") + n; };
    var namn = "gta6-bockar-" + d.getFullYear() + "-" + tva(d.getMonth() + 1) + "-" + tva(d.getDate()) + ".json";
    var blob = new Blob([JSON.stringify({ app: "gta6-spellogg", version: 2, sparad: d.toISOString(), lagen: K.lagen }, null, 1)],
      { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = namn;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function fraga(html) { var q = $("kFraga"); q.hidden = !html; q.innerHTML = html || ""; }
  function tolkaBackup(text) {
    var o = JSON.parse(text), ut = {};
    if (Array.isArray(o)) o = { hittade: o };
    if (Array.isArray(o.hittade)) o.hittade.forEach(function (id) { if (typeof id === "string") ut[id] = "h"; });
    else if (o.lagen && typeof o.lagen === "object") Object.keys(o.lagen).forEach(function (id) { if (o.lagen[id] === "h" || o.lagen[id] === "e") ut[id] = o.lagen[id]; });
    else throw new Error("okänt format");
    return ut;
  }
  function lasBackup(fil) {
    var r = new FileReader();
    r.onerror = function () { fraga("<span>Filen gick inte att läsa.</span>"); };
    r.onload = function () {
      var nya;
      try { nya = tolkaBackup(r.result); } catch (e) { nya = null; }
      if (!nya) { fraga("<span>Det där är ingen backupfil från den här sidan.</span>"); return; }
      fraga("<span>Backupen har " + Object.keys(nya).length + " markerade punkter. Du har " + Object.keys(K.lagen).length + " här nu.</span>" +
        '<button type="button" class="knapp" data-val="ihop">Slå ihop</button>' +
        '<button type="button" class="knapp tyst" data-val="ersatt">Ersätt mina</button>' +
        '<button type="button" class="knapp tyst" data-val="avbryt">Avbryt</button>');
      $("kFraga").onclick = function (e) {
        var b = e.target.closest ? e.target.closest("button[data-val]") : null;
        if (!b) return;
        var val = b.getAttribute("data-val");
        if (val === "ersatt") K.lagen = {};
        if (val !== "avbryt") { Object.keys(nya).forEach(function (id) { K.lagen[id] = nya[id]; }); sparaLagen(); if (K.data) rita(); }
        fraga("");
      };
    };
    r.readAsText(fil);
  }

  /* ---------- Start ---------- */
  function starta() {
    K.startad = true;
    flikknappar();
    $("kFlikar").addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button[data-lank]") : null;
      if (b) valjFlik(b.getAttribute("data-lank"));
    });
    $("kSpara").addEventListener("click", sparaBackup);
    $("kLas").addEventListener("click", function () { $("kFil").click(); });
    $("kFil").addEventListener("change", function (e) { if (e.target.files[0]) lasBackup(e.target.files[0]); e.target.value = ""; });
    if (!window.L) {
      msg('Kartbiblioteket Leaflet gick inte att ladda. Kontrollera uppkopplingen eller öppna <a href="' + BAS + '/" target="_blank" rel="noopener">Open GTA 6 Map</a> direkt.');
      return;
    }
    K.map = L.map("kmap", { crs: L.CRS.Simple, minZoom: -2, maxZoom: 7, zoomSnap: 0.25, zoomDelta: 0.5,
      maxBounds: [[-1324, -300], [300, 1324]], maxBoundsViscosity: 0.8, attributionControl: false });
    L.control.attribution({ prefix: '<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>' }).addTo(K.map);
    K.popup = L.popup({ maxWidth: 280, minWidth: 180, autoPanPadding: [12, 12], offset: [0, -8] });
    startaHus();
    tiles();
    // Knapparna Hittad / Ej hittad / Okänd i inforutan.
    $("kmap").addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button[data-lage]") : null;
      if (!b || !K.flik) return;
      var id = b.getAttribute("data-pid"), mk = K.markorer[id];
      var p = (K.punkter[K.flik.lank] || []).filter(function (x) { return x.id === id; })[0];
      if (mk && p) sattLage(K.flik, p, mk, b.getAttribute("data-lage"));
    });
    $("kNoll").addEventListener("click", nollstall);
    K.namn = minne(NYCKEL_NAMN) !== "0";
    $("kNamn").setAttribute("aria-pressed", K.namn);
    $("kNamn").addEventListener("click", vaxlaNamn);
    startaNamn();
    helaLeonida();
    $("kDolj").addEventListener("click", function (e) { K.dolj = !K.dolj; e.currentTarget.setAttribute("aria-pressed", K.dolj); if (K.data) rita(); });
    $("kDag").addEventListener("click", function (e) { K.dag = !K.dag; e.currentTarget.setAttribute("aria-pressed", K.dag); tiles(); });
    $("kHela").addEventListener("click", helaLeonida);
    // Menyn "Mer" stängs när man valt något i den.
    document.querySelector(".kmeny").addEventListener("click", function (e) { if (e.target.closest("button")) e.currentTarget.parentNode.open = false; });
    window.addEventListener("resize", function () { if (K.map && !$("p-karta").hidden) K.map.invalidateSize(); });
    ladda().then(function () { rita(); }).catch(function () {
      msg('Platsdatan gick inte att hämta från Open GTA 6 Map just nu. Försök igen senare eller öppna <a href="' + BAS + '/" target="_blank" rel="noopener">deras karta</a> direkt.');
    });
  }

  lasLagen();
  window.KARTA = {
    // Anropas varje gång Karta-fliken visas. lager = länknamn från #karta?lager=..., eller null.
    visa: function (lager) {
      var forsta = !K.startad;
      if (forsta) starta();
      valjFlik(lager || (K.flik && K.flik.lank) || minne(NYCKEL_FLIK) || S.kartflikar[0].lank);
      if (!K.map) return;
      // Fliken har just blivit synlig: låt Leaflet mäta om rutan, annars ritas inte kartbitarna rätt.
      K.map.invalidateSize();
      setTimeout(function () { if (forsta) helaLeonida(); else K.map.invalidateSize(); }, 60);
    },
    // Hämtar källans data utan att rita kartan (Framsteg använder det för "mina bockar").
    ladda: ladda,
    // Mina bockar per flik: [{ lank, namn, h, e, o, total }]. total är null tills data är hämtad.
    bockar: function () {
      return S.kartflikar.map(function (f) { var a = antal(f.lank); a.lank = f.lank; a.namn = f.namn; return a; });
    },
    // Id för punkterna i den valda fliken, i källans ordning.
    punkter: function () { return ((K.flik && K.punkter[K.flik.lank]) || []).map(function (p) { return p.id; }); },
    // Samma som knapparna i inforutan: sätter läget ("h", "e" eller "o") och visar rutan. Returnerar läget.
    sattLage: function (id, l) {
      var mk = K.markorer[id], p = ((K.flik && K.punkter[K.flik.lank]) || []).filter(function (x) { return x.id === id; })[0];
      if (!mk || !p || !LAGE[l]) return null;
      sattLage(K.flik, p, mk, l);
      return lage(id);
    },
    // Samma som ett tryck på markören: visar bara inforutan.
    klicka: function (id) { var mk = K.markorer[id]; if (mk) mk.fire("click"); return !!mk; },
    // Zoomar till en punkt och visar inforutan utan att ändra läge.
    oppna: function (id) {
      var mk = K.markorer[id], p = ((K.flik && K.punkter[K.flik.lank]) || []).filter(function (x) { return x.id === id; })[0];
      if (!mk || !p) return false;
      K.map.setView(mk.getLatLng(), Math.max(K.map.getZoom(), 4), { animate: false });
      visaInfo(K.flik, p, mk);
      return true;
    }
  };
})();
