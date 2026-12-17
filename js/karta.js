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
  // Mina nålar är en egen rad överst i lagerlistan (Linus 2026-12-04). Den har ingen motsvarighet i spelets siffror.
  var EGEN = { lank: "egna", namn: "Mina nålar", kind: "egen" };
  var flikMed = function (lank) { return lank === "egna" ? EGEN : S.kartflikar.filter(function (x) { return x.lank === lank; })[0]; };

  var K = { map: null, startad: false, data: null, laddar: null, distrikt: [], punkter: {}, markorer: {}, gtHojd: {}, flik: null,
            visa: "alla", karta: "gtadb", aktiva: {}, index: {}, husPa: false, valt: null, sok: "", tiles: null, lager: null, popup: null, lagring: true, flytt: null,
            namn: true, namnData: null, namnLager: null, granser: null, hus: null, husData: null,
            alias: {}, grupp: {} };

  /* ---------- Lägen: journalen ---------- */
  function lasLagen() {
    K.flytt = J.ladda();
    K.lagring = J.lagring();
  }
  function minne(nyckel, v) {
    try { if (v === undefined) return localStorage.getItem(nyckel); localStorage.setItem(nyckel, v); } catch (e) { /* utan lagring */ }
    return null;
  }
  // En grupperad nål (en klocka med flera nålar i källan) visar sitt eget läge. Saknar den läge visas det bästa läget
  // bland källans andra nålar för samma klocka (Hittad före Ej hittad). Bara visning: journalens poster ändras inte.
  var RANG = { h: 2, e: 1, o: 0 };
  var lage = function (id) {
    var l = J.lage(id), alt = K.grupp[id];
    if (l !== "o" || !alt) return l;
    alt.forEach(function (a) { var x = J.lage(a); if (RANG[x] > RANG[l]) l = x; });
    return l;
  };
  // Alla journal-id som hör till en nål: nålens eget och källans andra nålar för samma klocka.
  var allaId = function (id) { return [id].concat(K.grupp[id] || []); };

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
        if (iRing(p.x, p.y, di.rings[r])) return esc(di.name);
        for (var v = 0; v < di.rings[r].length; v++) {
          var dx = di.rings[r][v][0] - p.x, dy = di.rings[r][v][1] - p.y, a = dx * dx + dy * dy;
          if (a < basta) { basta = a; narmast = di.name; }
        }
      }
    }
    return narmast ? "närmast " + esc(narmast) : "Område saknas i källan";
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
  /* Antal kända platser för samma modell i kartkällan (Open GTA 6 Map, hämtas live). Bara en räkning ur källan, ingen sällsynthet:
     spelet ger ingen sådan rankning. Bilar utan matchad modell (eller bara en familj som "Seaplane") får inget antal. */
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
  function raknaModeller(pts) {
    var antalModell = {};
    pts.forEach(function (p) { if (p.fmodell) antalModell[p.fmodell] = (antalModell[p.fmodell] || 0) + 1; });
    // Färgnivå efter antalet platser i kartkällan: 1 plats = rosa (3), 2–3 = guld (2), fler = neutral (1). Bara färg, inga ord.
    pts.forEach(function (p) { var n = p.fmodell ? antalModell[p.fmodell] : 0; p.sammaModell = n; p.sallsynt = !n ? 0 : n === 1 ? 3 : n <= 3 ? 2 : 1; });
  }
  var kandaPlatser = function (n) { return n + (n === 1 ? " känd plats" : " kända platser"); };
  function punkt(l) {
    var t = l.kind === "vehicle" ? fordonsTyp(l.name) : null;
    var p = { id: l.id, name: l.name, type: l.type || "", x: l.x, y: l.y, area: l.area || "", desc: l.description || "", delar: [], status: "",
             bild: l.screenshot || "", ftyp: null, fmodell: "", sammaModell: 0 };
    if (t) { p.ftyp = t.g; p.fmodell = t.k; }
    if (l.kind === "vehicle") p.gt = gtAdress(l.name);
    return p;
  }
  function byggPunkter(f) {
    // Med typ räcker typen: källan har bytt kind för klockorna (other → watch) utan att byta typ eller id.
    var rader = K.data.filter(function (l) { return f.typ ? l.type === f.typ : l.kind === f.kind; });
    if (f.grupper) return grupperade(f, rader);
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
  // En nål per post i f.grupper (klockorna, Linus 2026-12-17). Nålen behåller sitt id från källan, så journalen gäller som förut.
  // Finns inte nålens id i källan längre används den första andra nålen som finns. Källans nålar som inte står i någon grupp
  // visas som förut, så att inget försvinner om källan lägger till punkter.
  function grupperade(f, rader) {
    var perId = {}, anvand = {}, ut = [];
    rader.forEach(function (l) { perId[l.id] = l; });
    f.grupper.forEach(function (g) {
      var alla = [g.id].concat(g.alt || []), finns = alla.filter(function (id) { return perId[id]; });
      if (!finns.length) return;
      var p = punkt(perId[finns[0]]);
      if (g.namn) p.name = g.namn;
      ut.push(p);
      alla.forEach(function (id) { anvand[id] = 1; });
      var alt = alla.filter(function (id) { return id !== p.id; });
      if (alt.length) K.grupp[p.id] = alt;
      alt.forEach(function (id) { K.alias[id] = p.id; });
    });
    rader.forEach(function (l) { if (!anvand[l.id]) ut.push(punkt(l)); });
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
          if (f.lank === "vehicle") raknaModeller(K.punkter[f.lank]);
          K.punkter[f.lank].forEach(function (p) { if (!K.index[p.id]) K.index[p.id] = { f: f, p: p }; });
        });
        Object.keys(K.alias).forEach(function (a) { if (!K.index[a] && K.index[K.alias[a]]) K.index[a] = K.index[K.alias[a]]; });
        return true;
      });
    K.laddar.catch(function () { K.laddar = null; });
    return K.laddar;
  }

  /* ---------- Markörer: kategorins symbol, med bock för hittad och kryss för ej hittad.
     Nålens spets pekar på platsen. ---------- */
  var KRYSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>';
  function kartSymbol(f) {
    var symbol = window.katSymbol && window.katSymbol(f.lank);
    if (symbol) return symbol;
    var ikoner = window.KARTIKONER || {};
    return '<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ikoner[f.kind] || ikoner.other || "") + "</svg></i>";
  }
  function lageSymbol(l) {
    return l === "h" ? "<b>" + BOCK + "</b>" : l === "e" ? "<b>" + KRYSS + "</b>" : "";
  }
  function ikon(l, f, p) {
    return L.divIcon({ className: "", iconSize: [32, 40], iconAnchor: [16, 39],
      html: '<span class="kpin kpin-' + l + (p.sallsynt > 1 ? " kpin-r" + p.sallsynt : "") + '">' +
        kartSymbol(f) + lageSymbol(l) + "</span>" });
  }
  // Skärmbild från Open GTA 6 Map (hämtas därifrån när kortet öppnas). Saknas den, eller går den inte att hämta, visas ingen bild.
  function bild(p) {
    if (!p.bild) return "";
    return '<figure class="kp-bild"><img src="' + esc(BAS + "/" + p.bild) + '" alt="" loading="lazy" onerror="this.parentNode.remove()">' + "</figure>";
  }
  function infoRuta(f, p) {
    if (f === EGEN) return egenRuta(p);
    var l = lage(p.id);
    return '<div class="kp">' + bild(p) + "<h4>" + esc(p.name) + "</h4>" +
      '<div class="kt">' + esc(p.type || f.namn) + (p.ftyp ? ' · <span class="kt-typ">' + esc(p.ftyp.namn) + '</span>' : "") + "</div>" +
      (p.sammaModell ? '<div class="ks ks-' + p.sallsynt + '" title="Räknat ur kartkällan: platser med samma modell. Ingen sällsynthet från spelet.">' +
        p.sammaModell + (p.sammaModell === 1 ? " plats" : " platser") + "</div>" : "") +
      "<p>" + omrade(p) + "</p>" +
      '<div class="kval" role="group" aria-label="Välj läge">' + ["h", "e", "o"].map(function (x) {
        return '<button type="button" data-lage="' + x + '" data-pid="' + esc(p.id) + '" aria-pressed="' + (x === l) + '">' + LAGE[x] + "</button>";
      }).join("") + "</div>" +
      // Ramen tar ingen plats förrän GTA Towns kort har laddat och sagt sin höjd (se visaRam): ingen tom mörk ruta. Är höjden redan känd för punkten ritas ramen direkt i den höjden.
      (p.gt ? '<div class="kgt-kort">' + (K.gtOppen === p.id ? '<iframe class="kgt-ram' + (K.gtHojd[p.id] ? '" style="height:' + K.gtHojd[p.id] + 'px' : " vantar") + '" data-pid="' + esc(p.id) + '" src="https://gtatown.com/embed/w/vehicle/' + encodeURIComponent(p.gt) +
          '" title="Bilkort från GTA Town"></iframe>' : '<button type="button" data-gtkort="' + esc(p.id) + '">Visa bilkort med bild</button>') + "</div>" : "") +
      (p.status ? "<p>" + esc(p.status) + "</p>" : "") +
      (p.delar.length ? "<ul>" + p.delar.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + "</ul>" : "") +
      (p.desc ? '<p class="kd">' + esc(p.desc) + "</p>" : "") +
      // GTA Towns karta för samma kategori (adresserna är kontrollerade mot deras sitemap 2026-12-02).
      '<a class="kgt" href="https://gtatown.com/map' + (f.gtatown ? "/" + encodeURIComponent(f.gtatown) : "") +
        '" target="_blank" rel="noopener">Visa i GTA Town</a>' +
      "</div>";
  }
  var mobil = function () { return window.matchMedia("(max-width: 760px)").matches; };
  // Inforutan vid markören, på datorn och mobilen. På mobilen stängs panelen först så att kartan och rutan syns.
  function visaInfo(f, p, mk) {
    K.valt = p.id;
    visaVald(null, null, null);
    if (mobil()) {
      panel(false);
      var sz = K.map.getSize();
      K.popup.options.maxHeight = Math.max(220, Math.round(sz.y * 0.62));
      K.popup.options.minWidth = Math.min(300, sz.x - 56);
      K.popup.options.autoPanPaddingTopLeft = L.point(16, 16);
      K.popup.options.autoPanPaddingBottomRight = L.point(16, K.runda && !K.runda.paus ? 96 : 16);
    } else {
      K.popup.options.maxHeight = null; K.popup.options.minWidth = 300;
      K.popup.options.autoPanPaddingTopLeft = L.point(400, 70); K.popup.options.autoPanPaddingBottomRight = L.point(70, 20);
    }
    if (mk) K.popup.setLatLng(mk.getLatLng()).setContent(infoRuta(f, p)).openOn(K.map);
    markera();
  }
  // Det gamla mobilkortet i listan används inte längre: inforutan visas vid markören även på mobilen.
  function visaVald() { var v = $("kVald"); v.hidden = true; v.innerHTML = ""; }
  function markera() {
    Array.prototype.forEach.call($("kLista").querySelectorAll("button[data-oppna]"), function (b) {
      if (b.getAttribute("data-oppna") === K.valt) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
  }
  // Sätter läget för en punkt. Anropas bara från knapparna i inforutan.
  function sattLage(f, p, mk, l) {
    // Okänd på en grupperad nål gäller hela klockan, annars skulle en annan nåls läge synas igen. Hittad och Ej hittad skrivs på nålens id.
    if (l === "o") allaId(p.id).forEach(function (id) { if (J.harLage(id)) J.sattLage(id, "o"); });
    else J.sattLage(p.id, l);
    K.lagring = J.lagring();
    raknare();
    lista();
    ritaRunda(); // en pågående runda följer med när läget ändras i inforutan
    if (!syns(l)) { K.map.closePopup(); if (mk) { K.lager.removeLayer(mk); delete K.markorer[p.id]; } visaVald(f, p, null); return; }
    // Punkten var bortfiltrerad och syns nu igen (till exempel Okänd → Hittad → Okänd under filtret Okända):
    // rita om lagret så att markören finns, annars går punkten inte att öppna från listan.
    // Ett stopp i en runda utan sitt lager påslaget har bara rundans markör: använd den, så att inforutan ligger kvar.
    if (!mk) { rita(); mk = K.markorer[p.id] || (K.rundMk && K.rundMk[p.id]) || null; visaInfo(f, p, mk); return; }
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
        mk.on("click", function () { visaInfo(f, p, mk); });
        mk.on("contextmenu", function () { vibrera(); visaInfo(f, p, mk); }); // långtryck
        K.markorer[p.id] = mk;
        nya.push(mk);
      });
    });
    if (K.lager.addLayers) K.lager.addLayers(nya); else nya.forEach(function (m) { K.lager.addLayer(m); });
    var f = K.flik;
    msg(f && K.punkter[f.lank] && !K.punkter[f.lank].length ? "<b>" + esc(f.namn) + " saknas i källan än.</b><br>Open GTA 6 Map har inga punkter i den här kategorin, så inga platser visas." : "");
    raknare();
    lista();
    ritaRunda();
  }
  function raknare() {
    var f = K.flik;
    lagerRader();
    // Varningen syns även i lagerlistan, så att bockar aldrig försvinner tyst när webbläsaren inte kan spara.
    var varning = (K.lagring ? "" : "Webbläsaren kan inte spara. Bockar och runda försvinner när sidan stängs. ") +
      (J.trasig() ? "Den sparade journalen gick inte att läsa och har inte ändrats. Läs in en backup för att fortsätta spara." : "") +
      (window.EGNA && EGNA.trasig() ? " Mina nålar gick inte att läsa och har inte ändrats. Läs in en backup för att fortsätta spara." : "");
    $("kSpelet").hidden = !varning;
    $("kSpelet").textContent = varning;
    raknareTill(f);
    $("kRaknareP").innerHTML = $("kRaknare").innerHTML;
  }
  function raknareTill(f) {
    if (f === EGEN) {
      $("kRaknare").title = "";
      $("kRaknare").innerHTML = "<b>" + EGNA.antal() + "</b><span>Mina nålar</span>";
      $("kjRubrik").textContent = f.namn;
      $("kBytNamn").textContent = f.namn;
      return;
    }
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
    $("kjRubrik").textContent = f.namn;
    $("kBytNamn").textContent = f.namn;
  }
  /* ---------- Lagerlistan: en rad per kategori med kryssruta, ikon, antal och pil in till platserna ---------- */
  var PIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  function flikknappar() {
    $("kKat").innerHTML = '<div class="klag klag-egen" data-rad="egna">' +
        '<button type="button" class="klag-ruta" data-vaxla="egna" aria-pressed="false" aria-label="Visa Mina nålar på kartan">' + BOCK + "</button>" +
        '<button type="button" class="klag-namn" data-lank="egna">' + egenSymbol("stjarna") + "<span>" + esc(EGEN.namn) + "</span><small></small>" + PIL + "</button></div>" +
      S.kartflikar.map(function (f) {
      return '<div class="klag" data-rad="' + esc(f.lank) + '">' +
        '<button type="button" class="klag-ruta" data-vaxla="' + esc(f.lank) + '" aria-pressed="false" aria-label="Visa ' + esc(f.namn) + ' på kartan">' + BOCK + "</button>" +
        '<button type="button" class="klag-namn" data-lank="' + esc(f.lank) + '">' + kartSymbol(f) + "<span>" + esc(f.namn) + "</span><small></small>" + PIL + "</button></div>";
    }).join("");
  }
  function lagerRader() {
    Array.prototype.forEach.call($("kKat").querySelectorAll(".klag"), function (r) {
      var lank = r.getAttribute("data-rad");
      if (lank === "egna") {
        r.querySelector("small").textContent = EGNA.antal();
        r.classList.toggle("pa", K.egnaPa);
        r.querySelector(".klag-ruta").setAttribute("aria-pressed", K.egnaPa ? "true" : "false");
        return;
      }
      var x = antal(lank), pa = !!K.aktiva[lank];
      r.querySelector("small").textContent = x.total === null ? "" : (x.total ? x.h + " / " + tal(x.total) : "saknas");
      r.classList.toggle("tom", x.total === 0);
      r.classList.toggle("pa", pa);
      r.querySelector(".klag-ruta").setAttribute("aria-pressed", pa ? "true" : "false");
    });
  }
  function sparaAktiva() {
    minne(NYCKEL_LAGER, JSON.stringify(S.kartflikar.filter(function (f) { return K.aktiva[f.lank]; }).map(function (f) { return f.lank; })));
  }
  function vaxlaLager(lank, pa) {
    if (lank === "egna") { K.egnaPa = pa; minne(NYCKEL_EGNA_LAGER, pa ? "1" : "0"); ritaEgna(); raknare(); return; }
    if (pa) K.aktiva[lank] = true; else delete K.aktiva[lank];
    sparaAktiva();
    if (K.data) rita(); else raknare();
  }

  /* ---------- Platsjournalen: punkterna i kategorin, närmast kartans mitt först ---------- */
  function lista() {
    var f = K.flik, ul = $("kLista");
    if (f === EGEN) { egenLista(); return; }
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
        '<span class="km km-typ km-t' + l + (p.sallsynt > 1 ? " ks-" + p.sallsynt : "") + '">' +
        kartSymbol(f) + lageSymbol(l) + "</span>" +
        '<span class="kj-n">' + esc(p.name) + "</span>" +
        '<span class="kj-u">' + [l !== "o" ? esc(LAGE[l]) : "", p.ftyp ? esc(p.ftyp.namn) : "",
          p.sammaModell ? p.sammaModell + (p.sammaModell === 1 ? " plats" : " platser") : "", p.area ? esc(p.area) : ""].filter(Boolean).join(" · ") + "</span></button></li>";
    }).join("");
    $("kjNot").textContent = !pts.length ? "Inga punkter i källan." : !urval.length ? (q ? "Inget matchar sökningen." : "Inga punkter med det läget.")
      : urval.length > MAX_RADER ? "Visar de " + MAX_RADER + " närmast kartans mitt. Flytta kartan eller sök för att se fler." : "";
  }
  // Går in i en kategori: listan med platser visas och lagret slås på. lank = null går tillbaka till lagerlistan.
  function valjFlik(lank) {
    var f = lank ? flikMed(lank) : null;
    K.flik = f;
    K.sok = ""; $("kSok").value = "";
    K.valt = null;
    visaVald(null, null, null);
    $("kBord").classList.toggle("i-lista", !!f);
    if (f === EGEN) { if (!K.egnaPa) { K.egnaPa = true; minne(NYCKEL_EGNA_LAGER, "1"); ritaEgna(); } }
    else if (f && !K.aktiva[f.lank]) { K.aktiva[f.lank] = true; sparaAktiva(); }
    if (K.data) rita(); else { raknare(); lista(); }
    $("kBord").classList.remove("i-rundval");
    $("kPanel").scrollTop = 0;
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
      (p.real_life ? '<p class="kd">Förebild: ' + esc(p.real_life) + "</p>" : "") +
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
    var ids = [];
    (K.punkter[f.lank] || []).forEach(function (p) { allaId(p.id).forEach(function (id) { if (J.harLage(id)) ids.push(id); }); });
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
    // Mina nålar följer med i samma fil (fältet egna_nalar). Är deras sparning trasig utelämnas fältet, så att en inläsning inte rör dem.
    var o = JSON.parse(J.exportera());
    if (window.EGNA && !EGNA.trasig()) o.egna_nalar = EGNA.exportera();
    var blob = new Blob([JSON.stringify(o, null, 1)], { type: "application/json" });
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
      var egna = null;
      try {
        ny = J.tolka(r.result);
        var o = JSON.parse(r.result);
        if (o && typeof o === "object" && !Array.isArray(o) && o.egna_nalar !== undefined) egna = EGNA.tolka(o.egna_nalar);
      } catch (e) { ny = null; fel = e && e.message ? " (" + e.message + ")" : ""; }
      if (!ny) { fraga("<span>Det där är ingen giltig backup från den här sidan" + esc(fel) + ". Inget har ändrats.</span>", el); return; }
      // Förhandsvisning: inget skrivs förrän ett val är gjort.
      var j = J.jamfor(ny), ej = egna ? EGNA.jamfor(egna) : null;
      fraga("<span>Backupen har " + j.total + " poster: " + j.nya + " nya, " + j.lika + " lika och " + j.andrade.length +
        " som skiljer sig från dina. " + j.bara_har + " finns bara här." +
        (ej ? " Mina nålar: " + ej.total + " (" + ej.nya + " nya, " + ej.andrade + " ändrade, " + ej.bara_har + " bara här)." : "") +
        " Spara gärna en backup av dina först.</span>" +
        '<button type="button" class="knapp" data-val="ihop-mina">Slå ihop, behåll mina vid skillnad</button>' +
        (j.andrade.length || (ej && ej.andrade) ? '<button type="button" class="knapp tyst" data-val="ihop-backup">Slå ihop, backupen vinner</button>' : "") +
        '<button type="button" class="knapp tyst" data-val="ersatt">Ersätt mina</button>' +
        '<button type="button" class="knapp tyst" data-val="avbryt">Avbryt</button>', el);
      el.onclick = function (e) {
        var b = e.target.closest ? e.target.closest("button[data-val]") : null;
        if (!b) return;
        var val = b.getAttribute("data-val");
        if (val !== "avbryt") {
          // Mina nålar först: går de inte att spara rörs inte journalen heller, och rutan säger det.
          if (egna && !EGNA.importera(egna, val)) {
            vibrera("fel");
            fraga("<span>Mina nålar gick inte att spara (för många eller full lagring). Inget har ändrats.</span>" +
              '<button type="button" class="knapp tyst" data-val="avbryt">OK</button>', el);
            return;
          }
          J.importera(ny, val); K.lagring = J.lagring();
          if (K.map && K.data) rita();
          if (K.map) uppdateraEgna();
        }
        fraga("", el);
      };
    };
    r.readAsText(fil);
  }

  /* ---------- Kartbordets ramar: knapplägen, ark på mobilen och helskärm ---------- */
  function tryck(id, attr, v) {
    Array.prototype.forEach.call($(id).querySelectorAll("button[" + attr + "]"), function (b) { b.setAttribute("aria-pressed", b.getAttribute(attr) === v ? "true" : "false"); });
  }
  /* Mobilen: panelen glider in från vänster. Öppnas med ett tryck på flärpen eller ett kort drag inåt från kanten,
     stängs med ett tryck på kartan bredvid, stängknappen eller ett drag tillbaka. Datorn: panelen ligger kvar som förut. */
  function panel(oppen) {
    var bord = $("kBord"), var_ = bord.classList.contains("panel-oppen");
    if (!mobil()) { if (oppen) bord.classList.remove("panel-dold"); return; }
    bord.classList.toggle("panel-oppen", oppen);
    $("kFlarp").setAttribute("aria-expanded", oppen ? "true" : "false");
    $("kPanel").style.transform = "";
    if (oppen && !var_) { vibrera(); K.map && K.map.closePopup(); }
  }
  // Drag: följer fingret bara när rörelsen är tydligt sidledes, så att listan skrollar som vanligt.
  function dragYta(el, oppna) {
    var x0 = 0, y0 = 0, dx = 0, sid = null;
    el.addEventListener("touchstart", function (e) { if (e.touches.length !== 1) { sid = false; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; sid = null; }, { passive: true });
    el.addEventListener("touchmove", function (e) {
      if (sid === false || e.touches.length !== 1) return;
      dx = e.touches[0].clientX - x0; var dy = e.touches[0].clientY - y0;
      if (sid === null && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) sid = Math.abs(dx) > Math.abs(dy) * 1.3 && (oppna ? dx > 0 : dx < 0);
      if (!sid) return;
      var w = $("kPanel").offsetWidth || 320;
      $("kBord").classList.add("drar");
      $("kPanel").style.transform = "translateX(" + (oppna ? Math.min(0, dx - w) : Math.min(0, dx)) + "px)";
      if (oppna) $("kBord").classList.add("panel-syns");
    }, { passive: true });
    var slut = function () {
      var bord = $("kBord");
      bord.classList.remove("drar", "panel-syns");
      $("kPanel").style.transform = "";
      if (sid) panel(oppna ? dx > 40 : !(dx < -50));
      sid = null; dx = 0;
    };
    el.addEventListener("touchend", slut);
    el.addEventListener("touchcancel", function () { sid = null; slut(); });
  }

  /* ---------- Lätt vibration: bara när panelen öppnas och när ett stopp markeras klart. Kan stängas av. ---------- */
  var NYCKEL_VIB = "gta6-spellogg-vibration-v1";
  var vibPa = function () { return minne(NYCKEL_VIB) !== "0"; };
  // Mönster: kort = en puls (bekräftar ett tryck), klar = dubbelpuls (rundan färdig), fel = två längre (kunde inte spara).
  var VIB = { kort: 40, klar: [35, 70, 35], fel: [90, 60, 90] };
  function vibrera(typ) {
    if (!vibPa()) return false;
    var VIB_MS = VIB[typ] || VIB.kort;
    // 12 ms kändes inte på Linus Samsung (2026-12-04): många telefonmotorer behöver 30–50 ms för att märkas.
    try { if (navigator.vibrate) return navigator.vibrate(VIB_MS); } catch (e) { /* utan stöd: inget händer */ }
    return false;
  }
  function vibKnapp() {
    var b = $("kVib");
    b.setAttribute("aria-pressed", vibPa() ? "true" : "false");
    b.hidden = !("vibrate" in navigator);
  }
  function satHel(pa) {
    document.body.classList.toggle("helskarm", pa);
    $("kHel").setAttribute("aria-pressed", pa);
    $("kHel").setAttribute("aria-label", pa ? "Lämna helskärm" : "Helskärm");
    $("kHelM").checked = pa;
    setTimeout(function () { if (K.map) K.map.invalidateSize(); }, 80);
  }
  // Riktig helskärm där webbläsaren tillåter det, annars fyller kartbordet fönstret.
  function helskarm() {
    var pa = !document.body.classList.contains("helskarm"), el = $("kBord");
    if (pa && el.requestFullscreen && !mobil()) el.requestFullscreen().catch(function () {});
    if (!pa && document.fullscreenElement) document.exitFullscreen().catch(function () {});
    satHel(pa);
  }


  /* ---------- Jaktrunda: numrerade stopp i ett område, för Klockor eller Meditation Spots ----------
     Stoppen är källans punkter (Open GTA 6 Map) med sina vanliga id. Rundan sparas för sig i gta6-spellogg-jaktrunda-v1
     och rör inte journalen, utom när ett stopp markeras klart: då blir punkten Hittad i journalen, som med knappen i inforutan.
     Hoppa över och paus finns bara i rundan. Ordningen är närmaste granne från kartans mitt, ingen vägnavigering.
     Ingen av punkterna är bekräftad i spelet: de är spelarrapporter tills Linus markerar dem. */
  var NYCKEL_RUNDA = "gta6-spellogg-jaktrunda-v1";
  var RUNDMAL = ["klockor", "meditation"];
  K.runda = null;
  // Områdets namn utan HTML: källans fält, annars distriktet punkten ligger i, annars närmaste distrikt.
  function omradeNamn(p) {
    if (p.area) return p.area;
    var narmast = "", basta = Infinity;
    for (var d = 0; d < K.distrikt.length; d++) {
      var di = K.distrikt[d];
      for (var r = 0; r < di.rings.length; r++) {
        if (iRing(p.x, p.y, di.rings[r])) return di.name;
        for (var v = 0; v < di.rings[r].length; v++) {
          var dx = di.rings[r][v][0] - p.x, dy = di.rings[r][v][1] - p.y, a = dx * dx + dy * dy;
          if (a < basta) { basta = a; narmast = di.name; }
        }
      }
    }
    return narmast || "Leonida";
  }
  function rundaSpara() {
    var r = K.runda;
    minne(NYCKEL_RUNDA, JSON.stringify(r ? { schema_version: 1, mal: r.mal, omrade: r.omrade, skapad: r.skapad, paus: !!r.paus,
      stopp: r.stopp.map(function (x) { return { id: x.id, s: x.s }; }) } : { schema_version: 1, stopp: [] }));
  }
  function rundaLas() {
    var d = null;
    try { d = JSON.parse(minne(NYCKEL_RUNDA) || "null"); } catch (e) { d = null; }
    if (!d || d.schema_version !== 1 || !Array.isArray(d.stopp) || !d.stopp.length || !flikMed(d.mal)) { K.runda = null; return; }
    var sett = {}, RS = { klar: 2, hoppad: 1, kvar: 0 };
    var stopp = d.stopp.filter(function (x) { return x && K.index[x.id]; }).map(function (x) {
      return { id: K.alias[x.id] || String(x.id), s: x.s === "klar" || x.s === "hoppad" ? x.s : "kvar" };
    }).filter(function (x) {
      // Två stopp som nu är samma klocka blir ett, med det längst komna läget.
      if (sett[x.id]) { if (RS[x.s] > RS[sett[x.id].s]) sett[x.id].s = x.s; return false; }
      sett[x.id] = x; return true;
    });
    K.runda = stopp.length ? { mal: d.mal, omrade: String(d.omrade || ""), skapad: d.skapad || "", paus: !!d.paus, stopp: stopp } : null;
  }
  // Ett stopp som blivit Hittad i journalen (till exempel med knappen i inforutan) räknas som klart.
  function nastaIndex() {
    var r = K.runda;
    if (!r) return -1;
    for (var i = 0; i < r.stopp.length; i++) {
      if (r.stopp[i].s === "kvar" && lage(r.stopp[i].id) === "h") r.stopp[i].s = "klar";
      if (r.stopp[i].s === "kvar") return i;
    }
    return -1;
  }
  // Punkterna som går att välja: målets punkter som inte är Hittade, grupperade per område.
  function rundOmraden(mal) {
    var g = {};
    (K.punkter[mal] || []).forEach(function (p) {
      if (lage(p.id) === "h") return;
      var n = omradeNamn(p);
      (g[n] = g[n] || []).push(p);
    });
    return Object.keys(g).sort(function (a, b) { return g[b].length - g[a].length || a.localeCompare(b); }).map(function (n) { return { namn: n, pts: g[n] }; });
  }
  function iVyn(mal) {
    var b = K.map.getBounds();
    return (K.punkter[mal] || []).filter(function (p) { return lage(p.id) !== "h" && b.contains([-p.y, p.x]); });
  }
  function ordna(pts) {
    var c = K.map.getCenter(), x = c.lng, y = -c.lat, kvar = pts.slice(), ut = [];
    while (kvar.length) {
      var bi = 0, bd = Infinity;
      for (var i = 0; i < kvar.length; i++) { var d = (kvar[i].x - x) * (kvar[i].x - x) + (kvar[i].y - y) * (kvar[i].y - y); if (d < bd) { bd = d; bi = i; } }
      var p = kvar.splice(bi, 1)[0];
      ut.push(p); x = p.x; y = p.y;
    }
    return ut;
  }
  function startaRunda(mal, omrade, pts) {
    if (!pts.length) return;
    K.runda = { mal: mal, omrade: omrade, skapad: new Date().toISOString(), paus: false,
      stopp: ordna(pts).map(function (p) { return { id: p.id, s: "kvar" }; }) };
    rundaSpara();
    panel(false);
    $("kBord").classList.remove("i-rundval");
    K.map.closePopup();
    K.map.fitBounds(L.latLngBounds(pts.map(function (p) { return [-p.y, p.x]; })).pad(0.15),
      { animate: false, maxZoom: 5, paddingTopLeft: [!mobil() && !$("kBord").classList.contains("panel-dold") ? 400 : 24, 24], paddingBottomRight: [24, 90] });
    ritaRunda();
  }
  var nr = function (i) { return i + 1; };
  function ritaRunda() {
    if (!K.map) return;
    if (!K.rundLager) { K.map.createPane("runda").style.zIndex = 640; K.rundLager = L.layerGroup().addTo(K.map); }
    K.rundLager.clearLayers();
    K.rundMk = {};
    var r = K.runda, el = $("kRunda");
    if (!r) { el.hidden = true; el.innerHTML = ""; $("kBord").classList.remove("har-runda"); return; }
    var n = nastaIndex(), klara = 0, hoppade = 0, linje = [];
    r.stopp.forEach(function (st, i) {
      var x = K.index[st.id];
      if (!x) return;
      if (st.s === "klar") klara++; else if (st.s === "hoppad") hoppade++;
      var ll = [-x.p.y, x.p.x];
      if (st.s === "kvar") linje.push(ll);
      var m = L.marker(ll, { pane: "runda", keyboard: false, title: nr(i) + ". " + x.p.name, zIndexOffset: i === n ? 1000 : 0,
        icon: L.divIcon({ className: "", iconSize: [28, 28], iconAnchor: [14, K.markorer[st.id] ? 46 : 14],
          html: '<span class="kstopp kstopp-' + st.s + (i === n ? " nasta" : "") + '">' + (st.s === "klar" ? BOCK : nr(i)) + "</span>" }) });
      m.on("click", function () { visaInfo(x.f, x.p, K.markorer[st.id] || m); });
      K.rundLager.addLayer(m);
      K.rundMk[st.id] = m;
    });
    if (linje.length > 1 && !r.paus) K.rundLager.addLayer(L.polyline(linje, { pane: "runda", interactive: false, color: "#ffffff", weight: 2, opacity: 0.55, dashArray: "2 7" }));
    rundaRuta(n, klara, hoppade);
    rundaSpara();
  }
  var IKON = function (d, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 2.4) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; };
  var I_KLAR = IKON('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 3), I_HOPPA = IKON('<path d="M5 5l9 7-9 7zM18 5v14"/>'), I_PAUS = IKON('<path d="M8 5v14M16 5v14"/>', 3),
    I_SPELA = IKON('<path d="M7 4.5l12 7.5-12 7.5z"/>'), I_STOPP = IKON('<path d="M6 6l12 12M18 6L6 18"/>'), I_OM = IKON('<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/>');
  function rundaRuta(n, klara, hoppade) {
    var r = K.runda, el = $("kRunda"), tot = r.stopp.length, f = flikMed(r.mal);
    var sym = window.katSymbol ? window.katSymbol(r.mal, "kr-sym") : "";
    el.hidden = false;
    $("kBord").classList.add("har-runda");
    el.className = "krunda" + (r.paus ? " paus" : "") + (n < 0 ? " slut" : "");
    if (n < 0) {
      el.innerHTML = sym + '<div class="kr-txt"><b>' + esc(r.omrade) + '</b><small><span class="kr-ok">' + BOCK + klara + "</span>" +
        (hoppade ? '<span class="kr-hopp">' + I_HOPPA + hoppade + "</span>" : "") + "</small></div>" +
        (hoppade ? '<button type="button" class="kr-b" data-r="igen" aria-label="Ta de överhoppade">' + I_OM + "</button>" : "") +
        '<button type="button" class="kr-b" data-r="avsluta" aria-label="Avsluta rundan">' + I_STOPP + "</button>";
      return;
    }
    var x = K.index[r.stopp[n].id];
    if (r.paus) {
      el.innerHTML = '<button type="button" class="kr-paus" data-r="fortsatt" aria-label="Fortsätt rundan">' + I_SPELA + "<b>" + nr(n) + "</b><small>/ " + tot + "</small></button>";
      return;
    }
    el.innerHTML = '<button type="button" class="kr-nr" data-r="ga" aria-label="Visa stopp ' + nr(n) + '">' + nr(n) + "</button>" +
      '<button type="button" class="kr-txt" data-r="ga"><b>' + esc(x.p.name) + "</b><small>" + (klara + hoppade) + " / " + tot + " · " + esc(f ? f.namn : "") +
      ' <i class="kr-obek" title="Open GTA 6 Map, spelarrapport. Inte bekräftad i spelet.">?</i></small></button>' +
      '<button type="button" class="kr-b ok" data-r="klar" aria-label="Klart">' + I_KLAR + "</button>" +
      '<button type="button" class="kr-b" data-r="hoppa" aria-label="Hoppa över">' + I_HOPPA + "</button>" +
      '<button type="button" class="kr-b" data-r="paus" aria-label="Pausa">' + I_PAUS + "</button>";
  }
  function gaTill(i) {
    var x = K.runda && K.runda.stopp[i] && K.index[K.runda.stopp[i].id];
    if (!x) return;
    K.map.setView([-x.p.y, x.p.x], Math.max(K.map.getZoom(), 4), { animate: true });
  }
  function rundaKlick(e) {
    var b = e.target.closest ? e.target.closest("[data-r]") : null, r = K.runda;
    if (!b || !r) return;
    var v = b.getAttribute("data-r"), n = nastaIndex();
    if (v === "ga") gaTill(n);
    else if (v === "klar" && n >= 0) {
      r.stopp[n].s = "klar";
      J.sattLage(r.stopp[n].id, "h");
      K.lagring = J.lagring();
      vibrera(!K.lagring ? "fel" : nastaIndex() < 0 ? "klar" : "kort");
      K.map.closePopup();
      if (K.data) rita(); else ritaRunda();
      gaTill(nastaIndex());
    } else if (v === "hoppa" && n >= 0) { r.stopp[n].s = "hoppad"; if (nastaIndex() < 0) vibrera("klar"); ritaRunda(); gaTill(nastaIndex()); }
    else if (v === "paus") { r.paus = true; ritaRunda(); }
    else if (v === "fortsatt") { r.paus = false; ritaRunda(); gaTill(nastaIndex()); }
    else if (v === "igen") { r.stopp.forEach(function (st) { if (st.s === "hoppad") st.s = "kvar"; }); ritaRunda(); gaTill(nastaIndex()); }
    else if (v === "avsluta") { K.runda = null; rundaSpara(); ritaRunda(); }
  }
  /* Valet i panelen: mål överst, sedan områden med antal ohittade. "Kartans vy" tar punkterna som syns just nu. */
  function visaRundval(mal) {
    if (!K.map) return;
    K.rundMal = mal || K.rundMal || (K.runda && K.runda.mal) || RUNDMAL[0];
    var bord = $("kBord");
    bord.classList.add("i-rundval");
    bord.classList.remove("panel-dold");
    if (mobil() && !bord.classList.contains("panel-oppen")) panel(true);
    var el = $("kRundval");
    var topp = '<div class="kp-topp rv-topp"><button type="button" class="kp-byt" data-rv="tillbaka" aria-label="Tillbaka till kartlagren">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>' +
      "<small>Kartlager</small><b>Jaktrunda</b></button></div>";
    if (!K.data) { el.innerHTML = topp + '<p class="kalla rv-not">…</p>'; ladda().then(function () { if (bord.classList.contains("i-rundval")) visaRundval(); }); return; }
    var mal = K.rundMal, omr = rundOmraden(mal), vy = iVyn(mal);
    var pag = K.runda ? (function () {
      var n = nastaIndex(), tot = K.runda.stopp.length, klara = K.runda.stopp.filter(function (s) { return s.s !== "kvar"; }).length;
      return '<div class="rv-pag">' + (window.katSymbol ? window.katSymbol(K.runda.mal) : "") + "<div><b>" + esc(K.runda.omrade) + "</b><small>" + klara + " / " + tot + "</small></div>" +
        (n >= 0 ? '<button type="button" class="knapp pri" data-rv="fortsatt">' + I_SPELA + "</button>" : "") +
        '<button type="button" class="knapp" data-rv="avsluta" aria-label="Avsluta rundan">' + I_STOPP + "</button></div>";
    })() : "";
    el.innerHTML = topp + pag +
      '<div class="rv-mal" role="group" aria-label="Mål">' + RUNDMAL.map(function (m) {
        var f = flikMed(m), kvar = (K.punkter[m] || []).filter(function (p) { return lage(p.id) !== "h"; }).length;
        return '<button type="button" data-rv-mal="' + m + '" aria-pressed="' + (m === mal) + '">' + (window.katSymbol ? window.katSymbol(m) : "") +
          "<span>" + esc(f.namn) + "</span><small>" + kvar + "</small></button>";
      }).join("") + "</div>" +
      '<ol class="rv-lista">' +
        '<li><button type="button" data-rv-omr="" ' + (vy.length ? "" : "disabled") + '><i class="rv-vy">' + IKON('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="2.5"/>', 2) +
          "</i><span>Kartans vy</span><small>" + vy.length + "</small></button></li>" +
        omr.map(function (o) {
          return '<li><button type="button" data-rv-omr="' + esc(o.namn) + '"><i class="rv-vy">' + IKON('<path d="M12 21s-6-5.6-6-10.5a6 6 0 0112 0C18 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2"/>', 2) +
            "</i><span>" + esc(o.namn) + "</span><small>" + o.pts.length + "</small></button></li>";
        }).join("") + "</ol>";
  }
  function rundvalKlick(e) {
    var t = e.target.closest ? e.target : null;
    if (!t) return;
    var m = t.closest("[data-rv-mal]"), o = t.closest("[data-rv-omr]"), v = t.closest("[data-rv]");
    if (m) { visaRundval(m.getAttribute("data-rv-mal")); return; }
    if (o) {
      var namn = o.getAttribute("data-rv-omr"), mal = K.rundMal;
      var pts = namn ? (rundOmraden(mal).filter(function (x) { return x.namn === namn; })[0] || { pts: [] }).pts : iVyn(mal);
      startaRunda(mal, namn || "Kartans vy", pts);
      return;
    }
    if (!v) return;
    var a = v.getAttribute("data-rv");
    if (a === "tillbaka") { $("kBord").classList.remove("i-rundval"); }
    else if (a === "fortsatt") { if (K.runda) K.runda.paus = false; $("kBord").classList.remove("i-rundval"); panel(false); ritaRunda(); gaTill(nastaIndex()); }
    else if (a === "avsluta") { K.runda = null; rundaSpara(); ritaRunda(); visaRundval(); }
  }

  /* ---------- Mina nålar: Linus egna kartnålar (js/egna.js) ----------
     Skapas med långtryck på kartan (högerklick på datorn). Ett tryck på nålen öppnar bara inforutan; ändra, flytta och radera
     görs med knapparna i rutan. Radera går att ångra i några sekunder. Nålarna rör aldrig journalen eller spelets siffror. */
  var NYCKEL_EGNA_LAGER = "gta6-spellogg-egna-lager-v1"; // "0" = lagret är av. På från början.
  var EI = function (d, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 2.2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; };
  var I_PENNA = EI('<path d="M4 20h4L18.5 9.5a2.8 2.8 0 00-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
    I_FLYTTA = EI('<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>'),
    I_RADERA = EI('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>');
  // Liten stjärna i hörnet på varje egen nål (Linus 2026-12-04), så att de skiljer sig från kartans nålar. Den valda symbolen ligger kvar.
  var STJARNA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/></svg>';
  var egenSym = function (ikon) { return EGNA.IKONER[ikon] || EGNA.IKONER.stjarna; };
  function egenSymbol(ikon, cls) {
    var s = egenSym(ikon);
    return '<i class="ksym ' + (cls || "") + '" style="--k:' + s.f + '">' + EI(s.d, 2) + "</i>";
  }
  function egenIkon(n, flyttar) {
    var s = egenSym(n.ikon);
    return L.divIcon({ className: "", iconSize: [32, 40], iconAnchor: [16, 39],
      html: '<span class="kpin kpin-egen' + (flyttar ? " flyttar" : "") + '" style="--k:' + s.f + '">' + EI(s.d, 2) + "<b>" + STJARNA + "</b></span>" });
  }
  function ritaEgna() {
    if (!K.map || !window.EGNA) return;
    if (!K.egnaLager) K.egnaLager = L.layerGroup().addTo(K.map);
    K.egnaLager.clearLayers();
    K.egnaMk = {};
    if (!K.egnaPa) return;
    EGNA.lista().forEach(function (n) {
      var mk = L.marker([-n.y, n.x], { icon: egenIkon(n, K.flyttar === n.id), title: n.namn, keyboard: true, zIndexOffset: 1500, pid: n.id });
      mk.on("click", function () { if (K.flyttar !== n.id) visaEgen(n.id); });
      mk.on("contextmenu", function () { if (K.flyttar !== n.id) { vibrera(); visaEgen(n.id); } });
      mk.on("dragend", function () { slutFlytt(n.id, mk.getLatLng()); });
      K.egnaMk[n.id] = mk;
      K.egnaLager.addLayer(mk);
      if (K.flyttar === n.id) mk.dragging.enable();
    });
  }
  function visaEgen(id) {
    var n = EGNA.hamta(id), mk = K.egnaMk && K.egnaMk[id];
    if (!n || !mk) return false;
    visaInfo(EGEN, n, mk);
    return true;
  }
  function egenRuta(n) {
    return '<div class="kp kp-egen"><div class="kpe-topp">' + egenSymbol(n.ikon) + "<div><h4>" + esc(n.namn) + '</h4><div class="kt">' + esc(EGEN.namn) + "</div></div></div>" +
      (n.note ? '<p class="kd">' + esc(n.note) + "</p>" : "") +
      (K.distrikt.length ? "<p>" + esc(omradeNamn(n)) + "</p>" : "") +
      '<div class="kpe-val">' +
        '<button type="button" data-egen="andra" data-eid="' + esc(n.id) + '" aria-label="Ändra" title="Ändra">' + I_PENNA + "</button>" +
        '<button type="button" data-egen="flytta" data-eid="' + esc(n.id) + '" aria-label="Flytta" title="Flytta">' + I_FLYTTA + "</button>" +
        '<button type="button" class="rod" data-egen="radera" data-eid="' + esc(n.id) + '" aria-label="Radera" title="Radera">' + I_RADERA + "</button>" +
      "</div></div>";
  }
  function egenLista() {
    var ul = $("kLista"), alla = EGNA.lista(), q = norm(K.sok);
    var urval = alla.filter(function (n) { return !q || norm(n.namn).indexOf(q) >= 0 || norm(n.note || "").indexOf(q) >= 0; });
    if (K.map) {
      var c = K.map.getCenter(), cx = c.lng, cy = -c.lat, d = function (n) { return (n.x - cx) * (n.x - cx) + (n.y - cy) * (n.y - cy); };
      urval.sort(function (a, b) { return d(a) - d(b); });
    }
    $("kjAntal").textContent = q ? urval.length + " av " + alla.length : String(alla.length);
    ul.innerHTML = urval.slice(0, MAX_RADER).map(function (n) {
      return '<li><button type="button" data-oppna="' + esc(n.id) + '"' + (K.valt === n.id ? ' aria-current="true"' : "") + ">" + egenSymbol(n.ikon, "kj-sym") +
        '<span class="kj-n">' + esc(n.namn) + '</span><span class="kj-u">' + esc(n.note || "") + "</span></button></li>";
    }).join("");
    $("kjNot").textContent = q && !urval.length ? "Inget matchar sökningen." : "";
  }
  function uppdateraEgna() { ritaEgna(); raknare(); if (K.flik === EGEN) lista(); }

  // Rutan för ny eller ändrad nål. arket = { id } för en befintlig, { x, y } för en ny.
  function ikonVal(vald) {
    $("kEgenIk").innerHTML = EGNA.ORDNING.map(function (k) {
      return '<button type="button" role="radio" data-ik="' + k + '" aria-checked="' + (k === vald) + '" aria-label="' + k + '">' + egenSymbol(k) + "</button>";
    }).join("");
  }
  function oppnaArk(a) {
    var n = a.id ? EGNA.hamta(a.id) : null;
    K.ark = { id: n ? n.id : null, x: n ? n.x : a.x, y: n ? n.y : a.y, ikon: n ? n.ikon : (K.sistaIkon || "stjarna") };
    panel(false);
    K.map.closePopup();
    $("kEgenNamn").value = n ? n.namn : "";
    $("kEgenNot").value = n ? n.note || "" : "";
    ikonVal(K.ark.ikon);
    if (K.tmpMk) { K.tmpMk.remove(); K.tmpMk = null; }
    if (!n) K.tmpMk = L.marker([-K.ark.y, K.ark.x], { icon: egenIkon(K.ark, false), interactive: false, keyboard: false, zIndexOffset: 3000 }).addTo(K.map);
    $("kEgen").hidden = false;
    $("kBord").classList.add("har-ark");
    // Nålen ska synas ovanför rutan: flytta kartan om den hamnar bakom.
    setTimeout(function () {
      var pt = K.map.latLngToContainerPoint([-K.ark.y, K.ark.x]), h = K.map.getSize().y, ark = $("kEgen").offsetHeight || 0, luft = h - ark - 60;
      if (pt.y > luft || pt.y < 60) K.map.panBy([0, pt.y - Math.max(80, luft / 2)], { animate: true });
    }, 30);
    try { $("kEgenNamn").focus({ preventScroll: true }); } catch (e) { $("kEgenNamn").focus(); }
  }
  function stangArk() {
    if (K.tmpMk) { K.tmpMk.remove(); K.tmpMk = null; }
    K.ark = null;
    $("kEgen").hidden = true;
    $("kBord").classList.remove("har-ark");
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }
  function sparaArk() {
    var a = K.ark;
    if (!a) return;
    var namn = $("kEgenNamn").value.trim(), note = $("kEgenNot").value.trim();
    if (!namn) { vibrera("fel"); $("kEgenNamn").focus(); $("kEgenNamn").classList.add("tomt"); return; }
    var id = a.id, ok;
    if (id) ok = EGNA.andra(id, { namn: namn, note: note, ikon: a.ikon });
    else { var n = EGNA.lagg({ namn: namn, note: note, ikon: a.ikon, x: a.x, y: a.y }); ok = !!n; id = n && n.id; }
    if (!ok) { vibrera("fel"); fraga('<span>Nålen gick inte att spara.</span><button type="button" class="knapp tyst" data-val="ok">OK</button>'); $("kFraga").onclick = function () { fraga(""); }; return; }
    K.sistaIkon = a.ikon;
    vibrera();
    stangArk();
    if (!K.egnaPa) { K.egnaPa = true; minne(NYCKEL_EGNA_LAGER, "1"); }
    uppdateraEgna();
    visaEgen(id);
  }
  function skapaVid(ll) {
    if (!K.map || K.ark || K.flyttar || $("kBord").classList.contains("panel-oppen")) return;
    var nu_ = Date.now();
    if (K.lpSist && nu_ - K.lpSist < 900) return; // långtrycket kan komma både som eget tryck och som contextmenu
    K.lpSist = nu_;
    vibrera();
    oppnaArk({ x: ll.lng, y: -ll.lat });
  }
  // Eget långtryck för pekskärmar som inte skickar contextmenu (Safari). Ett drag eller två fingrar avbryter.
  function langtryck(el) {
    var t = null, x0 = 0, y0 = 0;
    var av = function () { clearTimeout(t); t = null; };
    el.addEventListener("touchstart", function (e) {
      av();
      if (e.touches.length !== 1) return;
      var m = e.target.closest ? e.target.closest(".leaflet-marker-icon,.leaflet-popup,.leaflet-control") : null;
      if (m) return;
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
      t = setTimeout(function () {
        t = null;
        var r = el.getBoundingClientRect();
        skapaVid(K.map.containerPointToLatLng([x0 - r.left, y0 - r.top]));
      }, 550);
    }, { passive: true });
    el.addEventListener("touchmove", function (e) { if (t && (e.touches.length !== 1 || Math.abs(e.touches[0].clientX - x0) > 10 || Math.abs(e.touches[0].clientY - y0) > 10)) av(); }, { passive: true });
    el.addEventListener("touchend", av);
    el.addEventListener("touchcancel", av);
  }
  function flytta(id) {
    if (!K.egnaMk || !K.egnaMk[id]) return;
    K.map.closePopup();
    K.flyttar = id;
    ritaEgna();
  }
  function slutFlytt(id, ll) {
    if (K.flyttar !== id) return;
    K.flyttar = null;
    var ok = EGNA.andra(id, { x: ll.lng, y: -ll.lat });
    vibrera(ok ? "kort" : "fel");
    uppdateraEgna();
    visaEgen(id);
  }
  function radera(id) {
    var n = EGNA.radera(id);
    if (!n) { vibrera("fel"); return; }
    vibrera();
    K.map.closePopup();
    K.valt = null;
    uppdateraEgna();
    K.angra = n;
    $("kAngra").hidden = false;
    clearTimeout(K.angraT);
    K.angraT = setTimeout(function () { $("kAngra").hidden = true; K.angra = null; }, 6000);
  }
  function angra() {
    var n = K.angra;
    clearTimeout(K.angraT);
    $("kAngra").hidden = true;
    K.angra = null;
    if (!n || !EGNA.aterstall(n)) { vibrera("fel"); return; }
    vibrera();
    uppdateraEgna();
    visaEgen(n.id);
  }
  function startaEgna() {
    K.egnaPa = minne(NYCKEL_EGNA_LAGER) !== "0";
    K.map.on("contextmenu", function (e) { if (e.originalEvent && e.originalEvent.preventDefault) e.originalEvent.preventDefault(); skapaVid(e.latlng); });
    K.map.on("click", function () { if (K.flyttar) { K.flyttar = null; ritaEgna(); } });
    langtryck($("kmap"));
    $("kEgenIk").addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button[data-ik]") : null;
      if (!b || !K.ark) return;
      K.ark.ikon = b.getAttribute("data-ik");
      ikonVal(K.ark.ikon);
      if (K.tmpMk) K.tmpMk.setIcon(egenIkon(K.ark, false));
      vibrera();
    });
    $("kEgenNamn").addEventListener("input", function () { $("kEgenNamn").classList.remove("tomt"); });
    $("kEgen").addEventListener("submit", function (e) { e.preventDefault(); sparaArk(); });
    $("kEgenAv").addEventListener("click", stangArk);
    $("kEgen").addEventListener("keydown", function (e) { if (e.key === "Escape") stangArk(); });
    $("kAngraB").addEventListener("click", angra);
    $("kBord").addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button[data-egen]") : null;
      if (!b) return;
      var id = b.getAttribute("data-eid"), v = b.getAttribute("data-egen");
      if (v === "andra") oppnaArk({ id: id });
      else if (v === "flytta") { vibrera(); flytta(id); }
      else if (v === "radera") radera(id);
    });
    ritaEgna();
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
      if (v) { var lank = v.getAttribute("data-vaxla"); vaxlaLager(lank, lank === "egna" ? !K.egnaPa : !K.aktiva[lank]); vibrera(); return; }
      var b = e.target.closest ? e.target.closest("button[data-lank]") : null;
      if (b) valjFlik(b.getAttribute("data-lank"));
    });
    $("kRensa").addEventListener("click", function () { K.aktiva = {}; sparaAktiva(); if (K.flik) valjFlik(null); else if (K.data) rita(); else raknare(); });
    // Platsjournalen: ett tryck på en rad zoomar dit och visar informationen, utan att ändra läget.
    $("kLista").addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button[data-oppna]") : null;
      if (b) window.KARTA.oppna(b.getAttribute("data-oppna"));
    });
    var sokVant = null;
    $("kSok").addEventListener("input", function (e) {
      clearTimeout(sokVant);
      var v = e.target.value;
      sokVant = setTimeout(function () { K.sok = v; lista(); }, 120);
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
    // Pilen i panelens rubrik går tillbaka till kartlagren. Datorn: panelen kan fällas undan så att hela kartan syns.
    $("kByt").addEventListener("click", function () { valjFlik(null); });
    ["kDolj", "kDolj2"].forEach(function (id) { $(id).addEventListener("click", function () { $("kBord").classList.add("panel-dold"); }); });
    $("kVisa").addEventListener("click", function () { $("kBord").classList.remove("panel-dold"); });
    // Mobilen: flärpen, kanten, skuggan och stängknappen.
    $("kFlarp").addEventListener("click", function () { panel(true); });
    $("kSkugga").addEventListener("click", function () { panel(false); });
    $("kStang").addEventListener("click", function () { panel(false); });
    dragYta($("kFlarp"), true);
    dragYta($("kKant"), true);
    dragYta($("kPanel"), false);
    dragYta($("kSkugga"), false);
    $("kHelaP").addEventListener("click", function () { panel(false); helaLeonida(); });
    // Slå på = en provpuls direkt, så att det går att känna om telefonen vibrerar alls.
    $("kVib").addEventListener("click", function () { minne(NYCKEL_VIB, vibPa() ? "0" : "1"); vibKnapp(); vibrera(); });
    vibKnapp();
    $("kHelM").addEventListener("change", function (e) { satHel(e.target.checked); });
    // Jaktrunda: knappen i panelen och bland kartknapparna öppnar valet. Rundans egna knappar sitter i rutan nere.
    Array.prototype.forEach.call(document.querySelectorAll("[data-rundval]"), function (b) {
      b.addEventListener("click", function () { visaRundval(); });
    });
    $("kRundval").addEventListener("click", rundvalKlick);
    $("kRunda").addEventListener("click", rundaKlick);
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
      if (r) { sattLage(r.f, r.p, K.markorer[id], b.getAttribute("data-lage")); vibrera(K.lagring ? "kort" : "fel"); }
    });
    // Ramen får sin höjd och visas. Höjden sparas per punkt, så att rutan inte faller ihop när den ritas om (till exempel när läget ändras).
    // Rutan har nu vuxit efter att Leaflet lade ut den: Leaflet får räkna om höjdgräns, läge och panorering, annars hamnar rutans topp utanför kartan.
    // (_updateLayout, _updatePosition och _adjustPan är Leaflets egna interna steg i 1.9.4; update() går inte att använda, den skulle rita om ramen.)
    function visaRam(f, h) {
      K.gtHojd[f.getAttribute("data-pid")] = h;
      f.style.height = h + "px";
      f.classList.remove("vantar");
      var p = K.popup;
      if (!p.isOpen() || !p.getElement() || !p.getElement().contains(f)) return;
      try { p._updateLayout(); p._updatePosition(); p._adjustPan(); } catch (fel) { /* rutan står kvar som den är */ }
      setTimeout(passaRuta, 300);
    }
    // GTA Towns kort berättar sin höjd. Ramen blir som högst lika hög som förut (340 px).
    window.addEventListener("message", function (e) {
      var d = e.data;
      if (e.origin !== "https://gtatown.com" || !d || d.type !== "gtatown:size" || !(d.h > 0)) return;
      Array.prototype.forEach.call(document.querySelectorAll("iframe.kgt-ram"), function (f) {
        if (f.contentWindow !== e.source) return;
        visaRam(f, Math.min(340, Math.ceil(d.h)));
      });
    });
    // Har ramen laddat men kortet inte sagt sin höjd (om GTA Town ändrar sitt meddelande) visas den i sin fasta höjd, som förut. Laddhändelser bubblar inte, därför capture.
    $("kBord").addEventListener("load", function (e) {
      var f = e.target;
      if (!f || f.tagName !== "IFRAME" || !f.classList.contains("kgt-ram")) return;
      setTimeout(function () { if (f.isConnected && f.classList.contains("vantar")) visaRam(f, 340); }, 2500);
    }, true);
    // Rutan blir högre med bilkortet: flytta kartan så att hela rutan syns.
    function passaRuta() {
      var el = !mobil() && K.popup.isOpen() && K.popup.getElement();
      if (!el) return;
      var ru = el.getBoundingClientRect(), ka = K.map.getContainer().getBoundingClientRect();
      var dy = ru.bottom - (ka.bottom - 24);
      if (ru.top - dy < ka.top + 70) dy = ru.top - (ka.top + 70);
      if (dy > 0) K.map.panBy([0, dy]);
    }
    // Bilkortet från GTA Town laddas först när Linus trycker.
    $("kBord").addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button[data-gtkort]") : null;
      if (!b) return;
      var r = K.index[b.getAttribute("data-gtkort")];
      if (!r) return;
      K.gtOppen = r.p.id;
      visaInfo(r.f, r.p, K.markorer[r.p.id]);
      setTimeout(passaRuta, 300);
    });
    K.map.on("moveend", function () { clearTimeout(K.listVant); K.listVant = setTimeout(lista, 150); });
    K.namn = minne(NYCKEL_NAMN) === "1";
    $("kNamn").checked = K.namn;
    $("kNamn").addEventListener("change", vaxlaNamn);
    K.husPa = minne(NYCKEL_HUS) === "1";
    $("kHus").checked = K.husPa;
    $("kHus").addEventListener("change", function (e) { K.husPa = e.target.checked; minne(NYCKEL_HUS, K.husPa ? "1" : "0"); visaHus(); });
    startaNamn();
    startaEgna();
    raknare();
    helaLeonida();
    $("kHela").addEventListener("click", helaLeonida);
    window.addEventListener("resize", function () { if (K.map && !$("p-karta").hidden) K.map.invalidateSize(); });
    ladda().then(function () {
      rundaLas();
      rita();
      // Pågående runda efter omladdning: visa de stopp som är kvar, så att nästa stopp syns direkt.
      if (K.runda && !K.runda.paus) {
        var kvar = K.runda.stopp.filter(function (x) { return x.s === "kvar"; }).map(function (x) { var r = K.index[x.id].p; return [-r.y, r.x]; });
        if (kvar.length) K.map.fitBounds(L.latLngBounds(kvar).pad(0.15), { animate: false, maxZoom: 5, paddingTopLeft: [mobil() ? 24 : 400, 24], paddingBottomRight: [24, 90] });
      }
    }).catch(function () {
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
    // Jaktrundan som den är sparad: { mal, omrade, paus, stopp: [{ id, s }] } eller null.
    runda: function () { return K.runda ? JSON.parse(JSON.stringify(K.runda)) : null; },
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
      if (/^egen:/.test(id)) {
        var em = K.egnaMk && K.egnaMk[id];
        if (!em) return false;
        K.map.setView(em.getLatLng(), Math.max(K.map.getZoom(), 4), { animate: false });
        return visaEgen(id);
      }
      var mk = K.markorer[id], r = K.index[id];
      if (!mk || !r) return false;
      K.map.setView(mk.getLatLng(), Math.max(K.map.getZoom(), 4), { animate: false });
      visaInfo(r.f, r.p, mk);
      return true;
    }
  };
})();
