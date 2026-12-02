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
  /* ---------- Grafer (SVG, inga bibliotek). Siffrorna kommer ur S, inget räknas fram som spelet inte visar. ---------- */
  // "104:06:40" -> sekunder
  var sek = function (t) { var d = String(t).split(":").map(Number); return d[0] * 3600 + d[1] * 60 + (d[2] || 0); };
  // Ring med andel: 0..1. Texten i mitten skrivs av den som anropar.
  function ring(andelen, storlek, tjock, klass) {
    var r = (storlek - tjock) / 2, o = 2 * Math.PI * r, d = Math.max(0, Math.min(1, andelen)) * o;
    return '<svg class="ring ' + (klass || "") + '" viewBox="0 0 ' + storlek + " " + storlek + '" aria-hidden="true">' +
      '<circle cx="' + storlek / 2 + '" cy="' + storlek / 2 + '" r="' + r + '" stroke-width="' + tjock + '" class="ring-bak"/>' +
      '<circle cx="' + storlek / 2 + '" cy="' + storlek / 2 + '" r="' + r + '" stroke-width="' + tjock + '" class="ring-fram" ' +
      'stroke-dasharray="' + d.toFixed(1) + " " + o.toFixed(1) + '" transform="rotate(-90 ' + storlek / 2 + " " + storlek / 2 + ')"/></svg>';
  }
  // Staplad stapel: delar = [{ namn, varde, text, klass }]. Varje del har en tooltip och en etikett under.
  function staplad(delar, etikett) {
    var sum = delar.reduce(function (s, d) { return s + d.varde; }, 0) || 1;
    return '<div class="stack" role="img" aria-label="' + esc(etikett) + '">' + delar.map(function (d) {
      return d.varde > 0 ? '<span class="' + d.klass + '" style="flex-grow:' + (d.varde / sum).toFixed(4) + '" title="' + esc(d.namn + ": " + d.text) + '"></span>' : "";
    }).join("") + "</div>" +
      '<div class="stack-tx">' + delar.map(function (d) {
        return '<span><i class="' + d.klass + '"></i>' + esc(d.namn) + " <b>" + esc(d.text) + "</b></span>";
      }).join("") + "</div>";
  }
  // Liggande staplar mot samma skala. rader = [{ namn, varde, text, klass, chip }]
  function staplar(rader) {
    var max = Math.max.apply(null, rader.map(function (r) { return r.varde; })) || 1;
    return '<div class="hb">' + rader.map(function (r) {
      return '<div class="hb-rad" title="' + esc(r.namn + ": " + r.text) + '"><span class="hb-n">' + esc(r.namn) + (r.chip || "") + "</span><b>" + esc(r.text) + "</b>" +
        '<div class="hb-spar"><div class="' + (r.klass || "") + '" style="width:' + Math.max(0.6, r.varde / max * 100).toFixed(2) + '%"></div></div></div>';
    }).join("") + "</div>";
  }
  function renderGrafer() {
    var t = S.total;
    // 1. Total Completion som ring
    $("frTotal").innerHTML = '<div class="gkort g-total"><div class="ring-box">' + ring(t.procent / 100, 220, 18, "r-total") +
      '<div class="ring-mitt"><b id="frTal">' + t.procent.toFixed(1) + " %</b><span>" + esc(t.namn) + "</span></div></div>" +
      '<div class="chips" style="justify-content:center">' + chip(t.kalla) + "</div></div>" + kravKort();

    // 2. Speltid: Jason och Lucia som delar av totalen
    var sp = S.speltid, j = sek(sp.jason), l = sek(sp.lucia);
    $("frTid").innerHTML = '<div class="gkort"><div class="g-top"><h3>Speltid</h3>' + chip(sp.kalla) + "</div>" +
      '<div class="g-stor">' + esc(sp.totalt) + "</div>" +
      staplad([{ namn: "Jason", varde: j, text: sp.jason, klass: "c-jason" }, { namn: "Lucia", varde: l, text: sp.lucia, klass: "c-lucia" }],
        "Speltid: Jason " + sp.jason + ", Lucia " + sp.lucia) +
      '<p class="not">Tillsammans ' + esc(sp.tillsammans) + ". Delarna visar tid som Jason och som Lucia enligt spelet.</p></div>" +
      pengarKort() + ekoKort();
    $("frPengarNot").textContent = "";
  }
  // Kategorierna i 100 %-kravet: hur många som är klara, påbörjade och inte påbörjade, per grupp.
  function kravKort() {
    var grupper = [], per = {};
    S.kategorier.forEach(function (k) {
      if (!per[k.grupp]) { per[k.grupp] = { namn: k.grupp, klar: 0, paborjad: 0, ej: 0 }; grupper.push(per[k.grupp]); }
      var a = andel(k);
      per[k.grupp][a >= 1 ? "klar" : a > 0 ? "paborjad" : "ej"]++;
    });
    var alla = grupper.reduce(function (s, g) { s.klar += g.klar; s.paborjad += g.paborjad; s.ej += g.ej; return s; }, { klar: 0, paborjad: 0, ej: 0 });
    var delar = function (g) {
      return [{ namn: "Klara", varde: g.klar, text: String(g.klar), klass: "c-klar" },
        { namn: "Påbörjade", varde: g.paborjad, text: String(g.paborjad), klass: "c-pab" },
        { namn: "Inte påbörjade", varde: g.ej, text: String(g.ej), klass: "c-ej" }];
    };
    return '<div class="gkort"><div class="g-top"><h3>Kategorierna i 100 %-kravet</h3>' + chip("avläst") + "</div>" +
      '<p class="not" style="margin:0 0 10px">' + S.kategorier.length + " kategorier på Stats-sidan.</p>" +
      staplad(delar(alla), "Alla kategorier") +
      '<div class="g-grupper">' + grupper.map(function (g) {
        var n = g.klar + g.paborjad + g.ej;
        return '<div class="g-grupp"><span>' + esc(g.namn) + " <small>" + g.klar + " av " + n + " klara</small></span>" +
          '<div class="stack liten" role="img" aria-label="' + esc(g.namn + ": " + g.klar + " klara, " + g.paborjad + " påbörjade, " + g.ej + " inte påbörjade") + '">' +
          delar(g).map(function (d) { return d.varde ? '<span class="' + d.klass + '" style="flex-grow:' + d.varde + '" title="' + esc(d.namn + ": " + d.text) + '"></span>' : ""; }).join("") +
          "</div></div>";
      }).join("") + "</div></div>";
  }
  function pengarKort() {
    var p = S.pengar, e = S.ekonomi;
    return '<div class="gkort"><div class="g-top"><h3>Pengar</h3>' + chip(p.totalEarned.kalla) + "</div>" +
      staplar([
        { namn: p.totalEarned.namn, varde: p.totalEarned.belopp, text: "$" + tal(p.totalEarned.belopp), klass: "c-in" },
        { namn: e.totalSpent.namn, varde: e.totalSpent.belopp, text: "$" + tal(e.totalSpent.belopp), klass: "c-ut", chip: versionChip(e.version) },
        { namn: "BuckMe-ränta", varde: p.buckmeRanta.belopp, text: "$" + tal(p.buckmeRanta.belopp), klass: "c-ranta" }
      ]) +
      '<h4 class="g-under">Kartvyns tre belopp</h4>' +
      staplar(p.kartvyn.map(function (v) { return { namn: v.ikon, varde: v.belopp, text: "$" + tal(v.belopp), klass: "c-kart" }; })) +
      '<p class="not">' + esc(p.kartvynNot) + "</p></div>";
  }
  function ekoKort() {
    var e = S.ekonomi;
    return '<div class="gkort"><div class="g-top"><h3>Vad pengarna gick till</h3>' + versionChip(e.version) + "</div>" +
      '<div class="g-stor">$' + tal(e.totalSpent.belopp) + "<small> " + esc(e.totalSpent.namn) + "</small></div>" +
      staplar(e.utgifter.map(function (u) { return { namn: u.namn, varde: u.belopp, text: "$" + tal(u.belopp), klass: "c-ut" }; })) + "</div>";
  }

  function renderFramsteg() {
    renderGrafer();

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
  // Jaktlistan: varje fordon som ett kort med GTA Towns bild och fakta synliga direkt (laddas när kortet syns).
  function jaktRad(j) {
    var g = j.gtaTown, bild;
    if (!g) bild = '<div class="jk-tom">Ingen bild. ' + esc(j.namn) + " finns inte på GTA Town, och Rockstars bilder lägger vi inte in själva.</div>";
    else if (SOM_FIL) bild = '<div class="jk-tom">Bilden från GTA Town visas när sidan öppnas på webben.</div>';
    else bild = '<iframe src="' + esc(S.gtaTown.kort + encodeURIComponent(g.slug)) + '" title="' + esc(g.namn) + ': GTA 6 stats" loading="lazy"></iframe>';
    return '<article class="jk' + (j.hittad ? " hittad" : "") + '"><div class="jk-top"><div><h4>' + esc(j.namn) + "</h4>" +
      (j.wiki ? "<small>gta.wiki listar " + esc(j.wiki) + " i GTA VI</small>" : "") + "</div>" +
      '<span class="chip s-' + esc(j.status) + '">' + esc(j.hittad ? "Hittad" : STATUS[j.status]) + "</span></div>" +
      '<div class="jk-bild">' + bild + "</div>" +
      (g ? '<p class="kalla">' + (g.not ? "Kortet: " + esc(g.namn) + ", " + esc(g.not) + ". " : "") +
        '<a href="' + S.gtaTown.sida + encodeURIComponent(g.slug) + '" target="_blank" rel="noopener">' + esc(g.namn) + ": GTA 6 stats</a> on gtatown.com</p>" : "") +
      "</article>";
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
