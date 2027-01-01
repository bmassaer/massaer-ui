'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Icoon } from './Icoon.js';

export type MeldingProps = {
  children: ReactNode;
  /** Een fout blijft staan tot je ze sluit; een gewone melding verdwijnt na `duur` ms. */
  fout?: boolean;
  /** Ook een gewone melding blijft staan. */
  blijf?: boolean;
  duur?: number;
  /** Naam van het sluitkruisje, bv. "Sluiten". */
  sluitLabel: string;
  /** Adresparameters die de melding veroorzaakten (bv. ok, fout): ze worden uit het adres gewist,
   *  zodat de melding niet terugkomt bij vernieuwen. */
  wisParameters?: string[];
  /** Een knop in de melding, bv. Ongedaan maken. */
  actie?: ReactNode;
  onSluit?: () => void;
};

/**
 * Korte melding na een actie ("Bewaard", een fout) als pop-up bovenaan (op de gsm onderaan),
 * zodat de pagina niet verspringt.
 */
export function Melding({ children, fout = false, blijf = false, duur = 5000, sluitLabel, wisParameters, actie, onSluit }: MeldingProps) {
  const [open, setOpen] = useState(true);
  const wis = wisParameters?.join(',');
  useEffect(() => {
    if (!wis) return;
    try {
      const u = new URL(window.location.href);
      for (const p of wis.split(',')) u.searchParams.delete(p);
      window.history.replaceState(window.history.state, '', u.pathname + u.search + u.hash);
    } catch { /* adres laten zoals het is */ }
  }, [wis]);
  useEffect(() => {
    if (fout || blijf) return;
    const klok = setTimeout(() => { setOpen(false); onSluit?.(); }, duur);
    return () => clearTimeout(klok);
  }, [fout, blijf, duur, onSluit]);
  if (!open) return null;
  return (
    <div className={`md-melding ${fout ? 'md-melding--fout' : 'md-melding--ok'}`} role={fout ? 'alert' : 'status'}>
      <Icoon naam={fout ? 'waarschuwing' : 'vink'} className="md-melding-icoon" />
      <span className="md-melding-tekst">{children}</span>
      {actie}
      <button type="button" className="md-melding-sluit" aria-label={sluitLabel} title={sluitLabel}
        onClick={() => { setOpen(false); onSluit?.(); }}>
        <Icoon naam="kruis" />
      </button>
    </div>
  );
}
