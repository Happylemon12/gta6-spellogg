/* GTA 6 Spellogg: all statistik på ett ställe.
   Källa: GTA6-avlasning-komplett-2026-12-01.txt (avläst i spelets pausmeny).
   Nästa gång: ändra bara den här filen.

   Versioner: varje avläsning sparas med datum i "versioner". Sidan visar det senaste värdet.
   Allt i filen kommer från versionen "kvall" om inget annat står. Värden som bara finns i
   "morgon" (inte lästes om på kvällen) har version: "morgon" och märks med den versionens datum och tid.
   Skriv aldrig att något är oförändrat: sidan jämför själv "baslinje" mot de senaste värdena.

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
    kallfil: "GTA6-avlasning-komplett-2026-12-01.txt",
    senaste: "kvall",
    sidversion: "2.6.0"
  },

  /* Kravens vikt i spelets procent (procentenheter, summa 100). Spelet visar inte vikterna: de kommer från
     GTABase och PowerPyx 100 %-guider (via researchpaketet 2026-12-02). Kontroll: vikt × min(har/av, 1) summerat
     blir 71,4992 %, och spelet visar 71,5 %. Används bara för "störst potential", aldrig för att ändra spelets siffra. */
  vikter: {
    kalla: "slutsats",
    not: "Vikterna kommer från två guider och stämmer med din avläsning (71,4992 % mot spelets 71,5 %). Spelet visar dem inte."
  },

  versioner: [
    { id: "morgon", datum: "2026-12-01", del: "morgon", tid: null, namn: "Baslinje", kalla: "statistikrapport (PDF)",
      not: "PDF:en finns inte på datorn. Värdena är hämtade från den tidigare sidan (grenen main), som byggdes från PDF:en. De är inte kontrollerade mot PDF:en igen." },
    { id: "kvall", datum: "2026-12-01", del: "kväll", tid: "ca kl. 19:20–19:55", namn: "Avläsning i spelet", kalla: "GTA6-avlasning-komplett-2026-12-01.txt",
      not: "Avläst direkt i pausmenyn, Build 930.087.001." }
  ],

  /* Baslinjen (version "morgon"): [har, av] per id i kategorier och ovrigt. Används bara för jämförelse. */
  baslinje: {
    version: "morgon",
    total: 71.5,
    varden: {
      gang: [12, 39], bankjobs: [1, 22], payday: [1, 7], smash: [8, 34], stickups: [10, 50],
      jewelry: [48630, 100000], bills: [135240, 250000], vaults: [0, 8],
      cards: [0, 15], waink: [6, 100], underwater: [6, 33], magazines: [11, 30], meditation: [9, 15],
      flamingos: [0, 100], playlists: [0, 2], styles: [6, 70], races: [2, 30], racegold: [0, 10],
      shootgold: [0, 42], videogames: [2, 4], pool: [0, 5], hoops: [1, 90], drones: [0, 42],
      stunts: [3, 300], challenges: [20, 70], bret: [7, 15], basemodels: [182, 200], animals: [73, 100],
      standout: [27, 279], weaponvariants: [18, 130]
    }
  },

  /* Ekonomi: utgifter per typ. Bara i baslinjen, undersidan Spending lästes inte på kvällen. */
  ekonomi: {
    version: "morgon", kalla: "avläst",
    totalSpent: { namn: "Total Spent", belopp: 938966 },
    utgifter: [
      { namn: "Vehicles", belopp: 752899 },
      { namn: "Weapons & Equipment", belopp: 107660 },
      { namn: "Services", belopp: 43817 },
      { namn: "Cosmetics", belopp: 29547 },
      { namn: "Retail", belopp: 5043 }
    ]
  },

  /* Hela katalogen: vad samlings- och aktivitetsvyerna visar, till skillnad från 100 %-kravet på Stats-sidan.
     krav = id i kategorier (100 %-kravet som raden jämförs med). */
  katalog: [
    { krav: "basemodels", namn: "Fordonskatalogen, alla platser", har: 182, av: 276, kalla: "slutsats", not: "summan av klasserna, delvis egen räkning av rutorna" },
    { krav: "meditation", namn: "Meditation Spots Found", har: 9, av: 18, kalla: "avläst" },
    { krav: "magazines", namn: "Magazines, Books & Comics", har: 11, av: 27, kalla: "avläst" },
    { krav: "hoops", namn: "Basketball: Hoops Scored", har: 1, av: 100, kalla: "avläst" },
    { krav: "pool", namn: "Pool: Opponents Defeated", har: 0, av: 7, kalla: "avläst" },
    { krav: "stunts", namn: "Stunt Jumps Completed", har: 3, av: 130, kalla: "avläst", not: "en av fyra stuntkategorier, de andra lästes inte" }
  ],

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
    { id: "story", grupp: "Story & Tasks", namn: "Story Completion", har: 100, av: 100, enhet: "%", kalla: "avläst", vikt: 50 },
    { id: "optional", grupp: "Story & Tasks", namn: "Optional Tasks Completed", har: 100, av: 100, enhet: "", kalla: "avläst", vikt: 6 },
    { id: "gang", grupp: "Story & Tasks", namn: "Gang Operations Cleared", har: 12, av: 39, enhet: "", kalla: "avläst", vikt: 3 },
    { id: "bankjobs", grupp: "Story & Tasks", namn: "Bank Jobs Fully Completed", har: 1, av: 22, enhet: "", kalla: "avläst", vikt: 2 },
    { id: "payday", grupp: "Story & Tasks", namn: "Payday Loan Jobs Fully Completed", har: 1, av: 7, enhet: "", kalla: "avläst", vikt: 2 },
    { id: "smash", grupp: "Story & Tasks", namn: "Smash 'n' Grabs Fully Completed", har: 8, av: 34, enhet: "", kalla: "avläst", vikt: 2 },
    { id: "stickups", grupp: "Story & Tasks", namn: "Stick Ups Fully Completed", har: 10, av: 50, enhet: "", kalla: "avläst", vikt: 2 },
    { id: "narcotics", grupp: "Story & Tasks", namn: "Narcotics Fenced", har: 100000, av: 100000, enhet: "$", kalla: "avläst", vikt: 2 },
    { id: "jewelry", grupp: "Story & Tasks", namn: "Jewelry Fenced", har: 48630, av: 100000, enhet: "$", kalla: "avläst", vikt: 2 },
    { id: "bills", grupp: "Story & Tasks", namn: "Marked Bills Fenced", har: 135240, av: 250000, enhet: "$", kalla: "avläst", vikt: 2 },
    { id: "vaults", grupp: "Story & Tasks", namn: "Vaults Hit", har: 0, av: 8, enhet: "", kalla: "avläst", vikt: 2 },
    { id: "vehfenced", grupp: "Story & Tasks", namn: "Vehicles Fenced", har: 200000, av: 200000, enhet: "$", kalla: "avläst", vikt: 2 },

    { id: "kenton", grupp: "Exploration & Activities", namn: "Kenton Sets Completed", har: 5, av: 5, enhet: "", kalla: "avläst", vikt: 1 },
    { id: "cards", grupp: "Exploration & Activities", namn: "Collectible Card Sets Found", har: 0, av: 15, enhet: "", kalla: "avläst", vikt: 1 },
    { id: "waink", grupp: "Exploration & Activities", namn: "WAiNK Locations Scanned", har: 6, av: 100, enhet: "", kalla: "avläst", vikt: 1 },
    { id: "underwater", grupp: "Exploration & Activities", namn: "Underwater Discoveries Found", har: 6, av: 33, enhet: "", kalla: "avläst", vikt: 1 },
    { id: "magazines", grupp: "Exploration & Activities", namn: "Magazines, Books & Comics Found", har: 11, av: 30, enhet: "", kalla: "avvikelse", vikt: 1 },
    { id: "meditation", grupp: "Exploration & Activities", namn: "Meditation Spots Completed", har: 9, av: 15, enhet: "", kalla: "avvikelse", vikt: 1 },
    { id: "flamingos", grupp: "Exploration & Activities", namn: "Cocaine Flamingos Destroyed", har: 0, av: 100, enhet: "", kalla: "avläst", vikt: 1 },
    { id: "playlists", grupp: "Exploration & Activities", namn: "Unique Playlists Completed", har: 0, av: 2, enhet: "", kalla: "avvikelse", vikt: 1 },
    { id: "styles", grupp: "Exploration & Activities", namn: "Discovered Styles", har: 6, av: 70, enhet: "", kalla: "avläst", vikt: 1 },
    { id: "races", grupp: "Exploration & Activities", namn: "Unique Races Won", har: 2, av: 30, enhet: "", kalla: "avläst", vikt: 1 },
    { id: "racegold", grupp: "Exploration & Activities", namn: "Race Challenge Gold Medals", har: 0, av: 10, enhet: "", kalla: "avläst", vikt: 1 },
    { id: "shootgold", grupp: "Exploration & Activities", namn: "Shooting Range Gold Medals", har: 0, av: 42, enhet: "", kalla: "avläst", vikt: 1 },
    { id: "videogames", grupp: "Exploration & Activities", namn: "Video Games Played", har: 2, av: 4, enhet: "", kalla: "avläst", vikt: 1 },
    { id: "pool", grupp: "Exploration & Activities", namn: "Pool Opponents Defeated", har: 0, av: 5, enhet: "", kalla: "avvikelse", vikt: 1 },
    { id: "minigolf", grupp: "Exploration & Activities", namn: "Mini Golf Locations Played", har: 2, av: 2, enhet: "", kalla: "avläst", vikt: 1 },
    { id: "hoops", grupp: "Exploration & Activities", namn: "Basketball Hoops", har: 1, av: 90, enhet: "", kalla: "avvikelse", vikt: 1 },
    { id: "drones", grupp: "Exploration & Activities", namn: "Drone Time Trials Completed", har: 0, av: 42, enhet: "", kalla: "avläst", vikt: 1 },
    { id: "stunts", grupp: "Exploration & Activities", namn: "Stunts Completed", har: 3, av: 300, enhet: "", kalla: "avläst", vikt: 1 },
    { id: "challenges", grupp: "Exploration & Activities", namn: "Challenges Completed", har: 20, av: 70, enhet: "", kalla: "avläst", vikt: 1 },
    { id: "bret", grupp: "Exploration & Activities", namn: "Bret's Target Decks", har: 7, av: 15, enhet: "", kalla: "avläst", vikt: 1 },

    { id: "basemodels", grupp: "Discovery", namn: "Base Model Vehicles", har: 182, av: 200, enhet: "", kalla: "avvikelse", vikt: 1 },
    { id: "weapons", grupp: "Discovery", namn: "Standard Issue Weapons", har: 50, av: 50, enhet: "", kalla: "avläst", vikt: 1 },
    { id: "animals", grupp: "Discovery", namn: "Animals", har: 73, av: 100, enhet: "", kalla: "avläst", vikt: 1 }
  ],

  /* Siffror som inte räknas i 100 %-listan men används i kort och på kartan. */
  ovrigt: [
    { id: "standout", namn: "Standout Vehicles Found", har: 27, av: 279, kalla: "avvikelse", utanforListan: true },
    { id: "weaponvariants", namn: "Unique Weapon Variants Found", har: 18, av: 130, kalla: "avläst", utanforListan: true },
    { id: "watches", namn: "Luxury Watches", har: 4, av: 34, kalla: "avläst" },
    { id: "fishspecies", namn: "Fishing: Species Caught", har: 7, av: 35, kalla: "avläst" },
    { id: "wyman", namn: "Wyman's Cars", har: 0, av: 5, kalla: "avläst", notKort: "summan uträknad",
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
      text: "Inget valv är taget än.", karta: "bank" },
    { ref: "wyman", rubrik: "Wyman's Cars", varfor: "fordon",
      text: "Klassiker att bygga om åt Wyman. Ultimate Edition-belöning.", karta: "wyman" },
    { ref: "bret", rubrik: "Bret's Target Decks", varfor: "samlar",
      text: "Hör till jakten hos Bret.", karta: "hunting" },
    { ref: "animals", rubrik: "Animals", varfor: "samlar",
      text: "Spelet visar inga namn på djuren som saknas.", karta: "hunting" },
    { ref: "weaponvariants", rubrik: "Unique Weapon Variants", varfor: "samlar",
      text: "Unika varianter av vapen att hitta.", karta: "weapon" },
    { ref: "fishspecies", rubrik: "Fiske: Species Caught", varfor: "utmaning",
      text: "Varje ny art räknas.", karta: "fishing" },
    { ref: "cards", rubrik: "Collectible Cards", varfor: "samlar",
      text: "Inget set är komplett än. Kartan visar enskilda kort.", karta: "cards" },
    { ref: "watches", rubrik: "Luxury Watches", varfor: "samlar",
      text: "Räknas in i Discovered Styles.", karta: "klockor" }
  ],

  /* Garaget: Linus egna bilder och anteckningar. kort = frilagd bild i kortet, miljo = miljöbild i profilen (bild-ID LEO-xxxx i filnamnet, ur bildbanken 2026-12-08). Garaget går inte att läsa i pausmenyn. */
  garage: [
    { bild: "img/v01.jpg", kort: "img/bild/leo-0351.webp", miljo: "img/bild/leo-0352.jpg", namn: "Shafter S", typ: "Sportsedan", mods: "Matt orange, svart mönstrad huv, vinge", gtaTown: { namn: "Benefactor Schafter S", slug: "benefactor-schafter-s" } },
    { bild: "img/v02.jpg", kort: "img/bild/leo-0356.webp", miljo: "img/bild/leo-0355.jpg", bildFokus: "center 68%", namn: "Furia", typ: "Supersportbil", mods: "Svart med guld- och röd drakdekor, guldfälgar", gtaTown: { namn: "Piccia Furia", slug: "piccia-furia", not: "grundmodell, GTA Town har även varianter" } },
    { bild: "img/v03.jpg", kort: "img/bild/leo-0361.webp", miljo: "img/bild/leo-0341.jpg", namn: "'56 Slamvan", typ: "Klassisk pickup", mods: "Svart och lila med rosa flammor, kompressor", gtaTown: { namn: "'56 Vapid Slamvan", slug: "vapid-slamvan-56" } },
    { bild: "img/v04.jpg", kort: "img/bild/leo-0357.webp", miljo: "img/bild/leo-0358.jpg", namn: "Zombie Bobber", typ: "Motorcykel", mods: "Svart bobber med orange sadel", gtaTown: { namn: "Western Zombie Bobber", slug: "western-zombie-bobber", not: "grundmodell" } },
    { bild: "img/v05.jpg", kort: "img/bild/leo-0362.webp", miljo: "img/bild/leo-0342.jpg", namn: "'65 Buccaneer", typ: "Lowrider-cabriolet", mods: "Grön och guld med linjemönster, kompressor", gtaTown: { namn: "'65 Albany Buccaneer", slug: "albany-buccaneer-65" } },
    { bild: "img/v06.jpg", kort: "img/bild/leo-0354.webp", miljo: "img/bild/leo-0353.jpg", namn: "Raiden", typ: "Elsedan", mods: "Matt orange", gtaTown: { namn: "Coil Raiden", slug: "coil-raiden" } },
    { bild: "img/v07.jpg", kort: "img/bild/leo-0349.webp", miljo: "img/bild/leo-0350.jpg", namn: "Vitello", typ: "Supersportbil", mods: "Matt orange med stor vinge", gtaTown: { namn: "Pegassi Vitello", slug: "pegassi-vitello" } },
    { bild: "img/v08.jpg", kort: "img/bild/leo-0335.webp", miljo: "img/bild/leo-0336.jpg", namn: "'77 Phoenix", typ: "Muskelbil", mods: "Gul med flammor på huven, kompressor", gtaTown: { namn: "'77 Imponte Phoenix", slug: "imponte-phoenix-77" } },
    { bild: "img/v09.jpg", kort: "img/bild/leo-0337.webp", miljo: "img/bild/leo-0338.jpg", namn: "Sandking XT", typ: "Terrängpickup", mods: "Grönt och beige kamouflage, höjd, takräcke", gtaTown: { namn: "Vapid Sandking XT", slug: "vapid-sandking-xt" } },
    { bild: "img/v10.jpg", kort: "img/bild/leo-0340.webp", miljo: "img/bild/leo-0339.jpg", namn: "Contender", typ: "Terrängpickup", mods: "Grönt och beige kamouflage, höjd, traktordäck", gtaTown: { namn: "Karin Contender", slug: "karin-contender" }, marke: "Mest använda fordonet" },
    { bild: "img/v11.jpg", kort: "img/bild/leo-0359.webp", miljo: "img/bild/leo-0360.jpg", namn: "'67 Dominator Buggy", typ: "Terrängbyggd muskelbil", mods: "Grå med gul rand och nummer 6, gula fälgar", gtaTown: { namn: "'67 Vapid Dominator Buggy", slug: "vapid-dominator-buggy-67" } },
    { bild: "img/v12.jpg", kort: "img/bild/leo-0363.webp", miljo: "img/bild/leo-0334.jpg", namn: "'90 Elegy", typ: "Driftbil", mods: "Lila och rosa animedekor, vinge", gtaTown: { namn: "'90 Annis Elegy", slug: "annis-elegy-90" } },
    { bild: "img/v13.jpg", kort: "img/bild/leo-0345.webp", miljo: "img/bild/leo-0346.jpg", namn: "Tempesta", typ: "Supersportbil", mods: "Neongrön och svart racingdekor, vinge", gtaTown: { namn: "Pegassi Tempesta", slug: "pegassi-tempesta" } },
    { bild: "img/v14.jpg", kort: "img/bild/leo-0343.webp", miljo: "img/bild/leo-0344.jpg", namn: "'82 Ruiner", typ: "Sportkupé", mods: "Turkos med rosa fälgar och rosa rutor", gtaTown: { namn: "'82 Imponte Ruiner", slug: "imponte-ruiner-82" } },
    { bild: "img/v15.jpg", namn: "SFB 1000", typ: "Sportmotorcykel", mods: "Lila metallic", gtaTown: { namn: "Nagasaki SFB 1000", slug: "nagasaki-sfb-1000" } },
    { bild: "img/v16.jpg", kort: "img/bild/leo-0348.webp", miljo: "img/bild/leo-0347.jpg", namn: "Speedo", typ: "Skåpbil", mods: "Olivgrön", gtaTown: { namn: "Vapid Speedo", slug: "vapid-speedo" } }
  ],
  garageNot: "Märket \"Mest använda fordonet\" kommer från den äldre statistikrapporten, inte från avläsningsfilen.",

  /* Jaktlistan: fordon Linus letar efter. status: "ver" verifierat, "rep" spelarrapport, "rum" rykte, "unv" overifierat. */
  /* Jaktlistan. gtaTown = GTA Towns fordonskort (bild + fakta), slug kontrollerad på gtatown.com/garage/vehicles 2026-12-02.
     not = vad kortet visar om det inte är exakt samma fordon. null = finns inte på GTA Town.
     ogm = id på en skärmbild i Open GTA 6 Map (CC BY 4.0, vald av Linus 2026-12-08), hämtas live och kopieras inte in.
     ogmProfil = bilden visas också i profilen, där GTA Towns kort saknar bild. Utan bild visas en liten ikon. */
  jakt: {
    fordon: [
      { namn: "Karin Contender med gröna LED-whip lights", status: "unv", hittad: false, gtaTown: { namn: "Karin Contender", slug: "karin-contender", not: "grundmodellen, utan whip lights" } },
      { namn: "Vapid Caracara 4x4", status: "unv", hittad: false, gtaTown: { namn: "Vapid Caracara 4x4", slug: "vapid-caracara-4x4" } },
      { namn: "Smuggler-varianter", status: "unv", hittad: false, gtaTown: { namn: "Smuggler Caracara", slug: "smuggler-caracara", not: "en av varianterna" } },
      { namn: "Truth & Justice-varianter", status: "unv", hittad: false, gtaTown: { namn: "Truth & Justice Caracara", slug: "truth-justice-caracara", not: "en av varianterna" } },
      { namn: "Cultivator Sandking", status: "unv", hittad: false, gtaTown: { namn: "Cultivator Sandking", slug: "cultivator-sandking" } },
      { namn: "Vapid Marshall", status: "unv", hittad: false, gtaTown: { namn: "Vapid Marshall", slug: "vapid-marshall" } },
      { namn: "Marshall Driveshaft", status: "unv", hittad: false, gtaTown: { namn: "DriveShaft Marshall", slug: "driveshaft-marshall" } },
      { namn: "Marshall Beer Monster", status: "unv", hittad: false, gtaTown: { namn: "Beer Monster Marshall", slug: "beer-monster-marshall" } },
      { namn: "Marshall Venomous", status: "unv", hittad: false, ogm: "gta6-standout-vehicle-153", ogmProfil: true, gtaTown: { namn: "Venomous Marshall", slug: "venomous-marshall" } },
      { namn: "Western Searing Zombie Bobber", status: "unv", hittad: false, gtaTown: { namn: "Searing Zombie Bobber", slug: "searing-zombie-bobber" } },
      { namn: "Vanessa's Pfister Growler", status: "unv", hittad: false, gtaTown: { namn: "Vanessa's Growler", slug: "vanessas-growler" } },
      { namn: "Canis Kamacho", status: "unv", hittad: false, ogm: "gta6-vehicle-spawn-262", gtaTown: { namn: "Canis Kamacho", slug: "canis-kamacho" } },
      { namn: "Grotti Carbonizzare S", status: "unv", hittad: false, gtaTown: { namn: "Grotti Carbonizzare", slug: "grotti-carbonizzare", not: "grundmodellen, S-versionen finns inte som eget kort" } }
    ],
    flygplan: [
      { namn: "Mammoth Dodo", status: "unv", hittad: false, wiki: "Dodo", ogm: "gta6-vehicle-spawn-242", gtaTown: { namn: "Mammoth Dodo", slug: "mammoth-dodo" } },
      { namn: "Lapwing Mallard", status: "unv", hittad: false, wiki: "Mallard", gtaTown: { namn: "Lapwing Mallard", slug: "lapwing-mallard" } },
      { namn: "Lapwing Streamer 216-C", status: "unv", hittad: false, wiki: "Streamer216", gtaTown: { namn: "Lapwing Streamer 216-C", slug: "lapwing-streamer-216-c" } },
      { namn: "Buckingham Luxor", status: "unv", hittad: false, gtaTown: null },
      { namn: "Buckingham Shamal", status: "unv", hittad: false, wiki: "Shamal", gtaTown: { namn: "Buckingham Shamal", slug: "buckingham-shamal" } },
      { namn: "Buckingham Cellerica Shamal", status: "unv", hittad: false, ogm: "gta6-standout-vehicle-197", ogmProfil: true, gtaTown: { namn: "Cellerica Shamal", slug: "cellerica-shamal" } },
      { namn: "Lapwing Nimbus", status: "unv", hittad: false, wiki: "Nimbus", gtaTown: { namn: "Lapwing Nimbus", slug: "lapwing-nimbus" } },
      { namn: "P-996 Lazer", status: "unv", hittad: false, wiki: "P-996 LAZER", gtaTown: { namn: "Hauners P-996 LAZER", slug: "hauners-p-996-lazer" } }
    ]
  },

  /* GTA Towns inbäddade fordonskort. Källänken ska alltid synas under kortet. */
  gtaTown: {
    kort: "https://gtatown.com/embed/w/vehicle/",
    sida: "https://gtatown.com/garage/vehicles/"
  },

  /* Kartans flikar. kind/typ = fält i Open GTA 6 Maps locations.json. ref = spelets siffra som visas bredvid räknaren. */
  kartflikar: [
    { lank: "vehicle", gtatown: "standout-cars", namn: "Custom-bilar", kind: "vehicle", typ: "Standout vehicle", ref: "standout",
      skillnad: "Källan har fler punkter än spelet räknar. Varför framgår inte av källan." },
    { lank: "klockor", gtatown: "watches", namn: "Klockor", kind: "watch", typ: "Luxury Watch", ref: "watches",
      skillnad: "Källan har fler punkter än spelet räknar. Varför framgår inte av källan.",
      // En nål per klocka i spelet (Linus 2026-12-17). id = nålen som visas, alt = källans andra nålar för samma klocka
      // (dubbletter, felplacerad nål, andra platser för en slumphändelse). Namn: spelarrapporter (KeenGamer 2026-12-08, GTA Town),
      // se docs/klockor.md. Journalens poster för alla id behålls.
      grupper: [
        { id: "luxury-watch-011", namn: "Novak Laurent Alcázar", alt: ["luxury-watch-038"] },
        { id: "luxury-watch-007", namn: "B&G Ark Royal Quantum", alt: ["luxury-watch-035", "luxury-watch-028", "luxury-watch-047", "luxury-watch-014", "luxury-watch-050"] },
        { id: "luxury-watch-023", namn: "B&G Ark Royal Quantum" },
        { id: "luxury-watch-021", namn: "Crowex Octane \"Elite\"" },
        { id: "luxury-watch-016", namn: "B&G Ark Royal Ashore Chrono" },
        { id: "luxury-watch-009", namn: "Novak Laurent Argonaut" },
        { id: "luxury-watch-027", namn: "Crowex Ambassador" },
        { id: "luxury-watch-002", namn: "B&G Ark Royal Ashore", alt: ["luxury-watch-044"] },
        { id: "luxury-watch-036", namn: "B&G Ark Royal Ashore", alt: ["luxury-watch-015"] },
        { id: "luxury-watch-006", namn: "Crowex Octane \"Orca\"" },
        { id: "luxury-watch-003", namn: "B&G Ark Royal Ashore" },
        { id: "luxury-watch-004", namn: "Crowex Ambassador \"Sprunk\"" },
        { id: "luxury-watch-042", namn: "Novak Laurent Haute Grandeur" },
        { id: "luxury-watch-024", namn: "B&G Ark Royal Quantum" },
        { id: "luxury-watch-010", namn: "Crowex Octane \"Kaleidoscope\"" },
        { id: "luxury-watch-012", namn: "B&G Ark Royal Ashore Chrono" },
        { id: "luxury-watch-013", namn: "Crowex Ambassador" },
        { id: "luxury-watch-001", namn: "Novak Laurent Argonaut" },
        { id: "luxury-watch-043", namn: "B&G Ark Royal Ashore Chrono", alt: ["luxury-watch-030", "luxury-watch-045", "luxury-watch-048", "luxury-watch-049"] },
        { id: "luxury-watch-017", namn: "Crowex Submerge \"Ratface\"" },
        { id: "luxury-watch-034", namn: "Novak Laurent Haute Grandeur" },
        { id: "luxury-watch-046", namn: "Novak Laurent Haute Grandeur" },
        { id: "luxury-watch-022", namn: "Crowex Ambassador" },
        { id: "luxury-watch-008", namn: "Crowex Ambassador \"Breakfast\"" },
        { id: "luxury-watch-025", namn: "Novak Laurent Argonaut" },
        { id: "luxury-watch-029", namn: "Crowex Ambassador" },
        { id: "luxury-watch-020", namn: "Novak Laurent Haute Grandeur" },
        { id: "luxury-watch-041", namn: "B&G Ark Royal Ashore" },
        { id: "luxury-watch-039", namn: "Crowex Submerge" },
        { id: "luxury-watch-019", namn: "Crowex Octane \"Midas\"" },
        { id: "luxury-watch-033", namn: "Crowex Octane \"Plutus\"" },
        { id: "luxury-watch-031", namn: "B&G Ark Royal Ashore" },
        { id: "luxury-watch-032", namn: "Novak Laurent Argonaut" },
        { id: "luxury-watch-040", namn: "B&G Ark Royal Ashore" }
      ] },
    { lank: "cards", gtatown: "cards", namn: "Cards", kind: "card", typ: null, ref: "cards",
      skillnad: "Spelet räknar set, kartan visar enskilda kort." },
    { lank: "meditation", namn: "Meditation Spots", kind: "meditation", typ: null, ref: "meditation",
      skillnad: "Källan har färre platser än spelet räknar. Den är inte komplett." },
    { lank: "underwater", gtatown: "underwater-finds", namn: "Underwater", kind: "underwater", typ: null, ref: "underwater",
      skillnad: "Källan har inga punkter i kategorin än." },
    { lank: "hunting", gtatown: "hunting", namn: "Djur", kind: "hunting", typ: null, ref: "animals",
      skillnad: "Källan visar jaktplatser och unika djur, spelet räknar alla arter. Bret's target decks saknas i källan än." },
    { lank: "treasure", gtatown: "treasure", namn: "Skattvrak", kind: "treasure", typ: null, ref: "wrecksales", grupperaPerVrak: true,
      skillnad: "Kartan visar en punkt per vrak. Spelets siffra är sålda fynd från de två vrak som har osålt." },
    { lank: "bank", namn: "Banker", kind: "bank", typ: null, ref: "vaults",
      skillnad: "Källan visar banker och ATM, spelet räknar valv." },
    { lank: "fishing", gtatown: "fishing", namn: "Fiske", kind: "fishing", typ: null, ref: "fishspecies",
      skillnad: "Källan visar fiskeplatser, spelet räknar fångade arter." },
    { lank: "wyman", gtatown: "wyman-parts", namn: "Wyman Car", kind: "other", typ: "Wyman Car", ref: "wyman",
      skillnad: "Källan visar delarna till bilarna, flera per bil. Spelet räknar färdiga bilar." },
    { lank: "weapon", gtatown: "unique-weapons", namn: "Vapen", kind: "weapon", typ: "Unique Weapon", ref: "weaponvariants",
      skillnad: "Källan har färre punkter än spelet räknar. Den är inte komplett." },
    /* Fler kategorier från Open GTA 6 Map (2026-12-02). Saknar skillnad = standardtexten om fler eller färre punkter. */
    { lank: "flamingo", namn: "Cocaine Flamingos", kind: "flamingo", typ: null, ref: "flamingos" },
    { lank: "hoop", namn: "Basketball Hoops", kind: "hoop", typ: null, ref: "hoops" },
    { lank: "waink", namn: "WAiNK", kind: "waink", typ: null, ref: "waink" },
    { lank: "magazine", namn: "Magazines, Books & Comics", kind: "magazine", typ: null, ref: "magazines" },
    { lank: "gang", namn: "Gang Operations", kind: "gang", typ: null, ref: "gang" },
    { lank: "smash", namn: "Smash 'n' Grabs", kind: "smash", typ: null, ref: "smash" },
    { lank: "payday", namn: "Payday Loans", kind: "payday", typ: null, ref: "payday" },
    { lank: "store", namn: "Stick Ups", kind: "store", typ: null, ref: "stickups",
      skillnad: "Källan visar butiker som går att råna. Spelet räknar fullständigt klara rån." },
    { lank: "race", namn: "Races", kind: "race", typ: null, ref: "races" },
    { lank: "drone", namn: "Drone Time Trials", kind: "drone", typ: null, ref: "drones" },
    { lank: "range", namn: "Shooting Ranges", kind: "range", typ: null, ref: "shootgold",
      skillnad: "Källan visar skjutbanorna. Spelet räknar guldmedaljer i utmaningarna." },
    { lank: "stunt", namn: "Stunt Jumps", kind: "stunt", typ: null, ref: "stunts",
      skillnad: "Källan visar stunthopp. Spelets 300 gäller fyra stunttyper tillsammans." },
    { lank: "playlist", namn: "Unique Playlists", kind: "playlist", typ: null, ref: "playlists",
      skillnad: "Källan visar platser för spellistorna. Spelet räknar fullföljda spellistor." },
    { lank: "arcade", namn: "Arkad, biljard, minigolf", kind: "arcade", typ: null, ref: "videogames",
      skillnad: "Källan samlar arkadspel, biljard och minigolf. Siffran är Video Games Played." }
  ]
};
