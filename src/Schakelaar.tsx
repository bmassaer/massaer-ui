'use client';

import type { ComponentProps, ReactNode } from 'react';

export type SchakelaarProps = Omit<ComponentProps<'button'>, 'children' | 'onChange'> & {
  aan: boolean;
  /** Krijgt de nieuwe toestand. Niet nodig als de knop een formulier verstuurt (type="submit"). */
  onWissel?: (aan: boolean) => void;
  /** Tekst naast de schakelaar, bv. "Staat aan". Zonder tekst is aria-label verplicht. */
  tekst?: ReactNode;
};

/** Aan/uit-schakelaar (role="switch"). In een <form> met type="submit" verstuurt hij het formulier. */
export function Schakelaar({ aan, onWissel, tekst, type = 'button', className, onClick, ...rest }: SchakelaarProps) {
  return (
    <button
      {...rest}
      type={type}
      role="switch"
      aria-checked={aan}
      className={['md-schakelaar', className].filter(Boolean).join(' ')}
      onClick={e => { onClick?.(e); if (!e.defaultPrevented) onWissel?.(!aan); }}
    >
      <span className="md-schakelaar-baan" aria-hidden="true"><span className="md-schakelaar-bol" /></span>
      {tekst != null && <span className="md-schakelaar-tekst">{tekst}</span>}
    </button>
  );
}
