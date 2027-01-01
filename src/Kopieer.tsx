'use client';

import { useId, useState } from 'react';
import { Knop } from './Knop.js';
import type { KnopMaat, KnopSoort } from './klassen.js';

export type KopieerTeksten = {
  /** Tekst op de knop, bv. "Kopieer". */
  kopieer: string;
  /** Even te zien na het kopiëren, bv. "Gekopieerd". */
  gekopieerd: string;
  /** Als het klembord niet lukt, bv. "Selecteer en kopieer zelf". */
  mislukt?: string;
};

export type KopieerKnopProps = KopieerTeksten & {
  tekst: string;
  soort?: KnopSoort;
  maat?: KnopMaat;
  className?: string;
  /** Lukt het klembord niet, dan wordt dit veld geselecteerd zodat Ctrl+C werkt. */
  veldId?: string;
};

/** Zet een tekst op het klembord en toont twee seconden "Gekopieerd". */
export function KopieerKnop({ tekst, kopieer, gekopieerd, mislukt, soort = 'tweede', maat = 'klein', className, veldId }: KopieerKnopProps) {
  const [staat, setStaat] = useState<'rust' | 'gedaan' | 'mislukt'>('rust');
  async function kopieerNu() {
    try {
      await navigator.clipboard.writeText(tekst);
      setStaat('gedaan');
    } catch {
      if (veldId) (document.getElementById(veldId) as HTMLInputElement | null)?.select();
      setStaat('mislukt');
    }
    setTimeout(() => setStaat('rust'), 2000);
  }
  return (
    <Knop soort={soort} maat={maat} icoon={staat === 'gedaan' ? 'vink' : 'kopieer'} className={className} aria-live="polite" onClick={kopieerNu}>
      {staat === 'gedaan' ? gekopieerd : staat === 'mislukt' && mislukt ? mislukt : kopieer}
    </Knop>
  );
}

export type KopieerVeldProps = KopieerTeksten & {
  waarde: string;
  /** Naam van het veld, voor schermlezers. */
  label: string;
  /** Vaste breedte letters (code, sleutels, adressen). */
  code?: boolean;
  className?: string;
};

/** Alleen-lezen veld met een kopieerknop ernaast; een klik in het veld selecteert alles. */
export function KopieerVeld({ waarde, label, code, className, ...teksten }: KopieerVeldProps) {
  const id = useId();
  return (
    <span className={['md-kopieerveld', className].filter(Boolean).join(' ')}>
      <input id={id} type="text" readOnly value={waarde} aria-label={label} onFocus={e => e.currentTarget.select()}
        className={code ? 'md-veld-invoer md-veld-invoer--code' : 'md-veld-invoer'} />
      <KopieerKnop tekst={waarde} veldId={id} {...teksten} />
    </span>
  );
}
