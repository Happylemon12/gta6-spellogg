# PROJECT_STATUS – LEONIDA / GTA Spellogg

Gemensam statusfil för alla AI-assistenter (Claude, ChatGPT, Work, Codex). Läs den först.
Senast uppdaterad: 2026-12-03 cirka 23:30 svensk tid, av Claude (molnet), gren `claude/project-thread-0x6527`.
Ersätter `C:\Dev\gta6-spellogg\PROJECT_STATUS.md` (ospårad, från 2026-12-02) och kopian i projektfilerna. Regler: CLAUDE.md. AGENTS.md är inaktuell.

## 1. Läge just nu

- Publicerat (main, GitHub Pages): LEONIDA 2.0.0, merge `5094e68` (PR 3), 2026-12-02.
- Allt arbete efter det är samlat på grenen `claude/project-thread-0x6527` (en PR mot main). Den innehåller:
  - PR 4: kartan med GTADB day som standardunderlag, lagerlista, nålar med ikoner, fordonstyp, GTA Towns kort i inforutan (2.1.0).
  - PR 5: GTA-stilen (css/konst.css, img/konst/ med Rockstars officiella tapeter, godkänt av Linus för privat bruk), ikoner på Mina planer, fordonsprofilen tillbaka i 2.0-utseende.
  - 9e9c23a: påhittad sällsynthet borttagen, ersatt av antal platser i källan.
  - 15 commits från designtråden (b7eade33–26c52fdc, kom via git bundle, var aldrig pushade): färgade ikonbrickor per krav och plan, all liten text borttagen, kartans källrad till info-ikonen i sidfoten, färg efter antal platser tillbaka på kartfordon (1 rosa, 2–3 guld), GTA Towns kort laddas direkt i fordonsprofilen.
  - Rättningar i CLAUDE.md och README (se avsnitt 3).
- PR 4 och PR 5 är markerade som utkast. De stängs inte; Linus avgör när den nya PR:en är sammanslagen.
- PR 2 (`journal`) är öppen men redundant (allt finns i main). Linus avgör.

## 1b. Mina nålar (2026-12-04)

- Gren `claude/project-thread-bh533u`, byggd ovanpå PR 7 (`08d875a`). Egna kartnålar som en rad överst i kartpanelen (Linus val).
- Filer: js/egna.js (ny), js/karta.js, css/stil.css, index.html. 28 automatiska tester godkända, ingen sidledsscroll på 390/768/1280/1920.
- Inte testat på riktig Samsung. Anteckningar på kartans vanliga punkter är inte byggda (skulle ändra inforutan; fråga först).

## 2. Hårda regler (kort)

- INGEN ONÖDIG TEXT. Bara rubriker, siffror, ikoner, färg. Källor = en liten ikon.
- Ändra aldrig fordonskortens utseende eller sällsynthetsfärger utan att fråga.
- Linus slår ihop själv. Visa skärmbilder och förhandslänk först.
- Aldrig nycklar eller `craft-anything-install/` i repot (.gitignore finns).

## 3. Rättade motsägelser

| Var | Tidigare | Nu |
|---|---|---|
| Klockor | Statusfilen: 36 platser. Kartan: 41 | Open GTA 6 Map har 41 klockpunkter (id 001–043, 026 och 037 saknas), kontrollerat 2026-12-03. 36 var ett äldre utdrag. Spelet: 4 / 34 (avläst). Två olika mått |
| CLAUDE.md | "Källhänvisning syns under kartan" | Borttaget: källorna står under info-ikonen i sidfoten |
| CLAUDE.md | Bildtext "Bild: Open GTA 6 Map", länken "Data: GTA Town" | Ingen bildtext eller källtext; källan är en ikon |
| CLAUDE.md | Inmatningsregeln | Redan ändrad: sök, anteckningar, egna nålar godkända 2026-12-03 |
| README | Fyra flikar | Fem flikar |
| Statusfilen | Main = 4 flikar, PR 1–3 öppna | Inaktuellt, se avsnitt 1 |

## 4. Kartbitar som WebP (bara mätt, inget ändrat)

`tiles/gtadb-day`: 31 022 JPEG-bitar, 86,2 MB (summan av filerna; på disk ~150 MB p.g.a. blockstorlek).
Omkodade till WebP med Pillow (method 4): kvalitet 75 = 27,7 MB, 80 = 31,8 MB, 85 = 38,3 MB, alltså 56–68 % mindre.
`tiles/yanis18` är redan WebP (6 285 bitar). Lagringen ändras inte förrän Linus säger ja.

## 5. Öppet

- 2026-12-04: LEONIDA som installerbar app (manifest.webmanifest, sw.js, img/app/) på grenen `claude/project-thread-mxgc36`, ovanpå PR 8. Installation på Samsung går först när det ligger på main (GitHub Pages).

- Linus: titta på förhandslänken och skärmbilderna, slå ihop den nya PR:en om den är bra.
- Beslut: WebP för GTADB day (och i så fall kvalitet).
- Kartan kontrollerad i molnet med Leaflet från npm (cdnjs spärrat där); bör ses i Linus webbläsare också.
- Stäng PR 2, 4, 5 när den nya är sammanslagen.
- Lokalt hos Linus: `ombyggnad` har gamla ocommittade ändringar; `.worktrees\leonida-2` kan tas bort. Rör inte utan hans ok.
- GTA Towns datafiler vid körning (fordonscentral), Road to 100 %, 3D-karta: ej påbörjat.
