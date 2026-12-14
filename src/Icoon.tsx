import type { SVGProps } from 'react';
import { ALIASSEN, ICONEN } from './iconen-set.js';

export type IcoonNaam = keyof typeof ICONEN | keyof typeof ALIASSEN;

export const ICOONNAMEN = Object.keys(ICONEN) as (keyof typeof ICONEN)[];

/** De tekening bij een naam (een alias wijst naar de gedeelde tekening). */
export function icoonTekening(naam: IcoonNaam) {
  const echt = (ALIASSEN as Record<string, keyof typeof ICONEN>)[naam] ?? naam;
  return ICONEN[echt as keyof typeof ICONEN];
}

/**
 * Lijnicoon in de huisstijl van Massaer Digital. Kleur volgt de tekst (currentColor), de lijndikte
 * komt uit het token --md-icoon-lijn. Zonder label is het icoon versiering (aria-hidden); met label
 * krijgt het role="img". Een icoon in een knop krijgt geen label: de knop draagt de naam.
 */
export function Icoon({
  naam,
  maat = '1.25em',
  label,
  className,
  ...rest
}: { naam: IcoonNaam; maat?: number | string; label?: string; className?: string } & Omit<SVGProps<SVGSVGElement>, 'children'>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={maat}
      height={maat}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
      className={className ? `md-icoon ${className}` : 'md-icoon'}
      data-icoon={naam}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true, focusable: 'false' })}
    >
      {label ? <title>{label}</title> : null}
      {icoonTekening(naam)}
    </svg>
  );
}
