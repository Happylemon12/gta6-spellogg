/* GTA 6 Spellogg: kartan.
   Leaflet + Open GTA 6 Map (fbritoferreira, CC BY 4.0). Kartbitar och platser hämtas direkt från deras sida.
   En kategoriflik i taget. Varje punkt har ett av tre lägen: okänd (start), hittad eller ej hittad.
   Lägena sparas i webbläsaren (localStorage). Det här är det enda stället på sidan där något går att ändra. */
(function () {
  "use strict";
  var S = window.SPELLOGG;
  var BAS = "https://fbritoferreira.github.io/gta6";
  var NYCKEL = "gta6-spellogg-bockar-v2";      // { id: "h" | "e" }, okänd sparas inte
  var NYCKEL_V1 = "gta6-spellogg-bockar-v1";   // äldre format: lista med hittade id
  var NYCKEL_FLIK = "gta6-spellogg-kartflik";
  var VY = [[-775, 195], [-215, 585]];
  var LAGE = { h: "Hittad", e: "Ej hittad", o: "Okänd" };
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var norm = function (s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim(); };
  var allt = S.kategorier.concat(S.ovrigt);
  var hitta = function (id) { return allt.filter(function (k) { return k.id === id; })[0]; };
  var flikMed = function (lank) { return S.kartflikar.filter(function (x) { return x.lank === lank; })[0]; };

  var K = { map: null, startad: false, data: null, laddar: null, distrikt: [], farger: {}, punkter: {}, markorer: {}, flik: null,
            dolj: false, dag: false, tiles: null, lager: null, lagen: {}, lagring: true };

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
    // Platserna krävs. Kategorifärger och distrikt är bonus: utan dem används standardfärg och källans område.
    K.laddar = Promise.all([json("locations.json"), json("categories.json").catch(function () { return null; }), json("districts.json").catch(function () { return null; })])
      .then(function (r) {
        K.data = r[0];
        ((r[1] && r[1].kinds) || []).forEach(function (k) { K.farger[k.key] = k.colour; });
        K.distrikt = Array.isArray(r[2]) ? r[2].filter(function (d) { return d && d.name && Array.isArray(d.rings); }) : [];
        S.kartflikar.forEach(function (f) { K.punkter[f.lank] = byggPunkter(f); });
        return true;
      });
    K.laddar.catch(function () { K.laddar = null; });
    return K.laddar;
  }

  /* ---------- Rita ---------- */
  function stil(f, l) {
    var farg = K.farger[f.kind] || "#19d3c5";
    if (l === "h") return { radius: 5, color: "#8f8aa8", weight: 1, fillColor: "#6c6787", fillOpacity: 0.5, opacity: 0.7 };
    if (l === "e") return { radius: 7, color: "#ffffff", weight: 2, fillColor: farg, fillOpacity: 1, opacity: 1 };
    return { radius: 6, color: farg, weight: 2, fillColor: "#0d0a24", fillOpacity: 0.75, opacity: 1 };
  }
  function popup(f, p, mk) {
    var el = document.createElement("div");
    el.className = "kp";
    var nu = lage(p.id);
    el.innerHTML = "<h4>" + esc(p.name) + "</h4>" +
      '<div class="kt">' + esc(p.type || f.namn) + "</div>" +
      "<p>Område: " + omrade(p) + "</p>" +
      (p.status ? "<p>" + esc(p.status) + "</p>" : "") +
      (p.delar.length ? "<ul>" + p.delar.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + "</ul>" : "") +
      (p.desc ? '<p class="kd">Källans beskrivning: ' + esc(p.desc) + "</p>" : "") +
      '<div class="kval" role="group" aria-label="Läge för ' + esc(p.name) + '">' +
      ["h", "e", "o"].map(function (l) {
        return '<button type="button" class="knapp' + (l === nu ? "" : " tyst") + '" data-lage="' + l + '" aria-pressed="' + (l === nu) + '">' + LAGE[l] + "</button>";
      }).join("") + "</div>";
    el.querySelector(".kval").addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button[data-lage]") : null;
      if (!b) return;
      var l = b.getAttribute("data-lage");
      if (l === "o") delete K.lagen[p.id]; else K.lagen[p.id] = l;
      sparaLagen();
      raknare();
      if (K.dolj && l === "h") { K.map.closePopup(); K.lager.removeLayer(mk); return; }
      mk.setStyle(stil(f, l));
      if (l === "h") mk.bringToBack(); else mk.bringToFront();
      // Knapparna uppdateras på plats. Byts innehållet ut tolkar Leaflet klicket som ett klick på kartan och stänger popupen.
      Array.prototype.forEach.call(el.querySelectorAll("button[data-lage]"), function (k) {
        var vald = k.getAttribute("data-lage") === l;
        k.classList.toggle("tyst", !vald);
        k.setAttribute("aria-pressed", vald ? "true" : "false");
      });
    });
    return el;
  }
  function rita() {
    var f = K.flik;
    if (!K.map) return;
    K.lager.clearLayers();
    K.markorer = {};
    K.map.closePopup();
    var pts = K.punkter[f.lank] || [];
    var bredd = Math.max(220, Math.min(320, $("kmap").clientWidth - 60));
    var ordning = { h: 0, o: 1, e: 2 }; // hittade ritas underst, ej hittade överst
    pts.slice().sort(function (a, b) { return ordning[lage(a.id)] - ordning[lage(b.id)]; }).forEach(function (p) {
      var l = lage(p.id);
      if (K.dolj && l === "h") return;
      var mk = L.circleMarker([-p.y, p.x], stil(f, l));
      mk.bindPopup(function () { return popup(f, p, mk); }, { maxWidth: bredd, minWidth: 200, autoPanPadding: [12, 12] });
      mk.bindTooltip(p.name, { direction: "top", offset: [0, -6] });
      K.lager.addLayer(mk);
      K.markorer[p.id] = mk;
    });
    msg(pts.length ? "" : "<b>" + esc(f.namn) + " saknas i källan än.</b><br>Open GTA 6 Map har inga punkter i den här kategorin, så inga platser visas.");
    $("kInfo").textContent = f.info || "";
    raknare();
  }
  function raknare() {
    var f = K.flik;
    if (!f) return;
    var a = antal(f.lank), ref = hitta(f.ref);
    var h = "";
    if (a.total === null) h = "<b>…</b>";
    else if (!a.total) h = "<b>–</b><span>saknas i källan</span>";
    else h = "<b>" + a.h + " / " + a.total + "</b><span>hittade · " + a.e + " ej hittade · " + a.o + " okända</span>";
    $("kRaknare").innerHTML = h;
    $("kSpelet").innerHTML = '<span class="chip k-bock">mina bockar</span> räknas ovan mot punkterna i källan.' +
      (ref ? ' <span class="chip k-krav">i spelet</span> ' + esc(ref.namn) + " " + ref.har.toLocaleString("en-US") + " / " + ref.av.toLocaleString("en-US") +
        " (" + esc(ref.kalla) + ")." : "") +
      (K.lagring ? "" : " Webbläsaren tillåter inte lagring, så bockarna sparas inte.");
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
  }
  function valjFlik(lank) {
    var f = flikMed(lank) || S.kartflikar[0];
    K.flik = f;
    minne(NYCKEL_FLIK, f.lank);
    Array.prototype.forEach.call($("kFlikar").children, function (b) {
      var vald = b.getAttribute("data-lank") === f.lank;
      b.setAttribute("aria-selected", vald ? "true" : "false");
      if (vald && b.scrollIntoView) b.scrollIntoView({ block: "nearest", inline: "center" });
    });
    if (K.data) rita(); else raknare();
  }
  function msg(html) { var m = $("kMsg"); m.hidden = !html; m.innerHTML = html || ""; }
  function tiles() {
    if (K.tiles) K.tiles.remove();
    K.tiles = L.tileLayer(BAS + "/tiles/" + (K.dag ? "day" : "night") + "/{z}/{z},{y},{x}.webp", {
      tileSize: 256, minNativeZoom: 0, maxNativeZoom: 5, noWrap: true, bounds: [[-1024, 0], [0, 1024]],
      attribution: '<a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener">Open GTA 6 Map</a> (fbritoferreira), ' +
        '<a href="https://creativecommons.org/licenses/by/4.0/deed.sv" target="_blank" rel="noopener">CC BY 4.0</a>'
    }).addTo(K.map);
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
    K.map = L.map("kmap", { crs: L.CRS.Simple, minZoom: -2, maxZoom: 7, zoomSnap: 0.5, zoomDelta: 0.5, preferCanvas: true,
      renderer: L.canvas({ tolerance: 8, padding: 0.5 }),
      maxBounds: [[-1324, -300], [300, 1324]], maxBoundsViscosity: 0.8, attributionControl: false });
    L.control.attribution({ prefix: '<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>' }).addTo(K.map);
    tiles();
    K.map.fitBounds(VY);
    K.lager = L.layerGroup().addTo(K.map);
    $("kDolj").addEventListener("click", function (e) { K.dolj = !K.dolj; e.currentTarget.setAttribute("aria-pressed", K.dolj); if (K.data) rita(); });
    $("kDag").addEventListener("click", function (e) { K.dag = !K.dag; e.currentTarget.setAttribute("aria-pressed", K.dag); tiles(); });
    $("kHela").addEventListener("click", function () { K.map.fitBounds(VY); });
    ladda().then(function () { rita(); }).catch(function () {
      msg('Platsdatan gick inte att hämta från Open GTA 6 Map just nu. Försök igen senare eller öppna <a href="' + BAS + '/" target="_blank" rel="noopener">deras karta</a> direkt.');
    });
  }

  lasLagen();
  window.KARTA = {
    // Anropas när Karta-fliken visas. lager = länknamn från #karta?lager=..., eller null.
    visa: function (lager) {
      if (!K.startad) starta();
      else if (K.map) setTimeout(function () { K.map.invalidateSize(); }, 0);
      valjFlik(lager || (K.flik && K.flik.lank) || minne(NYCKEL_FLIK) || S.kartflikar[0].lank);
    },
    // Hämtar källans data utan att rita kartan (Framsteg använder det för "mina bockar").
    ladda: ladda,
    // Mina bockar per flik: [{ lank, namn, h, e, o, total }]. total är null tills data är hämtad.
    bockar: function () {
      return S.kartflikar.map(function (f) { var a = antal(f.lank); a.lank = f.lank; a.namn = f.namn; return a; });
    },
    // Panorerar till en punkt i den valda fliken och öppnar dess popup.
    oppna: function (id) {
      var mk = K.markorer[id];
      if (!mk) return false;
      K.map.setView(mk.getLatLng(), Math.max(K.map.getZoom(), 3), { animate: false });
      mk.openPopup();
      return true;
    },
    // Id för punkterna i den valda fliken, i källans ordning.
    punkter: function () { return ((K.flik && K.punkter[K.flik.lank]) || []).map(function (p) { return p.id; }); }
  };
})();
