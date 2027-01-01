# Keuzekaartjes: waar kan het? (1 januari 2027)

Bart: "voor elk project zo veel mogelijk, waar het kan, gebruik maken van kaartjes om keuzes te maken".
Het pakket heeft daarvoor sinds v0.3.0 `KeuzeKaarten` (een waarde kiezen) en `VervolgKaarten` (eerst kiezen
wat je wil doen, dan het formulier). Hieronder de plaatsen met keuzerondjes of een korte keuzelijst,
gelezen in de code. **Kaartje** = goede kandidaat; lange of data-lijsten, getallen, schalen en compacte
tabelrijen blijven zoals ze zijn. In Shifora is elke omzetting zichtbaar: eerst een voorstel.

## Zendbrief

Al kaartjes: "Wat wil je doen?" bij een nieuwe nieuwsbrief (`app/beheer/bron-keuze.tsx`, PR #174, eigen code:
kan later naar `VervolgKaarten`).

| Plaats | Keuze | Opties |
|---|---|---|
| `beheer/campagne/[id]/stappen.tsx` | verzenden: nu meteen of later | 2 |
| `beheer/account/plan-kaart.tsx` | naar welk plan upgraden (prijs en inhoud) | 1–3 |
| `superbeheer/organisaties/verwijder-venster.tsx` | organisatie verwijderen: over 60 dagen of meteen | 2 |
| `beheer/team/page.tsx` (uitnodigen) | rol: beheerder of schrijver | 2 |
| `beheer/layout/velden.tsx` | lettertype, kopband, balkkleuren, kader, foto (breedte, hoeken) | 2–4 elk, met voorbeeld of kleurstaal |
| `beheer/blokken/page.tsx`, `[id]/page.tsx` | plaats van een blok: met de hand, begin, einde | 3 (nu een keuzelijst) |
| `beheer/abonnees/insluit-code.tsx` | thema: licht, donker, eigen kleur | 3 |
| `bewerken/invoeg-venster.tsx` | bron: computer of link | 2 (laag belang) |

Laten: ontvangersgroep, A/B-deel en -wachttijd, score 1–5, archiefvertraging, taal, werkbalk, rol in een ledenrij.

## Zendpost

Al kaartjes: groepen en kanalen in `posts/formulier.tsx` (`.keuzekaart`, kan naar `KeuzeKaarten meerdere` met `kleur`).

| Plaats | Keuze | Opties |
|---|---|---|
| `posts/tiktok-keuze.tsx` | rechtstreeks naar TikTok of als concept in de app | 2 |
| `concerten/scherm.tsx` | nu publiceren of inplannen | 2 |
| `concerten/scherm.tsx` | spreiding van meerdere video's | 4 (nu een keuzelijst) |
| `posts/formulier.tsx` | taal van de post: NL, EN, tweetalig | 3 |
| `posts/tiktok-keuze.tsx` | zichtbaarheid op TikTok | ≤4; TikTok-regel: niets vooraf gekozen, SELF_ONLY uit bij merkinhoud |
| `koppelingen/page.tsx` | soort koppeling | 2 |

Laten: status (werkstap in een rij), product en platform in compacte rijen, kanalen per gevonden account.

## Shifora (voorstel per plaats, niet zonder akkoord)

Al kaartjes (`label.kaartje`): downloadformaat uren, evaluatieniveaus, deel van een shift bij wisselen,
soort peiling, urencontrole (geheel/per site, mail, tekst).

| Plaats | Keuze | Opties |
|---|---|---|
| `components/VerzendKeuze.tsx` | prikbordbericht: enkel prikbord, volgens voorkeur, altijd mailen | 2–3, met uitleg |
| `app/team/leden/OnbeschikbaarheidFormulier.tsx` | impact van onbeschikbaarheid | 4 (nu een keuzelijst) |
| `app/rooster/regels/RegelsTab.tsx` | soort regel: hard, zacht, controle | 3 (nu een keuzelijst) |
| `app/uren/UrenDownloaden.tsx` | basis van het Excel-bestand | 2–3 |
| `app/beheer/shiften/ShiftenBeheer.tsx` | shift op een feestdag | 4 (nu een keuzelijst) |
| `components/RoostervoorkeurFormulier.tsx` | voorkeur nachten en weekends | 4 per vraag; al kaartachtig, enkel klasse `kaartje` gelijktrekken |
| `app/instellingen/MailRitmeBlok.tsx` | mailritme: meteen of dagelijks | 2 |
| `app/beheer/instellingen/NaamWeergaveSelect.tsx` | namen: voornaam of achternaam | 2 |
| `components/StandaardberichtenBeheer.tsx` | kleur van een bericht | 3, met kleurstaal |
| `app/rooster/voorstel/ConflictIndienen.tsx` | reden van het conflict | 4 + andere |
| `app/beheer/platform/NieuweOrganisatie.tsx`, `CronWaarschuwingKanaalSelect.tsx` | laag; waarschuwingskanaal | 3; 4 (platformbeheer) |

Laten: persoonsgegevens per veld (dichte tabel), stemopties (data), rechtsvorm, formaten, woorden,
aantallen, sorteren, kolommen, taal, lagen per organisatie in de platformtabel.
