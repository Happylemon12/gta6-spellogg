/* GTA 6 Spellogg: flikar och rendering av Gör näst, Framsteg och Garage.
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
  // Samma talformat som i spelet: 3,565,645
  var tal = function (n) { return Number(n).toLocaleString("en-US"); };
  var varde = function (k, n) {
    if (k.enhet === "$") return "$" + tal(n);
    return tal(n);
  };
  var andel = function (k) { return k.av ? Math.min(1, k.har / k.av) : 0; };
  var procent = function (k) {
    return (andel(k) * 100).toLocaleString("en-US", { maximumFractionDigits: 1 }) + " %";
  };
  var KALLA = { "avläst": "avlast", "slutsats": "slutsats", "avvikelse": "avvikelse", "egen": "egen" };
  var chip = function (kalla) {
    return '<span class="chip k-' + (KALLA[kalla] || "egen") + '">' + esc(kalla) + "</span>";
  };
  var stapel = function (k, klass) {
    return '<div class="stapel' + (klass ? " " + klass : "") + (andel(k) >= 1 ? " klar" : "") + '" role="img" aria-label="' + esc(procent(k)) +
      '"><div style="width:' + (andel(k) * 100).toFixed(2) + '%"></div></div>';
  };
  var allt = S.kategorier.concat(S.ovrigt);
  var hitta = function (id) { return allt.filter(function (k) { return k.id === id; })[0]; };
  var VF = { pengar: "Pengar", fordon: "Sällsynt fordon", utmaning: "Lätt utmaning", samlar: "Samlarobjekt" };
  var VER = {};
  S.versioner.forEach(function (v) { VER[v.id] = v; });
  // "2026-12-01 kväll, ca kl. 19:20–19:55" eller "2026-12-01 morgon, klockslag saknas"
  var nar = function (v) { return v.datum + " " + v.del + ", " + (v.tid || "klockslag saknas"); };

  /* ---------- Gör näst ---------- */
  function ruta(etikett, vardeTxt, under, kalla) {
    return '<div class="ruta"><span>' + esc(etikett) + "</span><b>" + esc(vardeTxt) + "</b>" +
      (under ? "<i>" + esc(under) + "</i>" : "") + (kalla ? '<div class="chips">' + chip(kalla) + "</div>" : "") + "</div>";
  }
  function renderGor() {
    $("gorRutor").innerHTML =
      ruta(S.total.namn, S.total.procent.toFixed(1) + " %", "", S.total.kalla) +
      ruta("Speltid", S.speltid.totalt, "", S.speltid.kalla) +
      ruta(S.pengar.totalEarned.namn, "$" + tal(S.pengar.totalEarned.belopp), "", S.pengar.totalEarned.kalla);
    var flikar = {};
    S.kartflikar.forEach(function (f) { flikar[f.lank] = f; });
    $("gorKort").innerHTML = S.gorNast.map(function (g) {
      var k = hitta(g.ref);
      var f = g.karta && flikar[g.karta];
      return '<article class="gk vf-' + esc(g.varfor) + '">' +
        '<div class="gk-top"><span class="vf">' + esc(VF[g.varfor]) + '</span><span class="gk-num">' +
        varde(k, k.har) + " / " + varde(k, k.av) + "</span></div>" +
        "<h3>" + esc(g.rubrik) + "</h3><p>" + esc(g.text) + "</p>" + stapel(k) +
        '<div class="fot"><div class="chips">' + chip(k.kalla) + (k.notKort ? '<span class="not-kort">' + esc(k.notKort) + "</span>" : "") + "</div>" +
        (f ? '<a class="knapp" href="#karta?lager=' + encodeURIComponent(f.lank) + '">Visa på kartan</a>'
           : '<span class="not">Finns inte på kartan</span>') +
        "</div></article>";
    }).join("");
  }

  /* ---------- Framsteg ---------- */
  // Skiljer sig det senaste värdet från baslinjen? null = finns inte i baslinjen, alltså inte jämfört.
  function skiljer(k) {
    var b = S.baslinje.varden[k.id];
    if (!b) return null;
    return b[0] !== k.har || b[1] !== k.av;
  }
  // Värden som inte lästes i den senaste versionen märks med datum och tid för när de lästes.
  function versionChip(version) {
    return version === S.meta.senaste ? "" : '<span class="chip k-morgon">senast avläst ' + esc(nar(VER[version])) + "</span>";
  }
  function rad(k) {
    var x = k.enhet === "%" ? k.har.toFixed(1) + " %" : varde(k, k.har) + " av " + varde(k, k.av);
    var b = S.baslinje.varden[k.id];
    return '<div class="rad"><span class="n">' + esc(k.namn) + (k.kalla !== "avläst" ? chip(k.kalla) : "") + versionChip(k.version || S.meta.senaste) +
      '</span><span class="x">' + esc(x) + '</span><span class="p">' + procent(k) + "</span>" + stapel(k) +
      (skiljer(k) ? '<span class="under">I baslinjen: ' + varde(k, b[0]) + " av " + varde(k, b[1]) + "</span>" : "") + "</div>";
  }
  function renderFramsteg() {
    var t = S.total;
    $("frTotal").innerHTML = '<b id="frTal">' + t.procent.toFixed(1) + " %</b><span>" + esc(t.namn) + "</span>" +
      stapel({ har: t.procent, av: 100 }) + '<div class="chips" style="justify-content:center">' + chip(t.kalla) + "</div>";
    var sp = S.speltid;
    $("frTid").innerHTML = ruta("Speltid", sp.totalt, "Tillsammans " + sp.tillsammans, sp.kalla) +
      ruta("Som Jason", sp.jason, "", sp.kalla) + ruta("Som Lucia", sp.lucia, "", sp.kalla);
    var p = S.pengar;
    $("frPengar").innerHTML = ruta(p.totalEarned.namn, "$" + tal(p.totalEarned.belopp), "", p.totalEarned.kalla) +
      ruta("Kartvyn", p.kartvyn.map(function (v) { return "$" + tal(v.belopp); }).join(" · "),
        p.kartvyn.map(function (v) { return v.ikon; }).join(" · "), p.kartvyn[0].kalla) +
      ruta("BuckMe-ränta", "$" + tal(p.buckmeRanta.belopp), p.buckmeRanta.namn, p.buckmeRanta.kalla);
    $("frPengarNot").textContent = p.kartvynNot;

    // Versioner: jämför baslinjen med de senaste värdena. Inget kallas oförändrat utan den här jämförelsen.
    var nu = VER[S.meta.senaste], bas = VER[S.baslinje.version];
    var ids = Object.keys(S.baslinje.varden), lika = 0;
    ids.forEach(function (id) { if (!skiljer(hitta(id))) lika++; });
    // En kort rad syns. Hela jämförelsen ligger bakom "Jämförelse".
    $("frVersion").innerHTML = "<p><b>Visar:</b> " + esc(nu.namn) + ", " + esc(nar(nu)) + ".</p>" +
      '<details class="mer"><summary>Jämförelse</summary><p>' +
      "<b>Jämfört med:</b> " + esc(bas.namn) + ", " + esc(nar(bas)) + " (" + esc(bas.kalla) + "): " +
      lika + " av " + ids.length + " jämförda värden är lika" + (lika < ids.length ? ", " + (ids.length - lika) + " skiljer sig och är märkta" : "") +
      ". " + S.total.namn + " " + (S.baslinje.total === S.total.procent ? "är lika i båda" : "var " + S.baslinje.total.toFixed(1) + " % i baslinjen") +
      ". Övriga värden finns bara i en version och är inte jämförda. " + esc(bas.not) + "</p></details>";

    // Ekonomi: finns bara i baslinjen.
    var e = S.ekonomi, storst = Math.max.apply(null, e.utgifter.map(function (u) { return u.belopp; }));
    $("frEko").innerHTML = '<div class="eko-top"><h3>Ekonomi</h3>' + versionChip(e.version) + "</div>" +
      '<div class="eko-sum"><span>' + esc(e.totalSpent.namn) + "</span><b>$" + tal(e.totalSpent.belopp) + "</b></div>" +
      e.utgifter.map(function (u) {
        return '<div class="eko-rad"><span>' + esc(u.namn) + "</span><b>$" + tal(u.belopp) + '</b><div class="stapel pengar"><div style="width:' +
          (u.belopp / storst * 100).toFixed(2) + '%"></div></div></div>';
      }).join("");

    // 1. Spelets 100 %-krav
    var sorterat = S.kategorier.slice().sort(function (a, b) {
      return andel(a) - andel(b) || b.av - a.av || a.namn.localeCompare(b.namn);
    });
    var kvar = sorterat.filter(function (k) { return andel(k) < 1; });
    var klart = sorterat.filter(function (k) { return andel(k) >= 1; });
    $("frRader").innerHTML = kvar.map(rad).join("");
    $("frKlart").innerHTML = klart.map(rad).join("");
    $("frKlartSum").textContent = "Klart (" + klart.length + ")";
    $("frUtanfor").innerHTML = S.ovrigt.filter(function (k) { return k.utanforListan; }).map(rad).join("");

    // 2. Hela katalogen
    $("frKatalog").innerHTML = S.katalog.map(function (k) {
      var krav = hitta(k.krav);
      return '<div class="rad"><span class="n">' + esc(k.namn) + (k.kalla !== "avläst" ? chip(k.kalla) : "") +
        '</span><span class="x">' + tal(k.har) + " av " + tal(k.av) + '</span><span class="p">' + procent(k) + "</span>" +
        stapel(k, "katalog") +
        '<span class="under">100 %-kravet: ' + esc(krav.namn) + " " + tal(krav.har) + " av " + tal(krav.av) + (k.not ? ". " + esc(k.not) : "") + "</span></div>";
    }).join("");

    $("frAvv").innerHTML = S.avvikelser.map(function (a) {
      return "<div><b>" + esc(a.sak) + "</b><span>Stats-sidan: <em>" + esc(a.stats) + "</em></span><span>Andra vyn: <em>" +
        esc(a.annan) + "</em></span></div>";
    }).join("");
    $("frAvvSum").textContent = "Alla avvikelser (" + S.avvikelser.length + ")";
    renderBockar(false);
  }
  // 3. Mina bockar på kartan: lokala i webbläsaren, räknas mot punkterna i källan.
  function renderBockar(misslyckades) {
    if (!window.KARTA) return;
    var flikar = {};
    S.kartflikar.forEach(function (f) { flikar[f.lank] = f; });
    $("frBockar").innerHTML = window.KARTA.bockar().map(function (b) {
      var f = flikar[b.lank], ref = hitta(f.ref), x, bar = "", under = "";
      var spelet = "spelet " + tal(ref.har) + " / " + tal(ref.av) + " (" + ref.namn + ")";
      if (b.total === null) x = misslyckades ? "källan gick inte att nå" : "hämtar…";
      else if (!b.total) { x = "saknas i källan"; under = spelet + ". " + f.skillnad; }
      else {
        x = b.h + " hittade · " + b.e + " ej hittade · " + b.o + " okända";
        bar = stapel({ har: b.h, av: b.total }, "bock");
        under = b.total + " punkter på kartan, " + spelet + "." + (b.total !== ref.av ? " " + f.skillnad : "");
      }
      return '<a class="rad lank" href="#karta?lager=' + encodeURIComponent(b.lank) + '"><span class="n">' + esc(b.namn) +
        '</span><span class="x">' + esc(x) + '</span><span class="p">' + (b.total ? b.h + " / " + b.total : "–") + "</span>" + bar +
        (under ? '<span class="under">' + esc(under) + "</span>" : "") + "</a>";
    }).join("");
  }
  var bockarLaddade = false;
  function laddaBockar() {
    renderBockar(false);
    if (bockarLaddade || !window.KARTA) return;
    window.KARTA.ladda().then(function () { bockarLaddade = true; renderBockar(false); }, function () { renderBockar(true); });
  }
  // Lugn intro: Total Completion räknas upp en gång.
  var raknat = false;
  function raknaUpp() {
    var el = $("frTal");
    if (raknat || !el) return;
    raknat = true;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var mal = S.total.procent, start = null, langd = 900;
    function steg(ts) {
      if (start === null) start = ts;
      var f = Math.min(1, (ts - start) / langd);
      el.textContent = (mal * (1 - Math.pow(1 - f, 3))).toFixed(1) + " %";
      if (f < 1) requestAnimationFrame(steg);
    }
    requestAnimationFrame(steg);
  }

  /* ---------- Garage ---------- */
  // GTA Towns fordonskort ligger bakom "Visa fakta" och hämtas först när det öppnas. Källänken syns alltid.
  // GTA Town tillåter bara inbäddning från webbsidor, inte när sidan är öppnad som fil.
  var SOM_FIL = location.protocol === "file:";
  function fakta(g) {
    var lank = '<a href="' + S.gtaTown.sida + encodeURIComponent(g.slug) + '" target="_blank" rel="noopener">' + esc(g.namn) + ": GTA 6 stats</a> on gtatown.com";
    return '<details class="fakta" data-slug="' + esc(g.slug) + '" data-namn="' + esc(g.namn) + '"><summary>Visa fakta</summary>' +
      '<div class="fakta-in"></div></details><p class="kalla">' + lank + "</p>";
  }
  function oppnaFakta(d) {
    var ruta = d.querySelector(".fakta-in");
    if (!d.open || ruta.firstChild) return;
    if (SOM_FIL) {
      ruta.innerHTML = '<div class="vk-fil">Kortet visas när sidan öppnas på webben. Här är sidan öppnad som fil, och då tillåter GTA Town inte inbäddning. Länken nedan fungerar.</div>';
      return;
    }
    var f = document.createElement("iframe");
    f.src = S.gtaTown.kort + encodeURIComponent(d.getAttribute("data-slug"));
    f.title = d.getAttribute("data-namn") + ": GTA 6 stats";
    f.loading = "lazy";
    ruta.appendChild(f);
  }
  var STATUS = { ver: "Verifierat", rep: "Spelarrapport", rum: "Rykte", unv: "Overifierat" };
  function jaktRad(j) {
    return '<div class="j' + (j.hittad ? " hittad" : "") + '"><div><b>' + esc(j.namn) + "</b>" +
      (j.wiki ? "<small>gta.wiki listar " + esc(j.wiki) + " i GTA VI</small>" : "") +
      '</div><span class="chip s-' + esc(j.status) + '">' + esc(j.hittad ? "Hittad" : STATUS[j.status]) + "</span>" +
      (j.gtaTown ? '<div class="j-fakta">' + fakta(j.gtaTown) + "</div>" : "") + "</div>";
  }
  function klassRad(k) {
    return '<div class="rad"><span class="n">' + esc(k.namn) + (k.kalla && k.kalla !== "avläst" ? chip(k.kalla) : "") +
      '</span><span class="x">' + tal(k.har) + " av " + tal(k.av) + '</span><span class="p">' + procent(k) + "</span>" + stapel(k) + "</div>";
  }
  function renderGarage() {
    $("gaRubrik").textContent = "Mina " + S.garage.length + " fordon";
    $("gaGrid").innerHTML = S.garage.map(function (b, i) {
      var g = b.gtaTown;
      return '<article class="bil"><a class="bild" href="' + esc(b.bild) + '" target="_blank" rel="noopener"><img src="' + esc(b.bild) +
        '" alt="' + esc(b.namn) + ": " + esc(b.mods) + '" loading="lazy"' + (b.bildFokus ? ' style="object-position:' + esc(b.bildFokus) + '"' : "") + '></a><div class="t">' +
        '<span class="nr">#' + (i + 1) + "</span><h3>" + esc(b.namn) + '</h3><div class="ty">' +
        (g ? esc(g.namn) + " · " : "") + esc(b.typ) + "</div><p>" + esc(b.mods) + "</p>" +
        (b.marke ? '<span class="marke">' + esc(b.marke) + "</span>" : "") +
        (g ? (g.not ? "<p>" + esc(g.not) + "</p>" : "") + fakta(g) : "<p>Hittades inte på GTA Town</p>") +
        "</div></article>";
    }).join("");
    $("gaNot").textContent = S.garageNot;
    $("jaFordon").innerHTML = S.jakt.fordon.map(jaktRad).join("");
    $("jaFlyg").innerHTML = S.jakt.flygplan.map(jaktRad).join("");
    // toggle bubblar inte, därför lyssnar vi i fångstfasen.
    $("p-garage").addEventListener("toggle", function (e) {
      if (e.target.classList && e.target.classList.contains("fakta")) oppnaFakta(e.target);
    }, true);
    var kat = S.fordonskatalogen;
    $("gaKatalogNot").textContent = "Upptäckta i katalogen: " + tal(kat.har) + " av " + tal(kat.av) + " platser. " + kat.not;
    $("gaKlasser").innerHTML = S.fordonsklasser.map(klassRad).join("");
    $("gaStandout").innerHTML = S.standout.map(klassRad).join("");
    $("gaStandoutNot").textContent = S.standoutNot;
  }

  /* ---------- Flikar: #gor, #framsteg, #garage, #karta?lager=meditation ---------- */
  var SIDOR = ["gor", "framsteg", "garage", "karta"];
  function route() {
    var h = location.hash.replace(/^#/, "");
    var delar = h.split("?");
    var sida = SIDOR.indexOf(delar[0]) >= 0 ? delar[0] : SIDOR[0];
    var lager = null;
    (delar[1] || "").split("&").forEach(function (p) {
      var kv = p.split("=");
      if (kv[0] === "lager" && kv[1]) lager = decodeURIComponent(kv[1]);
    });
    SIDOR.forEach(function (s) { $("p-" + s).hidden = s !== sida; });
    Array.prototype.forEach.call(document.querySelectorAll(".flikar a"), function (a) {
      if (a.getAttribute("data-sida") === sida) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    window.scrollTo(0, 0);
    if (sida === "framsteg") { raknaUpp(); laddaBockar(); }
    if (sida === "karta" && window.KARTA) window.KARTA.visa(lager);
  }

  $("datum").textContent = "Avläst " + S.meta.avlast + " · " + S.meta.plattform + " · " + S.meta.utgava;
  $("fot").textContent = "Statistik avläst i spelet " + S.meta.avlast + " (Build " + S.meta.build +
    "). Fordonsbilderna är mina egna. Jaktlistan är saker jag letar efter, inte bekräftade fakta.";
  renderGor();
  renderFramsteg();
  renderGarage();
  window.addEventListener("hashchange", route);
  route();
})();
