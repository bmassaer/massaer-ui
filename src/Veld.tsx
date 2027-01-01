'use client';

import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from 'react';

export type VeldProps = {
  label: ReactNode;
  /** Korte uitleg onder het veld. */
  hulp?: ReactNode;
  /** Foutmelding onder het veld (maakt het veld ook aria-invalid). */
  fout?: ReactNode;
  /** Toont een sterretje achter de naam. */
  verplicht?: boolean;
  /** Eén invoerelement (input, select, textarea); het krijgt id, aria-describedby en aria-invalid. */
  children: ReactElement<{ id?: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean; className?: string }>;
  className?: string;
};

/** Naam, invoer, uitleg en fout van een formulierveld, altijd in dezelfde volgorde en vorm. */
export function Veld({ label, hulp, fout, verplicht, children, className }: VeldProps) {
  const eigenId = useId();
  const kind = isValidElement(children) ? children : null;
  const id = kind?.props.id ?? eigenId;
  const hulpId = hulp ? `${id}-hulp` : undefined;
  const foutId = fout ? `${id}-fout` : undefined;
  const beschreven = [kind?.props['aria-describedby'], hulpId, foutId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={['md-veld', fout && 'md-veld--fout', className].filter(Boolean).join(' ')}>
      <label htmlFor={id} className="md-veld-label">
        {label}
        {verplicht && <span className="md-veld-verplicht" aria-hidden="true"> *</span>}
      </label>
      {kind
        ? cloneElement(kind, {
            id,
            'aria-describedby': beschreven,
            'aria-invalid': fout ? true : kind.props['aria-invalid'],
            className: ['md-veld-invoer', kind.props.className].filter(Boolean).join(' '),
          })
        : children}
      {hulp && <small id={hulpId} className="md-veld-hulp">{hulp}</small>}
      {fout && <small id={foutId} className="md-veld-foutmelding" role="alert">{fout}</small>}
    </div>
  );
}
