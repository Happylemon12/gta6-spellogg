/* Egna kategorisymboler för kartans lagerlista, jaktrundan och statistikens brickor.
   Ritade för den här sidan (inga kopierade ikoner). GTA6MAP.IO användes bara som stilreferens: färgad rund bricka,
   tydlig siluett som känns igen utan att läsa. Kartans nålar använder fortfarande js/ikoner.js och ändras inte.
   Varje post: f = brickans färg, d = SVG-innehåll i en 24×24-ruta. Linjer ritas med currentColor (mörk på brickan),
   fyllda delar har fill="currentColor". */
(function () {
  "use strict";
  var F = 'fill="currentColor" stroke="none"';
  var PISTOL = '<path ' + F + ' d="M2.5 7h16.6l.8-1.3h1.6v4.6h-2.1l-.7.9h-5.3l-1.1 2.3H9.9l-1.2 6.1H4.8l1.7-7.5h-4z"/><path d="M10.4 11.2c.1 1.4.9 2.2 2.4 2.2"/>';
  var S = {
    vehicle: { f: "#ffb36b", d: '<path ' + F + ' d="M2 16v-3.2c0-.6.3-1.1.8-1.4L6 9.6 8.2 6.5c.3-.4.8-.6 1.3-.6h5.3c.5 0 1 .2 1.3.6L19 9.6l2.2.9c.5.2.8.7.8 1.2V16z"/><circle cx="7" cy="16.5" r="2.6" ' + F + '/><circle cx="17" cy="16.5" r="2.6" ' + F + '/><circle cx="7" cy="16.5" r="1"/><circle cx="17" cy="16.5" r="1"/>' },
    klockor: { f: "#e8c65a", d: '<path ' + F + ' d="M8.5 2h7l.8 4.2H7.7zM7.7 17.8h8.6l-.8 4.2h-7z"/><circle cx="12" cy="12" r="6.2" stroke-width="2.4"/><path d="M12 8.8V12l2.2 1.5"/>' },
    cards: { f: "#b99cff", d: '<rect x="5.5" y="2.5" width="13" height="19" rx="2.2" stroke-width="2.2"/><path ' + F + ' d="M12 6.6c-1.6 2.1-3.7 3.2-3.7 5.2a2 2 0 003.2 1.5l-.6 3.1h2.2l-.6-3.1a2 2 0 003.2-1.5c0-2-2.1-3.1-3.7-5.2z"/>' },
    meditation: { f: "#7fe3b5", d: '<circle cx="12" cy="4.6" r="2.4" ' + F + '/><path ' + F + ' d="M12 8.2c-2.2 0-3.4 1.6-3.4 4.1v2.1l-4.4 2.3c-1.1.6-.7 2.3.6 2.3h14.4c1.3 0 1.7-1.7.6-2.3l-4.4-2.3v-2.1c0-2.5-1.2-4.1-3.4-4.1z"/><path d="M8.6 12.5L5 14.6M15.4 12.5l3.6 2.1"/>' },
    underwater: { f: "#4fc3f7", d: '<path d="M2.5 15c2-1.6 3.8-1.6 5.8 0s3.8 1.6 5.8 0 3.8-1.6 5.8 0M2.5 19.5c2-1.6 3.8-1.6 5.8 0s3.8 1.6 5.8 0 3.8-1.6 5.8 0" stroke-width="2.2"/><circle cx="12" cy="9" r="2.2" ' + F + '/><circle cx="15.5" cy="4.5" r="1.5" ' + F + '/><circle cx="9" cy="4" r="1" ' + F + '/>' },
    hunting: { f: "#a3d977", d: '<ellipse cx="12" cy="16" rx="4.6" ry="4" ' + F + '/><ellipse cx="5.4" cy="10.6" rx="2" ry="2.5" ' + F + '/><ellipse cx="9.4" cy="5.8" rx="2" ry="2.6" ' + F + '/><ellipse cx="14.6" cy="5.8" rx="2" ry="2.6" ' + F + '/><ellipse cx="18.6" cy="10.6" rx="2" ry="2.5" ' + F + '/>' },
    treasure: { f: "#ffd166", d: '<path ' + F + ' d="M3 11h18v8.5c0 .8-.7 1.5-1.5 1.5h-15c-.8 0-1.5-.7-1.5-1.5zM4.5 9.5C4.5 6.5 7.5 4 12 4s7.5 2.5 7.5 5.5z"/><path d="M3 11h18" stroke-width="1.6" class="hs"/><rect x="10.3" y="10" width="3.4" height="4.4" rx=".8" class="h"/>' },
    bank: { f: "#8fe06a", d: '<path ' + F + ' d="M12 2.5l9.5 5v2h-19v-2z"/><path d="M5 11.5v6.5M9.7 11.5v6.5M14.3 11.5v6.5M19 11.5v6.5" stroke-width="2.4"/><path ' + F + ' d="M2.5 19.5h19V22h-19z"/>' },
    fishing: { f: "#6fd6ff", d: '<path ' + F + ' d="M2 12c2.8-4.6 8.6-6 13.6-2.3L21.5 5v14l-5.9-4.7C10.6 18 4.8 16.6 2 12z"/><circle cx="7.4" cy="11" r="1.2" class="h"/>' },
    wyman: { f: "#ff9a5a", d: '<path ' + F + ' d="M14.7 3.2a5 5 0 00-6 6.4L2.9 15.4a1.9 1.9 0 000 2.7l1.9 1.9a1.9 1.9 0 002.7 0l5.8-5.8a5 5 0 006.4-6l-3 3-2.7-.6-.6-2.7z"/>' },
    pistol: { f: "#ff7a7a", d: PISTOL },
    weapon: { f: "#ff6b6b", d: '<g transform="translate(-.5 3.2) scale(.84)">' + PISTOL + '</g><path ' + F + ' d="M19 .9l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z"/>' },
    flamingo: { f: "#ff8fb8", d: '<path ' + F + ' d="M4 11.4c0-2.6 2.6-4.1 5.6-4.1 2.4 0 3.8.9 4.9 2.1.6-1.6.7-3-.3-3.9-.9-.8-2.4-.4-2.6.9l-1.8-.4c.4-2.8 3.4-3.9 5.5-2.3 2 1.6 1.7 4.4.3 7.1-.9 2-2.7 3.4-5.6 3.4-3.5 0-6-.9-6-2.8z"/><path ' + F + ' d="M10.8 3.6L8.6 6.3l2.6-1.3z"/><path d="M10.5 14.2V22M10.5 17.5l3.2 1.6" stroke-width="1.8"/>' },
    hoop: { f: "#ff9a3c", d: '<circle cx="12" cy="12" r="9" stroke-width="2.2"/><path d="M3 12h18M12 3v18M5.6 5.6c3 3 3 9.8 0 12.8M18.4 5.6c-3 3-3 9.8 0 12.8" stroke-width="1.8"/>' },
    waink: { f: "#ff9ad5", d: '<path ' + F + ' d="M2.5 8.2c0-.9.7-1.7 1.7-1.7h3l1.6-2.5h6.4l1.6 2.5h3c1 0 1.7.8 1.7 1.7v10.1c0 .9-.7 1.7-1.7 1.7H4.2c-1 0-1.7-.8-1.7-1.7z"/><circle cx="12" cy="13" r="3.6" class="h"/><circle cx="12" cy="13" r="1.8" ' + F + '/>' },
    magazine: { f: "#7fa8ff", d: '<path ' + F + ' d="M1.8 4.6c3.4-.8 6.8-.6 9.4 1.4v15c-2.6-1.7-6-2-9.4-1.3zM22.2 4.6c-3.4-.8-6.8-.6-9.4 1.4v15c2.6-1.7 6-2 9.4-1.3z"/>' },
    gang: { f: "#c792ea", d: '<path ' + F + ' d="M12 2.5c-4.7 0-8 3.2-8 7.5 0 2.4 1 4.1 2.6 5.2V18c0 .9.7 1.5 1.5 1.5H9V21h1.6v-1.5h2.8V21H15v-1.5h.9c.8 0 1.5-.6 1.5-1.5v-2.8c1.6-1.1 2.6-2.8 2.6-5.2 0-4.3-3.3-7.5-8-7.5z"/><circle cx="8.9" cy="11" r="2" class="h"/><circle cx="15.1" cy="11" r="2" class="h"/><path d="M12 13.4l-1 2h2z" class="h"/>' },
    smash: { f: "#ff7a7a", d: '<path ' + F + ' d="M3 4.5l7.2 2.2L13 3l1 4.4 6.8-.9-4.2 4.4L21 15l-5.4.2.4 5.8-3.8-4.1L8 21l.6-5.4-5.6-.3 4.3-3.6z"/>' },
    payday: { f: "#8fe06a", d: '<path d="M16.5 7.3C15.8 5.9 14.2 5 12.2 5 9.6 5 7.7 6.4 7.7 8.4c0 4.8 9 2.4 9 7.1 0 2-1.9 3.5-4.6 3.5-2 0-3.7-.9-4.5-2.4M12 2.5v19" stroke-width="2.6"/>' },
    store: { f: "#f28b82", d: '<path ' + F + ' d="M3 4h18l1 5c0 1.4-1.1 2.5-2.5 2.5S17 10.4 17 9c0 1.4-1.1 2.5-2.5 2.5S12 10.4 12 9c0 1.4-1.1 2.5-2.5 2.5S7 10.4 7 9c0 1.4-1.1 2.5-2.5 2.5S2 10.4 2 9z"/><path ' + F + ' d="M4 12.8h16V21h-6v-5h-4v5H4z"/>' },
    race: { f: "#f2e9a0", d: '<path d="M4.5 22V3" stroke-width="2.4"/><path ' + F + ' d="M6 3.5h3.5V7H6zM13 3.5h3.5V7H13zM9.5 7H13v3.5H9.5zM16.5 7H20v3.5h-3.5zM6 10.5h3.5V14H6zM13 10.5h3.5V14H13z"/><path d="M6 3.5h14v10.5H6z" stroke-width="1.4"/>' },
    drone: { f: "#80deea", d: '<rect x="9" y="9.5" width="6" height="5" rx="1.4" ' + F + '/><path d="M9.5 10.5L6.5 7.5M14.5 10.5l3-3M9.5 13.5l-3 3M14.5 13.5l3 3" stroke-width="2"/><ellipse cx="5.5" cy="6.5" rx="3.5" ry="1.4" ' + F + '/><ellipse cx="18.5" cy="6.5" rx="3.5" ry="1.4" ' + F + '/><ellipse cx="5.5" cy="17.5" rx="3.5" ry="1.4" ' + F + '/><ellipse cx="18.5" cy="17.5" rx="3.5" ry="1.4" ' + F + '/>' },
    range: { f: "#ff8a65", d: '<circle cx="12" cy="12" r="9" stroke-width="2.2"/><circle cx="12" cy="12" r="5" stroke-width="2.2"/><circle cx="12" cy="12" r="1.8" ' + F + '/>' },
    stunt: { f: "#ffd84d", d: '<path ' + F + ' d="M2 21l12-6.5V21z"/><path d="M14.5 12.5c1.3-4.4 3.5-7 6.5-8.5" stroke-width="2.2"/><path ' + F + ' d="M22.3 2.6l-.6 5.1-3.9-3.2z"/>' },
    playlist: { f: "#b39ddb", d: '<path d="M9 18V5.5l11-2.3v12.3" stroke-width="2.2"/><circle cx="6.5" cy="18" r="2.8" ' + F + '/><circle cx="17.5" cy="15.5" r="2.8" ' + F + '/>' }
  };
  // Samma symboler under statistikens nycklar (data/spellogg.js), där de ersätter bilderna.
  S.vaults = { f: "#ffd166", d: '<rect x="3" y="3" width="18" height="18" rx="2.5" ' + F + '/><circle cx="12" cy="12" r="4.6" class="hs" stroke-width="2"/><path d="M12 8.6v6.8M8.6 12h6.8" class="hs" stroke-width="1.8"/><path d="M21 8h1.5M21 16h1.5" stroke-width="2"/>' };
  S.bankjobs = S.bank;
  S.weaponvariants = S.weapon;

  window.KATSYMBOLER = S;
  // Ger en rund bricka som HTML. cls = extra klass, stil "a" (fylld) eller "b" (kontur).
  window.katSymbol = function (nyckel, cls) {
    var s = S[nyckel];
    if (!s) return "";
    return '<i class="ksym ' + (cls || "") + '" style="--k:' + s.f + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + s.d + "</svg></i>";
  };
})();
