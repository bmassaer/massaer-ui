import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { DatumTijdVeld, DatumVeld, TijdVeld, BevestigKnop, ICOONNAMEN, ALIASSEN, Icoon, IcoonKnop, KeuzeKaarten, Knop, KopieerVeld, Melding, Schakelaar, Tabs, Veld, VerwijderKnop, VervolgKaarten, type KnopSoort } from '../src';

const THEMAS: { klasse: string; naam: string; annuleerSoort?: KnopSoort }[] = [
  // Shifora: Annuleren is rood (huisregel)
  { klasse: 'thema-shifora', naam: 'Shifora', annuleerSoort: 'gevaar' },
  { klasse: 'thema-shifora donker', naam: 'Shifora (donker)', annuleerSoort: 'gevaar' },
  { klasse: 'thema-zendbrief', naam: 'Zendbrief' },
  { klasse: 'thema-zendpost', naam: 'Zendpost' },
];
const SOORTEN: KnopSoort[] = ['primair', 'tweede', 'gevaar', 'stil'];
const wacht = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

function Kolom({ klasse, naam, annuleerSoort }: { klasse: string; naam: string; annuleerSoort?: KnopSoort }) {
  const [melding, setMelding] = useState('');
  const [toon, setToon] = useState<null | 'ok' | 'fout'>(null);
  return (
    <section className={`kolom ${klasse}`}>
      <h2>{naam}</h2>

      <h3>Knoppen</h3>
      {(['klein', 'gewoon', 'groot'] as const).map(maat => (
        <div className="rij" key={maat}>
          {SOORTEN.map(s => <Knop key={s} soort={s} maat={maat}>{s}</Knop>)}
        </div>
      ))}
      <div className="rij">
        <Knop icoon="vink">Met icoon</Knop>
        <Knop bezig bezigTekst="Bezig…">Bewaren</Knop>
        <Knop disabled>Uit</Knop>
      </div>

      <h3>Icoonknoppen</h3>
      <div className="rij">
        <IcoonKnop icoon="potlood" label="Bewerken" />
        <IcoonKnop icoon="kopieer" label="Kopiëren" />
        <IcoonKnop icoon="downloaden" label="Downloaden" soort="tweede" />
        <VerwijderKnop label="Verwijder (zonder vraag)" onKlik={() => setMelding('Meteen verwijderd')} />
        <IcoonKnop icoon="kruis" label="Sluiten" maat="klein" />
      </div>

      <h3>Bevestigen</h3>
      <div className="rij">
        <VerwijderKnop label="Verwijder deze post" vraag="Deze post verwijderen?" uitleg="Dit kan niet ongedaan gemaakt worden."
          bezigTekst="Bezig met verwijderen…" annuleerSoort={annuleerSoort} onBevestig={async () => { await wacht(1200); setMelding('Post verwijderd'); }} />
        <BevestigKnop label="Publiceren" vraag="Nu publiceren?" soort="primair" onBevestig={() => setMelding('Gepubliceerd')} />
        <BevestigKnop label="Weigeren" vraag="Deze aanvraag weigeren?" soort="gevaar" maat="klein" onBevestig={() => setMelding('Geweigerd')} />
      </div>
      <p className="melding" role="status">{melding}</p>

      <h3>Keuzekaartjes (één keuze)</h3>
      <KeuzeKaarten label="Soort verlof" standaard="jaar" opties={[
        { waarde: 'jaar', titel: 'Jaarlijks verlof', uitleg: 'Telt mee in je verlofsaldo', icoon: 'week' },
        { waarde: 'ziekte', titel: 'Ziekte', uitleg: 'Met attest', icoon: 'waarschuwing' },
        { waarde: 'opleiding', titel: 'Opleiding', uitleg: 'Congres of cursus', icoon: 'opleiding' },
      ]} />
      <h3>Keuzekaartjes (meerdere, eigen kleur)</h3>
      <KeuzeKaarten meerdere klein label="Kanalen" standaard={['fb']} opties={[
        { waarde: 'fb', titel: 'Facebook', uitleg: 'Pagina', kleur: '#1877f2' },
        { waarde: 'ig', titel: 'Instagram', uitleg: 'Reel', kleur: '#c13584' },
        { waarde: 'nb', titel: 'Nieuwsbrief', kleur: '#b45309' },
      ]} />
      <h3>Vervolgkaartjes</h3>
      <VervolgKaarten kaarten={[
        { id: 'wissel', titel: 'Een shift wisselen', uitleg: 'Vraag een collega om te ruilen', icoon: 'wissel', vervolg: <Veld label="Met wie?" hulp="Kies een collega"><input /></Veld> },
        { id: 'weg', titel: 'Een shift weggeven', uitleg: 'Zonder iets terug', icoon: 'pijl', vervolg: <p style={{ margin: 0 }}>Formulier…</p>,
          actie: <Knop soort="tweede" maat="klein">Leeg indienen</Knop> },
      ]} />

      <h3>Datum en uur</h3>
      <div className="rij">
        <DatumVeld aria-label="Datum" defaultValue="2027-01-15" />
        <TijdVeld aria-label="Uur" defaultValue="17:30" />
      </div>
      <DatumTijdVeld datumLabel="Verzenddag" tijdLabel="Verzenduur" defaultValue="2027-02-01T09:00" />

      <h3>Tabs</h3>
      <Tabs label="Wissels" actief="overzicht" tabs={[
        { sleutel: 'wisselen', href: '#', label: 'Wisselen' },
        { sleutel: 'overzicht', href: '#', label: 'Overzicht', teller: 2 },
        { sleutel: 'open', href: '#', label: 'Open shiften' },
      ]} />

      <h3>Schakelaar, veld, kopiëren</h3>
      <SchakelaarVoorbeeld />
      <Veld label="E-mailadres" verplicht hulp="We sturen enkel meldingen." fout="Dit is geen geldig adres."><input type="email" defaultValue="bart@" /></Veld>
      <div style={{ marginTop: 10 }}>
        <KopieerVeld label="Deellink" code waarde="https://voorbeeld.be/deel/abc123" kopieer="Kopieer" gekopieerd="Gekopieerd" mislukt="Selecteer en kopieer zelf" />
      </div>
      <div className="rij" style={{ marginTop: 10 }}>
        <Knop soort="tweede" maat="klein" onClick={() => setToon('ok')}>Toon melding</Knop>
        <Knop soort="tweede" maat="klein" onClick={() => setToon('fout')}>Toon fout</Knop>
      </div>
      {toon && <Melding key={toon + Math.random()} fout={toon === 'fout'} sluitLabel="Sluiten" duur={3000} onSluit={() => setToon(null)}>
        {toon === 'fout' ? 'Bewaren lukte niet. Probeer opnieuw.' : `Bewaard (${naam})`}
      </Melding>}
    </section>
  );
}

function SchakelaarVoorbeeld() {
  const [aan, setAan] = useState(true);
  return <Schakelaar aan={aan} onWissel={setAan} tekst={aan ? 'Meldingen staan aan' : 'Meldingen staan uit'} />;
}

function Iconen() {
  const alias = Object.fromEntries(Object.entries(ALIASSEN).map(([a, d]) => [d, a]));
  return (
    <section className="kolom thema-shifora iconen">
      <h2>Iconen ({ICOONNAMEN.length})</h2>
      <div className="raster">
        {ICOONNAMEN.map(n => (
          <figure key={n}><Icoon naam={n} maat={24} /><figcaption>{n}{alias[n] ? <small> ({alias[n]})</small> : null}</figcaption></figure>
        ))}
      </div>
    </section>
  );
}

createRoot(document.getElementById('app')!).render(
  <>
    <div className="kolommen">{THEMAS.map(t => <Kolom key={t.naam} {...t} />)}</div>
    <Iconen />
  </>,
);
