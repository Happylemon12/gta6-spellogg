/* Fordonstyp per modell, för kartans fordon (Custom-bilar och Wyman Car).
   Källa: GTA Wiki, sidan "Vehicles in GTA VI/table" (gta.wiki, revision 2332237, läst 2026-12-02), CC BY-NC-SA 3.0.
   Det är wikins egen gruppering av GTA VI-fordon, inte spelets klasser i Progress > Vehicles. Märks "enligt GTA Wiki" på sidan.
   modeller = wikins namn (årtal i parentes tas bort vid jämförelsen). familjer = modellfamiljer och allmänna ord där
   alla wikins modeller i familjen har samma grupp. Riata finns i två grupper och matchas inte. */
window.FORDONSTYP = {
  kalla: { namn: "GTA Wiki", url: "https://gta.wiki/w/Vehicles_in_GTA_VI", licens: "CC BY-NC-SA 3.0", last: "2026-12-02" },
  grupper: [
    {
      "wiki": "Sports & supercars",
      "namn": "Sportbil",
      "ikon": "f-gauge",
      "modeller": [
        "Kit Car",
        "Lasso (1990)",
        "Mamba GT (1964)",
        "Schutzen",
        "Vitello",
        "8F Drafter",
        "APOC",
        "Banshee",
        "Carbonizzare",
        "Cheetah (1995)",
        "Comet (1988)",
        "Comet S2",
        "Coquette",
        "Coquette (1964)",
        "Coquette D10",
        "Elegy (1990)",
        "Emerus",
        "FR36",
        "Furia",
        "Growler",
        "Infernus (1996)",
        "Itali RSX",
        "Paragon",
        "Tempesta",
        "Thrax",
        "Vectre",
        "Zorrusso"
      ],
      "familjer": [
        "RSX"
      ]
    },
    {
      "wiki": "Muscle & personal luxury cars",
      "namn": "Muskelbil",
      "ikon": "f-flame",
      "modeller": [
        "Arcturus (1993)",
        "Devanity (1959)",
        "Dominator (1965)",
        "Dominator Buggy",
        "Ganado (1970)",
        "Transgressor (1967)",
        "Buccaneer (1965)",
        "Chino (1965)",
        "Deviant (1972)",
        "Dominator",
        "Dominator ASP",
        "Dominator GT",
        "Gauntlet Custom (1969)",
        "Gauntlet Hellfire",
        "Hermes (1950)",
        "Hustler (1932)",
        "Manana (1977)",
        "Phoenix (1977)",
        "Picador (1972)",
        "Ruiner (1982)",
        "Stallion (1968)",
        "Tulip (1972)",
        "Tulip M-100 (1978)",
        "Vamos (1974)",
        "Vigero ZX Convertible"
      ],
      "familjer": [
        "Gauntlet",
        "Vigero"
      ]
    },
    {
      "wiki": "Compacts & hatchbacks",
      "namn": "Kompaktbil",
      "ikon": "f-car-front",
      "modeller": [
        "Akane",
        "Sungrazer (1961)",
        "Blista (1985)",
        "Cypher",
        "Futo (1985)",
        "Penumbra",
        "Penumbra FF (1997)",
        "Sentinel (1985)",
        "Sugoi",
        "Tailgater S"
      ],
      "familjer": []
    },
    {
      "wiki": "Sedans & station wagons",
      "namn": "Sedan",
      "ikon": "f-car",
      "modeller": [
        "Animus",
        "Bogan",
        "Chavos XS",
        "Greta",
        "Grouse (1992)",
        "Impaler (2020)",
        "Lowline",
        "Parkland (1971)",
        "PMP 700",
        "Schafter S",
        "Stanier (1955)",
        "Stanier G2",
        "Transient",
        "Woodland (1985)",
        "Asterope GZ",
        "Buffalo (2007)",
        "Buffalo (2019)",
        "Emperor (1985)",
        "Feroci (1998)",
        "Impaler (1980)",
        "Impaler SZ (1995)",
        "Intruder",
        "Jugular",
        "Neon",
        "Primo",
        "Raiden",
        "Schafter V12",
        "Stanier (1998)",
        "Sultan",
        "V-STR",
        "Windsor Drop"
      ],
      "familjer": [
        "Windsor",
        "Schafter",
        "Chavos"
      ]
    },
    {
      "wiki": "SUVs",
      "namn": "SUV",
      "ikon": "f-car-taxi-front",
      "modeller": [
        "Allander",
        "Montagne",
        "Montagne XL",
        "Riata (1970)",
        "Gresley XT",
        "Aleutian",
        "Astron",
        "Baller (second generation)",
        "Baller ST-D",
        "Cavalcade XL",
        "Dorado",
        "Dubsta",
        "Granger",
        "Granger 3600LX",
        "Hellion (1995)",
        "Jubilee",
        "Landstalker XL",
        "Marshall",
        "Mesa",
        "Rebla GTS",
        "Toros",
        "XLS"
      ],
      "familjer": [
        "Cavalcade"
      ]
    },
    {
      "wiki": "Pickup trucks & off-road",
      "namn": "Pickup / terräng",
      "ikon": "f-mountain",
      "modeller": [
        "Bison 900 (1995)",
        "Bison 1800",
        "Bison 3800",
        "Blast",
        "Bobcat 500 (1955)",
        "Crawler (1982)",
        "Golfer (1932)",
        "Montagne Pickup",
        "Reclaimer",
        "Reclaimer (1970)",
        "Sandking XT",
        "Swamp Blaster",
        "Bandito (1977)",
        "Bison",
        "Bobcat XL (1984)",
        "Caddy",
        "Caddy (1982)",
        "Caracara 4x4",
        "Contender",
        "Injection (1973)",
        "Kamacho",
        "Outlaw",
        "Patriot (1992)",
        "Rancher (1986)",
        "Rebel (1984)",
        "Riata",
        "Sandking XL",
        "Slamvan (1956)",
        "Street Blazer",
        "Verus",
        "Walton (1981)",
        "Wastelander",
        "Yosemite (1967)",
        "Yosemite 1500"
      ],
      "familjer": [
        "Caracara",
        "Sandking",
        "Bobcat"
      ]
    },
    {
      "wiki": "Vans",
      "namn": "Skåpbil",
      "ikon": "f-bus",
      "modeller": [
        "Moocher (1983)",
        "Shifter",
        "Shuttle",
        "Sojourn",
        "Spritz",
        "Trotter (1995)",
        "Youga XL (1979)",
        "Burrito (1998)",
        "Journey (1978)",
        "Rumpo",
        "Speedo",
        "Taco Van",
        "Vivanite",
        "Youga (1974)"
      ],
      "familjer": []
    },
    {
      "wiki": "Trucks",
      "namn": "Lastbil",
      "ikon": "f-truck",
      "modeller": [
        "D7700",
        "Guardian TX2",
        "Iota",
        "MB2-10",
        "Benson (1997)",
        "Biff",
        "Boxville",
        "Hauler",
        "Mule",
        "Packer",
        "Phantom Custom (1981)",
        "Stockade (1999)",
        "Yankee (1980)"
      ],
      "familjer": [
        "Phantom",
        "Truck"
      ]
    },
    {
      "wiki": "Industrial, construction & public service",
      "namn": "Arbetsfordon",
      "ikon": "f-construction",
      "modeller": [
        "B3000 Excavator",
        "CR5013",
        "Furrow TC2350",
        "TH42 Telehandler",
        "Airport Bus",
        "Airtug",
        "Bulldozer",
        "Bus",
        "Dashound",
        "Dump",
        "Fieldmaster (1999)",
        "Lifta",
        "Rental Bus",
        "Ripley"
      ],
      "familjer": []
    },
    {
      "wiki": "Emergency, rescue & government",
      "namn": "Utryckning",
      "ikon": "f-siren",
      "modeller": [
        "Brigade",
        "Garda",
        "Pumper",
        "Ridgway",
        "Ambulance",
        "APC",
        "Enforcer Coquette D10",
        "Gauntlet Interceptor",
        "Police Riot",
        "Rhino Tank"
      ],
      "familjer": []
    },
    {
      "wiki": "Motorcycles",
      "namn": "Motorcykel",
      "ikon": "stunt",
      "modeller": [
        "Alvino V1",
        "Aphid",
        "Nimbe",
        "Ragno",
        "SFB 1000",
        "Avarus",
        "Carbon RS",
        "Cliffhanger (1972)",
        "Double T",
        "Enduro (1972)",
        "Esskey",
        "FCR 1000",
        "Lectro",
        "Manchez",
        "Nightblade",
        "Sanchez",
        "Sovereign 107",
        "Zombie Bobber"
      ],
      "familjer": [
        "Sovereign",
        "Alvino"
      ]
    },
    {
      "wiki": "Bicycles & mobility devices",
      "namn": "Cykel",
      "ikon": "f-bike",
      "modeller": [
        "Boomazoom",
        "Crusher",
        "Erode",
        "Fan-E",
        "LomBike",
        "Aerobike",
        "BMX",
        "Cruiser",
        "Scorcher"
      ],
      "familjer": [
        "Bicycle"
      ]
    },
    {
      "wiki": "Boats",
      "namn": "Båt",
      "ikon": "f-sailboat",
      "modeller": [
        "500",
        "700 GT",
        "Airboat 09",
        "Azure",
        "CB69",
        "Clarion",
        "Cretacean",
        "Dibnah",
        "Flatdeck",
        "Fortune",
        "Hemming",
        "Kayak",
        "L20S",
        "L35P",
        "Nepa",
        "Pontoon",
        "Rhode",
        "S23 CCS",
        "Seacab",
        "Sea Enchantress",
        "Sedna",
        "Shasa",
        "Tao",
        "Torlan",
        "Yakuruna",
        "Como",
        "Hydroblast",
        "Marquis",
        "Squalo"
      ],
      "familjer": [
        "Airboat",
        "Speedboat"
      ]
    },
    {
      "wiki": "Airplanes & airships",
      "namn": "Flygplan",
      "ikon": "f-plane",
      "modeller": [
        "015A",
        "020",
        "300-H",
        "Dodo",
        "Duster",
        "Mallard",
        "Mammatus",
        "Nimbus",
        "P-996 LAZER",
        "Shamal",
        "Streamer216"
      ],
      "familjer": [
        "Fighter Jet",
        "Fighter Jets",
        "Seaplane"
      ]
    },
    {
      "wiki": "Helicopters",
      "namn": "Helikopter",
      "ikon": "f-fan",
      "modeller": [
        "Crake",
        "Buzzard",
        "Cargobob",
        "Maverick",
        "Sea Sparrow",
        "SuperVolito",
        "Swift",
        "Valkyrie",
        "Volatus"
      ],
      "familjer": [
        "Helicopter"
      ]
    }
  ]
};
