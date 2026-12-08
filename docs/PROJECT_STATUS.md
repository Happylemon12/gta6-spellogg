# PROJECT_STATUS – LEONIDA / GTA Spellogg

Appens och kodens status: grenar, PR, funktioner och öppna kodbeslut. Regler: `CLAUDE.md`.
Här står inget privat: inga lokala sökvägar, inga bilder och ingen research. Det privata arbetsmaterialet har en egen statusfil hos Linus, utanför repot.

Senast uppdaterad: 2026-12-08, på grenen `claude/project-thread-jnjhf2`. Grenarna är avlästa efter `git fetch` och PR-läget från GitHubs öppna API samma dag.

## 1. Publicerat

- `main` (GitHub Pages): LEONIDA 2.0.0, merge `5094e684` (PR 3), 2026-12-02. Fem flikar: Översikt, 100 %, Karta, Fordon, Mer.

## 2. Grenar och PR

Allt arbete efter `main` ligger i en kedja där varje gren innehåller de föregående. Ingen gren ligger efter `main`.

| PR | Gren | Topp | Commits efter `main` | PR-läge | Innehåll |
|---|---|---|---|---|---|
| 4 | `claude/project-thread-b3yqm5` | `6ae8b7d2` | 10 | Öppen, utkast | Kartan: GTADB day som standardunderlag, lagerlista, nålar med ikoner, fordonstyp, GTA Towns kort i inforutan |
| 5 | `claude/project-thread-18lwlp` | `9e9c23a2` | 15 | Öppen, utkast | GTA-stilen (`css/konst.css`, `img/konst/`), ikoner på Mina planer, antal platser i stället för påhittad sällsynthet |
| 6 | `claude/project-thread-0x6527` | `c9ecc1cf` | 31 | Öppen | LEONIDA 2.1: PR 4, PR 5 och designtråden samlat. Färgade ikonbrickor, liten text borttagen, källor under info-ikonen i sidfoten, GTA Towns kort direkt i fordonsprofilen |
| 7 | `claude/project-thread-z2abel` | `08d875a1` | 36 | Öppen | LEONIDA 2.2: mobilkartan med vänsterpanel, jaktrunda, egna symboler, vibration |
| 8 | `claude/project-thread-bh533u` | `6f3561e5` | 40 | Öppen | LEONIDA 2.3: Mina nålar (egna kartnålar, `js/egna.js`). Senaste commit: flärpen på mobilkartan sitter en tredjedel ner |
| 9 | `claude/project-thread-mxgc36` | `3f6c5fb7` och commiten med den här filen | 44 | Öppen | LEONIDA 2.4: installerbar som app (`manifest.webmanifest`, `sw.js`, `img/app/`), och nya appikoner |
| – | `claude/project-thread-jnjhf2` | commiten med den här filen | 45 | Ny PR (Linus bad om den 2026-12-08) | Bilddesignen som Linus godkände 2026-12-08: bilder ur bildbanken på 100 %, Fordon och Mer, Översikt och kartan orörda (`css/bilder.css`, `img/bild/`). **Längst fram, bygger på PR 9 och innehåller allt ovan** |

- PR 4–9 går mot `main`. PR 1 och PR 3 är sammanslagna.
- De två senaste commitsen på `mxgc36` (appikonerna och den här filen) gjordes lokalt 2026-12-06. De är pushade: PR 9 står på `26e42021` (avläst 2026-12-08).
- PR 2 (`journal`) är öppen och går mot `putsa-bilder-karta-grafer`, inte mot `main`. Allt i den finns redan i `main`.
- `ombyggnad`, `leonida-2`, `journal` och `putsa-bilder-karta-grafer` ligger helt i `main` och innehåller inget opublicerat. `ombyggnad` ligger 14 commits efter `main` och har ingen PR.

## 3. Funktioner efter main

- **Mina nålar (PR 8):** enligt statusfilen 2026-12-04 är 28 automatiska tester godkända och ingen sidledsscroll finns på 390, 768, 1280 och 1920 px. Inte provat på Linus Samsung.
- **Appen (PR 9):** går att installera på Samsung först när den ligger på `main`.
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

1. **Slå ihop arbetet efter main.** PR 9 innehåller PR 4–8. Titta på förhandslänken och skärmbilderna först. Därefter stängs de PR som blir över (PR 2, PR 4 och PR 5 är redan överspelade).
2. **WebP för GTADB day,** och i så fall vilken kvalitet. Se avsnitt 6.
3. **Se kartan i Linus egen webbläsare.** Den är bara kontrollerad i molnet med Leaflet från npm, eftersom cdnjs var spärrat där.
4. **GTA Towns datafiler vid körning.** Beslutet säger att källan visas som ikon. Om en ikon uppfyller datalicensens krav på källänk är inte besvarat, så datafilerna hämtas inte förrän det är klart. Widgeten med GTA Towns egen källänk används under tiden.
5. **Anteckningar på kartans vanliga punkter:** ska de byggas?
6. **`ombyggnad`:** grenen är gammal. Linus har gamla ej committade ändringar där i sin lokala mapp. Inget committas därifrån (Linus 2026-12-06) och ingenting kastas utan hans ok.

## 6. Kartbitar som WebP (bara mätt, inget ändrat)

`tiles/gtadb-day`: 31 022 JPEG-bitar, 86,2 MB. Omkodade till WebP med Pillow (method 4): kvalitet 75 ger 27,7 MB, 80 ger 31,8 MB och 85 ger 38,3 MB. Mätt i molnet 2026-12-03.
`tiles/yanis18` är redan WebP (6 285 bitar). Lagringen ändras inte förrän Linus säger ja.

## 7. Kända avvikelser

- **Klockor:** Open GTA 6 Map har 41 klockpunkter (id 001–043, 026 och 037 saknas), kontrollerat 2026-12-03. Spelet säger 4 / 34 (avläst). Det är två olika mått och visas var för sig.
- **Versionsnummer:** sidan och `CLAUDE.md` anger version 2.1.0, medan PR-titlarna säger 2.1 till 2.4. Numret är inte uppräknat; Linus avgör vilket som gäller.
- **`CLAUDE.md` under Källor** nämner en lokal sökväg till Linus statistikfil. Den hör inte hemma i repot och bör bytas mot "Linus avläsningar i spelet".
- `main` och `ombyggnad` saknar `.gitignore`.
