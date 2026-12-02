/* GTA 6 Spellogg: kartan (startsidan, "Kartbordet").
   Kartunderlag: GTADB day (GTA VI Map Tiles, gtadb.org, CC BY 4.0, maps/tiles/6/day, commit 494b1e2), kopierad till
   tiles/gtadb-day, zoom 0–6. Linus valde den 2026-12-02 trots att den troligen bygger på Rockstars spelkarta.
   Yanis GTA VI Community Map v18 (via gtadb.org, CC BY 4.0) ligger kvar i tiles/yanis18. Båda kopieras eftersom
   gtadb.org ber att ingen hämtar direkt från sajten. Alternativ: Open GTA 6 Map natt/dag (fbritoferreira, CC BY 4.0),
   hämtas direkt från deras sida. Punkter, namn och husformer kommer alltid från Open GTA 6 Map.
   Båda använder samma koordinater: 1 enhet = 32 m i spelet, kartbit {z},{y},{x} på samma rutnät.
   En kategoriflik i taget. Varje punkt har ett av tre lägen: okänd (start), hittad eller ej hittad.
   Ett tryck på en markör öppnar bara inforutan. Läget ändras med knapparna i rutan, så att man aldrig bockar av något
   genom att bara titta på det.
   Lägena sparas i journalen (js/journal.js, localStorage). Det här är det enda stället på sidan där något går att ändra. */
