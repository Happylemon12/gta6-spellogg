/* GTA 6 Spellogg: journalen för kartan.
   Ersätter de gamla nycklarna gta6-spellogg-bockar-v1 (lista med hittade id) och -v2 ({ id: "h" | "e" }).
   - Gamla nycklar läses men skrivs eller raderas aldrig. Deras råa innehåll sparas också i journalen (legacy),
     så att det alltid går att backa.
   - Flytten är idempotent: finns journalen redan görs ingen ny flytt.
   - Vrak (id "vrak:<nyckel>") är egna poster och sprids aldrig till enskilda skatter.
   - Id som inte finns i källans data längre ligger kvar (räknas som föräldralösa, raderas inte).
   Statistiken på sidan är fortfarande bara visning. Det här gäller bara Karta. */
(function () {
  "use strict";
  var NYCKEL = "gta6-spellogg-journal-v1";
  var GAMLA = { v1: "gta6-spellogg-bockar-v1", v2: "gta6-spellogg-bockar-v2" };
  var SCHEMA = 1;
  // Uppslagstabeller utan prototyp, så att "toString", "constructor" och liknande aldrig räknas som giltiga.
  var ren = function (o) { var r = Object.create(null); Object.keys(o).forEach(function (k) { r[k] = o[k]; }); return r; };
  var STATUS = ren({ found: 1, not_found: 1 });
  var KORT = ren({ h: "found", e: "not_found" }), LANG = ren({ found: "h", not_found: "e" });
  var ID = /^[A-Za-z0-9][A-Za-z0-9:_. \-]{0,99}$/; // vrak-id har mellanslag: "vrak:belpoint strait"
  var FARLIG = Object.create(null); ["__proto__", "constructor", "prototype"].forEach(function (k) { FARLIG[k] = 1; });
  var MAX_FIL = 2 * 1024 * 1024, MAX_POSTER = 20000, MAX_NOT = 2000;

  var nu = function () { return new Date().toISOString(); };
  var tom = function () { return Object.create(null); };
  var giltigtId = function (id) { return typeof id === "string" && ID.test(id) && !FARLIG[id]; };

  function las(nyckel) { try { return localStorage.getItem(nyckel); } catch (e) { return undefined; } }
  function skriv(nyckel, v) { try { localStorage.setItem(nyckel, v); return true; } catch (e) { return false; } }

  var J = null, lagring = true;

  function nyJournal() {
    return { app: "gta6-spellogg", schema_version: SCHEMA, created_at: nu(), updated_at: nu(), entries: tom(), legacy: null };
  }
  // Gör om okänd JSON till en ren journal. Kastar fel om något är fel, så att inget skrivs.
  function rensa(o) {
    if (!o || typeof o !== "object" || Array.isArray(o)) throw new Error("ingen journal");
    if (o.schema_version !== SCHEMA) throw new Error("okänd schemaversion");
    if (!o.entries || typeof o.entries !== "object" || Array.isArray(o.entries)) throw new Error("entries saknas");
    var ut = nyJournal(), ids = Object.keys(o.entries);
    if (ids.length > MAX_POSTER) throw new Error("för många poster");
    ids.forEach(function (id) {
      var e = o.entries[id];
      if (!giltigtId(id) || !e || typeof e !== "object") throw new Error("ogiltig post " + String(id).slice(0, 40));
      var r = {};
      if (e.status !== undefined) { if (!STATUS[e.status]) throw new Error("ogiltig status för " + id); r.status = e.status; }
      if (e.fav !== undefined) { if (typeof e.fav !== "boolean") throw new Error("ogiltig favorit för " + id); if (e.fav) r.fav = true; }
      if (e.note !== undefined) { if (typeof e.note !== "string" || e.note.length > MAX_NOT) throw new Error("ogiltig anteckning för " + id); if (e.note) r.note = e.note; }
      if (e.date !== undefined) { if (typeof e.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(e.date)) throw new Error("ogiltigt datum för " + id); r.date = e.date; }
      r.updated_at = typeof e.updated_at === "string" && !isNaN(Date.parse(e.updated_at)) ? e.updated_at : ut.updated_at;
      if (r.status || r.fav || r.note || r.date) ut.entries[id] = r;
    });
    if (typeof o.created_at === "string") ut.created_at = o.created_at;
    if (typeof o.updated_at === "string") ut.updated_at = o.updated_at;
    if (o.legacy && typeof o.legacy === "object") ut.legacy = o.legacy;
    return ut;
  }

  /* ---------- Flytt från gamla nycklar ---------- */
  // Torrkörning: läser de gamla nycklarna och räknar, men skriver ingenting.
  function torrkor() {
    var r1 = las(GAMLA.v1), r2 = las(GAMLA.v2), v1 = [], v2 = {}, v2Giltig = false, rapport = { v1: 0, v2: 0, found: 0, not_found: 0, konflikter: [], ogiltiga: 0, rad: { v1: r1 || null, v2: r2 || null } };
    try { var a = JSON.parse(r1 || "[]"); if (Array.isArray(a)) v1 = a; else rapport.ogiltiga++; } catch (e) { rapport.ogiltiga++; }
    try { var b = JSON.parse(r2 || "null"); if (b && typeof b === "object" && !Array.isArray(b)) { v2 = b; v2Giltig = true; } else if (b !== null) rapport.ogiltiga++; } catch (e) { rapport.ogiltiga++; }
    var ut = tom(), harV2 = v2Giltig;
    // Samma regel som den gamla koden: finns en giltig v2 gäller bara den, även för id som saknas där (= okänd).
    // v1 används bara när det inte finns någon giltig v2. Id i v1 som v2 inte har räknas som konflikter.
    if (harV2) {
      Object.keys(v2).forEach(function (id) {
        var s = KORT[v2[id]];
        if (!giltigtId(id) || !s) { rapport.ogiltiga++; return; }
        ut[id] = s; rapport.v2++;
      });
      v1.forEach(function (id) { if (giltigtId(id) && ut[id] !== "found") rapport.konflikter.push({ id: id, v1: "found", v2: ut[id] || "unknown" }); });
    } else {
      v1.forEach(function (id) { if (giltigtId(id)) { ut[id] = "found"; rapport.v1++; } else rapport.ogiltiga++; });
    }
    Object.keys(ut).forEach(function (id) { rapport[ut[id]]++; });
    rapport.poster = ut;
    return rapport;
  }
  function flytta() {
    var r = torrkor(), j = nyJournal(), t = nu();
    Object.keys(r.poster).forEach(function (id) { j.entries[id] = { status: r.poster[id], updated_at: t }; });
    j.legacy = { migrated_at: t, from: { v1: r.rad.v1, v2: r.rad.v2 }, counts: { v1: r.v1, v2: r.v2, found: r.found, not_found: r.not_found, konflikter: r.konflikter.length, ogiltiga: r.ogiltiga } };
    delete r.poster; delete r.rad;
    return { journal: j, rapport: r };
  }

  /* ---------- Ladda och spara ---------- */
  function ladda() {
    var raa = las(NYCKEL);
    if (raa === undefined) { lagring = false; J = flytta().journal; return { flyttad: false }; }
    if (raa) {
      try { J = rensa(JSON.parse(raa)); return { flyttad: false }; }
      catch (e) {
        // Trasig journal: läs inte över den. Visa gamla bockar och skriv inte förrän användaren valt.
        J = flytta().journal; J.trasig = raa; return { flyttad: false, trasig: true };
      }
    }
    var f = flytta();
    J = f.journal;
    var harGammalt = f.rapport.v1 || f.rapport.v2 || f.rapport.ogiltiga;
    if (harGammalt) spara();
    return { flyttad: !!harGammalt, rapport: f.rapport };
  }
  function spara() {
    if (J.trasig) return false; // skriv aldrig över en trasig journal utan att fråga
    J.updated_at = nu();
    var r = {}; Object.keys(J).forEach(function (k) { if (k !== "trasig") r[k] = J[k]; });
    lagring = skriv(NYCKEL, JSON.stringify(r));
    return lagring;
  }

  /* ---------- Läsa och ändra ---------- */
  function post(id) { return J.entries[id] || null; }
  function andra(id, falt) {
    if (!giltigtId(id)) return false;
    var e = J.entries[id] || {};
    Object.keys(falt).forEach(function (k) { if (falt[k] === null || falt[k] === "" || falt[k] === false) delete e[k]; else e[k] = falt[k]; });
    e.updated_at = nu();
    if (e.status || e.fav || e.note || e.date) J.entries[id] = e; else delete J.entries[id];
    return spara();
  }

  /* ---------- Backup ---------- */
  function exportera() {
    var r = {}; Object.keys(J).forEach(function (k) { if (k !== "trasig") r[k] = J[k]; });
    r.exported_at = nu();
    return JSON.stringify(r, null, 1);
  }
  // Läser en backupfil: ny journal (schema_version 1) eller gamla format (v2 { lagen }, v1-lista, { hittade }).
  // Returnerar en ren journal eller kastar fel. Skriver ingenting.
  function tolka(text) {
    if (typeof text !== "string" || text.length > MAX_FIL) throw new Error("filen är för stor");
    var o = JSON.parse(text);
    if (o && o.schema_version !== undefined) return rensa(o);
    var j = nyJournal(), t = nu(), lagg = function (id, s) { if (!giltigtId(id) || !s) throw new Error("ogiltigt id"); j.entries[id] = { status: s, updated_at: t }; };
    if (Array.isArray(o)) o.forEach(function (id) { lagg(id, "found"); });
    else if (o && Array.isArray(o.hittade)) o.hittade.forEach(function (id) { lagg(id, "found"); });
    else if (o && o.lagen && typeof o.lagen === "object") Object.keys(o.lagen).forEach(function (id) { lagg(id, KORT[o.lagen[id]]); });
    else throw new Error("okänt format");
    return j;
  }
  // Förhandsvisning: vad som händer vid import. Inget skrivs.
  function jamfor(ny) {
    var r = { nya: 0, lika: 0, andrade: [], bara_har: 0, total: Object.keys(ny.entries).length };
    Object.keys(ny.entries).forEach(function (id) {
      var a = J.entries[id], b = ny.entries[id];
      if (!a) { r.nya++; return; }
      if (a.status === b.status && (a.note || "") === (b.note || "") && !!a.fav === !!b.fav && (a.date || "") === (b.date || "")) r.lika++;
      else r.andrade.push(id);
    });
    Object.keys(J.entries).forEach(function (id) { if (!ny.entries[id]) r.bara_har++; });
    return r;
  }
  // val: "ihop-mina" (behåll mina vid skillnad), "ihop-backup" (backupen vinner vid skillnad), "ersatt".
  function importera(ny, val) {
    if (val === "ersatt") { var leg = J.legacy; J = rensa(JSON.parse(JSON.stringify(ny))); if (!J.legacy) J.legacy = leg; }
    else Object.keys(ny.entries).forEach(function (id) {
      if (!J.entries[id] || val === "ihop-backup") J.entries[id] = ny.entries[id];
    });
    delete J.trasig;
    return spara();
  }

  window.JOURNAL = {
    NYCKEL: NYCKEL,
    ladda: ladda,
    torrkor: function () { var r = torrkor(); delete r.poster; delete r.rad; return r; },
    lagring: function () { return lagring; },
    trasig: function () { return !!J.trasig; },
    // Lägen i det gamla korta formatet, för kartans markörer: "h", "e" eller "o".
    lage: function (id) { var e = J.entries[id]; return e && e.status ? LANG[e.status] : "o"; },
    sattLage: function (id, l) { return andra(id, { status: l === "o" ? null : KORT[l] }); },
    harLage: function (id) { var e = J.entries[id]; return !!(e && e.status); },
    nollstall: function (ids) { ids.forEach(function (id) { var e = J.entries[id]; if (e) { delete e.status; if (!e.fav && !e.note && !e.date) delete J.entries[id]; } }); return spara(); },
    post: post,
    andra: andra,
    antal: function () { return Object.keys(J.entries).filter(function (id) { return J.entries[id].status; }).length; },
    ids: function () { return Object.keys(J.entries); },
    exportera: exportera,
    tolka: tolka,
    jamfor: jamfor,
    importera: importera
  };
})();
