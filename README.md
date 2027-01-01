# @massaer/ui

Gedeelde vorm, gedrag en iconen voor de apps van Massaer Digital: **Shifora**, **Zendbrief** en **Zendpost**.

## Huisregels

- **Elke app houdt haar eigen kleuren.** De componenten kleuren enkel met de tokens uit `css/tokens.css` (`--md-…`). Elke app vult die zelf in. Ook de hoeken (`--md-hoek`, `--md-hoek-knop`) en de lettertypes zijn per app.
- **Shifora: geen grote layoutwijzigingen.** Daar standaardiseren we de logica: het bevestigingsvenster in plaats van `confirm()`, en overal dezelfde componenten. Het uitzicht blijft. Het Shifora-thema bootst de huidige look na. Een zichtbare wijziging van betekenis komt eerst als voorstel bij Bart.
- **Verwijderen is altijd een vuilbakje** zonder tekst, met de naam in `aria-label` en `title`. Enkel de ja-knop in het bevestigingsvenster heeft tekst.
- **Bevestigen gebeurt nooit met `confirm()`** van de browser. Sommige browsers geven daar stil "nee" terug, waardoor de klik niets deed. Gebruik `BevestigKnop` of `VerwijderKnop`.
- **Geen vertaalbibliotheek in het pakket.** Teksten gaan als props mee (standaard in het Nederlands), zodat next-intl (Shifora), eigen labels (Zendbrief) en enkel NL (Zendpost) allemaal werken.
- **Kiezen gebeurt waar het kan met kaartjes** (Bart, 1 januari 2027), niet met keuzerondjes of een kleine keuzelijst: `KeuzeKaarten` om een waarde te kiezen, `VervolgKaarten` om eerst te kiezen wat je wil doen en dan pas een formulier te zien. Een lange lijst (collega's, landen) blijft een keuzelijst of zoekveld.
- **Nooit een kale `<input type="date">`, `time` of `datetime-local`**: gebruik `DatumVeld`, `TijdVeld` of `DatumTijdVeld` (op een laptop is de kiezer van de browser piepklein, op sommige gsm's kan je het uur niet wijzigen).
- **Computer en gsm** hebben een vast icoon: `computer` (alias `pc`, `scherm`) en `gsm`, bv. in een wissel "Voorbeeld op computer / gsm".
- Kop, menu en paginalay-out worden bewust **niet** gedeeld. Daar zit de eigenheid van elke app.

## Inhoud

| Onderdeel | Wat |
|---|---|
| `Icoon` | 99 lijniconen (samengevoegd uit Shifora en Zendbrief). Een Zendbrief-naam die samenviel met een Shifora-icoon blijft als alias bestaan (`prullenbak` → `vuilbak`, `sluiten` → `kruis`, …). |
| `Knop` | soort `primair` / `tweede` / `gevaar` / `stil`, maat `klein` / `gewoon` / `groot`, `icoon`, `bezig` + `bezigTekst`, `volgFormulier` (bezig tijdens een server action) |
| `knopKlassen()` | dezelfde klassen voor een link die als knop oogt |
| `IcoonKnop` | enkel een icoon; `label` is verplicht |
| `Venster` | modaal venster op `<dialog>` (`open` / `onSluit`) |
| `BevestigKnop` | vraagt eerst, voert dan uit: `onBevestig` (mag async) of, zonder `onBevestig`, verstuurt het omringende formulier |
| `VerwijderKnop` | rood vuilbakje; met `vraag` eerst een bevestigingsvenster, zonder `vraag` meteen `onKlik` |
| `BevestigBron` + `useBevestig()` | één bevestigingsvenster voor de hele app, als vervanger van `confirm()`: `if (await bevestig({ vraag, gevaar: true })) …`. Zonder bron valt het terug op `confirm()`. |
| `useBevestigFormulier()` | voor `onSubmit`: houdt het versturen tegen, vraagt, en verstuurt na ja opnieuw met dezelfde knop |
| `KeuzeKaarten` | kaartjes in plaats van keuzerondjes: één keuze (`radiogroup`, pijltjestoetsen) of `meerdere`; `titel`, `uitleg`, `icoon`, eigen `kleur` per kaartje; `naam` zet een verborgen veld voor een `<form>` |
| `VervolgKaarten` | kaartjes onder elkaar; een klik opent de vervolgstap (formulier) eronder; `actie` voor een knop naast het kaartje |
| `Melding` | pop-up na een actie: gewoon verdwijnt na 5 s, een fout blijft; `wisParameters` haalt `?ok=`/`?fout=` uit het adres |
| `Tabs` | tabrij met onderlijn, als links; `teller` per tab; `link` voor `next/link`; ook in een servercomponent |
| `KopieerKnop`, `KopieerVeld` | naar het klembord met even "Gekopieerd"; het veld is alleen-lezen en selecteert alles bij een klik |
| `Schakelaar` | aan/uit (`role="switch"`), met `onWissel` of als submitknop in een formulier |
| `DatumVeld`, `TijdVeld`, `DatumTijdVeld` | datum of uur invullen (Bart, 1 januari 2027, uit Shifora): typen met het cijferklavier (`1011` → 10/11/2027, `1730` → 17:30) of kiezen met het knopje rechts in het kader: een kalender (maandag eerst) of een klok. Het formulier krijgt `JJJJ-MM-DD`, `HH:MM` of `JJJJ-MM-DDTHH:MM`. Met `scheiding="-"` toont het veld 10-11-2027 in plaats van 10/11/2027. Teksten via `teksten` (standaard `DATUM_TIJD_NL`), taal van de maandnamen via `taal`. Ook los: `Kalender`, `Klok`. |
| `Veld` | naam, invoer, uitleg en fout van een formulierveld, met de juiste `id`/`aria-describedby`/`aria-invalid` |

## Gebruik in een app

```css
/* globals.css van de app */
@import "@massaer/ui/tokens.css";
@import "@massaer/ui/componenten.css";

:root {
  --md-accent: var(--accent);   /* naar de eigen variabelen van de app laten wijzen */
  --md-gevaar: var(--bad);
  --md-hoek-knop: 0;
  /* … zie stijlgids/themas/ voor de volledige invulling per app */
}
```

```tsx
import { VerwijderKnop, Knop } from '@massaer/ui';

<form action={verwijderPost}>
  <input type="hidden" name="id" value={post.id} />
  <VerwijderKnop label="Verwijder deze post" vraag="Deze post verwijderen?" bezigTekst="Bezig met verwijderen…" />
</form>
```

**Valkuil:** stijl in de app geen kale `button`- of `a`-elementen (`button { … }`, `input, button { font: inherit }`, `a { color: … }`). Ongelaagde regels winnen altijd van een laag, ongeacht de specificiteit, en overschrijven dan de knopstijl van het pakket. Schrijf `button:not(.md-knop)` en `a:not(.md-knop)` als de app zulke regels nodig heeft.

Alles staat in `@layer components`. Daardoor winnen de eigen CSS van de app en de Tailwind-utilities in Shifora altijd: `className="mt-2"` naast een knop werkt dus gewoon.

## Ontwikkelen

```bash
npm install
npm test            # vitest
npm run typecheck
npm run build       # dist/
npm run stijlgids   # stijlgids/uit/index.html: alles in de drie thema's naast elkaar
```

De stijlgids moet via een webserver geopend worden, niet als losse file:// (bv. `python3 -m http.server 4173 -d stijlgids/uit`).

## Installeren in een app

De repo is publiek (enkel UI-code en iconen, geen geheimen). Een app installeert een vaste versie via een git-tag; npm bouwt het pakket bij de installatie (`prepare`):

```bash
npm i github:bmassaer/massaer-ui#v0.2.0
```

Een nieuwe versie: `version` in package.json ophogen, een tag `vX.Y.Z` zetten en pushen, en in de app de tag in package.json aanpassen. Een app stapt dus pas over als je dat wil.

## Volgorde van invoeren

Zie de inventaris (14 december 2026):
1. Zendpost: tekstlinks voor verwijderen worden vuilbakjes met bevestiging. De kleuren blijven petrol.
2. Zendbrief: de eigen `iconen.tsx`, `bevestig-venster.tsx`, `wacht-knop.tsx` en `melding.tsx` maken plaats voor het pakket. De krantenstijl blijft via de tokens.
3. Shifora: eerst `confirm()` (46×) vervangen door `BevestigKnop` met `annuleerSoort="gevaar"`. Daarna, enkel na een voorstel, de knopvarianten saneren.

Nog niet in het pakket: `Melding`, `Tabs`, `KopieerKnop`, `Schakelaar`, `Veld`.
