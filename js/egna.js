/* GTA 6 Spellogg: Mina nålar, Linus egna kartnålar (godkänt 2026-12-03, rad överst i kartpanelen vald 2026-12-04).
   Sparas för sig i localStorage-nyckeln gta6-spellogg-egna-v1, aldrig i journalen, och ändrar aldrig spelets siffror.
   Id börjar alltid med "egen:" så att de aldrig kan krocka med kartkällans id eller vrak-id.
   En trasig sparning skrivs aldrig över: då går inget att spara förrän en backup lästs in. Ingår i backupen (fältet egna_nalar). */
(function () {
  "use strict";
  var NYCKEL = "gta6-spellogg-egna-v1";
  var SCHEMA = 1, MAX = 2000, MAX_NAMN = 40, MAX_NOT = 300;
  var ID = /^egen:[a-z0-9]{4,40}$/;
  // Symbolerna: f = brickans färg, d = SVG i en 24×24-ruta (egna ritningar, samma stil som js/symboler.js).
  var F = 'fill="currentColor" stroke="none"';
  var IKONER = {
    stjarna: { f: "#56dfd0", d: '<path ' + F + ' d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/>' },
    bil: { f: "#ffb36b", d: '<path ' + F + ' d="M2 16v-3.2c0-.6.3-1.1.8-1.4L6 9.6 8.2 6.5c.3-.4.8-.6 1.3-.6h5.3c.5 0 1 .2 1.3.6L19 9.6l2.2.9c.5.2.8.7.8 1.2V16z"/><circle cx="7" cy="16.5" r="2.6" ' + F + '/><circle cx="17" cy="16.5" r="2.6" ' + F + '/>' },
    hus: { f: "#7fa8ff", d: '<path ' + F + ' d="M3 10.5L12 3l9 7.5V21h-6v-6H9v6H3z"/>' },
    pengar: { f: "#8fe06a", d: '<path d="M16.5 7.3C15.8 5.9 14.2 5 12.2 5 9.6 5 7.7 6.4 7.7 8.4c0 4.8 9 2.4 9 7.1 0 2-1.9 3.5-4.6 3.5-2 0-3.7-.9-4.5-2.4M12 2.5v19" stroke-width="2.6"/>' },
    vapen: { f: "#ff7a7a", d: '<path ' + F + ' d="M2.5 7h16.6l.8-1.3h1.6v4.6h-2.1l-.7.9h-5.3l-1.1 2.3H9.9l-1.2 6.1H4.8l1.7-7.5h-4z"/>' },
    kamera: { f: "#ff9ad5", d: '<path ' + F + ' d="M2.5 8.2c0-.9.7-1.7 1.7-1.7h3l1.6-2.5h6.4l1.6 2.5h3c1 0 1.7.8 1.7 1.7v10.1c0 .9-.7 1.7-1.7 1.7H4.2c-1 0-1.7-.8-1.7-1.7z"/><circle cx="12" cy="13" r="3.6" class="h"/><circle cx="12" cy="13" r="1.8" ' + F + '/>' },
    flagga: { f: "#ffd166", d: '<path ' + F + ' d="M5 2.5h2v19H5zM7 3.5h12l-3 4 3 4H7z"/>' },
    fraga: { f: "#c9d3e2", d: '<circle cx="12" cy="12" r="9" stroke-width="2.2"/><path d="M9.5 9.2a2.6 2.6 0 015 1c0 1.8-2.5 2.2-2.5 3.8" stroke-width="2.4"/><circle cx="12" cy="17.4" r="1.2" ' + F + '/>' }
  };
  var ORDNING = ["stjarna", "bil", "hus", "pengar", "vapen", "kamera", "flagga", "fraga"];
  var nu = function () { return new Date().toISOString(); };
  function las() { try { return localStorage.getItem(NYCKEL); } catch (e) { return undefined; } }
  function skriv(v) { try { localStorage.setItem(NYCKEL, v); return true; } catch (e) { return false; } }

  var N = [], lagring = true, trasig = null;

  // Kontrollerar en nål. Kastar fel om något är fel, så att inget skrivs.
  function ren(n) {
    if (!n || typeof n !== "object" || Array.isArray(n)) throw new Error("ogiltig nål");
    if (typeof n.id !== "string" || !ID.test(n.id)) throw new Error("ogiltigt id");
    var namn = typeof n.namn === "string" ? n.namn.trim() : "";
    if (!namn || namn.length > MAX_NAMN) throw new Error("ogiltigt namn för " + n.id);
    if (!IKONER[n.ikon] || !Object.prototype.hasOwnProperty.call(IKONER, n.ikon)) throw new Error("ogiltig ikon för " + n.id);
    if (typeof n.x !== "number" || typeof n.y !== "number" || !isFinite(n.x) || !isFinite(n.y) || Math.abs(n.x) > 5000 || Math.abs(n.y) > 5000) throw new Error("ogiltig plats för " + n.id);
    var r = { id: n.id, namn: namn, ikon: n.ikon, x: Math.round(n.x * 100) / 100, y: Math.round(n.y * 100) / 100 };
    if (n.note !== undefined && n.note !== "") { if (typeof n.note !== "string" || n.note.length > MAX_NOT) throw new Error("ogiltig anteckning för " + n.id); r.note = n.note; }
    r.skapad = typeof n.skapad === "string" && !isNaN(Date.parse(n.skapad)) ? n.skapad : nu();
    r.andrad = typeof n.andrad === "string" && !isNaN(Date.parse(n.andrad)) ? n.andrad : r.skapad;
    return r;
  }
  // En lista med nålar (ur sparningen eller en backup). Kastar fel vid minsta fel eller dubblett.
  function tolka(lista) {
    if (!Array.isArray(lista)) throw new Error("egna nålar är ingen lista");
    if (lista.length > MAX) throw new Error("för många egna nålar");
    var sedda = Object.create(null);
    return lista.map(function (n) { var r = ren(n); if (sedda[r.id]) throw new Error("dubblett " + r.id); sedda[r.id] = 1; return r; });
  }
  function ladda() {
    var raa = las();
    if (raa === undefined) { lagring = false; N = []; return; }
    if (raa === null) { N = []; return; }
    try {
      var o = JSON.parse(raa);
      if (!o || o.schema_version !== SCHEMA) throw new Error("okänd schemaversion");
      N = tolka(o.nalar);
    } catch (e) { trasig = raa; N = []; }
  }
  function spara() {
    if (trasig !== null) return false; // skriv aldrig över en trasig sparning utan att fråga
    lagring = skriv(JSON.stringify({ app: "gta6-spellogg", schema_version: SCHEMA, updated_at: nu(), nalar: N }));
    return lagring;
  }
  var nyttId = function () { return "egen:" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); };
  var index = function (id) { for (var i = 0; i < N.length; i++) if (N[i].id === id) return i; return -1; };
  var kopia = function (n) { return n ? JSON.parse(JSON.stringify(n)) : null; };

  ladda();
  window.EGNA = {
    IKONER: IKONER, ORDNING: ORDNING, MAX_NAMN: MAX_NAMN, MAX_NOT: MAX_NOT,
    lagring: function () { return lagring; },
    trasig: function () { return trasig !== null; },
    lista: function () { return N.map(kopia); },
    antal: function () { return N.length; },
    hamta: function (id) { return kopia(N[index(id)]); },
    // Lägger till en nål. Returnerar nålen, eller null om den inte gick att spara (då finns den inte heller kvar).
    lagg: function (falt) {
      if (trasig !== null || N.length >= MAX) return null;
      var n;
      try { n = ren({ id: nyttId(), namn: falt.namn, ikon: falt.ikon, x: falt.x, y: falt.y, note: falt.note || "" }); } catch (e) { return null; }
      N.push(n);
      if (!spara()) { N.pop(); return null; }
      return kopia(n);
    },
    // Ändrar namn, ikon, anteckning eller plats. Returnerar true om det sparades.
    andra: function (id, falt) {
      var i = index(id);
      if (i < 0 || trasig !== null) return false;
      var fore = N[i], ny;
      try { ny = ren({ id: id, namn: "namn" in falt ? falt.namn : fore.namn, ikon: falt.ikon || fore.ikon, x: "x" in falt ? falt.x : fore.x, y: "y" in falt ? falt.y : fore.y,
        note: "note" in falt ? falt.note : fore.note, skapad: fore.skapad, andrad: nu() }); } catch (e) { return false; }
      N[i] = ny;
      if (!spara()) { N[i] = fore; return false; }
      return true;
    },
    // Raderar och returnerar nålen, så att den kan läggas tillbaka med aterstall (Ångra).
    radera: function (id) {
      var i = index(id);
      if (i < 0 || trasig !== null) return null;
      var n = N.splice(i, 1)[0];
      if (!spara()) { N.splice(i, 0, n); return null; }
      return kopia(n);
    },
    aterstall: function (n) {
      if (!n || index(n.id) >= 0 || trasig !== null) return false;
      try { N.push(ren(n)); } catch (e) { return false; }
      if (!spara()) { N.pop(); return false; }
      return true;
    },
    // Backup: listan som den är sparad.
    exportera: function () { return N.map(kopia); },
    tolka: tolka,
    // Förhandsvisning: vad en inläsning skulle göra. Inget skrivs.
    jamfor: function (ny) {
      var r = { total: ny.length, nya: 0, lika: 0, andrade: 0, bara_har: 0 }, har = Object.create(null), i;
      N.forEach(function (n) { har[n.id] = n; });
      ny.forEach(function (n) {
        var a = har[n.id];
        if (!a) r.nya++;
        else if (a.namn === n.namn && a.ikon === n.ikon && a.x === n.x && a.y === n.y && (a.note || "") === (n.note || "")) r.lika++;
        else r.andrade++;
      });
      var finns = Object.create(null); ny.forEach(function (n) { finns[n.id] = 1; });
      for (i = 0; i < N.length; i++) if (!finns[N[i].id]) r.bara_har++;
      return r;
    },
    // val som för journalen: "ihop-mina", "ihop-backup" eller "ersatt".
    importera: function (ny, val) {
      var fore = N;
      if (val === "ersatt") N = ny.map(kopia);
      else {
        N = N.slice();
        ny.forEach(function (n) { var i = index(n.id); if (i < 0) N.push(kopia(n)); else if (val === "ihop-backup") N[i] = kopia(n); });
      }
      if (N.length > MAX) { N = fore; return false; }
      // En trasig sparning skrivs bara över efter ett val i förhandsvisningen, och dess råa innehåll sparas först undan.
      if (trasig !== null) { try { localStorage.setItem(NYCKEL + "-trasig", trasig); } catch (e) { N = fore; return false; } }
      var foreTrasig = trasig;
      trasig = null;
      if (!spara()) { N = fore; trasig = foreTrasig; return false; }
      return true;
    }
  };
})();
