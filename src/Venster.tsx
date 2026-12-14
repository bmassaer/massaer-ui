'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { IcoonKnop } from './Knop.js';

export type VensterProps = {
  open: boolean;
  /** Wordt opgeroepen bij Esc, een klik naast het venster of de sluitknop. */
  onSluit: () => void;
  titel?: ReactNode;
  /** Naam van de sluitknop (kruisje rechtsboven). Zonder deze tekst is er geen kruisje. */
  sluitLabel?: string;
  breed?: boolean;
  className?: string;
  children?: ReactNode;
};

/**
 * Modaal venster op <dialog> (Esc, focus en achtergrond regelt de browser). Gestuurd met open/onSluit.
 * Staat het venster in een <form>, dan verstuurt een submitknop erin dat formulier.
 */
export function Venster({ open, onSluit, titel, sluitLabel, breed, className, children }: VensterProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titelId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={['md-venster', breed && 'md-venster--breed', className].filter(Boolean).join(' ')}
      aria-labelledby={titel ? titelId : undefined}
      onClose={() => { if (open) onSluit(); }}
      onCancel={e => { e.preventDefault(); onSluit(); }}
      onClick={e => { if (e.target === ref.current) onSluit(); }}
    >
      {(titel || sluitLabel) && (
        <div className="md-venster-kop">
          {titel ? <h2 id={titelId} className="md-venster-titel">{titel}</h2> : <span />}
          {sluitLabel && <IcoonKnop icoon="kruis" label={sluitLabel} maat="klein" onClick={onSluit} />}
        </div>
      )}
      {children}
    </dialog>
  );
}
