# GTA Spellogg

Linus personliga GTA 6-sida (PS5, Ultimate Edition). Statisk sida på GitHub Pages:
https://happylemon12.github.io/gta6-spellogg/ (repo Happylemon12/gta6-spellogg, publiceras från main).

## Regler

- Svensk text, men engelska originalnamn från spelet (Meditation Spots, Standout Vehicles, Karin Contender).
- Inga spoilers från storyn.
- Bara visning: inga inmatningsfält, +/- knappar, formulär eller uppladdningar. Linus skickar ny statistik, och då uppdateras data/spellogg.js.
  - Enda undantaget (beslutat 2026-12-01): på Karta får punkter märkas hittad / ej hittad / okänd. Lägena sparas i webbläsaren och kan sparas och läsas in som backupfil. Filväljaren för backup är sidans enda inmatningselement.
- Statistiken sparas som versioner med datum i data/spellogg.js (versioner, baslinje). Visa senaste värdet, märk värden som bara finns i en äldre version ("senast avläst i morse"), och skriv aldrig att något är oförändrat utan att sidan har jämfört.
- Håll isär tre sorters framsteg: spelets 100 %-krav, hela katalogen och egna bockar på kartan.
- Hitta aldrig på platser, fordonsnamn, siffror eller länkar. Märk varje värde som avläst (från spelet), slutsats eller avvikelse.
- Blanda inte ihop GTA 5, GTA Online och GTA 6.
- Mobil först: inget får kräva sidledsscroll på 390 px.
- Vice City-stil: natthimmel, turkos huvudfärg, solnedgångsrosa och orange accent.

## Struktur

- Fyra flikar: Gör näst (#gor), Framsteg (#framsteg), Garage (#garage), Karta (#karta).
- data/spellogg.js: all statistik i window.SPELLOGG. Enda stället siffror får stå.
- js/journal.js: kartans journal (localStorage-nyckel gta6-spellogg-journal-v1, schema_version 1). Flyttar gamla
  gta6-spellogg-bockar-v1/-v2 en gång, raderar eller skriver aldrig över dem, och sparar deras råa innehåll i journal.legacy.
  Vrak-id (vrak:<nyckel>) är egna poster. Backup läses med förhandsvisning och val, aldrig tyst överskrivning.
  Ett tryck på en kartpunkt öppnar bara inforutan; läget ändras bara med knapparna i rutan.
- img/v01–v16.jpg: Linus egna bilder på hans 16 fordon (från hans statistikrapport).
- Inga byggsteg och ingen npm. Bibliotek (Leaflet) från cdnjs med exakt version.
- Sidan ska fungera när index.html öppnas direkt som fil.

## Källor och licenser

- Statistik: C:\Users\linus\Desktop\GTA6-avlasning-komplett-2026-12-01.txt (avläst i spelet 2026-12-01). Nyare avläsningar ersätter den.
- Karta: Open GTA 6 Map, https://github.com/fbritoferreira/gta6, CC BY 4.0. Hämta tiles och data från https://fbritoferreira.github.io/gta6/ vid körning, kopiera inte in dem. Källhänvisning under kartan: "Kartdata från Open GTA 6 Map (fbritoferreira), CC BY 4.0, ändrad" med länk till repot och licensen.
- Fordonskort: GTA Towns widget, iframe https://gtatown.com/embed/w/vehicle/<slug> (420x540). Krav: GTA Towns källänk ska synas.
- GTA Town, GTA Base och Leonida Guide får studeras för inspiration men inte kopieras (kod, text, bilder, ikoner, markördata).
- Lägg aldrig in bilder från Rockstar på egen hand.

## Fråga Linus först

- Innan något installeras, innan kommandon som ändrar saker utanför mappen, innan push till GitHub och innan något slås ihop med main.

## Kontrollera

- Skärmbilder av alla fyra flikarna i 390, 768 och 1280 px.
- Inga fel i konsolen.
- Varje siffra på sidan finns i data/spellogg.js.
