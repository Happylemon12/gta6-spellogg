/* GTA 6 Spellogg: all statistik på ett ställe.
   Källa: GTA6-avlasning-komplett-2026-12-01.txt (avläst i spelets pausmeny).
   Nästa gång: ändra bara den här filen.

   kalla:
     "avläst"    = stod så på skärmen i spelet
     "slutsats"  = uträknat eller tolkat, inte avläst
     "avvikelse" = två skärmar i spelet visar olika siffror
     "egen"      = Linus egna anteckningar (garage, jaktlista) */
window.SPELLOGG = {
  meta: {
    avlast: "2026-12-01",
    build: "930.087.001",
    plattform: "PS5",
    utgava: "Ultimate Edition",
    kallfil: "GTA6-avlasning-komplett-2026-12-01.txt"
  },

  total: { namn: "100% Completion", procent: 71.5, kalla: "avläst" },

  speltid: {
    kalla: "avläst",
    totalt: "104:06:40",
    jason: "79:27:46",
    lucia: "24:38:54",
    tillsammans: "32:01:47",
    hallitHand: "00:11:50"
  },

  pengar: {
    totalEarned: { namn: "Total Earned", belopp: 3565645, kalla: "avläst" },
    buckmeRanta: { namn: "BuckMe Family Savings Account Interest", belopp: 44000, kalla: "avläst" },
    // Kartvyns hörn visar tre belopp. Skärmen säger inte vilket konto som är vilket.
    kartvyn: [
      { ikon: "lila ikon med b", belopp: 131481, kalla: "avläst" },
      { ikon: "grön ikon", belopp: 0, kalla: "avläst" },
      { ikon: "ikon med lås", belopp: 3950, kalla: "avläst" }
    ],
    kartvynNot: "Spelet visar inte vilket belopp som är kontanter, bank eller BuckMe."
  },

  /* Stats > General > 100% Completion. enhet: "" = antal, "$" = dollar, "%" = procent. */
  kategorier: [
    { id: "story", grupp: "Story & Tasks", namn: "Story Completion", har: 100, av: 100, enhet: "%", kalla: "avläst" },
    { id: "optional", grupp: "Story & Tasks", namn: "Optional Tasks Completed", har: 100, av: 100, enhet: "", kalla: "avläst" },
    { id: "gang", grupp: "Story & Tasks", namn: "Gang Operations Cleared", har: 12, av: 39, enhet: "", kalla: "avläst" },
    { id: "bankjobs", grupp: "Story & Tasks", namn: "Bank Jobs Fully Completed", har: 1, av: 22, enhet: "", kalla: "avläst" },
    { id: "payday", grupp: "Story & Tasks", namn: "Payday Loan Jobs Fully Completed", har: 1, av: 7, enhet: "", kalla: "avläst" },
    { id: "smash", grupp: "Story & Tasks", namn: "Smash 'n' Grabs Fully Completed", har: 8, av: 34, enhet: "", kalla: "avläst" },
    { id: "stickups", grupp: "Story & Tasks", namn: "Stick Ups Fully Completed", har: 10, av: 50, enhet: "", kalla: "avläst" },
    { id: "narcotics", grupp: "Story & Tasks", namn: "Narcotics Fenced", har: 100000, av: 100000, enhet: "$", kalla: "avläst" },
    { id: "jewelry", grupp: "Story & Tasks", namn: "Jewelry Fenced", har: 48630, av: 100000, enhet: "$", kalla: "avläst" },
    { id: "bills", grupp: "Story & Tasks", namn: "Marked Bills Fenced", har: 135240, av: 250000, enhet: "$", kalla: "avläst" },
    { id: "vaults", grupp: "Story & Tasks", namn: "Vaults Hit", har: 0, av: 8, enhet: "", kalla: "avläst" },
    { id: "vehfenced", grupp: "Story & Tasks", namn: "Vehicles Fenced", har: 200000, av: 200000, enhet: "$", kalla: "avläst" },

    { id: "kenton", grupp: "Exploration & Activities", namn: "Kenton Sets Completed", har: 5, av: 5, enhet: "", kalla: "avläst" },
    { id: "cards", grupp: "Exploration & Activities", namn: "Collectible Card Sets Found", har: 0, av: 15, enhet: "", kalla: "avläst" },
    { id: "waink", grupp: "Exploration & Activities", namn: "WAiNK Locations Scanned", har: 6, av: 100, enhet: "", kalla: "avläst" },
    { id: "underwater", grupp: "Exploration & Activities", namn: "Underwater Discoveries Found", har: 6, av: 33, enhet: "", kalla: "avläst" },
    { id: "magazines", grupp: "Exploration & Activities", namn: "Magazines, Books & Comics Found", har: 11, av: 30, enhet: "", kalla: "avvikelse" },
    { id: "meditation", grupp: "Exploration & Activities", namn: "Meditation Spots Completed", har: 9, av: 15, enhet: "", kalla: "avvikelse" },
    { id: "flamingos", grupp: "Exploration & Activities", namn: "Cocaine Flamingos Destroyed", har: 0, av: 100, enhet: "", kalla: "avläst" },
    { id: "playlists", grupp: "Exploration & Activities", namn: "Unique Playlists Completed", har: 0, av: 2, enhet: "", kalla: "avvikelse" },
    { id: "styles", grupp: "Exploration & Activities", namn: "Discovered Styles", har: 6, av: 70, enhet: "", kalla: "avläst" },
    { id: "races", grupp: "Exploration & Activities", namn: "Unique Races Won", har: 2, av: 30, enhet: "", kalla: "avläst" },
    { id: "racegold", grupp: "Exploration & Activities", namn: "Race Challenge Gold Medals", har: 0, av: 10, enhet: "", kalla: "avläst" },
    { id: "shootgold", grupp: "Exploration & Activities", namn: "Shooting Range Gold Medals", har: 0, av: 42, enhet: "", kalla: "avläst" },
    { id: "videogames", grupp: "Exploration & Activities", namn: "Video Games Played", har: 2, av: 4, enhet: "", kalla: "avläst" },
    { id: "pool", grupp: "Exploration & Activities", namn: "Pool Opponents Defeated", har: 0, av: 5, enhet: "", kalla: "avvikelse" },
    { id: "minigolf", grupp: "Exploration & Activities", namn: "Mini Golf Locations Played", har: 2, av: 2, enhet: "", kalla: "avläst" },
    { id: "hoops", grupp: "Exploration & Activities", namn: "Basketball Hoops", har: 1, av: 90, enhet: "", kalla: "avvikelse" },
    { id: "drones", grupp: "Exploration & Activities", namn: "Drone Time Trials Completed", har: 0, av: 42, enhet: "", kalla: "avläst" },
    { id: "stunts", grupp: "Exploration & Activities", namn: "Stunts Completed", har: 3, av: 300, enhet: "", kalla: "avläst" },
    { id: "challenges", grupp: "Exploration & Activities", namn: "Challenges Completed", har: 20, av: 70, enhet: "", kalla: "avläst" },
    { id: "bret", grupp: "Exploration & Activities", namn: "Bret's Target Decks", har: 7, av: 15, enhet: "", kalla: "avläst" },

    { id: "basemodels", grupp: "Discovery", namn: "Base Model Vehicles", har: 182, av: 200, enhet: "", kalla: "avvikelse" },
    { id: "weapons", grupp: "Discovery", namn: "Standard Issue Weapons", har: 50, av: 50, enhet: "", kalla: "avläst" },
    { id: "animals", grupp: "Discovery", namn: "Animals", har: 73, av: 100, enhet: "", kalla: "avläst" }
  ],

  /* Siffror som inte räknas i 100 %-listan men används i kort och på kartan. */
  ovrigt: [
    { id: "standout", namn: "Standout Vehicles Found", har: 27, av: 279, kalla: "avvikelse" },
    { id: "watches", namn: "Luxury Watches", har: 4, av: 34, kalla: "avläst" },
    { id: "fishspecies", namn: "Fishing: Species Caught", har: 7, av: 35, kalla: "avläst" },
    { id: "wyman", namn: "Wyman's Cars", har: 0, av: 5, kalla: "slutsats",
      not: "Spelet visar fem bilar, alla \"ej klar\". Summan är uträknad.",
      delar: ["'67 Transgressor", "'70 Riata", "'64 Mamba GT", "Reynolds Kit Car", "'72 Deviant"] },
    { id: "vehiclechallenges", namn: "Challenges: Vehicle", har: 2, av: 10, kalla: "avläst",
      delar: ["Top Speed: nå 282 km/h i bil, lastbil eller motorcykel", "Wheelie: gör en wheelie i 0,4 km"] },
    { id: "wrecksales", namn: "Osålda vrakfynd", har: 0, av: 11, kalla: "slutsats",
      not: "Belpoint Strait sålt 0 / 5 och Bobcat Dive Site sålt 0 / 6 är avläst. Summan är uträknad." }
  ],

  /* Där spelet säger emot sig självt (Stats-sidan mot samlings- och aktivitetsvyn). */
  avvikelser: [
    { sak: "Meditation Spots", stats: "9 / 15 completed", annan: "9 / 18 found" },
    { sak: "Magazines, Books & Comics", stats: "11 / 30", annan: "11 / 27" },
    { sak: "Basketball Hoops", stats: "1 / 90", annan: "1 / 100" },
    { sak: "Pool Opponents", stats: "0 / 5", annan: "0 / 7" },
    { sak: "Unique Playlists", stats: "0 / 2", annan: "The Sniper of La Perle 1 / 4" },
    { sak: "Base Model Vehicles", stats: "182 / 200", annan: "182 upptäckta av 276 platser" },
    { sak: "Standout Vehicles", stats: "27 / 279", annan: "egen räkning 28 / 280 (osäker avläsning)" }
  ],

  /* Progress > Vehicles. "egen räkning" = spelet har inget räkneverk, rutorna räknades. */
  fordonsklasser: [
    { grupp: "Cars", namn: "Coupes", har: 13, av: 18, kalla: "avläst" },
    { grupp: "Cars", namn: "Muscle Cars", har: 18, av: 26, kalla: "avläst" },
    { grupp: "Cars", namn: "Off-Road Vehicles", har: 8, av: 8, kalla: "avläst" },
    { grupp: "Cars", namn: "Sports Cars", har: 11, av: 13, kalla: "avläst" },
    { grupp: "Cars", namn: "Sedans", har: 23, av: 28, kalla: "avläst" },
    { grupp: "Cars", namn: "Pickups", har: 16, av: 17, kalla: "avläst" },
    { grupp: "Cars", namn: "Supercars", har: 7, av: 9, kalla: "avläst" },
    { grupp: "Cars", namn: "SUVs", har: 17, av: 23, kalla: "avläst" },
    { grupp: "Cars", namn: "Vans", har: 9, av: 14, kalla: "avläst" },
    { grupp: "Bikes", namn: "Bikes", har: 17, av: 29, kalla: "slutsats", not: "egen räkning av rutorna" },
    { grupp: "Watercraft", namn: "Watercraft", har: 17, av: 28, kalla: "slutsats", not: "egen räkning av rutorna" },
    { grupp: "Aircraft", namn: "Aircraft", har: 10, av: 16, kalla: "slutsats", not: "egen räkning av rutorna" },
    { grupp: "Service", namn: "Trucks", har: 4, av: 11, kalla: "avläst" },
    { grupp: "Service", namn: "Utility Vehicles", har: 4, av: 9, kalla: "avläst" },
    { grupp: "Service", namn: "Emergency Vehicles", har: 3, av: 7, kalla: "avläst" },
    { grupp: "Service", namn: "Transport Vehicles", har: 1, av: 6, kalla: "avläst" },
    { grupp: "Service", namn: "Industrial Vehicles", har: 1, av: 6, kalla: "avläst" },
    { grupp: "Service", namn: "Military Vehicles", har: 3, av: 8, kalla: "avläst" }
  ],
  fordonskatalogen: { har: 182, av: 276, kalla: "avvikelse",
    not: "182 stämmer med Base Model Vehicles på Stats-sidan, men där är nämnaren 200." },

  /* Progress > Vehicles > Standout, 25 klasser. */
  standout: [
    { namn: "Ultra-Luxe", har: 4, av: 19 }, { namn: "Street Racer", har: 4, av: 16 },
    { namn: "Stock Car", har: 0, av: 7 }, { namn: "Mudder", har: 1, av: 6 },
    { namn: "Demolition Derby", har: 0, av: 6 }, { namn: "Race Bikes", har: 2, av: 11 },
    { namn: "Donks", har: 2, av: 5 }, { namn: "Lowriders", har: 1, av: 5 },
    { namn: "Hot Rods", har: 0, av: 10 }, { namn: "All-Terrain", har: 1, av: 17 },
    { namn: "Retro", har: 3, av: 20 }, { namn: "Ripped & Shredded", har: 3, av: 13 },
    { namn: "DriveShaft Famous", har: 0, av: 8 }, { namn: "Chopper", har: 2, av: 7 },
    { namn: "Topper", har: 1, av: 6 }, { namn: "Patriot", har: 0, av: 12 },
    { namn: "Girlypop", har: 1, av: 16 }, { namn: "Blinged Up", har: 0, av: 15 },
    { namn: "Swamp Style", har: 1, av: 10 }, { namn: "Leonida Man", har: 2, av: 30 },
    { namn: "Fine Art", har: 0, av: 17 }, { namn: "Pedal Power", har: 0, av: 6 },
    { namn: "Clout Chaser", har: 0, av: 8 }, { namn: "Law & Order", har: 0, av: 5 },
    { namn: "Throwback", har: 0, av: 5 }
  ],
  standoutNot: "Klasserna summerar till 28 / 280, Stats-sidan säger 27 / 279. En siffra är troligen felläst.",

  /* Kenton's Treasures: 8 vrak, alla hittade. nyckel = vrakets namn utan accenter, gemener (matchar kartdatan). */
  vrak: [
    { nyckel: "belpoint strait", namn: "Belpoint Strait", hittat: 5, av: 5, salt: 0, kalla: "avläst" },
    { nyckel: "bobcat dive site", namn: "Bobcat Dive Site", hittat: 6, av: 6, salt: 0, kalla: "avläst" },
    { nyckel: "nuestra senora del ocio", namn: "Nuestra Señora del Ocio", hittat: 10, av: 10, salt: null, kalla: "avläst", not: "Doubloons" },
    { nyckel: "nuestra senora de la etica laxa", namn: "Nuestra Señora de la Ética Laxa", hittat: 5, av: 5, salt: 5, kalla: "avläst" },
    { nyckel: "nuestra senora de la noche", namn: "Nuestra Señora de la Noche", hittat: 7, av: 7, salt: 7, kalla: "avläst" },
    { nyckel: "urca de santa sierra", namn: "Urca de Santa Sierra", hittat: 6, av: 6, salt: 6, kalla: "avläst" },
    { nyckel: "nuestra senora lujuriosa", namn: "Nuestra Señora Lujuriosa", hittat: 6, av: 6, salt: 6, kalla: "avläst" },
    { nyckel: "urca de cinco torres", namn: "Urca de Cinco Torres", hittat: 6, av: 6, salt: 6, kalla: "avläst" }
  ],

  /* Gör näst: korten i ordning. ref pekar på id i kategorier eller ovrigt, så siffran står bara där.
     varfor: "pengar" | "fordon" | "utmaning" | "samlar". karta = flikens länknamn eller null. */
  gorNast: [
    { ref: "wrecksales", rubrik: "Sälj skatterna från Belpoint Strait och Bobcat Dive Site", varfor: "pengar",
      text: "Fynden är hittade men osålda: Belpoint Strait 0 / 5 och Bobcat Dive Site 0 / 6.", karta: "treasure" },
    { ref: "meditation", rubrik: "Meditation Spots", varfor: "samlar",
      text: "Stats-sidan säger 9 / 15, samlingsvyn 9 / 18. Spelet visar inte vilka platser som saknas.", karta: "meditation" },
    { ref: "standout", rubrik: "Standout Vehicles", varfor: "fordon",
      text: "Flera klasser står på noll, bland annat Stock Car, Hot Rods och Law & Order.", karta: "vehicle" },
    { ref: "vaults", rubrik: "Bankvalven", varfor: "pengar",
      text: "Inget valv är taget än.", karta: null },
    { ref: "wyman", rubrik: "Wyman's Cars", varfor: "fordon",
      text: "Klassiker att bygga om åt Wyman. Ultimate Edition-belöning.", karta: null },
    { ref: "bret", rubrik: "Bret's Target Decks och Animals", varfor: "samlar",
      text: "Animals står på 73 / 100. Spelet visar inga namn på djuren som saknas.", karta: "hunting" },
    { ref: "fishspecies", rubrik: "Fiske: Species Caught", varfor: "utmaning",
      text: "Varje ny art räknas.", karta: null },
    { ref: "vehiclechallenges", rubrik: "Fordonsutmaningar: Top Speed och Wheelie", varfor: "utmaning",
      text: "Kvar bland annat: Top Speed och Wheelie.", karta: null },
    { ref: "watches", rubrik: "Luxury Watches", varfor: "samlar",
      text: "Räknas in i Discovered Styles.", karta: "klockor" }
  ],

  /* Garaget: Linus egna bilder och anteckningar. Garaget går inte att läsa i pausmenyn. */
  garage: [
    { bild: "img/v01.jpg", namn: "Shafter S", typ: "Sportsedan", mods: "Matt orange, svart mönstrad huv, vinge", gtaTown: { namn: "Benefactor Schafter S", slug: "benefactor-schafter-s" } },
    { bild: "img/v02.jpg", namn: "Furia", typ: "Supersportbil", mods: "Svart med guld- och röd drakdekor, guldfälgar", gtaTown: { namn: "Piccia Furia", slug: "piccia-furia", not: "grundmodell, GTA Town har även varianter" } },
    { bild: "img/v03.jpg", namn: "'56 Slamvan", typ: "Klassisk pickup", mods: "Svart och lila med rosa flammor, kompressor", gtaTown: { namn: "'56 Vapid Slamvan", slug: "vapid-slamvan-56" } },
    { bild: "img/v04.jpg", namn: "Zombie Bobber", typ: "Motorcykel", mods: "Svart bobber med orange sadel", gtaTown: { namn: "Western Zombie Bobber", slug: "western-zombie-bobber", not: "grundmodell" } },
    { bild: "img/v05.jpg", namn: "'65 Buccaneer", typ: "Lowrider-cabriolet", mods: "Grön och guld med linjemönster, kompressor", gtaTown: { namn: "'65 Albany Buccaneer", slug: "albany-buccaneer-65" } },
    { bild: "img/v06.jpg", namn: "Raiden", typ: "Elsedan", mods: "Matt orange", gtaTown: { namn: "Coil Raiden", slug: "coil-raiden" } },
    { bild: "img/v07.jpg", namn: "Vitello", typ: "Supersportbil", mods: "Matt orange med stor vinge", gtaTown: { namn: "Pegassi Vitello", slug: "pegassi-vitello" } },
    { bild: "img/v08.jpg", namn: "'77 Phoenix", typ: "Muskelbil", mods: "Gul med flammor på huven, kompressor", gtaTown: { namn: "'77 Imponte Phoenix", slug: "imponte-phoenix-77" } },
    { bild: "img/v09.jpg", namn: "Sandking XT", typ: "Terrängpickup", mods: "Grönt och beige kamouflage, höjd, takräcke", gtaTown: { namn: "Vapid Sandking XT", slug: "vapid-sandking-xt" } },
    { bild: "img/v10.jpg", namn: "Contender", typ: "Terrängpickup", mods: "Grönt och beige kamouflage, höjd, traktordäck", gtaTown: { namn: "Karin Contender", slug: "karin-contender" }, marke: "Mest använda fordonet" },
    { bild: "img/v11.jpg", namn: "'67 Dominator Buggy", typ: "Terrängbyggd muskelbil", mods: "Grå med gul rand och nummer 6, gula fälgar", gtaTown: { namn: "'67 Vapid Dominator Buggy", slug: "vapid-dominator-buggy-67" } },
    { bild: "img/v12.jpg", namn: "'90 Elegy", typ: "Driftbil", mods: "Lila och rosa animedekor, vinge", gtaTown: { namn: "'90 Annis Elegy", slug: "annis-elegy-90" } },
    { bild: "img/v13.jpg", namn: "Tempesta", typ: "Supersportbil", mods: "Neongrön och svart racingdekor, vinge", gtaTown: { namn: "Pegassi Tempesta", slug: "pegassi-tempesta" } },
    { bild: "img/v14.jpg", namn: "'82 Ruiner", typ: "Sportkupé", mods: "Turkos med rosa fälgar och rosa rutor", gtaTown: null },
    { bild: "img/v15.jpg", namn: "SFB 1000", typ: "Sportmotorcykel", mods: "Lila metallic", gtaTown: { namn: "Nagasaki SFB 1000", slug: "nagasaki-sfb-1000" } },
    { bild: "img/v16.jpg", namn: "Speedo", typ: "Skåpbil", mods: "Olivgrön", gtaTown: { namn: "Vapid Speedo", slug: "vapid-speedo" } }
  ],
  garageNot: "Märket \"Mest använda fordonet\" kommer från den äldre statistikrapporten, inte från avläsningsfilen.",

  /* Jaktlistan: fordon Linus letar efter. status: "ver" verifierat, "rep" spelarrapport, "rum" rykte, "unv" overifierat. */
  jakt: {
    fordon: [
      { namn: "Karin Contender med gröna LED-whip lights", status: "unv", hittad: false },
      { namn: "Vapid Caracara 4x4", status: "unv", hittad: false, gtaTown: { namn: "Vapid Caracara 4x4", slug: "vapid-caracara-4x4" } },
      { namn: "Smuggler-varianter", status: "unv", hittad: false },
      { namn: "Truth & Justice-varianter", status: "unv", hittad: false },
      { namn: "Cultivator Sandking", status: "unv", hittad: false },
      { namn: "Vapid Marshall", status: "unv", hittad: false, gtaTown: { namn: "Vapid Marshall", slug: "vapid-marshall" } },
      { namn: "Marshall Driveshaft", status: "unv", hittad: false },
      { namn: "Marshall Beer Monster", status: "unv", hittad: false },
      { namn: "Marshall Venomous", status: "unv", hittad: false },
      { namn: "Western Searing Zombie Bobber", status: "unv", hittad: false },
      { namn: "Vanessa's Pfister Growler", status: "unv", hittad: false, gtaTown: { namn: "Pfister Growler", slug: "pfister-growler" } },
      { namn: "Canis Kamacho", status: "unv", hittad: false },
      { namn: "Grotti Carbonizzare S", status: "unv", hittad: false, gtaTown: { namn: "Grotti Carbonizzare", slug: "grotti-carbonizzare" } }
    ],
    flygplan: [
      { namn: "Mammoth Dodo", status: "unv", hittad: false, wiki: "Dodo" },
      { namn: "Lapwing Mallard", status: "unv", hittad: false, wiki: "Mallard" },
      { namn: "Lapwing Streamer 216-C", status: "unv", hittad: false, wiki: "Streamer216" },
      { namn: "Buckingham Luxor", status: "unv", hittad: false },
      { namn: "Buckingham Shamal", status: "unv", hittad: false, wiki: "Shamal" },
      { namn: "Buckingham Cellerica Shamal", status: "unv", hittad: false },
      { namn: "Lapwing Nimbus", status: "unv", hittad: false, wiki: "Nimbus" },
      { namn: "P-996 Lazer", status: "unv", hittad: false, wiki: "P-996 LAZER" }
    ]
  },

  /* GTA Towns inbäddade fordonskort. Källänken ska alltid synas under kortet. */
  gtaTown: {
    kort: "https://gtatown.com/embed/w/vehicle/",
    sida: "https://gtatown.com/garage/vehicles/"
  },

  /* Kartans flikar. kind/typ = fält i Open GTA 6 Maps locations.json. ref = spelets siffra som visas bredvid räknaren. */
  kartflikar: [
    { lank: "vehicle", namn: "Custom-bilar", kind: "vehicle", typ: "Standout vehicle", ref: "standout" },
    { lank: "klockor", namn: "Klockor", kind: "other", typ: "Luxury Watch", ref: "watches" },
    { lank: "cards", namn: "Cards", kind: "card", typ: null, ref: "cards" },
    { lank: "meditation", namn: "Meditation Spots", kind: "meditation", typ: null, ref: "meditation" },
    { lank: "underwater", namn: "Underwater", kind: "underwater", typ: null, ref: "underwater" },
    { lank: "hunting", namn: "Djur", kind: "hunting", typ: null, ref: "animals" },
    { lank: "treasure", namn: "Skattvrak", kind: "treasure", typ: null, ref: "wrecksales", grupperaPerVrak: true }
  ]
};
