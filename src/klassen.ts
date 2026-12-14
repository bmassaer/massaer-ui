// Geen 'use client': knopKlassen() moet ook in een servercomponent opgeroepen kunnen worden
// (een functie uit een clientmodule kan dat niet).
export type KnopSoort = 'primair' | 'tweede' | 'gevaar' | 'stil';
export type KnopMaat = 'klein' | 'gewoon' | 'groot';

/**
 * De klassen van een knop, voor een link of ander element dat als knop oogt:
 * <a href="…" className={knopKlassen({ soort: 'tweede' })}>…</a>
 */
export function knopKlassen({
  soort = 'primair',
  maat = 'gewoon',
  icoon = false,
  vol = false,
  className,
}: { soort?: KnopSoort; maat?: KnopMaat; icoon?: boolean; vol?: boolean; className?: string } = {}) {
  return [
    'md-knop',
    soort !== 'primair' && `md-knop--${soort}`,
    maat !== 'gewoon' && `md-knop--${maat}`,
    icoon && 'md-knop--icoon',
    vol && 'md-knop--vol',
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

