# Referenser för utseende och funktion

Studerat 2026-12-01 som vanlig besökare i Chrome (Claude in Chrome). Bara tittat: ingen källkod läst, ingen inloggning gjord.
Det här är inspiration. Ingen kod, text, bild, ikon eller markördata är kopierad från GTA Town, GTA Base eller Leonida Guide.

Begränsning: Chrome-fönstret gick inte att ändra storlek på från verktyget, så alla fem sidorna är sedda i en bredd (ungefär 1430 px).
Mobil- och surfplattebredd (390 och 768 px) är alltså inte studerade på referenssidorna. Craft Anything användes inte, eftersom verktyget
för att öppna webbsidor aldrig blev godkänt där. Den egna sidan är däremot testad i 390, 768 och 1280 px.

## 1. gtatown.com (startsidan)

Vad vi lånar:
- Idén med en startvy som en pausmeny: få, stora val med en kort rad under varje, i stället för många flikar.
- En ruta som delar upp vad 100 % består av, med vikt per del och en ring med procent.
- Stora rubriker i versaler mot mörk violett bakgrund, med en ljus accentfärg på det som är valt.

Vad vi gör annorlunda:
- Fyra flikar i stället för en meny med många avdelningar, och inga spoilerreglage (sidan har inga storyuppgifter alls).
- Våra siffror är mina egna avlästa värden, inte en tom checklista på 0 %.
- Turkos som huvudfärg i stället för gulvit och rosa. Eget typsnitt (Righteous).

## 2. Open GTA 6 Map (fbritoferreira.github.io/gta6)

Vad vi lånar (tillåtet, CC BY 4.0, med källhänvisning under kartan):
- Kartbitarna (natt och dag) och platsdatan, hämtade direkt från deras sida.
- Räknare per kategori i formen "0 of 36" och valet "Hide found".
- Leaflet med `L.CRS.Simple` enligt README-avsnittet "Use the data".

Vad vi gör annorlunda:
- En kategori i taget som flikar överst, i stället för en lång lagerpanel med alla kategorier.
- Elva av deras kategorier, inte alla. Ingen sökruta och ingen "In view"-lista.
- Tre lägen per punkt (okänd, hittad, ej hittad) i stället för två, växling med ett tryck på markören, och backup till fil.
- Skatter grupperade per vrak, och område uträknat ur deras distriktsgränser när fältet saknas.

## 3. GTA Base: 100 % completion guide och checklista

Vad vi lånar:
- En procentsiffra som alltid syns, stort, med en stapel under.
- Rader i formen "X of Y" per krav, grupperade som i spelet (Story, Tasks, Exploration & Activities).
- Insikten att kraven väger olika. Vi visar inga vikter, eftersom de inte finns i min avläsning.

Vad vi gör annorlunda:
- Sorterat efter minst klart först, inte i spelets ordning.
- Bara visning: inga kryssrutor för kraven, siffrorna kommer från avläsningen.
- Vi håller isär 100 %-kravet (t.ex. 182 / 200) och hela katalogen (182 / 276). Deras lista visar bara kravet.

## 4. Leonida Guide (karta och trophy tracker)

Vad vi lånar:
- Kartan: en räknare "hittade av totalt" intill filtren, filter som små piller i en rad, och närliggande punkter samlade i en rund markör med antal (gjort med Leaflet.markercluster, inte deras kod).
- Trackern: en sammanfattningsruta överst med procent och delsummor, och meddelandet att framstegen sparas på enheten utan konto.

Vad vi gör annorlunda:
- Markörens färg visar mitt eget läge (grön bock, röd ring, grå ring), inte kategorin.
- Ingen sidolista med alla platser. Punkten väljs direkt på kartan.
- Troféer visas inte alls (inte avlästa).

## 5. Min nuvarande sida (main)

Vad som var rörigt:
- Sex flikar, och Gör näst hade 18 kort i fyra grupper med långa stycken.
- Samma siffror stod på minst fem ställen i HTML och JavaScript.
- Karta-fliken hade tre kartor efter varandra (egen karta, GTA Town-länkar, GTATracker-inbäddning).

Vad vi behåller:
- Garagekorten med egna bilder, GTA Towns fordonskort med källänk, jaktlistans statusmärken.
- Märkningen avläst / slutsats / avvikelse.
- Kartans grund: Leaflet, Open GTA 6 Maps kartbitar och data, gruppering per vrak.
