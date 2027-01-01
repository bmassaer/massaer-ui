'use client';

import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { Icoon, type IcoonNaam } from './Icoon.js';

export type KeuzeOptie = {
  waarde: string;
  titel: ReactNode;
  /** Eén korte zin onder de titel. */
  uitleg?: ReactNode;
  icoon?: IcoonNaam;
  /** Eigen kleur van dit kaartje (rand links en gekozen-vlak), bv. de kleur van een groep. */
  kleur?: string;
  uit?: boolean;
};

type Gemeen = {
  opties: KeuzeOptie[];
  /** Naam van de groep, voor schermlezers. */
  label: string;
  /** Naam van een verborgen veld, zodat de keuze mee verstuurd wordt in een <form>. */
  naam?: string;
  /** Kleinere kaartjes (minder opvulling, smallere kolom). */
  klein?: boolean;
  className?: string;
};

export type KeuzeKaartenProps =
  | (Gemeen & { meerdere?: false; waarde?: string | null; standaard?: string | null; onKies?: (waarde: string) => void })
  | (Gemeen & { meerdere: true; waarde?: string[]; standaard?: string[]; onKies?: (waarden: string[]) => void });

/**
 * Kaartjes om te kiezen, in plaats van keuzerondjes of een keuzelijst. Met meerdere kies je er
 * meer dan één (aan/uit per kaartje). Gestuurd (waarde + onKies) of op zichzelf (standaard).
 * Pijltjestoetsen gaan naar het volgende kaartje.
 */
export function KeuzeKaarten(props: KeuzeKaartenProps) {
  const { opties, label, naam, klein, className } = props;
  const meerdere = props.meerdere === true;
  const [eigen, setEigen] = useState<string[]>(() => naarLijst(props.standaard));
  const gekozen = props.waarde !== undefined ? naarLijst(props.waarde) : eigen;
  const knoppen = useRef<(HTMLButtonElement | null)[]>([]);

  function kies(w: string) {
    const nieuw = meerdere ? (gekozen.includes(w) ? gekozen.filter(x => x !== w) : [...gekozen, w]) : [w];
    if (props.waarde === undefined) setEigen(nieuw);
    if (props.meerdere) props.onKies?.(nieuw);
    else props.onKies?.(w);
  }

  function toets(e: KeyboardEvent, i: number) {
    const stap = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!stap) return;
    e.preventDefault();
    for (let n = 1; n <= opties.length; n++) {
      const j = (i + stap * n + opties.length) % opties.length;
      if (!opties[j].uit) {
        knoppen.current[j]?.focus();
        if (!meerdere) kies(opties[j].waarde);
        return;
      }
    }
  }

  // Bij één keuze is enkel het gekozen kaartje (of het eerste) met Tab bereikbaar.
  const tabIndexVan = (o: KeuzeOptie, i: number) =>
    meerdere ? undefined : (gekozen.length ? gekozen[0] === o.waarde : i === opties.findIndex(x => !x.uit)) ? 0 : -1;

  return (
    <div
      role={meerdere ? 'group' : 'radiogroup'}
      aria-label={label}
      className={['md-kaarten', klein && 'md-kaarten--klein', className].filter(Boolean).join(' ')}
    >
      {opties.map((o, i) => {
        const aan = gekozen.includes(o.waarde);
        return (
          <button
            key={o.waarde}
            ref={el => { knoppen.current[i] = el; }}
            type="button"
            role={meerdere ? undefined : 'radio'}
            aria-checked={meerdere ? undefined : aan}
            aria-pressed={meerdere ? aan : undefined}
            tabIndex={tabIndexVan(o, i)}
            disabled={o.uit}
            onClick={() => kies(o.waarde)}
            onKeyDown={e => toets(e, i)}
            className={['md-kaart', 'md-kaart--keuze', o.kleur && 'md-kaart--kleur'].filter(Boolean).join(' ')}
            style={o.kleur ? ({ '--md-kaart-kleur': o.kleur } as CSSProperties) : undefined}
          >
            {o.icoon && <Icoon naam={o.icoon} className="md-kaart-icoon" />}
            <span className="md-kaart-tekst">
              <span className="md-kaart-titel">{o.titel}</span>
              {o.uitleg && <span className="md-kaart-uitleg">{o.uitleg}</span>}
            </span>
            <Icoon naam="vink" className="md-kaart-vink" />
          </button>
        );
      })}
      {naam && gekozen.map(w => <input key={w} type="hidden" name={naam} value={w} />)}
    </div>
  );
}

function naarLijst(w: string | string[] | null | undefined): string[] {
  return w == null ? [] : Array.isArray(w) ? w : [w];
}

export type VervolgKaart = {
  id: string;
  titel: ReactNode;
  uitleg?: ReactNode;
  icoon?: IcoonNaam;
  /** Wat onder het kaartje opengaat als je het kiest (meestal een formulier). */
  vervolg: ReactNode;
  /** Een knop naast het kaartje, in hetzelfde kader (bv. Leeg indienen). */
  actie?: ReactNode;
};

export type VervolgKaartenProps = {
  kaarten: VervolgKaart[];
  /** Kaartje dat bij het openen al open staat. */
  standaard?: string | null;
  /** Gestuurd: welk kaartje open staat (null = geen). */
  open?: string | null;
  onOpen?: (id: string | null) => void;
  className?: string;
};

/**
 * Kaartjes onder elkaar; een klik opent de vervolgstap eronder (en sluit een ander kaartje).
 * Nog eens klikken sluit ze weer. Zo kies je eerst wat je wil doen en vul je dan pas in.
 */
export function VervolgKaarten({ kaarten, standaard, open, onOpen, className }: VervolgKaartenProps) {
  const [eigen, setEigen] = useState<string | null>(standaard ?? null);
  const gekozen = open !== undefined ? open : eigen;
  function wissel(id: string) {
    const nieuw = gekozen === id ? null : id;
    if (open === undefined) setEigen(nieuw);
    onOpen?.(nieuw);
  }
  return (
    <ul className={['md-vervolgkaarten', className].filter(Boolean).join(' ')}>
      {kaarten.map(k => {
        const aan = gekozen === k.id;
        const knop = (
          <button type="button" aria-expanded={aan} onClick={() => wissel(k.id)} className="md-kaart-knop">
            {k.icoon && <Icoon naam={k.icoon} className="md-kaart-icoon" />}
            <span className="md-kaart-tekst">
              <span className="md-kaart-titel">{k.titel}</span>
              {k.uitleg && <span className="md-kaart-uitleg">{k.uitleg}</span>}
            </span>
          </button>
        );
        return (
          <li key={k.id} className="md-vervolgkaart">
            <div className="md-kaart md-kaart--vervolg" data-open={aan ? '' : undefined}>
              {knop}
              {k.actie && <div className="md-kaart-actie">{k.actie}</div>}
            </div>
            {aan && <div className="md-vervolgstap">{k.vervolg}</div>}
          </li>
        );
      })}
    </ul>
  );
}
