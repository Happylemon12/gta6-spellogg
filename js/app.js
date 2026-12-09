/* GTA 6 Spellogg 2.0 (LEONIDA): flikar och rendering av Översikt, 100 %, Fordon och Mer. Kartan finns i karta.js.
   Alla siffror hämtas ur window.SPELLOGG (data/spellogg.js). Inga siffror skrivs här. */
(function () {
  "use strict";
  var S = window.SPELLOGG;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var minne = function (k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* utan lagring */ }
    return null;
  };
  // Samma talformat som i spelet: 3,565,645
  var tal = function (n) { return Number(n).toLocaleString("en-US"); };
  var varde = function (k, n) { return k.enhet === "$" ? "$" + tal(n) : k.enhet === "%" ? n + " %" : tal(n); };
  var andel = function (k) { return k.av ? Math.min(1, k.har / k.av) : 0; };
  var procent = function (k) { return (andel(k) * 100).toLocaleString("sv-SE", { maximumFractionDigits: 1 }) + " %"; };
  var pe = function (x) { return x.toLocaleString("sv-SE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var KALLA = { "avläst": "avlast", "slutsats": "slutsats", "avvikelse": "avvikelse", "egen": "egen" };
  var chip = function (kalla) { return '<span class="chip k-' + (KALLA[kalla] || "egen") + '">' + esc(kalla) + "</span>"; };
  var bar = function (a) { return '<span class="bar' + (a >= 1 ? " klar" : "") + '"><i style="width:' + (Math.min(1, a) * 100).toFixed(1) + '%"></i></span>'; };
  var allt = S.kategorier.concat(S.ovrigt);
  var hitta = function (id) { return allt.filter(function (k) { return k.id === id; })[0]; };
  // Återstående vikt i spelets procent (procentenheter). Bara en prioritering, ändrar aldrig spelets siffra.
  var kvarPE = function (k) { return (k.vikt || 0) * (1 - andel(k)); };
  var VER = {};
  S.versioner.forEach(function (v) { VER[v.id] = v; });
  var nar = function (v) { return v.datum + " " + v.del + ", " + (v.tid || "klockslag saknas"); };
  var klar = S.kategorier.filter(function (k) { return andel(k) >= 1; });
  var paborjad = S.kategorier.filter(function (k) { var a = andel(k); return a > 0 && a < 1; });
  var ejPaborjad = S.kategorier.filter(function (k) { return andel(k) === 0; });
  var kvar = S.kategorier.filter(function (k) { return andel(k) < 1; });
  var potential = kvar.slice().sort(function (a, b) { return kvarPE(b) - kvarPE(a) || a.namn.localeCompare(b.namn); });
  var kartaFor = function (id) { return S.kartflikar.filter(function (f) { return f.ref === id; }); };

  function ring(a, storlek, text) {
    var r = 50, o = 2 * Math.PI * r;
    return '<svg class="ring" width="' + storlek + '" height="' + storlek + '" viewBox="0 0 120 120" role="img" aria-label="' + esc(text) + '">' +
      '<circle class="rb" cx="60" cy="60" r="' + r + '" stroke-width="12"/>' +
      '<circle class="rf" cx="60" cy="60" r="' + r + '" stroke-width="12" stroke-dasharray="' + (o * a).toFixed(1) + " " + o.toFixed(1) + '" transform="rotate(-90 60 60)"/>' +
      '<text x="60" y="68" text-anchor="middle" font-size="25">' + esc(text) + "</text></svg>";
  }
  var procentTxt = S.total.procent.toLocaleString("sv-SE", { minimumFractionDigits: 1 }) + " %";
  var avlast = "Avläst i spelet " + S.meta.avlast;

  // Egna ritade ikoner (SVG), en per plan. Okänd plan får en stjärna.
  var PI = {
    wrecksales: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M9 3l-2 6 5 12 5-12-2-6"/>',
    meditation: '<circle cx="12" cy="5" r="2"/><path d="M12 8v6M5 20c2-3 4-4 7-4s5 1 7 4M6 12c2 1 4 1 6-1 2 2 4 2 6 1"/>',
    standout: '<path d="M3 16v-4l2.5-5h13L21 12v4M3 16h18M7 16v2M17 16v2"/><path d="M12 2v2M8.5 3l.8 1.6M15.500 3l-.8 1.600"/>',
    vaults: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="12" cy="12" r="4.500"/><path d="M12 7.500v9M7.500 12h9M12 12l3.200-3.200M12 12l-3.200 3.200M12 12l3.200 3.200M12 12L8.800 8.800"/>',
    wyman: '<path d="M14.500 6.500a4 4 0 00-5.300 5.300L3 18l3 3 6.200-6.200a4 4 0 005.300-5.300l-2.700 2.700-2.300-.700-.700-2.300z"/>',
    bret: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.200" fill="currentColor"/>',
    animals: '<ellipse cx="12" cy="16" rx="4.500" ry="3.500"/><circle cx="5.500" cy="11" r="1.800"/><circle cx="9.500" cy="6.500" r="1.800"/><circle cx="14.500" cy="6.500" r="1.800"/><circle cx="18.500" cy="11" r="1.800"/>',
    weaponvariants: '<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
    story: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    optional: '<path d="M4 6l1.500 1.500L8 5M4 12l1.500 1.500L8 11M4 18l1.500 1.500L8 17M11 6h9M11 12h9M11 18h9"/>',
    payday: '<circle cx="12" cy="12" r="9"/><path d="M15 9c-.500-1.200-1.600-2-3-2-1.700 0-3 1-3 2.500 0 3.500 6 1.500 6 5 0 1.500-1.300 2.500-3 2.500-1.400 0-2.500-.800-3-2M12 5v2M12 17v2"/>',
    smash: '<path d="M6 8h12l1.500 12h-15zM9 8V6a3 3 0 016 0v2"/>',
    stickups: '<path d="M4 10l1.500-5h13L20 10M4 10v10h16V10M4 10h16M10 20v-5h4v5"/>',
    narcotics: '<rect x="2.500" y="8" width="19" height="8" rx="4" transform="rotate(-35 12 12)"/><path d="M9.700 8.700l4.600 6.600"/>',
    jewelry: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M9 3l-2 6 5 12 5-12-2-6"/>',
    bills: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.500"/><path d="M5.500 9.500v5M18.500 9.500v5"/>',
    vehfenced: '<path d="M3 16v-4l2.500-5h13L21 12v4M3 16h18M7 16v2M17 16v2M3 12h18"/>',
    basemodels: '<path d="M3 16v-4l2.500-5h13L21 12v4M3 16h18M7 16v2M17 16v2M3 12h18"/>',
    kenton: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M8 11h8M4 14c0 4 3.500 7 8 7s8-3 8-7"/>',
    waink: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/>',
    underwater: '<path d="M2 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
    magazines: '<path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .500 9 2 2-1.500 5-2 9-2V4c-4 0-7 .500-9 2zM12 6v14"/>',
    flamingos: '<path d="M14 21v-7M14 14c-4 0-7-2-7-5 3 0 5 1 7 3 0-4 1-7-1-8.500-1.500-1-3.500 0-3.500 1.500M11 21h6"/>',
    playlists: '<path d="M9 18V5l11-2v13"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>',
    styles: '<path d="M8 3l-6 4 3 4 2-1v11h10V10l2 1 3-4-6-4c-.500 1.500-2 2.500-4 2.500S8.500 4.500 8 3z"/>',
    races: '<path d="M5 21V4M5 4h14v9H5M9.700 4v9M14.300 4v9M5 8.500h14"/>',
    racegold: '<circle cx="12" cy="15" r="5.500"/><path d="M8.500 10.500L5 3h5l2 4 2-4h5l-3.500 7.500"/>',
    shootgold: '<circle cx="12" cy="15" r="5.500"/><path d="M8.500 10.500L5 3h5l2 4 2-4h5l-3.500 7.500"/><circle cx="12" cy="15" r="1.500"/>',
    videogames: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.500 12.500h3"/><circle cx="16" cy="11.500" r=".900" fill="currentColor"/><circle cx="18" cy="13.500" r=".900" fill="currentColor"/>',
    pool: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3.500"/><circle cx="12" cy="10" r="1"/>',
    minigolf: '<path d="M12 18V3l7 3.500-7 3.500"/><ellipse cx="12" cy="19" rx="7" ry="2.500"/>',
    hoops: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.600 5.600c3 3 3 9.800 0 12.800M18.400 5.600c-3 3-3 9.800 0 12.800"/>',
    drones: '<rect x="9" y="10" width="6" height="5" rx="1.500"/><path d="M9 11L5 8M15 11l4-3M9 14l-4 3M15 14l4 3M2.500 8h5M16.500 8h5M2.500 17h5M16.500 17h5"/>',
    stunts: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    challenges: '<path d="M7 4h10v5a5 5 0 01-10 0zM7 6H4c0 3 1.500 4.500 3.500 4.500M17 6h3c0 3-1.500 4.500-3.500 4.500M12 14v4M8 21h8M9.500 18h5"/>',
    weapons: '<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
    _fisk: '<path d="M2 12c3-5 9-6 14-2l5-4v12l-5-4c-5 4-11 3-14-2z"/><circle cx="7.500" cy="11" r=".800" fill="currentColor"/>',
    _kort: '<rect x="4" y="5" width="11" height="15" rx="2" transform="rotate(-8 9.500 12.500)"/><rect x="10" y="4" width="11" height="15" rx="2" transform="rotate(8 15.500 11.500)"/>',
    _klocka: '<circle cx="12" cy="12" r="5.500"/><path d="M12 9.500V12l1.800 1.200M9 7l.700-4h4.600l.7 4M9 17l.700 4h4.600l.7-4"/>',
    _annat: '<path d="M12 3l2.700 5.600 6.100.8-4.500 4.300 1.100 6.100L12 16.900 6.600 19.800l1.100-6.100L3.200 9.400l6.100-.8z"/>'
  };
  // Inga foton i statistikraderna (Linus 2026-12-03): de som förut hade en bild får en egen ritad symbol ur js/symboler.js.
  var PS = { vaults: 1, bankjobs: 1, gang: 1, weaponvariants: 1 };
  // Färg per ikonbricka: pengar grön, rån rosa, samlarsaker guld/lila, aktiviteter blå, fordon orange, natur mint.
  var PF = { payday: "#8fe06a", bills: "#8fe06a", jewelry: "#6fd6ff", narcotics: "#ff8fb0", smash: "#ff8fb0", stickups: "#ff8fb0", vehfenced: "#ffb36b", basemodels: "#ffb36b",
    standout: "#ffb36b", story: "#f2e9a0", optional: "#f2e9a0", kenton: "#b99cff", cards: "#e8c65a", waink: "#ff9ad5", underwater: "#6fd6ff", magazines: "#7fa8ff",
    meditation: "#7fe3b5", flamingos: "#ff8fb0", playlists: "#b99cff", styles: "#ffb9a8", races: "#f2e9a0", racegold: "#e8c65a", shootgold: "#e8c65a", videogames: "#7fa8ff",
    pool: "#7fe3b5", minigolf: "#8fe06a", hoops: "#ff9a5a", drones: "#6fd6ff", stunts: "#ffd84d", challenges: "#e8c65a", bret: "#ff7a7a", weapons: "#ff7a7a",
    animals: "#7fe3b5", wrecksales: "#6fd6ff", fishspecies: "#6fd6ff", watches: "#e8c65a" };
  // Ikon per fordonsklass i katalogen: bil som grund, egna för tvåhjulingar, båtar, flyg och tunga fordon.
  PI._mc = '<circle cx="5.500" cy="16" r="3"/><circle cx="18.500" cy="16" r="3"/><path d="M5.500 16l4-6h5l4 6M9.500 10L8 7H5.500M14.500 10l1.500-3h2.500"/>';
  PI._bat = '<path d="M3 15h18l-2.500 5h-13zM6 15V9h7l3 6M12 9V4"/>';
  PI._flyg = '<path d="M12 3c1 0 1.500 1 1.500 2.500V9l7.500 4.500v2L13.500 13v4.500l2.500 2V21l-4-1-4 1v-1.500l2.500-2V13L3 15.500v-2L10.500 9V5.500C10.500 4 11 3 12 3z"/>';
  PI._lastbil = '<path d="M2 7h11v10H2zM13 10h5l3 3.500V17h-8z"/><circle cx="6.500" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>';
  PF._mc = "#b99cff"; PF._bat = "#6fd6ff"; PF._flyg = "#7fa8ff"; PF._lastbil = "#f2e9a0";
  function klassIkon(namn) {
    var n = String(namn).toLowerCase();
    return planIkon(/bike/.test(n) ? "_mc" : /water/.test(n) ? "_bat" : /air/.test(n) ? "_flyg" : /truck|utility|industrial|military|transport|emergency|van/.test(n) ? "_lastbil" : "basemodels");
  }
  function planIkon(ref) {
    var r = String(ref || "").toLowerCase();
    var KS = window.KATSYMBOLER || {};
    var d = (PS[r] && KS[r] && KS[r].d) || PI[r] || (/fish|fisk/.test(r) ? PI._fisk : /card|kort/.test(r) ? PI._kort : /watch|klock/.test(r) ? PI._klocka : PI._annat);
    return '<svg class="pik" style="--ik:' + (PF[r] || (PS[r] && KS[r] && KS[r].f) || "#56dfd0") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>";
  }

  // Runda ikoner före texten i Mer › Pengar.
  var RI = {
    pengar: ['#8fe06a', '<path d="M15.500 8.500c-.700-1-2-1.500-3.500-1.500-2 0-3.500 1-3.500 2.500s1.500 2 3.500 2.500 3.500 1 3.500 2.500-1.500 2.500-3.500 2.500c-1.500 0-2.800-.500-3.500-1.500M12 5v14"/>'],
    in: ['#8fe06a', '<path d="M12 19V5M6 11l6-6 6 6"/>'],
    ut: ['#ff8fb0', '<path d="M12 5v14M6 13l6 6 6-6"/>'],
    ranta: ['#f2e9a0', '<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.500"/><circle cx="17" cy="17" r="2.500"/>'],
    kv_b: ['#b99cff', '<path d="M8 4v16h5.500a4 4 0 000-8H8"/>'],
    kv_gron: ['#8fe06a', '<circle cx="12" cy="12" r="5"/>'],
    kv_las: ['#6fd6ff', '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>'],
    bil: ['#ffb36b', '<path d="M3 16v-4l2.500-5h13L21 12v4M3 16h18M7 16v2M17 16v2"/>'],
    vapen: ['#ff7a7a', '<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>'],
    tjanst: ['#6fd6ff', '<path d="M14.500 5.500a4 4 0 00-5 5L4 16l4 4 5.500-5.500a4 4 0 005-5l-2.500 2.500-3-3z"/>'],
    stil: ['#ff9ad5', '<path d="M9 3l3 2 3-2 5 3-2 4-2-1v12H8V9l-2 1-2-4z"/>'],
    handel: ['#e8c65a', '<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2"/>']
  };
  var UTGIFT = { "Vehicles": "bil", "Weapons & Equipment": "vapen", "Services": "tjanst", "Cosmetics": "stil", "Retail": "handel" };

  function rundIkon(n) {
    return '<svg class="pik rund" style="--ik:' + RI[n][0] + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + RI[n][1] + "</svg>";
  }

  /* ---------- Översikt ---------- */
  function renderOversikt() {
    $("ovRing").innerHTML = '<div class="rad1">' + ring(S.total.procent / 100, 112, procentTxt) +
      "<div><h2>Road to 100 %</h2><p class=\"kalla\">" + esc(avlast) + " · build " + esc(S.meta.build) + "</p></div></div>" +
      '<div class="tre"><div><b>' + klar.length + "</b><span>klara</span></div><div><b>" + paborjad.length + "</b><span>påbörjade</span></div><div><b>" +
      ejPaborjad.length + "</b><span>ej påbörjade</span></div></div>" +
      '<dl class="ov-fakta"><dt>Speltid</dt><dd>' + esc(S.speltid.totalt) + "</dd><dt>" + esc(S.pengar.totalEarned.namn) + "</dt><dd>$" +
      tal(S.pengar.totalEarned.belopp) + "</dd><dt>Fordon i garaget med bild</dt><dd>" + S.garage.length + "</dd></dl>";
    var VF = { pengar: "Pengar", fordon: "Fordon", utmaning: "Lätt", samlar: "Samla" };
    $("ovRek").innerHTML = potential.slice(0, 3).map(function (k) {
      return '<a href="#hundra?krav=' + encodeURIComponent(k.id) + '">' + planIkon(k.id) + '<span>' + esc(k.namn) + "<small>" + esc(varde(k, k.har)) + " / " + esc(varde(k, k.av)) +
        "</small></span><span class=\"pp\">+" + pe(kvarPE(k)) + " p.e.</span></a>";
    }).join("");
    $("ovAlla").textContent = "Alla " + S.kategorier.length + " krav, " + kvar.length + " kvar";
    $("ovPlan").innerHTML = S.gorNast.map(function (g) {
      var k = hitta(g.ref);
      var mal = g.karta ? "#karta?lager=" + encodeURIComponent(g.karta) : "#hundra?krav=" + encodeURIComponent(g.ref);
      return '<a href="' + mal + '">' + planIkon(g.ref) + '<span>' + esc(g.rubrik) + "<small>" + (k ? esc(varde(k, k.har)) + " / " + esc(varde(k, k.av)) : "") + "</small></span><span class=\"vf\">" + esc(VF[g.varfor] || "") + "</span></a>";
    }).join("");
  }

  /* ---------- 100 % ---------- */
  var H = { filter: "kvar", sort: "vikt", oppen: null };
  function renderHundraSid() {
    $("huSum").innerHTML = '<div class="h-pool"><div class="h-pool-ring">' + ring(S.total.procent / 100, 96, procentTxt) + "</div>" +
      '<img src="img/bild/leo-0156.webp" alt="" width="676" height="640"></div>' +
      "<h2>" + S.kategorier.length + " krav</h2>" +
      '<p class="kalla">' + klar.length + " klara · " + paborjad.length + " påbörjade · " + ejPaborjad.length + " ej påbörjade</p>";
    $("huPot").innerHTML = potential.slice(0, 7).map(function (k) {
      return '<li><a href="#hundra?krav=' + encodeURIComponent(k.id) + '">' + esc(k.namn) + "</a><b>" + pe(kvarPE(k)) + "</b></li>";
    }).join("");
    $("huVikt").innerHTML = chip(S.vikter.kalla);
    var antal = { kvar: kvar.length, alla: S.kategorier.length, klara: klar.length };
    var namn = { kvar: "Återstår", alla: "Alla", klara: "Klara" };
    Array.prototype.forEach.call($("huFilter").children, function (b) {
      var f = b.getAttribute("data-f");
      b.textContent = namn[f] + " " + antal[f];
    });
  }
  var KRAVBILD = { vaults: "img/bild/leo-0319.jpg" };
  function kravDetalj(k) {
    var delar = [];
    if (KRAVBILD[k.id]) delar.push('<img class="krav-bild" src="' + KRAVBILD[k.id] + '" alt="" loading="lazy" width="1000" height="563">');
    var rest = k.av - k.har;
    if (rest > 0) delar.push("<p>" + esc(varde(k, rest)) + " kvar. Vikt " + k.vikt + " p.e. i spelets procent, " + pe(kvarPE(k)) + " p.e. återstår.</p>");
    else delar.push("<p>Klart. Vikt " + k.vikt + " p.e.</p>");
    if (k.kalla !== "avläst") delar.push("<p>" + chip(k.kalla) + " " + (k.kalla === "avvikelse" ? "Två skärmar i spelet visar olika siffror, se Mer › Katalog." : "") + "</p>");
    S.katalog.filter(function (c) { return c.krav === k.id; }).forEach(function (c) {
      delar.push("<p>Hela samlingen i spelet: " + tal(c.har) + " av " + tal(c.av) + (c.not ? " (" + esc(c.not) + ")" : "") + ".</p>");
    });
    if (k.notKort) delar.push("<p>" + esc(k.notKort) + "</p>");
    kartaFor(k.id).forEach(function (f) {
      delar.push('<a class="knapp pri" href="#karta?lager=' + encodeURIComponent(f.lank) + '">Visa ' + esc(f.namn) + " på kartan</a>");
    });
    if (!kartaFor(k.id).length && rest > 0) delar.push('<span class="kalla">Inga kartpunkter för det här kravet än. Följ listan i spelets Progress-meny.</span>');
    return '<div class="detalj">' + delar.join("") + "</div>";
  }
  function renderHundraLista() {
    var urval = S.kategorier.filter(function (k) {
      return H.filter === "alla" || (H.filter === "kvar" ? andel(k) < 1 : andel(k) >= 1);
    });
    var sort = {
      vikt: function (a, b) { return kvarPE(b) - kvarPE(a) || andel(a) - andel(b); },
      nara: function (a, b) { return andel(b) - andel(a); },
      spel: function () { return 0; }
    }[H.sort];
    var grupper = [];
    S.kategorier.forEach(function (k) { if (grupper.indexOf(k.grupp) < 0) grupper.push(k.grupp); });
    $("huLista").innerHTML = grupper.map(function (g) {
      var rader = urval.filter(function (k) { return k.grupp === g; }).sort(sort);
      if (!rader.length) return "";
      var vikt = S.kategorier.filter(function (k) { return k.grupp === g; }).reduce(function (s, k) { return s + k.vikt; }, 0);
      return '<div class="grupp"><span>' + esc(g) + "</span></div>" + rader.map(function (k) {
        var oppen = H.oppen === k.id, a = andel(k);
        return '<div class="krav' + (a >= 1 ? " klar" : "") + '"' + (oppen ? " data-oppen" : "") + ' id="krav-' + esc(k.id) + '">' +
          '<button type="button" data-krav="' + esc(k.id) + '" aria-expanded="' + oppen + '"><span class="n">' + planIkon(k.id) + esc(k.namn) + "</span>" + bar(a) +
          '<span class="t">' + esc(varde(k, k.har)) + " / " + esc(varde(k, k.av)) + '</span><span class="v">' + (a >= 1 ? "klar" : "+" + pe(kvarPE(k))) + "</span></button>" +
          (oppen ? kravDetalj(k) : "") + "</div>";
      }).join("");
    }).join("") || '<p class="kalla">Inga krav i det här urvalet.</p>';
  }
  $("huFilter").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-f]");
    if (!b) return;
    H.filter = b.getAttribute("data-f");
    Array.prototype.forEach.call(this.children, function (x) { x.setAttribute("aria-pressed", x === b); });
    renderHundraLista();
  });
  $("huSort").addEventListener("change", function () { H.sort = this.value; renderHundraLista(); });
  $("huLista").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-krav]");
    if (!b) return;
    var id = b.getAttribute("data-krav");
    H.oppen = H.oppen === id ? null : id;
    renderHundraLista();
  });
  function oppnaKrav(id) {
    var k = hitta(id);
    if (!k || !k.grupp) return;
    H.oppen = id;
    if (H.filter === "klara" && andel(k) < 1 || H.filter === "kvar" && andel(k) >= 1) {
      H.filter = "alla";
      Array.prototype.forEach.call($("huFilter").children, function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-f") === "alla"); });
    }
    renderHundraLista();
    var el = $("krav-" + id);
    if (el) setTimeout(function () { el.scrollIntoView({ block: "center" }); }, 0);
  }

  /* ---------- Fordon ---------- */
  var F = { lista: "garage", vald: null };
  var BIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 16v-4l2.5-5h13L21 12v4M3 16h18M7 16v2M17 16v2"/></svg>';
  var STATUS = { ver: "Verifierat", rep: "Spelarrapport", rum: "Rykte", unv: "Overifierat" };
  var jakt = function () { return S.jakt.fordon.map(function (j) { j.slag = "Fordon"; return j; }).concat(S.jakt.flygplan.map(function (j) { j.slag = "Flyg"; return j; })); };
  // Samma modell kan stå både i garaget och på jaktlistan (Karin Contender), så nyckeln bär listans namn: "garage:slug" eller "jakt:slug".
  var slugFor = function (f, i) { return (f.gtaTown && f.gtaTown.slug) || f.slug || ("nr" + i); };
  var nyckel = function (f, i, typ) { return typ + ":" + slugFor(f, i); };
  // Saknas bild visas en liten ikon efter fordonsslag, aldrig en tom bildruta (Linus 2026-12-08).
  var IKON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  function fordonsIkon(f) {
    return '<span class="ingen">' + (f.slag === "Flyg" ? IKON_SVG + PI._flyg + "</svg>" : /bobber|sfb/i.test(f.namn) ? IKON_SVG + PI._mc + "</svg>" : BIL) + "</span>";
  }
  // ogm = id på en skärmbild i Open GTA 6 Map (CC BY 4.0). Hämtas live som på kartan, kopieras aldrig in. Går den inte att ladda visas ikonen.
  var OGM_BILD = "https://fbritoferreira.github.io/gta6/screenshots/";
  var OGM_SIDA = "https://fbritoferreira.github.io/gta6/l/";
  var WIKI_SIDA = "https://gta.wiki/w/";
  // Bilderna i turordning. plats "kort": frilagd kortbild → foto → live-bild. plats "profil": miljöbild → foto → live-bild (om ogmProfil).
  function bildval(f, plats) {
    var v = [];
    if (plats === "kort") { if (f.kort) v.push(["fri", f.kort]); }
    else if (f.miljo) v.push(["miljo", f.miljo]);
    if (f.bild) v.push(["", f.bild]);
    if (f.ogm && (plats === "kort" || f.ogmProfil)) v.push(["live", OGM_BILD + encodeURIComponent(f.ogm) + ".webp"]);
    return v;
  }
  function bildHtml(f, plats, n) {
    var b = bildval(f, plats)[n];
    if (!b) return "";
    return "<img" + (b[0] ? ' class="' + b[0] + '"' : "") + ' src="' + esc(b[1]) + '" alt="' + esc(f.namn) + '" data-plats="' + plats + '" data-n="' + n + '"' +
      (plats === "kort" ? ' loading="lazy"' : "") + (!b[0] && f.bildFokus ? ' style="object-position:' + esc(f.bildFokus) + '"' : "") + ">";
  }
  // En bild som inte går att hämta (fel sökväg till en lokal bild, eller en live-bild som saknas) byts mot nästa i turordningen.
  // Finns ingen kvar visas ikonen. Aldrig en trasig bild eller en tom ruta.
  function bildFel(e) {
    var img = e.target;
    if (!img || img.tagName !== "IMG" || !img.hasAttribute("data-n")) return;
    var kort = img.closest(".bil"), v = hittaFordon(kort ? kort.getAttribute("data-bil") : F.vald);
    if (!v) { img.remove(); return; }
    var nasta = bildHtml(v.f, img.getAttribute("data-plats"), Number(img.getAttribute("data-n")) + 1);
    if (nasta) { img.outerHTML = nasta; return; }
    if (kort) { kort.classList.add("utan"); img.outerHTML = fordonsIkon(v.f); return; }
    var h = $("fProfil").querySelector("h2");
    img.remove();
    if (h && !h.classList.contains("med-ikon")) { h.classList.add("med-ikon"); h.insertAdjacentHTML("afterbegin", fordonsIkon(v.f)); }
  }
  function bilKort(f, i, typ) {
    var id = nyckel(f, i, typ);
    var utan = !bildval(f, "kort").length;
    var bild = utan ? fordonsIkon(f) : bildHtml(f, "kort", 0);
    var under = typ === "garage" ? esc(f.typ) + (f.marke ? " · " + esc(f.marke) : "")
      : esc(f.slag) + (f.wiki ? " · " + esc(f.wiki) : "");
    var st = typ === "jakt" ? '<span class="st' + (f.hittad ? " hittad" : "") + '">' + esc(f.hittad ? "Hittad" : STATUS[f.status] || "") + "</span>" : "";
    return '<button type="button" class="bil' + (utan ? " utan" : "") + '" data-bil="' + esc(id) + '" aria-pressed="' + (F.vald === id) + '">' + bild +
      '<span class="tx"><h3>' + esc(f.namn) + "</h3><small>" + under + "</small>" + st + "</span></button>";
  }
  function renderFordon() {
    var listor = [["garage", "Mitt garage", S.garage.length], ["jakt", "Jaktlista", jakt().length], ["katalog", "Katalog", null]];
    $("fFlikar").innerHTML = listor.map(function (l) {
      return '<button type="button" data-lista="' + l[0] + '" aria-pressed="' + (F.lista === l[0]) + '">' + l[1] + (l[2] !== null ? " " + l[2] : "") + "</button>";
    }).join("");
    var yta = $("fYta");
    if (F.lista === "garage") {
      yta.innerHTML = '<div class="fk">' + S.garage.map(function (f, i) { return bilKort(f, i, "garage"); }).join("") + "</div>";
    } else if (F.lista === "jakt") {
      // Kort med bild först i varje grupp, så att raderna blir jämna. Ordningen i data och fordonens nycklar ändras inte.
      var grupp = function (lista, slag, bas) {
        var med = [], utan = [];
        lista.forEach(function (f, i) { f.slag = slag; (bildval(f, "kort").length ? med : utan).push(bilKort(f, bas + i, "jakt")); });
        return med.concat(utan).join("");
      };
      yta.innerHTML = '<div class="fgrupp">Fordon</div><div class="fk">' + grupp(S.jakt.fordon, "Fordon", 0) + "</div>" +
        '<div class="fgrupp">Flyg</div><div class="fk">' + grupp(S.jakt.flygplan, "Flyg", 100) + "</div>";
    } else {
      var kat = S.fordonskatalogen;
      var rad = function (k, ik) {
        return '<div class="rad"><span class="n">' + (ik ? klassIkon(k.namn) : "") + esc(k.namn) + (k.kalla && k.kalla !== "avläst" ? chip(k.kalla) : "") + '</span><span class="x">' + tal(k.har) + " av " + tal(k.av) +
          '</span><span class="p">' + procent(k) + "</span>" + bar(andel(k)) + "</div>";
      };
      yta.innerHTML = '<div class="m-grid"><section class="panel"><h2>Per klass</h2>' +
        '<div class="rader">' + S.fordonsklasser.map(function (k) { return rad(k, true); }).join("") + "</div></section>" +
        '<section class="panel"><h2>Standout Vehicles</h2><div class="rader">' + S.standout.map(function (k) { return rad(k, false); }).join("") + "</div></section></div>";
    }
    renderProfil();
  }
  // id är en listnyckel ("garage:slug", "jakt:slug") eller en ren slug från en länk (#fordon?modell=slug).
  // En ren slug söks i garaget först, sedan på jaktlistan. Första träffen gäller.
  function hittaFordon(id) {
    var alla = [];
    S.garage.forEach(function (f, i) { alla.push({ f: f, typ: "garage", id: nyckel(f, i, "garage"), slug: slugFor(f, i) }); });
    S.jakt.fordon.forEach(function (f, i) { f.slag = "Fordon"; alla.push({ f: f, typ: "jakt", id: nyckel(f, i, "jakt"), slug: slugFor(f, i) }); });
    S.jakt.flygplan.forEach(function (f, i) { f.slag = "Flyg"; alla.push({ f: f, typ: "jakt", id: nyckel(f, 100 + i, "jakt"), slug: slugFor(f, 100 + i) }); });
    return alla.filter(function (x) { return x.id === id; })[0] || alla.filter(function (x) { return x.slug === id; })[0] || null;
  }
  var SOM_FIL = location.protocol === "file:";
  function renderProfil() {
    var p = $("fProfil"), v = F.vald && F.lista !== "katalog" && hittaFordon(F.vald);
    $("fYta").parentNode.classList.toggle("utan", !v);
    if (!v) { p.hidden = true; p.innerHTML = ""; return; }
    var f = v.f, g = f.gtaTown;
    var harBild = bildval(f, "profil").length > 0;
    // Källor bara som ikoner som går att trycka på: GTA Towns kort och sida, bildens källa och GTA Wiki.
    var IK = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; };
    var lank = function (url, namn, d) { return '<a href="' + esc(url) + '" target="_blank" rel="noopener" class="ik-lank" aria-label="' + esc(namn) + '" title="' + esc(namn) + '">' + IK(d) + "</a>"; };
    var kallor = [];
    if (g) kallor.push('<button type="button" class="ik-lank" data-widget="' + esc(g.slug) + '" aria-label="Visa GTA Towns kort" title="Visa GTA Towns kort"' + (SOM_FIL ? " hidden" : "") + ">" +
      IK('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18M4.500 7.500h15M4.500 16.500h15"/>') + "</button>",
      lank(S.gtaTown.sida + encodeURIComponent(g.slug), "Öppna på gtatown.com", '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/>'));
    if (f.ogm) kallor.push(lank(OGM_SIDA + encodeURIComponent(String(f.ogm).replace(/^gta6-/, "")) + "/", "Bildens källa: Open GTA 6 Map",
      '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.500" cy="10" r="1.500"/><path d="M21 16l-5-5-8 8"/>'));
    if (f.wiki) kallor.push(lank(WIKI_SIDA + encodeURIComponent(String(f.wiki).replace(/ /g, "_")), "GTA Wiki: " + f.wiki,
      '<path d="M4 5.500A2.500 2.500 0 016.500 3H20v15H6.500A2.500 2.500 0 004 20.500zM4 20.500A2.500 2.500 0 006.500 23H20M8 7.500h8M8 11.500h6"/>'));
    var rader = [];
    if (g) rader.push(["Modell", esc(g.namn) + (g.not ? " (" + esc(g.not) + ")" : "")]);
    if (v.typ === "garage") {
      rader.push(["Typ", esc(f.typ)], ["Mina moddar", esc(f.mods)]);
      if (f.marke) rader.push(["Märke", esc(f.marke)]);
      rader.push(["Garage", '<span class="ph">Inte avläst än</span>']);
    } else {
      rader.push(["Slag", esc(f.slag)], ["Status", esc(f.hittad ? "Hittad" : STATUS[f.status] || "")]);
    }
    p.innerHTML = '<button type="button" class="ik stang" data-stang aria-label="Stäng profilen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      bildHtml(f, "profil", 0) +
      '<h2' + (harBild ? "" : ' class="med-ikon"') + ">" + (harBild ? "" : fordonsIkon(f)) + "<span>" + esc(f.namn) + "</span></h2>" +
      "<dl>" + rader.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join("") + "</dl>" +
      (kallor.length ? '<div class="widget"><div class="kv-rad">' + kallor.join("") + "</div><div data-ruta></div></div>" : "");
    p.hidden = false;
    // Linus 2026-12-03: stats ska synas direkt. GTA Towns kort laddas när profilen öppnas (inte från fil, där inbäddning inte tillåts).
    var wb = p.querySelector("button[data-widget]");
    if (wb && !SOM_FIL) wb.click();
  }
  $("fFlikar").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-lista]");
    if (!b) return;
    F.lista = b.getAttribute("data-lista");
    F.vald = null;
    renderFordon();
  });
  $("fYta").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-bil]");
    if (!b) return;
    var id = b.getAttribute("data-bil");
    F.vald = F.vald === id ? null : id;
    Array.prototype.forEach.call($("fYta").querySelectorAll("button[data-bil]"), function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-bil") === F.vald); });
    renderProfil();
  });
  $("fProfil").addEventListener("click", function (e) {
    if (e.target.closest("[data-stang]")) {
      F.vald = null;
      Array.prototype.forEach.call($("fYta").querySelectorAll("button[data-bil]"), function (x) { x.setAttribute("aria-pressed", "false"); });
      renderProfil();
      return;
    }
    var w = e.target.closest("button[data-widget]");
    if (!w) return;
    var ruta = $("fProfil").querySelector("[data-ruta]");
    // Kortet tar ingen plats förrän det har laddat och själv sagt hur högt det är (meddelandet "gtatown:size").
    // Laddar det aldrig syns ingenting: ingen tom svart ruta. Länken till GTA Town ligger kvar bredvid.
    // Har ramen laddat men kortet inte sagt sin höjd (om GTA Town ändrar sitt meddelande) visas den i den gamla fasta höjden.
    var f = document.createElement("iframe");
    f.className = "vantar";
    f.src = S.gtaTown.kort + encodeURIComponent(w.getAttribute("data-widget"));
    f.title = "GTA Towns fordonskort";
    f.addEventListener("load", function () {
      setTimeout(function () { if (f.classList.contains("vantar") && f.isConnected) { f.style.height = "560px"; f.classList.remove("vantar"); } }, 2500);
    });
    ruta.innerHTML = "";
    ruta.appendChild(f);
    w.remove();
    GT.ram = f;
  });
  var GT = { ram: null };
  var GT_URSPRUNG = S.gtaTown.kort.replace(/^(https?:\/\/[^\/]+).*$/, "$1");
  window.addEventListener("message", function (e) {
    var f = GT.ram, d = e.data;
    if (!f || e.source !== f.contentWindow || e.origin !== GT_URSPRUNG) return;
    if (!d || d.type !== "gtatown:size" || !(d.h > 0)) return;
    f.style.height = Math.ceil(d.h) + "px";
    f.classList.remove("vantar");
  });
  // Felhändelser från bilder bubblar inte, därför capture.
  $("fYta").addEventListener("error", bildFel, true);
  $("fProfil").addEventListener("error", bildFel, true);

  /* ---------- Mer ---------- */
  function staplar(rader) {
    var max = Math.max.apply(null, rader.map(function (r) { return r.varde; })) || 1;
    return '<div class="rader">' + rader.map(function (r) {
      var ik = r.bild ? '<img class="pik bild" src="' + esc(r.bild) + '" alt="" width="28" height="28">' : r.ik ? rundIkon(r.ik) : "";
      return '<div class="rad"><span class="n">' + ik + esc(r.namn) + (r.chip || "") + '</span><span class="x"></span><span class="p">' + esc(r.text) + "</span>" + bar(r.varde / max) + "</div>";
    }).join("") + "</div>";
  }
  function versionChip(version) {
    return version === S.meta.senaste ? "" : '<span class="chip k-morgon">avläst ' + esc(nar(VER[version])) + "</span>";
  }
  var sek = function (t) { var d = String(t).split(":").map(Number); return d[0] * 3600 + d[1] * 60 + (d[2] || 0); };
  function renderMer() {
    var p = S.pengar, e = S.ekonomi, sp = S.speltid;
    $("mEko").innerHTML =
      '<section class="panel"><h2>Pengar</h2><div class="stor">$' + tal(p.totalEarned.belopp) + "<small>" + esc(p.totalEarned.namn) + "</small></div>" +
      staplar([
        { namn: p.totalEarned.namn, varde: p.totalEarned.belopp, text: "$" + tal(p.totalEarned.belopp), ik: "in" },
        { namn: e.totalSpent.namn, varde: e.totalSpent.belopp, text: "$" + tal(e.totalSpent.belopp), chip: versionChip(e.version), ik: "ut" },
        { namn: "BuckMe-ränta", varde: p.buckmeRanta.belopp, text: "$" + tal(p.buckmeRanta.belopp), ik: "ranta" }
      ]) +
      '<h2 style="margin-top:18px">Kartvyns tre belopp</h2>' + staplar(p.kartvyn.map(function (v, i) { return { namn: v.ikon, varde: v.belopp, text: "$" + tal(v.belopp), ik: ["kv_b", "kv_gron", "kv_las"][i] || "pengar" }; })) +
      '</section>' +
      '<section class="panel"><h2>Vad pengarna gick till</h2><div class="stor">$' + tal(e.totalSpent.belopp) + "<small>" + esc(e.totalSpent.namn) + "</small>" + versionChip(e.version) + "</div>" +
      staplar(e.utgifter.map(function (u) { return { namn: u.namn, varde: u.belopp, text: "$" + tal(u.belopp), ik: UTGIFT[u.namn] || "pengar" }; })) + "</section>" +
      '<section class="panel"><h2>Speltid</h2><div class="stor">' + esc(sp.totalt) + "<small>totalt</small></div>" +
      staplar([{ namn: "Jason", varde: sek(sp.jason), text: sp.jason, bild: "img/bild/leo-0224.webp" }, { namn: "Lucia", varde: sek(sp.lucia), text: sp.lucia, bild: "img/bild/leo-0223.webp" }]) +
      '<p class="kalla" style="margin-top:8px">Tillsammans ' + esc(sp.tillsammans) + ".</p></section>";
    $("mKatalog").innerHTML = S.katalog.map(function (k) {
      var krav = hitta(k.krav);
      return '<div class="rad"><span class="n">' + planIkon(k.krav) + esc(k.namn) + (k.kalla !== "avläst" ? chip(k.kalla) : "") + '</span><span class="x">' + tal(k.har) + " av " + tal(k.av) +
        '</span><span class="p">' + procent(k) + "</span>" + bar(andel(k)) + "</div>";
    }).join("");
    $("mAvv").innerHTML = S.avvikelser.map(function (a) {
      return "<div><b>" + esc(a.sak) + "</b><span>Stats-sidan: <em>" + esc(a.stats) + "</em></span><span>Andra vyn: <em>" + esc(a.annan) + "</em></span></div>";
    }).join("");
    $("mAvvSum").textContent = "Där två skärmar i spelet visar olika siffror (" + S.avvikelser.length + ")";
    var nu = VER[S.meta.senaste], bas = VER[S.baslinje.version];
    $("mVersion").innerHTML = '<p>Visar ' + esc(nu.namn) + ", " + esc(nar(nu)) + ". Build " + esc(S.meta.build) + ", " + esc(S.meta.plattform) + ", " + esc(S.meta.utgava) + ".</p>" +
      '<p class="kalla" style="margin-top:6px">Jämförs med ' + esc(bas.namn) + " (" + esc(nar(bas)) + ").</p>";
    $("mNollKat").innerHTML = S.kartflikar.map(function (f) { return '<option value="' + esc(f.lank) + '">' + esc(f.namn) + "</option>"; }).join("");
  }
  function renderBockar(misslyckades) {
    if (!window.KARTA) return;
    var flikar = {};
    S.kartflikar.forEach(function (f) { flikar[f.lank] = f; });
    $("mBockar").innerHTML = window.KARTA.bockar().map(function (b) {
      var f = flikar[b.lank], ref = hitta(f.ref), x, under = "";
      var spelet = "spelet " + tal(ref.har) + " / " + tal(ref.av);
      if (b.total === null) x = misslyckades ? "källan gick inte att nå" : "hämtar…";
      else if (!b.total) { x = "saknas i källan"; under = spelet; }
      else { x = b.h + " hittade · " + b.e + " ej hittade · " + b.o + " okända"; under = b.total + " punkter på kartan, " + spelet + "."; }
      return '<a class="rad lank" href="#karta?lager=' + encodeURIComponent(b.lank) + '"><span class="n">' + esc(b.namn) + '</span><span class="x">' + esc(x) +
        '</span><span class="p">' + (b.total ? b.h + " / " + b.total : "–") + "</span>" + (b.total ? bar(b.h / b.total) : "") +
        (under ? '<span class="under">' + esc(under) + "</span>" : "") + "</a>";
    }).join("");
  }
  var bockarLaddade = false;
  function laddaBockar() {
    renderBockar(false);
    if (bockarLaddade || !window.KARTA) return;
    window.KARTA.ladda().then(function () { bockarLaddade = true; renderBockar(false); }, function () { renderBockar(true); });
  }
  function merDel(del) {
    Array.prototype.forEach.call($("mFlikar").children, function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-m") === del); });
    ["eko", "stat", "inst"].forEach(function (d) { $("m-" + d).hidden = d !== del; });
    if (del === "stat") laddaBockar();
  }
  $("mFlikar").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-m]");
    if (b) merDel(b.getAttribute("data-m"));
  });
  // Backup och nollställning: själva logiken ligger i karta.js och journal.js.
  $("mSpara").addEventListener("click", function () { if (window.KARTA) window.KARTA.sparaBackup(); });
  $("mLas").addEventListener("click", function () { $("mFil").click(); });
  $("mFil").addEventListener("change", function (e) {
    if (e.target.files[0] && window.KARTA) window.KARTA.lasBackup(e.target.files[0], $("mFraga"));
    e.target.value = "";
  });
  $("mNoll").addEventListener("click", function () { if (window.KARTA) window.KARTA.nollstall($("mNollKat").value, $("mNollFraga")); });

  /* ---------- Flikar ----------
     #oversikt, #hundra?krav=id, #karta?lager=id, #fordon?modell=slug, #mer?del=inst.
     Gamla adresser fungerar: #gor och #logg → Översikt, #framsteg → 100 %, #garage → Fordon. */
  var SIDOR = ["oversikt", "hundra", "karta", "fordon", "mer"];
  var ALIAS = { gor: "oversikt", logg: "oversikt", framsteg: "hundra", garage: "fordon" };
  var NYCKEL_SIDA = "gta6-spellogg-sida";
  function route() {
    var h = location.hash.replace(/^#/, "");
    var delar = h.split("?");
    var sida = ALIAS[delar[0]] || delar[0];
    // Utan adress: öppna där jag var senast (oftast kartan när jag spelar).
    if (SIDOR.indexOf(sida) < 0) sida = SIDOR.indexOf(minne(NYCKEL_SIDA)) >= 0 ? minne(NYCKEL_SIDA) : "oversikt";
    var p = {};
    (delar[1] || "").split("&").forEach(function (x) {
      var kv = x.split("=");
      if (kv[0] && kv[1]) p[kv[0]] = decodeURIComponent(kv[1]);
    });
    minne(NYCKEL_SIDA, sida);
    SIDOR.forEach(function (s) { $("p-" + s).hidden = s !== sida; });
    document.body.classList.toggle("pa-karta", sida === "karta");
    Array.prototype.forEach.call(document.querySelectorAll(".flikar a"), function (a) {
      if (a.getAttribute("data-sida") === sida) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    if (sida !== "karta") window.scrollTo(0, 0);
    if (sida === "hundra" && p.krav) oppnaKrav(p.krav);
    if (sida === "fordon" && p.modell && hittaFordon(p.modell)) {
      var v = hittaFordon(p.modell);
      F.lista = v.typ; F.vald = v.id; renderFordon();
    }
    if (sida === "mer") merDel(p.del || "eko");
    if (sida === "karta" && window.KARTA) window.KARTA.visa(p.lager || null);
  }

  $("navMeta").innerHTML = "<b>" + esc(avlast) + "</b><br>Build " + esc(S.meta.build) + " · " + esc(S.meta.plattform) + "<br>Version " + esc(S.meta.sidversion);
  $("fot").innerHTML = '<details class="finfo"><summary aria-label="Källor" title="Källor"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.500v.100"/></svg></summary><p></p></details>';
  $("fot").querySelector("p").textContent = "Statistik avläst i spelet " + S.meta.avlast + " (build " + S.meta.build + "). Fordonsbilderna är mina egna skärmbilder. " +
    "Jaktlistan är saker jag letar efter, inte bekräftade fakta. Konst och karaktärsbilder: © Rockstar Games (rockstargames.com/VI/media). " +
    "Karta: Leaflet. Kartbilder: GTADB day, GTA VI Map Tiles (gtadb.org och bidragsgivare), CC BY 4.0. Punkter och jaktlistans skärmbilder: Open GTA 6 Map (fbritoferreira), CC BY 4.0. Version " + S.meta.sidversion + ".";
  renderOversikt();
  renderHundraSid();
  renderHundraLista();
  renderFordon();
  renderMer();
  window.addEventListener("hashchange", route);
  route();
})();
