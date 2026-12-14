'use client';

import type { ComponentProps, ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { Icoon, type IcoonNaam } from './Icoon';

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

export type KnopProps = ComponentProps<'button'> & {
  soort?: KnopSoort;
  maat?: KnopMaat;
  /** Icoon vóór de tekst. */
  icoon?: IcoonNaam;
  /** Toon een draaiertje en blokkeer de knop. */
  bezig?: boolean;
  /** Tekst tijdens bezig (bv. "Bezig met bewaren…"); standaard blijft de gewone tekst staan. */
  bezigTekst?: ReactNode;
  /** Volle rode knop (enkel bij soort gevaar), bv. de ja-knop in een bevestigingsvenster. */
  vol?: boolean;
  /** Toon bezig zolang het omringende formulier verstuurd wordt (server action). */
  volgFormulier?: boolean;
};

export function Knop({
  soort,
  maat,
  icoon,
  bezig,
  bezigTekst,
  vol,
  volgFormulier = false,
  type = 'button',
  className,
  children,
  disabled,
  ...rest
}: KnopProps) {
  const formulier = useFormStatus();
  const isBezig = Boolean(bezig || (volgFormulier && formulier.pending));
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled || isBezig}
      aria-busy={isBezig || undefined}
      className={knopKlassen({ soort, maat, vol, className })}
    >
      {isBezig ? <span className="md-draaier" aria-hidden="true" /> : icoon ? <Icoon naam={icoon} /> : null}
      {isBezig && bezigTekst ? bezigTekst : children}
    </button>
  );
}

export type IcoonKnopProps = Omit<ComponentProps<'button'>, 'children'> & {
  icoon: IcoonNaam;
  /** Verplicht: de naam van de knop, voor schermlezers (aria-label) en als tooltip (title). */
  label: string;
  soort?: KnopSoort;
  maat?: KnopMaat;
  bezig?: boolean;
};

/** Knop met enkel een icoon (vuilbakje, potlood, kopiëren…). De naam staat in aria-label en title. */
export function IcoonKnop({ icoon, label, soort = 'stil', maat, bezig, title, type = 'button', className, disabled, ...rest }: IcoonKnopProps) {
  return (
    <button
      {...rest}
      type={type}
      aria-label={label}
      title={title ?? label}
      disabled={disabled || bezig}
      aria-busy={bezig || undefined}
      className={knopKlassen({ soort, maat, icoon: true, className })}
    >
      {bezig ? <span className="md-draaier" aria-hidden="true" /> : <Icoon naam={icoon} />}
    </button>
  );
}