(function () {
  "use strict";
  var S = window.SPELLOGG;
  var BAS = "https://fbritoferreira.github.io/gta6";
  var J = window.JOURNAL;
  var NYCKEL_FLIK = "gta6-spellogg-kartflik"; // används inte längre (kartan startar på lagerlistan); ligger kvar orörd
  var NYCKEL_LAGER = "gta6-spellogg-kartlager-v1"; // vilka lager som är påslagna, som en lista med länknamn. Tom från början.
  var NYCKEL_NAMN = "gta6-spellogg-kartnamn2"; // ny nyckel: namnen är av från start på den detaljerade kartan. Den gamla ligger kvar orörd.
  var NYCKEL_KARTA = "gta6-spellogg-kartunderlag2"; // ny nyckel: GTADB day blir standard även för den som valt förut. Den gamla ligger kvar orörd.
  var NYCKEL_HUS = "gta6-spellogg-karthus";
  var LIC = '<a href="https://creativecommons.org/licenses/by/4.0/deed.sv" target="_blank" rel="noopener">CC BY 4.0</a>';
  var OGM = '<a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener">Open GTA 6 Map</a> (fbritoferreira)';
  // Kartunderlagen. hav = färgen utanför kartbitarna, så att ramen inte får en avvikande remsa.
  var GTADB = '<a href="https://map.gtadb.org" target="_blank" rel="noopener">GTADB day, GTA VI Map Tiles</a> (gtadb.org och bidragsgivare), ';
  var KARTOR = {
    gtadb: { url: "tiles/gtadb-day/{z}/{z},{y},{x}.jpg", hav: "#2f90b0", gransen: [[-828, 136], [-136, 672]], ljus: true, maxZoom: 7, maxNative: 6, egnaHus: true,
      kalla: GTADB + LIC + ". Punkter: " + OGM + ", " + LIC },
    yanis: { url: "tiles/yanis18/{z}/{z},{y},{x}.webp", hav: "#2c68a6", gransen: [[-832, 128], [-128, 635]], ljus: true, maxZoom: 6, egnaHus: true,
      kalla: '<a href="https://github.com/rolux/gtadb.org" target="_blank" rel="noopener">Yanis GTA VI Community Map v18</a> (Yanis och bidragsgivare, via gtadb.org), ' + LIC +
        ", förklaringsrutan borttagen. Punkter: " + OGM + ", " + LIC },
    natt: { url: BAS + "/tiles/night/{z}/{z},{y},{x}.webp", hav: "#040b1b", gransen: [[-1024, 0], [0, 1024]], ljus: false, kalla: OGM + ", " + LIC + ", ändrad" },
    dag: { url: BAS + "/tiles/day/{z}/{z},{y},{x}.webp", hav: "#035a8e", gransen: [[-1024, 0], [0, 1024]], ljus: true, kalla: OGM + ", " + LIC + ", ändrad" }
  };
  var MAX_RADER = 120; // så många rader visas i journalen åt gången, närmast kartans mitt först
  var VY = [[-775, 195], [-215, 585]];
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
            visa: "alla", karta: "gtadb", aktiva: {}, index: {}, husPa: false, valt: null, sok: "", tiles: null, lager: null, popup: null, lagring: true, flytt: null,
            namn: true, namnData: null, namnLager: null, granser: null, hus: null, husData: null };

  /* ---------- Lägen: journalen ---------- */
  function lasLagen() {
    K.flytt = J.ladda();
    K.lagring = J.lagring();
  }
  function minne(nyckel, v) {
    try { if (v === undefined) return localStorage.getItem(nyckel); localStorage.setItem(nyckel, v); } catch (e) { /* utan lagring */ }
    return null;
  }
  var lage = function (id) { return J.lage(id); };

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
  /* ---------- Fordonstyp enligt GTA Wiki (data/fordonstyp.js), matchad mot fordonets namn i Open GTA 6 Map ---------- */
  var typNorm = function (t) { return norm(String(t).replace(/\s*\([^)]*\)/g, "")).replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); };
  var TYPNYCKLAR = (function () {
    var FT = window.FORDONSTYP, karta = {}, familj = {};
    if (!FT) return [];
    FT.grupper.forEach(function (g) {
      g.modeller.concat(g.familjer || []).forEach(function (m, i) {
        var k = typNorm(m);
        if (k) karta[k] = karta[k] && karta[k] !== g ? "tvetydig" : g;
        if (k && i >= g.modeller.length) familj[k] = true;
      });
    });
    return Object.keys(karta).filter(function (k) { return karta[k] !== "tvetydig"; })
      .sort(function (a, b) { return b.length - a.length; }).map(function (k) { return { k: " " + k + " ", g: karta[k], familj: !!familj[k] }; });
  })();
  // Ger { g: gruppen, k: modellnyckeln } eller null.
  function fordonsTyp(namn) {
    var w = " " + typNorm(namn) + " ";
    for (var i = 0; i < TYPNYCKLAR.length; i++) if (w.indexOf(TYPNYCKLAR[i].k) >= 0) return { g: TYPNYCKLAR[i].g, k: TYPNYCKLAR[i].familj ? "" : TYPNYCKLAR[i].k.trim() };
    return null;
  }
  /* Hur ovanlig en bil är: en slutsats ur kartdatan, inte spelets egen rankning. Antalet custom-bilar på kartan med samma modell:
     1 plats = mycket ovanlig, 2–3 = ovanlig, 4 eller fler = vanlig. Bilar utan matchad modell (eller bara en familj som "Seaplane") får ingen nivå. */
  /* GTA Towns adress för fordonet: namnet som adress, med eller utan märket först och med årtalet sist ("Declasse Vamos (1974)"
     → declasse-vamos-74). Bara exakta träffar i deras lista räknas; annars visas inget bilkort. */
  var GTNAMN = (function () { var m = {}; ((window.GTATOWN_FORDON || {}).namn || []).forEach(function (n) { m[n] = 1; }); return m; })();
  function gtAdress(namn) {
    var tal = /\((?:19|20)?(\d\d)\)/.exec(namn) || /'(\d\d)\b/.exec(namn), ar = tal ? tal[1] : "";
    var bas = namn.replace(/\s*\(.*?\)/g, "").replace(/'\d\d\s*/g, "").toLowerCase().replace(/'/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    var w = bas.split("-");
    for (var i = 0; i < w.length; i++) {
      var a = w.slice(i).join("-");
      if (ar && GTNAMN[a + "-" + ar]) return a + "-" + ar;
      if (GTNAMN[a]) return a;
    }
    return "";
  }
  var SALLSYNT = { 3: "Mycket ovanlig", 2: "Ovanlig", 1: "Vanlig" };
  function rankaSallsynthet(pts) {
    var antalModell = {};
    pts.forEach(function (p) { if (p.fmodell) antalModell[p.fmodell] = (antalModell[p.fmodell] || 0) + 1; });
    pts.forEach(function (p) {
      var n = p.fmodell ? antalModell[p.fmodell] : 0;
      p.sallsynt = !n ? 0 : n === 1 ? 3 : n <= 3 ? 2 : 1;
      p.sammaModell = n;
    });
  }
  function punkt(l) {
    var t = l.kind === "vehicle" ? fordonsTyp(l.name) : null;
    var p = { id: l.id, name: l.name, type: l.type || "", x: l.x, y: l.y, area: l.area || "", desc: l.description || "", delar: [], status: "",
             bild: l.screenshot || "", ftyp: null, fmodell: "", sallsynt: 0, sammaModell: 0 };
    if (t) { p.ftyp = t.g; p.fmodell = t.k; }
    if (l.kind === "vehicle") p.gt = gtAdress(l.name);
    return p;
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
        S.kartflikar.forEach(function (f) {
          K.punkter[f.lank] = byggPunkter(f);
          if (f.lank === "vehicle") rankaSallsynthet(K.punkter[f.lank]);
          K.punkter[f.lank].forEach(function (p) { if (!K.index[p.id]) K.index[p.id] = { f: f, p: p }; });
        });
        return true;
      });
    K.laddar.catch(function () { K.laddar = null; });
    return K.laddar;
  }

  /* ---------- Markörer: en nål med kategorins ikon. Okänd = mörk med turkos kant, hittad = grön med bock,
     ej hittad = röd med kryss. Nålens spets pekar på platsen. ---------- */
  var KRYSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>';
  var ikonNamn = function (f) { return f.lank === "klockor" ? "watch" : f.lank === "wyman" ? "vehicle" : f.kind; };
  function ikon(l, f, p) {
    var IK = window.KARTIKONER || {};
    var rit = (p && p.ftyp && IK[p.ftyp.ikon]) || IK[ikonNamn(f || K.flik || {})] || IK.other || "";
    return L.divIcon({ className: "", iconSize: [32, 40], iconAnchor: [16, 39],
      html: '<span class="kpin kpin-' + l + (p && p.sallsynt > 1 ? " kpin-r" + p.sallsynt : "") + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        rit + "</svg>" + (l === "h" ? "<b>" + BOCK + "</b>" : l === "e" ? "<b>" + KRYSS + "</b>" : "") + "</span>" });
  }
  // Skärmbild från Open GTA 6 Map (hämtas därifrån när kortet öppnas). Saknas den, eller går den inte att hämta, visas ingen bild.
  function bild(p) {
    if (!p.bild) return "";
    return '<figure class="kp-bild"><img src="' + esc(BAS + "/" + p.bild) + '" alt="" loading="lazy" onerror="this.parentNode.remove()">' +
      '<figcaption>Bild: Open GTA 6 Map</figcaption></figure>';
  }
  function infoRuta(f, p) {
    var l = lage(p.id);
    return '<div class="kp">' + bild(p) + "<h4>" + esc(p.name) + "</h4>" +
      '<div class="kt">' + esc(p.type || f.namn) + (p.ftyp ? ' · <span class="kt-typ">' + esc(p.ftyp.namn) + '</span> <a class="kt-kalla" href="' +
        esc(window.FORDONSTYP.kalla.url) + '" target="_blank" rel="noopener" title="Fordonstyp enligt GTA Wiki (' + esc(window.FORDONSTYP.kalla.licens) + ')">GTA Wiki</a>' : "") + "</div>" +
      (p.sallsynt ? '<div class="ks ks-' + p.sallsynt + '" title="Slutsats ur kartdatan: ' + (p.sammaModell === 1 ? "ingen annan custom-bil på kartan är samma modell" :
        p.sammaModell + " custom-bilar på kartan är samma modell") + '. Inte spelets egen rankning.">' + esc(SALLSYNT[p.sallsynt]) +
        '<small>' + (p.sammaModell === 1 ? "enda av sin modell på kartan" : p.sammaModell + " av samma modell på kartan") + "</small></div>" : "") +
      "<p>" + omrade(p) + "</p>" +
      '<div class="kval" role="group" aria-label="Välj läge">' + ["h", "e", "o"].map(function (x) {
        return '<button type="button" data-lage="' + x + '" data-pid="' + esc(p.id) + '" aria-pressed="' + (x === l) + '">' + LAGE[x] + "</button>";
      }).join("") + "</div>" +
      (p.gt ? '<div class="kgt-kort">' + (K.gtOppen === p.id ? '<iframe class="kgt-ram" src="https://gtatown.com/embed/w/vehicle/' + encodeURIComponent(p.gt) +
          '" title="Bilkort från GTA Town" loading="lazy"></iframe>' : '<button type="button" data-gtkort="' + esc(p.id) + '">Visa bilkort med bild</button>') +
        '<a href="https://gtatown.com/garage/vehicles/' + esc(p.gt) + '" target="_blank" rel="noopener">Data: GTA Town</a></div>' : "") +
      (p.status ? "<p>" + esc(p.status) + "</p>" : "") +
      (p.delar.length ? "<ul>" + p.delar.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + "</ul>" : "") +
      (p.desc ? '<p class="kd">' + esc(p.desc) + "</p>" : "") +
      // GTA Towns karta för samma kategori (adresserna är kontrollerade mot deras sitemap 2026-12-02).
      '<a class="kgt" href="https://gtatown.com/map' + (f.gtatown ? "/" + encodeURIComponent(f.gtatown) : "") +
        '" target="_blank" rel="noopener">Visa i GTA Town</a>' +
      "</div>";
  }
  var mobil = function () { return window.matchMedia("(max-width: 760px)").matches; };
  // Datorn: inforuta vid markören. Mobilen: kortet överst i det nedre arket, så att kartan inte skyms.
  function visaInfo(f, p, mk) {
    K.valt = p.id;
    if (mobil()) { K.map.closePopup(); visaVald(f, p, mk); synligOvanArket(mk); }
    else { visaVald(null, null, null); if (mk) K.popup.setLatLng(mk.getLatLng()).setContent(infoRuta(f, p)).openOn(K.map); }
    markera();
  }
  // Mobilen: arket med kortet täcker kartans nedre del. Flytta kartan så att nålen syns ovanför arket.
  function synligOvanArket(mk) {
    if (!mk) return;
    setTimeout(function () {
      var hojd = K.map.getSize().y, ark = $("kJournal").offsetHeight, pt = K.map.latLngToContainerPoint(mk.getLatLng());
      var mal = Math.max(200, (170 + hojd - ark) / 2 + 20); // under sökfältet, kategorierna och räknaren
      if (Math.abs(pt.y - mal) > 30) K.map.panBy([0, pt.y - mal], { animate: false });
    }, 0);
  }
  function visaVald(f, p, mk) {
    var v = $("kVald");
    if (!p || !mobil()) { v.hidden = true; v.innerHTML = ""; return; }
    v.innerHTML = '<button type="button" class="ik kv-stang" data-stang aria-label="Stäng"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' + infoRuta(f, p);
    v.hidden = false;
    $("kJournal").classList.add("har-vald");
  }
  function markera() {
    Array.prototype.forEach.call($("kLista").querySelectorAll("button[data-oppna]"), function (b) {
      if (b.getAttribute("data-oppna") === K.valt) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
  }
  // Sätter läget för en punkt. Anropas bara från knapparna i inforutan.
  function sattLage(f, p, mk, l) {
    J.sattLage(p.id, l);
    K.lagring = J.lagring();
    raknare();
    lista();
    if (!syns(l)) { K.map.closePopup(); if (mk) { K.lager.removeLayer(mk); delete K.markorer[p.id]; } visaVald(f, p, null); return; }
    // Punkten var bortfiltrerad och syns nu igen (till exempel Okänd → Hittad → Okänd under filtret Okända):
    // rita om lagret så att markören finns, annars går punkten inte att öppna från listan.
    if (!mk) { rita(); mk = K.markorer[p.id] || null; visaInfo(f, p, mk); return; }
    mk.setIcon(ikon(l, f, p));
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
  var syns = function (l) { return K.visa === "alla" || K.visa === l; };
  // Ritar alla påslagna lager. Inga lager = tom karta (så startar den).
  function rita() {
    if (!K.map) return;
    K.map.closePopup();
    nyttLager();
    K.markorer = {};
    var nya = [];
    S.kartflikar.forEach(function (f) {
      if (!K.aktiva[f.lank]) return;
      (K.punkter[f.lank] || []).forEach(function (p) {
        var l = lage(p.id);
        if (!syns(l) || K.markorer[p.id]) return;
        var mk = L.marker([-p.y, p.x], { icon: ikon(l, f, p), pid: p.id, title: p.name + ": " + LAGE[l], keyboard: true,
          zIndexOffset: l === "h" ? -1000 : l === "e" ? 1000 : 0 });
        mk.on("click contextmenu", function () { visaInfo(f, p, mk); });
        K.markorer[p.id] = mk;
        nya.push(mk);
      });
    });
    if (K.lager.addLayers) K.lager.addLayers(nya); else nya.forEach(function (m) { K.lager.addLayer(m); });
    var f = K.flik;
    msg(f && K.punkter[f.lank] && !K.punkter[f.lank].length ? "<b>" + esc(f.namn) + " saknas i källan än.</b><br>Open GTA 6 Map har inga punkter i den här kategorin, så inga platser visas." : "");
    raknare();
    lista();
  }
  function raknare() {
    var f = K.flik;
    lagerRader();
    if (!f) {
      // Lagerlistan: summan av de påslagna lagren, eller inget alls när inga lager är på.
      var valda = S.kartflikar.filter(function (x) { return K.aktiva[x.lank]; }), hs = 0, ts = 0, klar = true;
      valda.forEach(function (x) { var a = antal(x.lank); if (a.total === null) klar = false; hs += a.h; ts += a.total || 0; });
      $("kRaknare").title = "";
      $("kRaknare").innerHTML = !valda.length ? "" : !klar ? "<b>…</b>" :
        "<b>" + hs + " / " + tal(ts) + "</b><span>hittade på kartan · " + valda.length + (valda.length === 1 ? " lager" : " lager") + "</span>";
      return;
    }
    var a = antal(f.lank), ref = hitta(f.ref);
    var spelet = ref ? tal(ref.har) + " / " + tal(ref.av) : "";
    var h;
    if (a.total === null) h = "<b>…</b>";
    else if (!a.total) h = "<b>" + spelet + "</b><span>i spelet · inga punkter på kartan</span>";
    else h = "<b>" + a.h + " / " + a.total + "</b><span>hittade på kartan" + (spelet ? " · spelet " + spelet : "") + "</span>";
    $("kRaknare").innerHTML = h;
    // Varför kartans och spelets antal skiljer sig står i rutans verktygstips, inte som löptext.
    $("kRaknare").title = a.total !== null && ref && a.total !== ref.av ? (f.skillnad || "Källan har " + (a.total < ref.av ? "färre" : "fler") + " punkter än spelet räknar.") : "";
    var varning = (K.lagring ? "" : "Webbläsaren tillåter inte lagring, så bockarna sparas inte. ") +
      (J.trasig() ? "Den sparade journalen gick inte att läsa och har inte ändrats. Läs in en backup för att fortsätta spara." : "");
    $("kSpelet").hidden = !varning;
    $("kSpelet").textContent = varning;
    $("kjRubrik").textContent = f.namn;
    $("kBytNamn").textContent = f.namn;
  }
  /* ---------- Lagerlistan: en rad per kategori med kryssruta, ikon, antal och pil in till platserna ---------- */
  var svgIkon = function (f) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      ((window.KARTIKONER || {})[ikonNamn(f)] || "") + "</svg>";
  };
  var PIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  function flikknappar() {
    $("kKat").innerHTML = S.kartflikar.map(function (f) {
      return '<div class="klag" data-rad="' + esc(f.lank) + '">' +
        '<button type="button" class="klag-ruta" data-vaxla="' + esc(f.lank) + '" aria-pressed="false" aria-label="Visa ' + esc(f.namn) + ' på kartan">' + BOCK + "</button>" +
        '<button type="button" class="klag-namn" data-lank="' + esc(f.lank) + '"><i>' + svgIkon(f) + "</i><span>" + esc(f.namn) + "</span><small></small>" + PIL + "</button></div>";
    }).join("");
  }
  function lagerRader() {
    Array.prototype.forEach.call($("kKat").querySelectorAll(".klag"), function (r) {
      var lank = r.getAttribute("data-rad"), x = antal(lank), pa = !!K.aktiva[lank];
      r.querySelector("small").textContent = x.total === null ? "" : (x.total ? x.h + " / " + tal(x.total) : "saknas");
      r.classList.toggle("tom", x.total === 0);
      r.classList.toggle("pa", pa);
      r.querySelector(".klag-ruta").setAttribute("aria-pressed", pa ? "true" : "false");
    });
    // Mobilen: de påslagna lagren som snabbval överst, annars en knapp till lagerlistan.
    var valda = S.kartflikar.filter(function (f) { return K.aktiva[f.lank]; });
    $("kKatM").innerHTML = valda.length ? valda.map(function (f) {
      var x = antal(f.lank);
      return '<button type="button" data-lank="' + esc(f.lank) + '" aria-selected="' + (K.flik === f) + '">' + esc(f.namn) +
        "<small>" + (x.total ? x.h + "/" + x.total : "") + "</small></button>";
    }).join("") : '<button type="button" data-lagerlista>Välj lager</button>';
  }
  function sparaAktiva() {
    minne(NYCKEL_LAGER, JSON.stringify(S.kartflikar.filter(function (f) { return K.aktiva[f.lank]; }).map(function (f) { return f.lank; })));
  }
  function vaxlaLager(lank, pa) {
    if (pa) K.aktiva[lank] = true; else delete K.aktiva[lank];
    sparaAktiva();
    if (K.data) rita(); else raknare();
  }

  /* ---------- Platsjournalen: punkterna i kategorin, närmast kartans mitt först ---------- */
  function lista() {
    var f = K.flik, ul = $("kLista");
    if (!f) { ul.innerHTML = ""; $("kjRubrik").textContent = "Kartlager"; $("kjAntal").textContent = ""; $("kjNot").textContent = "Tryck på Välj lager överst för att visa något på kartan."; return; }
    if (!K.map) return;
    var pts = K.punkter[f.lank];
    if (!pts) { ul.innerHTML = ""; $("kjAntal").textContent = ""; $("kjNot").textContent = K.data ? "" : "Hämtar platserna…"; return; }
    var q = norm(K.sok), c = K.map.getCenter(), cx = c.lng, cy = -c.lat;
    var urval = pts.filter(function (p) {
      return syns(lage(p.id)) && (!q || norm(p.name).indexOf(q) >= 0 || norm(p.area || "").indexOf(q) >= 0 || norm(p.desc || "").indexOf(q) >= 0);
    });
    urval.sort(function (a, b) { return ((a.x - cx) * (a.x - cx) + (a.y - cy) * (a.y - cy)) - ((b.x - cx) * (b.x - cx) + (b.y - cy) * (b.y - cy)); });
    $("kjAntal").textContent = urval.length + " av " + pts.length;
    ul.innerHTML = urval.slice(0, MAX_RADER).map(function (p) {
      var l = lage(p.id);
      return '<li><button type="button" data-oppna="' + esc(p.id) + '"' + (K.valt === p.id ? ' aria-current="true"' : "") + ">" +
        (p.ftyp ? '<i class="km km-typ km-t' + l + (p.sallsynt > 1 ? " ks-" + p.sallsynt : "") + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            ((window.KARTIKONER || {})[p.ftyp.ikon] || "") + "</svg>" + (l === "h" ? "<b>" + BOCK + "</b>" : l === "e" ? "<b>" + KRYSS + "</b>" : "") + "</i>"
          : '<i class="km km-' + l + '">' + (l === "h" ? BOCK : "") + "</i>") +
        '<span class="kj-n">' + esc(p.name) + "</span>" +
        '<span class="kj-u">' + esc(LAGE[l]) +
          (p.ftyp ? ' · <span class="kj-typ' + (p.sallsynt > 1 ? " ks-" + p.sallsynt : "") + '">' + esc(p.ftyp.namn) + "</span>" : "") +
          (p.sallsynt > 1 ? ' · <span class="ks-' + p.sallsynt + '">' + esc(SALLSYNT[p.sallsynt]) + "</span>" : "") +
          (p.area ? " · " + esc(p.area) : "") + "</span></button></li>";
    }).join("");
    $("kjNot").textContent = !pts.length ? "Inga punkter i källan." : !urval.length ? (q ? "Inget matchar sökningen." : "Inga punkter med det läget.")
      : urval.length > MAX_RADER ? "Visar de " + MAX_RADER + " närmast kartans mitt. Flytta kartan eller sök för att se fler." : "";
  }
  // Går in i en kategori: listan med platser visas och lagret slås på. lank = null går tillbaka till lagerlistan.
  function valjFlik(lank) {
    var f = lank ? flikMed(lank) : null;
    K.flik = f;
    K.sok = ""; $("kSok").value = ""; $("kSokM").value = "";
    K.valt = null;
    visaVald(null, null, null);
    $("kBord").classList.toggle("i-lista", !!f);
    if (f && !K.aktiva[f.lank]) { K.aktiva[f.lank] = true; sparaAktiva(); }
    if (K.data) rita(); else { raknare(); lista(); }
    var b = f && $("kKatM").querySelector('button[data-lank="' + f.lank + '"]');
    if (b && mobil()) b.parentNode.scrollLeft = Math.max(0, b.offsetLeft - (b.parentNode.clientWidth - b.offsetWidth) / 2);
  }
  function msg(html) { var m = $("kMsg"); m.hidden = !html; m.innerHTML = html || ""; }
  function tiles() {
    if (K.tiles) K.tiles.remove();
    var k = KARTOR[K.karta] || KARTOR.gtadb;
    $("kmap").style.background = k.hav;
    $("kBord").classList.toggle("ljus-karta", k.ljus);
    $("kAttr").innerHTML = "Karta: " + k.kalla + ". Platserna är spelarrapporter.";
    // minZoom måste sättas här: annars ritar Leaflet inga kartbitar när kartan zoomar ut under noll, som på en smal mobilskärm.
    // På skärmar med hög upplösning (som en Surface) hämtas kartbitarna en nivå skarpare och ritas i halv storlek.
    // Annars förstoras 256-pixelsbitarna och kartan ser suddig ut.
    var skarp = (window.devicePixelRatio || 1) >= 1.5;
    // Yanis-bitarna slutar på nivå 5. Över zoom 6 blir de bara suddiga, så där stannar kartan (zoomar in igen om den stod djupare).
    // GTADB day har bitar till och med nivå 6.
    var mz = k.maxZoom || 7, mn = k.maxNative || 5;
    K.map.setMaxZoom(mz);
    K.tiles = L.tileLayer(k.url, {
      tileSize: skarp ? 128 : 256, zoomOffset: skarp ? 1 : 0, minNativeZoom: skarp ? -1 : 0, maxNativeZoom: skarp ? mn - 1 : mn,
      minZoom: -3, maxZoom: mz, noWrap: true, bounds: k.gransen, attribution: k.kalla
    }).addTo(K.map);
    // Husformerna hör till Open GTA 6 Maps underlag. GTADB day och Yanis har egna, mer detaljerade hus, så där visas varken lagret eller valet.
    $("kHus").parentNode.hidden = !!k.egnaHus;
    stilHus();
    visaHus();
  }

  /* ---------- Hus: byggnaderna ur källans surface.json, ritade ljusa ovanpå kartbitarna ----------
     I källans kartbitar har husen nästan samma färg som marken. Här ritas samma byggnader tydligt. */
  var HUS = {
    natt: { color: "#f2f4ff", weight: 1, opacity: 0.95, fillColor: "#b4c2ff", fillOpacity: 0.85 },
    dag: { color: "#5d4a86", weight: 0.8, opacity: 0.8, fillColor: "#a58fd0", fillOpacity: 0.65 }
  };
  var husStil = function () { return HUS[K.karta === "natt" ? "natt" : "dag"]; };
  function stilHus() { if (K.hus) K.hus.setStyle(husStil()); }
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
              L.extend({ renderer: rit, pane: "hus", interactive: false, smoothFactor: 0.5 }, husStil())));
          });
        });
        K.hus = lagret;
        visaHus();
      }).catch(function () { /* utan hus: kartbitarna räcker */ });
    K.map.on("zoomend", visaHus);
  }
  // Husformerna syns när de är påslagna, från stadsnivå och inåt, och bara på Open GTA 6 Maps underlag (natt och dag).
  function visaHus() {
    if (!K.hus) return;
    var pa = K.husPa && !(KARTOR[K.karta] || KARTOR.gtadb).egnaHus && K.map.getZoom() >= 0;
    if (pa && !K.map.hasLayer(K.hus)) K.hus.addTo(K.map);
    if (!pa && K.map.hasLayer(K.hus)) K.map.removeLayer(K.hus);
  }
  // På datorn ligger panelen över kartans vänstra del, så hela Leonida ritas i ytan till höger om den.
  function helaLeonida() {
    K.map.invalidateSize();
    var p = $("kPanel"), bred = !mobil() && p && p.offsetWidth && !$("kBord").classList.contains("panel-dold") ? p.offsetLeft + p.offsetWidth : 0;
    K.map.fitBounds(VY, { animate: false, paddingTopLeft: [bred, 0] });
  }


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
    K.namn = e.target.checked;
    minne(NYCKEL_NAMN, K.namn ? "1" : "0");
    if (K.granser) { if (K.namn) K.granser.addTo(K.map); else K.granser.remove(); }
    ritaNamn();
  }

  /* ---------- Nollställ: alla punkter i fliken blir okända igen ---------- */
  // lank = kategorin som ska nollställas, el = rutan där frågan visas (Mer › Inställningar).
  function nollstall(lank, el) {
    var f = flikMed(lank) || K.flik;
    if (!f) return;
    var ids = (K.punkter[f.lank] || []).map(function (p) { return p.id; }).filter(function (id) { return J.harLage(id); });
    if (!ids.length) { fraga("<span>Inget är markerat i " + esc(f.namn) + ".</span>" + '<button type="button" class="knapp tyst" data-val="avbryt">OK</button>', el); }
    else fraga("<span>Gör alla " + ids.length + " markerade punkter i " + esc(f.namn) + " okända igen? Spara gärna en backup först.</span>" +
      '<button type="button" class="knapp" data-val="noll">Nollställ ' + esc(f.namn) + "</button>" +
      '<button type="button" class="knapp tyst" data-val="avbryt">Avbryt</button>', el);
    el.onclick = function (e) {
      var b = e.target.closest ? e.target.closest("button[data-val]") : null;
      if (!b) return;
      if (b.getAttribute("data-val") === "noll") { J.nollstall(ids); if (K.map && K.data) rita(); }
      fraga("", el);
    };
  }

  /* ---------- Backup: spara och läsa in en fil ---------- */
  function sparaBackup() {
    var d = new Date(), tva = function (n) { return (n < 10 ? "0" : "") + n; };
    var namn = "gta6-journal-" + d.getFullYear() + "-" + tva(d.getMonth() + 1) + "-" + tva(d.getDate()) + ".json";
    var blob = new Blob([J.exportera()], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = namn;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function fraga(html, el) { var q = el || $("kFraga"); q.hidden = !html; q.innerHTML = html || ""; }
  function lasBackup(fil, el) {
    el = el || $("kFraga");
    if (fil.size > 2 * 1024 * 1024) { fraga("<span>Filen är för stor för att vara en backup från den här sidan.</span>", el); return; }
    var r = new FileReader();
    r.onerror = function () { fraga("<span>Filen gick inte att läsa.</span>", el); };
    r.onload = function () {
      var ny, fel = "";
      try { ny = J.tolka(r.result); } catch (e) { ny = null; fel = e && e.message ? " (" + e.message + ")" : ""; }
      if (!ny) { fraga("<span>Det där är ingen giltig backup från den här sidan" + esc(fel) + ". Inget har ändrats.</span>", el); return; }
      // Förhandsvisning: inget skrivs förrän ett val är gjort.
      var j = J.jamfor(ny);
      fraga("<span>Backupen har " + j.total + " poster: " + j.nya + " nya, " + j.lika + " lika och " + j.andrade.length +
        " som skiljer sig från dina. " + j.bara_har + " finns bara här. Spara gärna en backup av dina först.</span>" +
        '<button type="button" class="knapp" data-val="ihop-mina">Slå ihop, behåll mina vid skillnad</button>' +
        (j.andrade.length ? '<button type="button" class="knapp tyst" data-val="ihop-backup">Slå ihop, backupen vinner</button>' : "") +
        '<button type="button" class="knapp tyst" data-val="ersatt">Ersätt mina</button>' +
        '<button type="button" class="knapp tyst" data-val="avbryt">Avbryt</button>', el);
      el.onclick = function (e) {
        var b = e.target.closest ? e.target.closest("button[data-val]") : null;
        if (!b) return;
        var val = b.getAttribute("data-val");
        if (val !== "avbryt") { J.importera(ny, val); K.lagring = J.lagring(); if (K.map && K.data) rita(); }
        fraga("", el);
      };
    };
    r.readAsText(fil);
  }

  /* ---------- Kartbordets ramar: knapplägen, ark på mobilen och helskärm ---------- */
  function tryck(id, attr, v) {
    Array.prototype.forEach.call($(id).querySelectorAll("button[" + attr + "]"), function (b) { b.setAttribute("aria-pressed", b.getAttribute(attr) === v ? "true" : "false"); });
  }
  function sheet(vilket, oppen) {
    var bord = $("kBord");
    if (vilket === "verk") { bord.classList.toggle("verk-oppen", oppen); if (oppen) bord.classList.remove("lista-oppen"); }
    else { bord.classList.toggle("lista-oppen", oppen); if (oppen) bord.classList.remove("verk-oppen"); $("kHandtag").setAttribute("aria-expanded", oppen); }
  }
  function satHel(pa) {
    document.body.classList.toggle("helskarm", pa);
    $("kHel").setAttribute("aria-pressed", pa);
    $("kHel").setAttribute("aria-label", pa ? "Lämna helskärm" : "Helskärm");
    setTimeout(function () { if (K.map) K.map.invalidateSize(); }, 80);
  }
  // Riktig helskärm där webbläsaren tillåter det, annars fyller kartbordet fönstret.
  function helskarm() {
    var pa = !document.body.classList.contains("helskarm"), el = $("kBord");
    if (pa && el.requestFullscreen && !mobil()) el.requestFullscreen().catch(function () {});
    if (!pa && document.fullscreenElement) document.exitFullscreen().catch(function () {});
    satHel(pa);
  }

  /* ---------- Start ---------- */
  function starta() {
    K.startad = true;
    K.karta = KARTOR[minne(NYCKEL_KARTA)] ? minne(NYCKEL_KARTA) : "gtadb";
    try { (JSON.parse(minne(NYCKEL_LAGER) || "[]") || []).forEach(function (l) { if (flikMed(l)) K.aktiva[l] = true; }); } catch (e) { K.aktiva = {}; }
    tryck("kKarta", "data-karta", K.karta);
    flikknappar();
    if (K.flytt && K.flytt.flyttad) {
      var f = K.flytt.rapport;
      fraga("<span>Dina gamla bockar är flyttade till den nya journalen: " + f.found + " hittade och " + f.not_found + " ej hittade" +
        (f.konflikter.length ? ", " + f.konflikter.length + " där två gamla sparningar skilde sig (den nyare vann)" : "") +
        ". De gamla sparningarna ligger kvar orörda.</span>" + '<button type="button" class="knapp tyst" data-val="ok">OK</button>');
      $("kFraga").onclick = function (e) { if (e.target.closest && e.target.closest("button[data-val]")) fraga(""); };
    }
    $("kKat").addEventListener("click", function (e) {
      var v = e.target.closest ? e.target.closest("button[data-vaxla]") : null;
      if (v) { var lank = v.getAttribute("data-vaxla"); vaxlaLager(lank, !K.aktiva[lank]); return; }
      var b = e.target.closest ? e.target.closest("button[data-lank]") : null;
      if (b) { valjFlik(b.getAttribute("data-lank")); sheet("verk", false); if (mobil()) sheet("lista", true); }
    });
    $("kRensa").addEventListener("click", function () { K.aktiva = {}; sparaAktiva(); if (K.flik) valjFlik(null); else if (K.data) rita(); else raknare(); });
    ["kKatM"].forEach(function (id) {
      $(id).addEventListener("click", function (e) {
        if (e.target.closest && e.target.closest("button[data-lagerlista]")) { sheet("verk", true); return; }
        var b = e.target.closest ? e.target.closest("button[data-lank]") : null;
        if (b) { valjFlik(b.getAttribute("data-lank")); sheet("verk", false); }
      });
    });
    // Platsjournalen: ett tryck på en rad zoomar dit och visar informationen, utan att ändra läget.
    $("kLista").addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button[data-oppna]") : null;
      if (b) window.KARTA.oppna(b.getAttribute("data-oppna"));
    });
    var sokVant = null;
    // Två sökfält med samma innehåll: i journalen på datorn och överst på mobilen.
    ["kSok", "kSokM"].forEach(function (id, i) {
      $(id).addEventListener("input", function (e) {
        clearTimeout(sokVant);
        var v = e.target.value;
        $(i ? "kSok" : "kSokM").value = v;
        sokVant = setTimeout(function () { K.sok = v; lista(); if (mobil() && v) sheet("lista", true); }, 120);
      });
    });
    $("kFilter").addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button[data-visa]") : null;
      if (!b) return;
      K.visa = b.getAttribute("data-visa");
      tryck("kFilter", "data-visa", K.visa);
      if (K.data) rita();
    });
    $("kKarta").addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button[data-karta]") : null;
      if (!b) return;
      K.karta = b.getAttribute("data-karta");
      minne(NYCKEL_KARTA, K.karta);
      tryck("kKarta", "data-karta", K.karta);
      tiles();
    });
    $("kVerkKnapp").addEventListener("click", function () { sheet("verk", true); });
    // Dator: pilen i panelens rubrik går tillbaka till kartlagren, och panelen kan fällas undan så att hela kartan syns.
    $("kByt").addEventListener("click", function () { valjFlik(null); });
    ["kDolj", "kDolj2"].forEach(function (id) { $(id).addEventListener("click", function () { $("kBord").classList.add("panel-dold"); }); });
    $("kVisa").addEventListener("click", function () { $("kBord").classList.remove("panel-dold"); });
    $("kVerkStang").addEventListener("click", function () { sheet("verk", false); });
    $("kHandtag").addEventListener("click", function () { sheet("lista", !$("kBord").classList.contains("lista-oppen")); });
    $("kVald").addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("[data-stang]")) { K.valt = null; visaVald(null, null, null); $("kJournal").classList.remove("har-vald"); markera(); }
    });
    $("kHel").addEventListener("click", helskarm);
    document.addEventListener("fullscreenchange", function () { if (!document.fullscreenElement) satHel(false); });
    if (!window.L) {
      msg('Kartbiblioteket Leaflet gick inte att ladda. Kontrollera uppkopplingen eller öppna <a href="' + BAS + '/" target="_blank" rel="noopener">Open GTA 6 Map</a> direkt.');
      return;
    }
    K.map = L.map("kmap", { crs: L.CRS.Simple, minZoom: -2, maxZoom: 7, zoomSnap: 0.25, zoomDelta: 0.5,
      maxBounds: [[-1324, -300], [300, 1324]], maxBoundsViscosity: 0.8, attributionControl: false, zoomControl: false });
    L.control.zoom({ position: "bottomright" }).addTo(K.map);
    L.control.attribution({ prefix: '<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>' }).addTo(K.map);
    K.popup = L.popup({ maxWidth: 320, minWidth: 300, autoPanPaddingTopLeft: [400, 70], autoPanPaddingBottomRight: [70, 20], offset: [0, -36], className: "kp-ruta" });
    startaHus();
    tiles();
    // Knapparna Hittad / Ej hittad / Okänd, i inforutan på datorn och i kortet på mobilen.
    $("kBord").addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button[data-lage]") : null;
      if (!b) return;
      var id = b.getAttribute("data-pid"), r = K.index[id];
      if (r) sattLage(r.f, r.p, K.markorer[id], b.getAttribute("data-lage"));
    });
    // Bilkortet från GTA Town laddas först när Linus trycker.
    $("kBord").addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button[data-gtkort]") : null;
      if (!b) return;
      var r = K.index[b.getAttribute("data-gtkort")];
      if (!r) return;
      K.gtOppen = r.p.id;
      visaInfo(r.f, r.p, K.markorer[r.p.id]);
      // Rutan blir högre med bilkortet: flytta kartan så att hela rutan syns.
      setTimeout(function () {
        var el = !mobil() && K.popup.isOpen() && K.popup.getElement();
        if (!el) return;
        var ru = el.getBoundingClientRect(), ka = K.map.getContainer().getBoundingClientRect();
        var dy = ru.bottom - (ka.bottom - 24);
        if (ru.top - dy < ka.top + 70) dy = ru.top - (ka.top + 70);
        if (dy > 0) K.map.panBy([0, dy]);
      }, 300);
    });
    K.map.on("moveend", function () { clearTimeout(K.listVant); K.listVant = setTimeout(lista, 150); });
    K.namn = minne(NYCKEL_NAMN) === "1";
    $("kNamn").checked = K.namn;
    $("kNamn").addEventListener("change", vaxlaNamn);
    K.husPa = minne(NYCKEL_HUS) === "1";
    $("kHus").checked = K.husPa;
    $("kHus").addEventListener("change", function (e) { K.husPa = e.target.checked; minne(NYCKEL_HUS, K.husPa ? "1" : "0"); visaHus(); });
    startaNamn();
    helaLeonida();
    $("kHela").addEventListener("click", helaLeonida);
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
      // Utan lager i adressen: stanna där man var, och första gången börjar kartan på lagerlistan.
      if (lager) valjFlik(lager); else if (forsta) valjFlik(null);
      if (!K.map) return;
      // Fliken har just blivit synlig: låt Leaflet mäta om rutan, annars ritas inte kartbitarna rätt.
      K.map.invalidateSize();
      setTimeout(function () { if (forsta) helaLeonida(); else K.map.invalidateSize(); }, 60);
    },
    // Hämtar källans data utan att rita kartan (Mer använder det för "mina bockar").
    ladda: ladda,
    // Backup och nollställning, anropas från Mer › Inställningar. el = rutan där frågan visas.
    sparaBackup: sparaBackup,
    lasBackup: function (fil, el) { lasBackup(fil, el); },
    nollstall: function (lank, el) { return ladda().then(function () { nollstall(lank, el); }); },
    // Mina bockar per flik: [{ lank, namn, h, e, o, total }]. total är null tills data är hämtad.
    bockar: function () {
      return S.kartflikar.map(function (f) { var a = antal(f.lank); a.lank = f.lank; a.namn = f.namn; return a; });
    },
    // Kartans läge, för kontroll: underlag, zoom, maxzoom, om huslagret ritas och om en markör finns för ett id.
    status: function (id) {
      return K.map ? { karta: K.karta, zoom: K.map.getZoom(), maxZoom: K.map.getMaxZoom(), hus: !!(K.hus && K.map.hasLayer(K.hus)), markor: id ? !!K.markorer[id] : null } : null;
    },
    // Id för punkterna i den valda fliken, i källans ordning.
    punkter: function () { return ((K.flik && K.punkter[K.flik.lank]) || []).map(function (p) { return p.id; }); },
    // Påslagna lager, som länknamn.
    lager: function () { return Object.keys(K.aktiva); },
    // Samma som knapparna i inforutan: sätter läget ("h", "e" eller "o") och visar rutan. Returnerar läget.
    sattLage: function (id, l) {
      var mk = K.markorer[id], r = K.index[id];
      if (!r || !LAGE[l]) return null;
      sattLage(r.f, r.p, mk, l);
      return lage(id);
    },
    // Samma som ett tryck på markören: visar bara inforutan.
    klicka: function (id) { var mk = K.markorer[id]; if (mk) mk.fire("click"); return !!mk; },
    // Zoomar till en punkt och visar inforutan utan att ändra läge.
    oppna: function (id) {
      var mk = K.markorer[id], r = K.index[id];
      if (!mk || !r) return false;
      K.map.setView(mk.getLatLng(), Math.max(K.map.getZoom(), 4), { animate: false });
      visaInfo(r.f, r.p, mk);
      return true;
    }
  };
})();
