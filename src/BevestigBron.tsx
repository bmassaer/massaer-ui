'use client';

import { createContext, useCallback, useContext, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Knop, type KnopProps } from './Knop.js';
import type { KnopSoort } from './klassen.js';
import { Venster } from './Venster.js';

export type BevestigOpties = {
  /** De vraag, bv. "Deze shift verwijderen?" */
  vraag: ReactNode;
  /** Korte uitleg onder de vraag. */
  uitleg?: ReactNode;
  /** Tekst van de ja-knop; standaard verwijderTekst (bij gevaar) of bevestigTekst van de bron. */
  bevestigTekst?: string;
  /** Ja-knop als volle rode knop (verwijderen, schrappen, leegmaken). */
  gevaar?: boolean;
};

type Vraag = (opties: BevestigOpties | string) => Promise<boolean>;

const Context = createContext<Vraag | null>(null);

export type BevestigBronProps = {
  children: ReactNode;
  annuleerTekst?: string;
  /** Standaardtekst van de ja-knop bij een gewone vraag. */
  bevestigTekst?: string;
  /** Standaardtekst van de ja-knop bij gevaar. */
  verwijderTekst?: string;
  /** Soort van de knop Annuleren; Shifora gebruikt 'gevaar' (huisregel: Annuleren is rood). */
  annuleerSoort?: KnopSoort;
};

/**
 * Eén bevestigingsvenster voor de hele app. Zet dit één keer rond de app (layout); daarna vraagt
 * useBevestig() overal om bevestiging, als vervanger van confirm() van de browser:
 *   if (await bevestig('Deze shift verwijderen?')) …
 */
export function BevestigBron({ children, annuleerTekst = 'Annuleren', bevestigTekst = 'Bevestigen', verwijderTekst = 'Verwijderen', annuleerSoort = 'tweede' }: BevestigBronProps) {
  const [open, setOpen] = useState<BevestigOpties | null>(null);
  const antwoord = useRef<((ja: boolean) => void) | null>(null);

  const vraag = useCallback<Vraag>(opties => {
    const o = typeof opties === 'string' ? { vraag: opties } : opties;
    antwoord.current?.(false); // een vorige, nog open vraag geldt als nee
    return new Promise<boolean>(klaar => {
      antwoord.current = klaar;
      setOpen(o);
    });
  }, []);

  function sluit(ja: boolean) {
    antwoord.current?.(ja);
    antwoord.current = null;
    setOpen(null);
  }

  const jaKnop: KnopProps = open?.gevaar ? { soort: 'gevaar', vol: true } : { soort: 'primair' };
  return (
    <Context.Provider value={vraag}>
      {children}
      <Venster open={open !== null} onSluit={() => sluit(false)} titel={open?.vraag} className="md-bevestig">
        {open?.uitleg ? <p className="md-venster-tekst">{open.uitleg}</p> : null}
        <div className="md-venster-acties">
          <Knop soort={annuleerSoort} onClick={() => sluit(false)}>{annuleerTekst}</Knop>
          <Knop {...jaKnop} onClick={() => sluit(true)} data-bevestig="">
            {open?.bevestigTekst ?? (open?.gevaar ? verwijderTekst : bevestigTekst)}
          </Knop>
        </div>
      </Venster>
    </Context.Provider>
  );
}

/**
 * Vraag om bevestiging in het venster van BevestigBron. Geeft een promise met true (ja) of false.
 * Zonder BevestigBron valt het terug op confirm() van de browser.
 */
export function useBevestig(): Vraag {
  const vraag = useContext(Context);
  return vraag ?? (async opties => {
    const o = typeof opties === 'string' ? { vraag: opties } : opties;
    return window.confirm(typeof o.vraag === 'string' ? o.vraag : '');
  });
}

const doorgelaten = new WeakSet<HTMLFormElement>();

/**
 * Voor onSubmit van een formulier: houdt het versturen tegen, vraagt om bevestiging en verstuurt
 * daarna opnieuw (met dezelfde verzendknop) als het antwoord ja is.
 *   const bevestigFormulier = useBevestigFormulier();
 *   <form action={…} onSubmit={e => bevestigFormulier(e, { vraag: '…' })}>
 */
export function useBevestigFormulier() {
  const bevestig = useBevestig();
  return useCallback(async (e: FormEvent<HTMLFormElement>, opties: BevestigOpties | string) => {
    const formulier = e.currentTarget;
    if (doorgelaten.has(formulier)) {
      doorgelaten.delete(formulier);
      return;
    }
    e.preventDefault();
    const knop = (e.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
    if (await bevestig(opties)) {
      doorgelaten.add(formulier);
      formulier.requestSubmit(knop ?? undefined);
    }
  }, [bevestig]);
}
