# PROJECT_STATUS – LEONIDA / GTA Spellogg

Appens och kodens status: grenar, PR, funktioner och öppna kodbeslut. Regler: `CLAUDE.md`.
Här står inget privat: inga lokala sökvägar, inga bilder och ingen research. Det privata arbetsmaterialet har en egen statusfil hos Linus, utanför repot.

Senast uppdaterad: 2026-12-08, på grenen `claude/fordonsbilder`. Grenarna är avlästa efter `git fetch` och PR-läget med `gh` samma dag.

## 1. Publicerat

- `main` (GitHub Pages): merge `977a3843` (PR 10), 2026-12-08. Innehåller PR 4–10: kartan med GTADB day, GTA-stilen, mobilkartan med jaktrunda, Mina nålar, appen med flamingoikonerna och bilddesignen ur bildbanken. Sidan anger version 2.1.0.

## 2. Grenar och PR

| PR | Gren | Läge | Innehåll |
|---|---|---|---|
| 1, 3 | `putsa-bilder-karta-grafer`, `leonida-2` | Sammanslagna 2026-12-02 | LEONIDA 2.0.0 |
| 4–10 | `claude/project-thread-...` | Sammanslagna 2026-12-08 | Se avsnitt 1 |
| 2 | `journal` | Öppen, går mot `putsa-bilder-karta-grafer` | Allt i den finns redan i `main` |
| – | `claude/fordonsbilder` | **Lokal, inte pushad.** Bygger på `main` (`977a3843`) | Fordonsbilder, se avsnitt 3 |

- `ombyggnad`, `leonida-2`, `journal` och `putsa-bilder-karta-grafer` innehåller inget opublicerat.

## 3. Funktioner efter main

- **Fordonsbilder (`claude/fordonsbilder`, 2026-12-08, inte pushad):**
  - Saknas bild visas en liten rund ikon (bil, motorcykel, flyg) i stället för en tom bildruta, i listkort och profil. Det är en tillfällig lösning tills fordonet har en bild.
  - Jaktlistans poster kan ha `kort`, `miljo` och `bild` som garaget, och dessutom `ogm` (id på en skärmbild i Open GTA 6 Map, hämtas live) och `ogmProfil`. Fyra poster har `ogm` (Linus 2026-12-08); 17 av 21 saknar bild. Carbonizzare S visar ikon, eftersom källans bild visar grundmodellen.
  - En bild som inte går att hämta byts mot nästa i turordningen (kort → foto → live-bild) och till sist mot ikonen. Gäller även felaktiga sökvägar till lokala bilder.
  - GTA Towns kort, i fordonsprofilen och i kartans inforuta: ramen är dold tills kortet har svarat med sin höjd (`gtatown:size`). I profilen får den kortets höjd, på kartan högst 340 px som förut.
  - Källor i profilen är ikoner som går att trycka på: GTA Towns sida, bildens källa hos Open GTA 6 Map och GTA Wiki. Textraden om gta.wiki och noten om att GTA Town saknar bild är borttagna.
  - Slutgranskning 2026-12-08: av `data/spellogg.js` är bara jaktlistans bildfält och noter ändrade; garage, statistik och övriga 21 delar är identiska med `main`. Översikt, 100 %, Mer, garaget och journalen efter en bock på kartan ger samma resultat på `main` och på grenen (huvudlös Edge, tomma testprofiler). Ingen kod som läser eller skriver lagring är ändrad.
  - Nya bilder läggs till enbart i data (`kort`, `miljo`, `bild`), utan kodändring. Kontrollerat med en testfil.
  - Kontrollerat i huvudlös Edge: jaktlistan och alla 21 profiler vid 390 px, ingen sidledsscroll på 390, 768, 1280 och 1920 px, inga konsolfel, påhittade trasiga bildlänkar, och kartans bilkort på 1280 och 390 px. Inte provat på Linus Samsung.

- **Mina nålar (PR 8):** enligt statusfilen 2026-12-04 är 28 automatiska tester godkända och ingen sidledsscroll finns på 390, 768, 1280 och 1920 px. Inte provat på Linus Samsung.
- **Appen (PR 9):** ligger på `main` sedan 2026-12-08. Installationen från den riktiga sajten är inte provad på Linus Samsung.
- **Appikoner (2026-12-06, `3f6c5fb7`):** Linus egna ikoner med flamingo-klistermärket i `img/app/`. `favicon.ico` (16, 32, 48) och `favicon-16.png`/`favicon-32.png` visar flamingons huvud. `apple-touch-icon.png` (180), `ikon-192.png` och `ikon-512.png` visar hela motivet. Manifestet har bara `purpose` "any", och `ikon-maskable-512.png` är borttagen. `sw.js` har `VERSION` `leonida-app-2`. Kontrollerat lokalt i 390 och 1280 px: manifestet laddas utan fel, inga 404 och inga konsolfel på de fem flikarna. Inte provat på Linus Samsung.
- **Inte byggt:** anteckningar på kartans vanliga punkter (ändrar inforutan, fråga först).
- **Inte påbörjat:** GTA Towns datafiler vid körning (fordonscentral), Road to 100 %, 3D-karta.

