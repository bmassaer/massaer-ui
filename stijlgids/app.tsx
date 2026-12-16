import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BevestigKnop, ICOONNAMEN, ALIASSEN, Icoon, IcoonKnop, Knop, VerwijderKnop, type KnopSoort } from '../src';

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
    </section>
  );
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
