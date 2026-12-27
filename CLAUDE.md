# GTA Spellogg

Linus personliga GTA 6-sida (PS5, Ultimate Edition). Statisk sida på GitHub Pages:
https://happylemon12.github.io/gta6-spellogg/ (repo Happylemon12/gta6-spellogg, publiceras från main).

## Regler

- VIKTIGAST (Linus 2026-12-03): INGEN ONÖDIG TEXT någonstans. Bara rubriker, siffror, ikoner och färg. Inga förklarande stycken, noter eller källrader.
  Ändra aldrig kortens utseende eller färger (fordonskort, kartans inforuta, sällsynthetsfärger) utan att fråga Linus först.
- Svensk text, men engelska originalnamn från spelet (Meditation Spots, Standout Vehicles, Karin Contender).
- Inga spoilers från storyn.
- Spelets siffror är avläsningar och ändras bara i data/spellogg.js när Linus skickar en ny avläsning. Inga +/- knappar eller formulär för dem.
  - Det enda som går att ändra på sidan är kartjournalen: punkter märks hittad / ej hittad / okänd (okänd är inte samma sak som ej hittad).
    En kartbock ändrar aldrig spelets siffror. Sökfält på kartan, filväljaren för backup och valet av kategori att nollställa är tillåtna.
  - Godkänt av Linus 2026-12-03: sök, egna anteckningar och egna kartnålar (sparas lokalt, ingår i backupen). De ändrar aldrig spelets siffror.
- Kartan: 2D-kartan (Leaflet, kartbitarna i repot) ska alltid fungera, även som fil utan server. En framtida 3D-karta får kräva nätverk
  eller en server, men får aldrig ersätta eller bryta 2D-kartan.
- Statistiken sparas som versioner med datum i data/spellogg.js (versioner, baslinje). Visa senaste värdet, märk värden som bara finns i en äldre version ("senast avläst i morse"), och skriv aldrig att något är oförändrat utan att sidan har jämfört.
- Håll isär tre sorters framsteg: spelets 100 %-krav, hela katalogen och egna bockar på kartan.
- Hitta aldrig på platser, fordonsnamn, siffror eller länkar. Märk varje värde som avläst (från spelet), slutsats eller avvikelse.
- Blanda inte ihop GTA 5, GTA Online och GTA 6.
- Mobil först: ingen sidledsscroll på 390, 768, 1280 eller 1920 px. Minimalt med text.
- Stil "B Kontrollcenter" (vald 2026-12-02): blåsvart botten, turkos accent (--acc), rosa bara som markering, sidomeny på datorn och
  bottenmeny på mobilen. På Karta-fliken (dator/surfplatta) fyller kartan ytan: smal toppmeny, en flytande panel till vänster
  (startar på "Kartlager": en rad per kategori med kryssruta, ikon och antal, allt avbockat från början; flera lager kan vara på samtidigt
  och valet sparas i gta6-spellogg-kartlager-v1. Pilen går in i kategorins lista med sök; panelen kan fällas undan), räknare och knappar flytande till höger. Typsnitt Barlow Semi Condensed (rubriker) och Inter (text) från Google Fonts.

## Struktur