## 4. Gällande beslut

- **Ingen onödig text.** Bara rubriker, siffror, ikoner och färg.
- **Källor visas bara som ikon** (Linus 2026-12-03, bekräftat 2026-12-06). Ingen synlig text "Data: GTA Town", ingen källrad på kartan och ingen bildtext. Källorna står under info-ikonen i sidfoten.
- **GTADB day används som underlag när det är relevant för uppgiften** (Linus 2026-12-06). På kartan är det standardunderlag sedan 2026-12-02. GTADB:s 3D-kartor används inte.
- Ändra aldrig fordonskortens utseende eller färgerna efter antal platser utan att fråga.
- Linus slår ihop själv. Visa skärmbilder och förhandslänk först.
- Aldrig nycklar eller `craft-anything-install/` i repot (`.gitignore` finns på grenarna efter `main`).

## 5. Öppna kodbeslut för Linus

1. **Fordonsbilderna:** push och sammanslagning av `claude/fordonsbilder`, och vilka bilder jaktlistans övriga 17 fordon ska få. Publiceringen avvaktar Linus granskning.
2. **WebP för GTADB day,** och i så fall vilken kvalitet. Se avsnitt 6.
3. **Se kartan i Linus egen webbläsare.** Den är bara kontrollerad i molnet med Leaflet från npm, eftersom cdnjs var spärrat där.
4. **GTA Towns datafiler vid körning.** Beslutet säger att källan visas som ikon. Om en ikon uppfyller datalicensens krav på källänk är inte besvarat, så datafilerna hämtas inte förrän det är klart. Widgeten med GTA Towns egen källänk används under tiden.
5. **Anteckningar på kartans vanliga punkter:** ska de byggas?
6. **`ombyggnad`:** grenen är gammal. Linus har gamla ej committade ändringar där i sin lokala mapp. Inget committas därifrån (Linus 2026-12-06) och ingenting kastas utan hans ok.

## 6. Kartbitar som WebP (bara mätt, inget ändrat)

`tiles/gtadb-day`: 31 022 JPEG-bitar, 86,2 MB. Omkodade till WebP med Pillow (method 4): kvalitet 75 ger 27,7 MB, 80 ger 31,8 MB och 85 ger 38,3 MB. Mätt i molnet 2026-12-03.
`tiles/yanis18` är redan WebP (6 285 bitar). Lagringen ändras inte förrän Linus säger ja.

## 7. Kända avvikelser

- **Platsdatan (2026-12-27):** Open GTA 6 Map flyttade till `gta6.fbritoferreira.com`. Den gamla adressen omdirigerar utan CORS, så kartan fick inga punkter. Adressen är bytt i `js/karta.js`, `js/app.js` och `sw.js` på `claude/project-thread-q4usjy`. `VERSION` i `sw.js` är oförändrad, annars töms de sparade kartbitarna.
- **Klockor:** Open GTA 6 Map har 43 klockpunkter (id 001–046, 005, 026 och 037 saknas), kontrollerat 2026-12-12. Källan bytte kind från other till watch, vilket gav "saknas" i Kartlager; kartan matchar nu på typ (Luxury Watch). Spelet säger 4 / 34 (avläst). Det är två olika mått och visas var för sig.
- **Versionsnummer:** `main` visar 2.1.0, fast PR 6–10 hette LEONIDA 2.1 till 2.5 (numret på sidan räknades aldrig upp). Fordonsbilderna är nästa godkända implementation och sätter sidan till 2.6.0 (Linus 2026-12-08). `VERSION` i `sw.js` är oförändrad (`leonida-app-3`): listan `SKAL_FILER` är inte ändrad, och ett nytt namn skulle tömma de sparade kartbitarna.
- **`CLAUDE.md` under Källor** nämner en lokal sökväg till Linus statistikfil. Den hör inte hemma i repot och bör bytas mot "Linus avläsningar i spelet".
- `main` och `ombyggnad` saknar `.gitignore`.
