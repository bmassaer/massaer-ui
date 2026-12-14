# Inventaris gemeenschappelijke UI — Massaer Digital

14 december 2026. Vergelijking van Shifora (`bmassaer/shifora`), Zendbrief (`bmassaer/nieuwsbrief`) en Zendpost (`bmassaer/Zendpost`).

**Uitgangspunt (Bart):** Zendbrief en Zendpost houden elk hun eigen kleur. Gedeeld worden vorm, gedrag en iconen; de kleuren komen per app uit een eigen thema.

## 1. Stand per app

| | Shifora | Zendbrief | Zendpost |
|---|---|---|---|
| Stack | Next 16, Tailwind 4, next-intl | Next 16, gewone CSS (844 r.), eigen labels nl/en/fr | Next 16, gewone CSS (105 r.), enkel NL |
| Eigen stijl | Bosgroen, licht + donker, afgerond | Krantenstijl: serif-titels, crème, hoekig, zwarte kopbalk | Sober slate/navy (#0B1F3A), afgerond |
| Knoppen | Klasse `knop` + Tailwind, **167 varianten** in 525 knoppen | `button`, `.secondary`, `.danger`, `.icoon`, `.kruisje` | `.knop`, `.klein`, `.tweede`, `.gevaar`, `.link` |
| Verwijderen | `VerwijderKnop` = vuilbakje (sinds 06/12, 50 bestanden) | `BevestigVenster` met prullenbak-icoon | **Tekstlinks**: "Weg", "Post verwijderen", "Koppeling verwijderen" |
| Bevestigen | **46× `confirm()`** van de browser | Eigen `<dialog>`-venster (bewust geen `confirm()`: sommige browsers zeggen dan stil "nee") | Geen bevestiging |
| Bezig-toestand | `KnopBezig` | `WachtKnop` ("Bezig met …") | Geen |
| Meldingen | Diverse losse `…Melding`-componenten | `Melding`: pop-up, verdwijnt na 5 s, fout blijft, wist `?ok=`/`?fout=` uit adres | `<p class="melding">` uit `?melding=` |
| Vensters | 4 `<dialog>`-vensters | 8 `<dialog>`-vensters, klasse `venster` | Geen |
| Iconen | 74 eigen SVG-iconen, lijn 1.75–2, raster 24, afgerond | ~40 eigen SVG-iconen, lijn afgerond, raster 24 ("huisstijl Massaer Digital") | Geen |
| Tabs | `PaginaTabs`, `BeheerTabs`, `EenvoudigeTabs` | `.tabs` met onderlijn | Geen |
| Overig | ThemeToggle (donker), UitklapKaartje | Schuifknop, Kopieerveld, Zoekveld, Wachtwoordveld | Kopieerknop |

## 2. Wat al gemeenschappelijk is (goed nieuws)

- **Iconenstijl is al dezelfde**: beide sets tekenen op een raster van 24 met afgeronde lijnen en `currentColor`. Ze samenvoegen tot één set is vooral een kwestie van namen gelijk trekken (Shifora `VuilbakIcoon` = Zendbrief `prullenbak`).
- **Zendbrief heeft de beste bevestigingsaanpak** (eigen venster i.p.v. `confirm()`), en Shifora de beste regel voor verwijderen (altijd vuilbakje met `aria-label`/`title`, bevestigingsknop houdt tekst). Samen = de gedeelde `VerwijderKnop`.
- **`accent` heet al in alle drie `--accent`.** Andere tokens verschillen enkel van naam: rand = `--border` / `--rule` / `--rand`; gevaar = `--gevaar` / `--bad` / `--gevaar`; goed = `--succes` / `--ok` / `--goed`; vlak = `--surface` / `--card` / `#fff`.

## 3. Grootste verschillen (aandachtspunten)

1. **Shifora: 167 knopvarianten.** Maat en vorm worden per knop met Tailwind gekozen (`rounded-full px-3 py-1 text-xs`, `rounded-md …`). Grootste winst: terugbrengen naar 3 maten × 4 soorten.
2. **Shifora: 46× `confirm()`.** Kwetsbaar (zie Zendbrief) en past niet bij de stijl.
3. **Zendpost: verwijderen via tekstlinks zonder bevestiging.** Precies wat je wil wegwerken.
4. **Vertalingen**: Shifora gebruikt next-intl, Zendbrief een eigen labels-object, Zendpost niets. Gedeelde componenten mogen dus **geen** vertaalbibliotheek meebrengen: teksten gaan als props mee (zoals Zendbrief nu al doet).
5. **Donkere modus** bestaat enkel in Shifora. De tokens moeten een donker thema toelaten, de andere apps hoeven het niet te gebruiken.
6. **Hoeken**: Zendbrief is bewust hoekig (krantenstijl). Afronding wordt dus een thematoken (`--hoek`), geen vaste waarde.

## 4. Voorstel: inhoud van `@massaer/ui`

**Thematokens** (gedeelde namen, elke app vult zelf in):
`--accent`, `--accent-tekst`, `--gevaar`, `--goed`, `--tekst`, `--tekst-zacht`, `--rand`, `--vlak`, `--vlak-alt`, `--hoek`, `--lettertype`, `--lettertype-titel`.

**Componenten, in volgorde van prioriteit:**

| # | Component | Vervangt | Bron om van te vertrekken |
|---|---|---|---|
| 1 | `Icoon` (één samengevoegde set, ~90 iconen) | 2 sets + Zendpost niets | Zendbrief-structuur (`ICONEN`-woordenboek + overzichtsscript), Shifora-iconen erbij |
| 2 | `Knop` — soort `primair`/`tweede`/`gevaar`/`stil`, maat `klein`/`gewoon`/`groot`, `bezig` | `knop`+Tailwind, `button`, `.knop` | Shifora `.knop` + Zendbrief `WachtKnop` |
| 3 | `IcoonKnop` — verplicht `label` (→ aria-label + title) | `.icoon`, `.kruisje`, losse icoonknoppen | Zendbrief `button.icoon` |
| 4 | `Venster` (op `<dialog>`, sluit bij klik ernaast en Esc) | 12 losse dialogs | Zendbrief `dialog.venster` |
| 5 | `Bevestig` + `VerwijderKnop` (vuilbakje → venster → bezig) | 46× `confirm()`, tekstlinks Zendpost | Zendbrief `BevestigVenster` + Shifora-regel |
| 6 | `Melding` (pop-up, ok verdwijnt, fout blijft, wist adresparameter) | diverse | Zendbrief `Melding` |
| 7 | `Tabs` | 3 Shifora-varianten + Zendbrief `.tabs` | Zendbrief `.tabs` |
| Later | `KopieerKnop`, `Schakelaar`, `Veld`, `LegeLijst`, `Paginakop` | | |

Bewust **niet** gedeeld: kopbalk/menu en paginalay-out — daar zit net de eigenheid van elke app (zwarte Zendbrief-kop, Shifora-kopmenu).

## 5. Volgorde van invoeren

1. Vertrek van Shifora's `docs/ontwerpboek.md` (typografie, ruimteschaal, WCAG 2.2 AA): maak er een gedeeld ontwerpboek van, met per app enkel een eigen kleurenpagina.
2. Repo `massaer-ui` met tokens + componenten 1–5 en een stijlgidspagina die elk component toont in de drie thema's naast elkaar.
3. **Zendpost** eerst (klein, 14 bestanden): tekstlinks → vuilbakjes + bevestiging, kleuren blijven navy.
4. **Zendbrief**: eigen `iconen.tsx`, `bevestig-venster.tsx`, `wacht-knop.tsx`, `melding.tsx` vervangen door het pakket; krantenstijl blijft via tokens (`--hoek: 0`, serif-titels).
5. **Shifora** in delen: eerst `confirm()` → `Bevestig`, dan knopvarianten saneren (per pagina, met preview).
