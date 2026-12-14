'use client';

import { useState, type ReactNode } from 'react';
import { IcoonKnop, Knop } from './Knop.js';
import type { KnopMaat, KnopSoort } from './klassen.js';
import type { IcoonNaam } from './Icoon.js';
import { Venster } from './Venster.js';

export type BevestigKnopProps = {
  /** Naam van de knop (tekst, of aria-label/title als alleenIcoon). */
  label: string;
  icoon?: IcoonNaam;
  /** Toon enkel het icoon; label wordt dan de naam voor schermlezers en tooltip. */
  alleenIcoon?: boolean;
  soort?: KnopSoort;
  maat?: KnopMaat;
  disabled?: boolean;
  className?: string;

  /** De vraag in het venster, bv. "Deze post verwijderen?" */
  vraag: ReactNode;
  /** Korte uitleg onder de vraag, bv. "Dit kan niet ongedaan gemaakt worden." */
  uitleg?: ReactNode;
  /** Tekst van de ja-knop; standaard het label. */
  bevestigTekst?: string;
  annuleerTekst?: string;
  /** Soort van de knop Annuleren; Shifora gebruikt 'gevaar' (huisregel: Annuleren is rood). */
  annuleerSoort?: KnopSoort;
  bezigTekst?: string;
  /** Ja-knop als volle rode knop (verwijderen, weigeren). Standaard: zo als soort gevaar is. */
  gevaar?: boolean;

  /**
   * Wat er na "ja" gebeurt. Zonder onBevestig moet de knop in een <form> staan: de ja-knop
   * verstuurt dan dat formulier (ook een server action) en toont "bezig" tot het klaar is.
   * Met onBevestig: de functie wordt opgeroepen; geeft ze een promise terug, dan blijft het
   * venster open met "bezig" tot ze klaar is. Bij een fout blijft het venster open.
   */
  onBevestig?: () => void | Promise<void>;
  /** name/value van de ja-knop, voor een formulier met meerdere acties. */
  name?: string;
  value?: string;
};

/**
 * Knop die eerst om bevestiging vraagt in een eigen venster. Vervangt confirm() van de browser:
 * sommige browsers (of "deze pagina geen vensters meer laten tonen") geven daar stil "nee" terug,
 * waardoor een klik zichtbaar niets deed (ervaring Zendbrief).
 */
export function BevestigKnop({
  label,
  icoon,
  alleenIcoon = false,
  soort = 'tweede',
  maat,
  disabled,
  className,
  vraag,
  uitleg,
  bevestigTekst,
  annuleerTekst = 'Annuleren',
  annuleerSoort = 'tweede',
  bezigTekst = 'Bezig…',
  gevaar,
  onBevestig,
  name,
  value,
}: BevestigKnopProps) {
  const [open, setOpen] = useState(false);
  const [bezig, setBezig] = useState(false);
  const isGevaar = gevaar ?? soort === 'gevaar';

  async function ja() {
    if (!onBevestig) return;
    try {
      const uit = onBevestig();
      if (uit && typeof (uit as Promise<void>).then === 'function') {
        setBezig(true);
        await uit;
      }
      setOpen(false);
    } catch {
      // venster blijft open; de app toont zelf de fout
    } finally {
      setBezig(false);
    }
  }

  return (
    <>
      {alleenIcoon && icoon ? (
        <IcoonKnop icoon={icoon} label={label} soort={soort} maat={maat} disabled={disabled} className={className} onClick={() => setOpen(true)} />
      ) : (
        <Knop icoon={icoon} soort={soort} maat={maat} disabled={disabled} className={className} onClick={() => setOpen(true)}>
          {label}
        </Knop>
      )}
      <Venster open={open} onSluit={() => { if (!bezig) setOpen(false); }} titel={vraag}>
        {uitleg ? <p className="md-venster-tekst">{uitleg}</p> : null}
        <div className="md-venster-acties">
          <Knop soort={annuleerSoort} disabled={bezig} onClick={() => setOpen(false)}>{annuleerTekst}</Knop>
          {onBevestig ? (
            <Knop soort={isGevaar ? 'gevaar' : 'primair'} vol={isGevaar} bezig={bezig} bezigTekst={bezigTekst} onClick={ja} data-bevestig="">
              {bevestigTekst ?? label}
            </Knop>
          ) : (
            <Knop type="submit" name={name} value={value} soort={isGevaar ? 'gevaar' : 'primair'} vol={isGevaar} volgFormulier bezigTekst={bezigTekst} data-bevestig="">
              {bevestigTekst ?? label}
            </Knop>
          )}
        </div>
      </Venster>
    </>
  );
}

export type VerwijderKnopProps = Omit<BevestigKnopProps, 'icoon' | 'alleenIcoon' | 'soort' | 'vraag' | 'label'> & {
  /** Naam van de knop; standaard "Verwijderen". Liefst precies: "Verwijder deze post". */
  label?: string;
  /** Zonder vraag verwijdert de knop meteen (onKlik); met vraag eerst een bevestigingsvenster. */
  vraag?: ReactNode;
  onKlik?: () => void;
  type?: 'button' | 'submit';
};

/**
 * Verwijderen is altijd een rood vuilbakje zonder tekst, met de naam in aria-label en title
 * (huisregel Shifora, 6 december 2026). Enkel de ja-knop in het venster heeft tekst.
 */
export function VerwijderKnop({ label = 'Verwijderen', vraag, onKlik, type = 'button', maat, disabled, className, name, value, ...rest }: VerwijderKnopProps) {
  if (!vraag) {
    return (
      <IcoonKnop icoon="vuilbak" label={label} soort="gevaar" maat={maat} disabled={disabled} className={className}
        type={type} name={name} value={value} onClick={onKlik} data-verwijderknop="" />
    );
  }
  return (
    <BevestigKnop {...rest} label={label} icoon="vuilbak" alleenIcoon soort="gevaar" maat={maat} disabled={disabled}
      className={className} vraag={vraag} name={name} value={value} bevestigTekst={rest.bevestigTekst ?? 'Verwijderen'} />
  );
}