- Fem flikar (version 2.6.0, LEONIDA): Översikt (#oversikt), 100 % (#hundra?krav=id), Karta (#karta?lager=id), Fordon (#fordon?modell=slug),
  Mer (#mer?del=eko|stat|inst). Gamla adresser fungerar: #gor/#logg → Översikt, #framsteg → 100 %, #garage → Fordon.
- 100 %: de 35 kraven i kategorier med vikt. Vikterna (summa 100) kommer från guider och ger 71,4992 % mot spelets 71,5 %; märks som slutsats.
- Mer › Inställningar: backup (spara, läs in med förhandsvisning) och nollställning av en kartkategori. Logiken ligger i karta.js (KARTA.sparaBackup, lasBackup, nollstall).
- data/spellogg.js: all statistik i window.SPELLOGG. Enda stället siffror får stå.
- Kartan på mobilen (Linus 2026-12-03): i viloläget bara kartan, nålarna och en frostad flärp på vänster kant. Ingen bottenlista,
  ingen sökruta, räknare eller flytande knappar över kartan. Panelen glider in från vänster (tryck på flärpen eller kort drag inåt),
  stängs med tryck på kartan, stängknappen eller drag tillbaka. Flärpen sitter en tredjedel ner från kartans överkant (Linus 2026-12-04). Där finns räknare, jaktrunda, hela Leonida, vibration, lager, sök och lista.
- Jaktrunda (js/karta.js): mål Klockor eller Meditation Spots, område = distrikt ur districts.json (närmaste om punkten ligger utanför)
  eller kartans vy. Numrerade stopp, närmaste granne från kartans mitt (ingen vägnavigering). Sparas i gta6-spellogg-jaktrunda-v1
  ({ schema_version 1, mal, omrade, paus, stopp: [{ id, s: kvar|klar|hoppad }] }). Klart = punkten blir Hittad i journalen; hoppa över och paus
  rör inte journalen. Punkterna är spelarrapporter (Open GTA 6 Map) och märks med "?" tills de är markerade.
- Vibration (navigator.vibrate, bara Android): kort puls 40 ms (12 ms kändes inte på Linus Samsung) när panelen öppnas, ett lager slås av/på,
  ett läge väljs i inforutan, ett stopp blir klart, långtryck på en nål och som provpuls när vibrationen slås på. Dubbelpuls när rundan är färdig,
  två längre pulser när något inte gick att spara (Linus 2026-12-04). Aldrig vid skroll, panorering, zoom eller vanliga tryck.
  Av/på i panelen, gta6-spellogg-vibration-v1 ("0" = av).
- Mina nålar (js/egna.js, Linus valde 2026-12-04 "egen rad överst i kartpanelen"): egna kartnålar i gta6-spellogg-egna-v1
  ({ schema_version 1, nalar: [{ id "egen:<...>", namn ≤40, ikon (8 egna symboler), x, y, note ≤300, skapad, andrad }] }). Aldrig i journalen,
  ändrar aldrig spelets siffror. Skapas med långtryck på kartan (högerklick på datorn) → ruta med namn, symbol, anteckning.
  Ett tryck på nålen öppnar bara inforutan; ändra, flytta (dra nålen) och radera (Ångra i 6 s) med knapparna i rutan.
  Lagret på/av i gta6-spellogg-egna-lager-v1 ("0" = av, på från början). Backupen får fältet egna_nalar; en backup utan fältet rör inte nålarna.
  En trasig sparning skrivs aldrig över; vid inläsning sparas den råa texten först i gta6-spellogg-egna-v1-trasig.
  Varje egen nål har en liten stjärna i hörnet (Linus 2026-12-04) utöver den valda symbolen.
- Kategorisymboler: js/symboler.js, egna ritningar (GTA6MAP.IO bara som stilreferens). Används i lagerlistan, rundan och statistikens
  brickor (där de ersätter de tidigare fotona). Alla brickor i statistiken är runda. Kartans nålar använder fortfarande js/ikoner.js.
  Stil A (fylld bricka) gäller; Linus godkände testkartan som den är 2026-12-04. docs/ikonval.html visar A och B.
- js/journal.js: kartans journal (localStorage-nyckel gta6-spellogg-journal-v1, schema_version 1). Flyttar gamla
  gta6-spellogg-bockar-v1/-v2 en gång, raderar eller skriver aldrig över dem, och sparar deras råa innehåll i journal.legacy.
  Vrak-id (vrak:<nyckel>) är egna poster. Backup läses med förhandsvisning och val, aldrig tyst överskrivning.
  Ett tryck på en kartpunkt öppnar bara inforutan; läget ändras bara med knapparna i rutan.
- Appen (Linus 2026-12-04): manifest.webmanifest (namn LEONIDA, standalone, start ./#oversikt, scope ./) och sw.js gör sidan installerbar
  på Samsung/Chrome. Ikonerna i img/app/ är Linus egna (flamingo-klistermärket, valt 2026-12-06), inga Rockstar-bilder: favicon.ico och favicon-16/-32 är småvarianten med flamingons huvud, apple-touch-icon (180, blå botten i hörnen) och ikon-192/-512 är hela motivet. I manifestet bara purpose "any": motivet har rundade hörn och passar inte som maskable. sw.js: sidans filer nätet först med sparad kopia
  offline, kartbitar i repot och cdnjs/Google Fonts sparad kopia först (högst 4000 bitar), Open GTA 6 Maps data nätet först. Opaka svar och GTA Towns
  kort sparas inte. Service workern kommer inte åt localStorage och rör aldrig journal, bockar eller egna nålar. Registreras bara över http(s);
  som fil körs sidan som förut. Höj VERSION i sw.js när SKAL_FILER ändras.
- img/v01–v16.jpg: Linus egna bilder på hans 16 fordon (från hans statistikrapport).
- Bilddesignen (Linus godkände före/efter vid 390 px 2026-12-08, justerad samma dag): css/bilder.css och img/bild/leo-xxxx (nedskalade webbkopior ur Linus bildbank, bild-ID i filnamnet; originalen ändras inte).
  Kartan rörs inte. Översikt: Mina planer visar Brian vid kartbordet (LEO-0013) och Road to 100 % hela bilden med Jason och Lucia (LEO-0003). 100 %: Cal på flamingon i turkos pool med ringen till vänster (LEO-0156), valvscenen i öppnade Vaults Hit (LEO-0319).
  Mer: Raúl (LEO-0123) i sidans rubrik, Speltid med runda porträtt Jason (LEO-0224) och Lucia (LEO-0223). Fordon: Vapid Buggy i lera bakom rubriken (LEO-0108),
  garage.kort = frilagd bild med hela fordonet i kortet, garage.miljo = miljöbilden i profilen (SFB 1000 har bara sitt foto).
  Runda ikoner (34 px) före raderna i Mer › Pengar: pil upp/ner, procent, kartvyns tre ikoner och en symbol per utgiftskategori.
- Inga byggsteg och ingen npm. Bibliotek (Leaflet) från cdnjs med exakt version.
- Sidan ska fungera när index.html öppnas direkt som fil.

## Källor och licenser

- Statistik: C:\Users\linus\Desktop\GTA6-avlasning-komplett-2026-12-01.txt (avläst i spelet 2026-12-01). Nyare avläsningar ersätter den.
- Kartpunkter, natt/dag-underlag och husformer: Open GTA 6 Map, https://github.com/fbritoferreira/gta6, CC BY 4.0. Hämtas från https://gta6.fbritoferreira.com/ vid körning, kopieras inte in.
  Källan flyttade dit i december 2026. Den gamla adressen (fbritoferreira.github.io/gta6) omdirigerar utan CORS och går inte att hämta från. Adressen står i js/karta.js, js/app.js och sw.js.
- Standardunderlag (vald av Linus 2026-12-02): GTADB day (GTA VI Map Tiles, gtadb.org, CC BY 4.0), kopierat med git till tiles/gtadb-day
  (maps/tiles/6/day, commit 494b1e2, JPEG, nivå 0–6, hämtas aldrig live). Bygger troligen på Rockstars spelkarta (GTADB skapar den med --official);
  Linus har valt att använda den ändå. Kartan går till zoom 7. GTADB:s 3D-kartor används inte.
- Alternativt underlag: Yanis GTA VI Community Map v18 (via gtadb.org), CC BY 4.0, i tiles/yanis18. Stannar på zoom 6 (bitarna slutar på nivå 5). Natt och dag går till zoom 7.
  Husformerna visas bara på natt- och dagunderlaget (Open GTA 6 Map); på GTADB och Yanis är både lagret och valet dolda.
- Linus vill inte ha källtext på sidan (2026-12-03): källor visas som en liten ikon som går att trycka på, aldrig som löptext.
  INGEN ONÖDIG TEXT (Linus 2026-12-03, sagt flera gånger): inga förklarande stycken, noter, "enligt källan", "(beräknat)" eller bildtexter.
  Bara rubrik, siffror, ikoner och färg. Kartans källrad visas inte på kartan; källorna står under info-ikonen i sidfoten.
- Infokortets bild: Open GTA 6 Maps skärmbild för punkten (fältet screenshot), hämtas live från deras sida, utan bildtext (källan står under info-ikonen).
  Saknas bilden visas ingen. Troligen spelbilder, som kartunderlaget.
- Klockor på kartan: Open GTA 6 Map har 45 punkter (luxury-watch-001–050, 005, 015, 018, 026 och 037 saknas; kontrollerat 2026-12-27). Källan bytte kind från other till watch 2026-12; kartan matchar därför på typ (Luxury Watch), inte kind. Spelet: 4 / 34 (avläst).
  Siffran 36 i äldre statusfiler var ett äldre utdrag av källan.
  En nål per klocka (Linus 2026-12-17): `grupper` på Klockor i data/spellogg.js kopplar spelets 34 klockor till källans 45 nålar (rätt namn, dubbletter och
  felplacerade nålar som `alt`, t.ex. 038 → 011 Alcázar). Nålen visar Hittad/Ej hittad från vilket av klockans id som helst; Okänd rensar hela klockan.
  Journalen behåller alla id. Underlag: docs/klockor.md. Kartans antal och spelets antal är två olika mått och visas var för sig.
- Statusfil för alla AI-assistenter: docs/PROJECT_STATUS.md (läs först).
- Markörernas kategoriikoner: Lucide (ISC, img/ikoner/LICENSE), via Open GTA 6 Maps urval, som text i js/ikoner.js.
- Fordonstyp (Sportbil, Muskelbil, SUV ...) på kartans fordon: data/fordonstyp.js, GTA Wikis gruppering i "Vehicles in GTA VI/table"
  (gta.wiki, CC BY-NC-SA 3.0, läst 2026-12-02), matchad mot fordonets namn. Det är wikins grupper, inte spelets klasser; märks "GTA Wiki".
  Fordon som inte matchar får ingen typ. Ikoner per typ från Lucide (ISC).
- Kartans fordon visar "N platser": hur många fordonspunkter i Open GTA 6 Map som har samma modell, räknat när datan hämtas.
  Färgen på nål, listring och bricka följer antalet (Linus ville ha tillbaka färgerna 2026-12-03): 1 plats rosa, 2–3 guld, fler neutral.
  Bara färg och antal, aldrig orden Mycket ovanlig / Ovanlig / Vanlig: spelet har ingen sådan rankning. Omatchade och bara familj får inget antal.
- Fordonsbilder (Linus 2026-12-08): ingen tom bildruta någonstans. Saknas bild visas en liten rund ikon, bara som tillfällig lösning. Jaktlistans poster kan ha kort, miljo och bild som garaget,
  och ogm = id på en skärmbild i Open GTA 6 Map (hämtas live, kopieras inte in; ogmProfil = visas också i profilen). Bilden ska visa exakt rätt variant. En bild som inte går att hämta byts mot nästa
  (kort → foto → live-bild → ikon). GTA Towns ram, i profilen och i kartans inforuta, är dold tills kortet har svarat med sin höjd (gtatown:size); på kartan högst 340 px.
  Källor i profilen är ikoner som går att trycka på (GTA Town, Open GTA 6 Map, GTA Wiki), aldrig text.
  Så får ett fordon på jaktlistan bild senare, utan kodändring: lägg kort (frilagd, img/bild/leo-xxxx.webp) och miljo (img/bild/leo-xxxx.jpg) på posten i data/spellogg.js, precis som i garaget, och ta bort ogm om posten har det.
  Bara kort ger bild i listan och ikon i profilen; bara bild (ett foto) visas på båda ställena. Kontrollerat med en testfil 2026-12-08.
- Fordonskort: GTA Towns widget, iframe https://gtatown.com/embed/w/vehicle/<slug>. I garaget och på jaktlistan laddas det direkt när ett fordon öppnas (Linus 2026-12-03); på kartan först när han trycker. Krav: GTA Towns källänk ska synas.
  På kartans fordon: knappen "Visa bilkort med bild" i inforutan. Adressnamnen står i data/gtatown-fordon.js (ur GTA Towns öppna sitemap, läst 2026-12-02);
  bara exakta namnträffar får knappen. Bilden kommer från GTA Towns widget, aldrig kopierad.
- GTA Towns offentliga datafiler kräver ingen licensnyckel (CRAFT 05-studien 2026-12-03). Beslut 2026-12-03: de får hämtas vid körning
  om licensen tillåter det, med källan som en liten ikon (aldrig texten "Data: GTA Town") och uppdatering minst var 30:e dag. Datafilerna sprids aldrig vidare:
  inga kopior i repot. Lägg aldrig in nycklar i repot. Deras samlarobjekt och platser licensieras inte och används inte.
- GTA Town, GTA Base och Leonida Guide får studeras för inspiration men inte kopieras (kod, text, bilder, ikoner, markördata).
- Lägg aldrig in bilder från Rockstar på egen hand. Undantag som Linus bad om 2026-12-03: officiell konst från Rockstars tapetpaket
  (rockstargames.com/VI/media) i img/konst/, nedskalad, som bakgrund och kortbilder via css/konst.css. Källan står i sidfoten. Inte på kartan.

## Fråga Linus först

- Innan något installeras, innan kommandon som ändrar saker utanför mappen, innan push till GitHub och innan något slås ihop med main.

## Kontrollera

- Skärmbilder av alla fem flikarna i 390, 768, 1280 och 1920 px, och scrollWidth ≤ fönstrets bredd.
- Gamla localStorage-nycklar raderas aldrig. Testa med syntetiska backuper, aldrig Linus riktiga journal.
- Inga fel i konsolen.
- Varje siffra på sidan finns i data/spellogg.js.
