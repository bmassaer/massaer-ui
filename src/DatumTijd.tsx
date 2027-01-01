'use client';

import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Icoon, type IcoonNaam } from './Icoon.js';
import { IcoonKnop } from './Knop.js';
import {
  datumVan, maandRaster, maskeerDatum, normaliseerDatum, normaliseerTijd, overschrijfDatum, overschrijfTijd,
  plusDagen, plusMaanden, toonDatum, vandaagIso, type DatumScheiding,
} from './datumRekenen.js';

// Eén manier om een datum of een uur in te vullen in alle apps (Bart, 1 januari 2027), overgenomen uit
// Shifora (DatumInvoer, TijdInvoer, KalenderKiezer, KlokKiezer, InvoerKader; oktober–december 2026):
// - je typt gewoon met het cijferklavier ("1011", "10/11", "1730", "17.30"); het veld zet de streepjes zelf;
// - het knopje rechts in het kader opent een venster: een kalender (maandag eerst, grote vakjes) of een klok;
// - een klik in een ingevuld veld selecteert alles, zodat typen de waarde vervangt;
// - het formulier krijgt via `name` altijd "JJJJ-MM-DD" of "HH:MM" (of "JJJJ-MM-DDTHH:MM" bij DatumTijdVeld).
// Nooit een kale <input type="date|time|datetime-local">: die is op een laptop piepklein en op sommige
// gsm's niet te wijzigen.

export type DatumTijdTeksten = {
  datumVoorbeeld: string;
  ongeldigeDatum: string;
  /** Met {min} = de vroegste dag. */
  teVroeg: string;
  kalender: string;
  vorigeMaand: string;
  volgendeMaand: string;
  vandaag: string;
  tijdVoorbeeld: string;
  ongeldigeTijd: string;
  klok: string;
  uren: string;
  minuten: string;
  kiesUur: string;
  kiesMinuten: string;
  nu: string;
};

export const DATUM_TIJD_NL: DatumTijdTeksten = {
  datumVoorbeeld: 'dd/mm/jjjj',
  ongeldigeDatum: 'Vul een geldige datum in, bv. 10/11/2027.',
  teVroeg: 'Kies {min} of later.',
  kalender: 'Kalender openen',
  vorigeMaand: 'Vorige maand',
  volgendeMaand: 'Volgende maand',
  vandaag: 'Vandaag',
  tijdVoorbeeld: 'uu:mm',
  ongeldigeTijd: 'Geef een tijd in als uu:mm, bv. 17:30.',
  klok: 'Kies op de klok',
  uren: 'Uren',
  minuten: 'Minuten',
  kiesUur: 'Kies het uur.',
  kiesMinuten: 'Kies de minuten.',
  nu: 'Nu',
};

const twee = (n: number) => String(n).padStart(2, '0');

// ---------- bouwstenen ----------

function useSelecteerBijFocus(uit?: boolean) {
  const netGefocust = useRef(false);
  return {
    onFocus: (e: React.FocusEvent<HTMLInputElement>) => {
      if (uit) return;
      netGefocust.current = true;
      e.currentTarget.select();
    },
    onMouseUp: (e: React.MouseEvent<HTMLInputElement>) => {
      if (netGefocust.current) e.preventDefault();
      netGefocust.current = false;
    },
  };
}

/** Eén omkaderd veld; een klik op de rand zet de cursor in het eerste vakje. */
function Kader({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={['md-invoer', className].filter(Boolean).join(' ')}
      onMouseDown={e => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        e.currentTarget.querySelector<HTMLInputElement>('input:not([type=hidden])')?.focus();
      }}
    >
      {children}
    </span>
  );
}

function KiesKnop({ label, open, icoon, onClick, knopRef }: {
  label: string; open: boolean; icoon: IcoonNaam; onClick: () => void; knopRef: RefObject<HTMLButtonElement | null>;
}) {
  return (
    <button ref={knopRef} type="button" className="md-invoer-knop" aria-haspopup="dialog" aria-expanded={open}
      aria-label={label} title={label} onClick={onClick}>
      <Icoon naam={icoon} />
    </button>
  );
}

/**
 * Het venster van de kalender en de klok: midden op het scherm, Escape of ernaast tikken sluit. Via een portal,
 * zodat een omringend <label> of <form> er niets van merkt.
 */
function KiesVenster({ label, onSluit, children }: { label: string; onSluit: () => void; children: ReactNode }) {
  const sluit = useRef(onSluit);
  useEffect(() => { sluit.current = onSluit; });
  useEffect(() => {
    const toets = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      sluit.current();
    };
    window.addEventListener('keydown', toets, true);
    return () => window.removeEventListener('keydown', toets, true);
  }, []);
  return createPortal(
    <div className="md-kies-achtergrond" onClick={onSluit}>
      <div role="dialog" aria-modal="true" aria-label={label} className="md-kies-venster" onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>,
    document.body,
  );
}

// ---------- kalender ----------

export type KalenderProps = {
  /** Gekozen dag, "JJJJ-MM-DD" of "". */
  gekozen: string;
  onKies: (datum: string) => void;
  teksten?: Partial<DatumTijdTeksten>;
  /** Taal van maand- en dagnamen, bv. "nl-BE", "fr-BE", "en-GB". */
  taal?: string;
  /** Dag die bij het openen de focus krijgt; standaard de gekozen dag of vandaag. */
  begin?: string;
  /** Vroegste dag die je kan kiezen, "JJJJ-MM-DD"; vroegere dagen staan uit. */
  min?: string;
};

/** Maandkalender, maandag eerst. Pijltjes per dag, PageUp/PageDown per maand, Enter kiest. */
export function Kalender({ gekozen, onKies, teksten, taal = 'nl-BE', begin, min }: KalenderProps) {
  const t = { ...DATUM_TIJD_NL, ...teksten };
  const [focus, setFocus] = useState(begin || gekozen || vandaagIso());
  const raster = useRef<HTMLDivElement>(null);
  const eersteKeer = useRef(true);
  useEffect(() => {
    raster.current?.querySelector<HTMLButtonElement>(`[data-dag="${focus}"]`)?.focus({ preventScroll: eersteKeer.current });
    eersteKeer.current = false;
  }, [focus]);

  const vandaag = vandaagIso();
  const maand = focus.slice(0, 7);
  const dagen = maandRaster(focus);
  const titel = new Intl.DateTimeFormat(taal, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(datumVan(focus));
  const weekdag = new Intl.DateTimeFormat(taal, { weekday: 'short', timeZone: 'UTC' });
  const lang = new Intl.DateTimeFormat(taal, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

  function toets(e: React.KeyboardEvent) {
    const stap: Record<string, string> = {
      ArrowLeft: plusDagen(focus, -1), ArrowRight: plusDagen(focus, 1),
      ArrowUp: plusDagen(focus, -7), ArrowDown: plusDagen(focus, 7),
      PageUp: plusMaanden(focus, -1), PageDown: plusMaanden(focus, 1),
    };
    if (stap[e.key]) { e.preventDefault(); setFocus(stap[e.key]!); }
  }

  return (
    <div className="md-kalender">
      <div className="md-kalender-kop">
        <IcoonKnop icoon="pijl-links" label={t.vorigeMaand} maat="klein" onClick={() => setFocus(plusMaanden(focus, -1))} />
        <p className="md-kalender-titel" aria-live="polite">{titel}</p>
        <IcoonKnop icoon="pijl-rechts" label={t.volgendeMaand} maat="klein" onClick={() => setFocus(plusMaanden(focus, 1))} />
      </div>
      <div className="md-kalender-weekdagen" aria-hidden="true">
        {dagen.slice(0, 7).map(d => <span key={d}>{weekdag.format(datumVan(d)).replace('.', '')}</span>)}
      </div>
      <div ref={raster} role="grid" className="md-kalender-dagen" onKeyDown={toets}>
        {dagen.map(d => (
          <button
            key={d}
            type="button"
            data-dag={d}
            tabIndex={d === focus ? 0 : -1}
            aria-label={lang.format(datumVan(d))}
            aria-pressed={d === gekozen}
            aria-current={d === vandaag ? 'date' : undefined}
            disabled={!!min && d < min}
            className={['md-kalender-dag', d.slice(0, 7) !== maand && 'md-kalender-dag--buiten'].filter(Boolean).join(' ')}
            onClick={() => onKies(d)}
          >
            {Number(d.slice(8))}
          </button>
        ))}
      </div>
      <div className="md-kies-acties">
        <button type="button" className="md-knop md-knop--tweede md-knop--klein" disabled={!!min && vandaag < min} onClick={() => onKies(vandaag)}>{t.vandaag}</button>
      </div>
    </div>
  );
}

// ---------- klok ----------

const UREN_BUITEN = Array.from({ length: 12 }, (_, i) => i + 1);
const UREN_BINNEN = Array.from({ length: 12 }, (_, i) => (i + 13) % 24);
const MINUTEN = Array.from({ length: 12 }, (_, i) => i * 5);
const STRAAL_BUITEN = 80;
const STRAAL_BINNEN = 52;

function opHoek(graden: number, straal: number) {
  const hoek = graden * (Math.PI / 180);
  return { x: 100 + straal * Math.sin(hoek), y: 100 - straal * Math.cos(hoek) };
}
const plaats = (index: number, straal: number) => opHoek(((index + 1) % 12) * 30, straal);

export type KlokProps = {
  /** "HH:MM" of "". */
  tijd: string;
  /** Bij elke beweging van de wijzer. */
  onKies: (tijd: string) => void;
  /** Na het kiezen van de minuten. */
  onKlaar?: () => void;
  teksten?: Partial<DatumTijdTeksten>;
};

/**
 * Klok met uren (buiten 1–12, binnen 13–00) en dan minuten. Tikken of slepen; bij loslaten van het uur
 * springt de klok naar de minuten, zoals op Android. Een tik op de minuten valt op 5 minuten, slepen per minuut.
 */
export function Klok({ tijd, onKies, onKlaar, teksten }: KlokProps) {
  const t = { ...DATUM_TIJD_NL, ...teksten };
  const [stand, setStand] = useState<'uur' | 'min'>('uur');
  const [uur = '', min = ''] = (tijd ?? '').slice(0, 5).split(':');
  const vlak = useRef<SVGSVGElement>(null);
  const sleep = useRef<{ bewogen: boolean } | null>(null);
  const u = /^\d{1,2}$/.test(uur) ? Number(uur) : null;
  const m = /^\d{1,2}$/.test(min) ? Number(min) : null;
  const gekozen = u !== null && u <= 23 && (m === null || m <= 59);

  function kiesOp(e: React.PointerEvent<SVGSVGElement>, eind: boolean) {
    const r = vlak.current?.getBoundingClientRect();
    if (!r) return;
    const x = ((e.clientX - r.left) / r.width) * 200 - 100;
    const y = ((e.clientY - r.top) / r.height) * 200 - 100;
    const graden = (Math.atan2(x, -y) * (180 / Math.PI) + 360) % 360;
    if (stand === 'uur') {
      const stap = Math.round(graden / 30) % 12;
      const binnen = Math.hypot(x, y) < (STRAAL_BUITEN + STRAAL_BINNEN) / 2;
      const nieuw = binnen ? (stap === 0 ? 0 : stap + 12) : stap === 0 ? 12 : stap;
      onKies(`${twee(nieuw)}:${min || '00'}`);
      if (eind) setStand('min');
    } else {
      const precies = Math.round(graden / 6) % 60;
      const nieuw = eind && !sleep.current?.bewogen ? (Math.round(graden / 30) % 12) * 5 : precies;
      onKies(`${uur || '00'}:${twee(nieuw)}`);
      if (eind) onKlaar?.();
    }
  }

  function cijfer(waarde: number, x: number, y: number, isGekozen: boolean, klein: boolean) {
    return (
      <g key={`${klein}-${waarde}`} className={isGekozen ? 'md-klok-cijfer md-klok-cijfer--gekozen' : 'md-klok-cijfer'}>
        <circle cx={x} cy={y} r={klein ? 12 : 14} />
        <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={klein ? 11 : 13}>{twee(waarde)}</text>
      </g>
    );
  }

  const w = gekozen ? (stand === 'uur'
    ? opHoek((u! % 12) * 30, u === 0 || u! > 12 ? STRAAL_BINNEN : STRAAL_BUITEN)
    : opHoek((m ?? 0) * 6, STRAAL_BUITEN)) : null;

  return (
    <div className="md-klok">
      <div className="md-klok-standen" role="group" aria-label={t.klok}>
        {(['uur', 'min'] as const).map(s => (
          <button key={s} type="button" aria-pressed={stand === s} onClick={() => setStand(s)}
            className="md-knop md-knop--tweede md-knop--klein">
            {s === 'uur' ? t.uren : t.minuten}
          </button>
        ))}
      </div>
      <p className="md-klok-uitleg">{stand === 'uur' ? t.kiesUur : t.kiesMinuten}</p>
      <svg
        ref={vlak}
        viewBox="0 0 200 200"
        className="md-klok-vlak"
        role="img"
        aria-label={`${t.klok}: ${tijd || '--:--'}`}
        onPointerDown={e => { e.currentTarget.setPointerCapture?.(e.pointerId); sleep.current = { bewogen: false }; kiesOp(e, false); }}
        onPointerMove={e => { if (!sleep.current) return; sleep.current.bewogen = true; kiesOp(e, false); }}
        onPointerUp={e => { if (!sleep.current) return; kiesOp(e, true); sleep.current = null; }}
        onPointerCancel={() => { sleep.current = null; }}
      >
        {w && <><line x1="100" y1="100" x2={w.x} y2={w.y} className="md-klok-wijzer" /><circle cx={w.x} cy={w.y} r="14" className="md-klok-punt" /></>}
        <circle cx="100" cy="100" r="3" className="md-klok-punt" />
        {stand === 'uur' ? (
          <>
            {UREN_BUITEN.map((v, i) => { const p = plaats(i, STRAAL_BUITEN); return cijfer(v, p.x, p.y, gekozen && u === v, false); })}
            {UREN_BINNEN.map((v, i) => { const p = plaats(i, STRAAL_BINNEN); return cijfer(v, p.x, p.y, gekozen && u === v, true); })}
          </>
        ) : (
          MINUTEN.map((v, i) => { const p = plaats((i + 11) % 12, STRAAL_BUITEN); return cijfer(v, p.x, p.y, gekozen && (m ?? 0) === v, false); })
        )}
      </svg>
    </div>
  );
}

// ---------- velden ----------

type VeldBasis = {
  name?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  id?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  teksten?: Partial<DatumTijdTeksten>;
};

export type DatumVeldProps = VeldBasis & {
  /** "JJJJ-MM-DD" (gestuurd). */
  value?: string;
  defaultValue?: string | null;
  /** Bij elke wijziging: een geldige datum of "". */
  onChange?: (datum: string) => void;
  /** Pas bij het verlaten van het veld of een keuze in de kalender. */
  onBevestig?: (datum: string) => void;
  /** Een datum in het verleden (geboortedatum): "3/4/85" wordt 1985. */
  verleden?: boolean;
  /** Vroegste toegelaten dag, "JJJJ-MM-DD" (zoals min bij <input type="date">). */
  min?: string;
  /** Teken tussen dag, maand en jaar: "/" (standaard), "-" of ".". */
  scheiding?: DatumScheiding;
  taal?: string;
};

/** Datumveld: typen met het cijferklavier of kiezen in de kalender. Geeft "JJJJ-MM-DD" of "". */
export function DatumVeld({
  name, value, defaultValue, onChange, onBevestig, verleden, min, scheiding = '/', required, disabled, className, id, taal, teksten,
  'aria-label': ariaLabel, 'aria-describedby': beschreven,
}: DatumVeldProps) {
  const basis = { ...DATUM_TIJD_NL, ...teksten };
  // Het voorbeeld en de foutmelding tonen hetzelfde scheidingsteken als het veld.
  const t = scheiding === '/' ? basis : {
    ...basis,
    datumVoorbeeld: basis.datumVoorbeeld.split('/').join(scheiding),
    ongeldigeDatum: basis.ongeldigeDatum.replace(/(\d)\/(\d)/g, `$1${scheiding}$2`).replace(/(\d)\/(\d)/g, `$1${scheiding}$2`),
  };
  const gestuurd = value !== undefined;
  const [eigen, setEigen] = useState(defaultValue ?? '');
  const iso = gestuurd ? value : eigen;
  const [tekst, setTekst] = useState(iso ? toonDatum(iso, scheiding) : '');
  const [open, setOpen] = useState(false);
  const veld = useRef<HTMLInputElement>(null);
  const knop = useRef<HTMLButtonElement>(null);
  const bevestigd = useRef(iso);
  const selecteer = useSelecteerBijFocus(disabled);
  const normaliseer = (s: string) => normaliseerDatum(s, new Date(), { verleden });
  const gelezen = normaliseer(tekst);
  const teVroeg = !!gelezen && !!min && gelezen < min;
  const geldig = teVroeg ? null : gelezen;

  const [vorige, setVorige] = useState(iso);
  if (iso !== vorige) {
    setVorige(iso);
    if (iso !== (gelezen ?? '')) setTekst(iso ? toonDatum(iso, scheiding) : '');
  }

  function zet(nieuw: string) {
    if (!gestuurd) setEigen(nieuw);
    onChange?.(nieuw);
  }
  function bevestig(nieuw: string) {
    if (nieuw === bevestigd.current) return;
    bevestigd.current = nieuw;
    onBevestig?.(nieuw);
  }

  useEffect(() => {
    veld.current?.setCustomValidity(teVroeg ? t.teVroeg.replace('{min}', toonDatum(min!, scheiding)) : tekst.trim() && !geldig ? t.ongeldigeDatum : '');
  }, [tekst, geldig, teVroeg, min, t.ongeldigeDatum, t.teVroeg]);

  useEffect(() => {
    const formulier = veld.current?.form;
    if (!formulier || gestuurd) return;
    const terug = () => { const b = defaultValue ?? ''; setEigen(b); setTekst(b ? toonDatum(b, scheiding) : ''); bevestigd.current = b; };
    formulier.addEventListener('reset', terug);
    return () => formulier.removeEventListener('reset', terug);
  }, [gestuurd, defaultValue]);

  function sluit() { setOpen(false); knop.current?.focus(); }

  return (
    <Kader className={className}>
      <input
        ref={veld}
        id={id}
        type="text"
        inputMode="numeric"
        enterKeyHint="done"
        autoComplete="off"
        data-lpignore="true"
        data-1p-ignore="true"
        data-bwignore="true"
        placeholder={t.datumVoorbeeld}
        size={10}
        required={required}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-describedby={beschreven}
        aria-invalid={(tekst.trim() !== '' && !geldig) || undefined}
        value={tekst}
        {...selecteer}
        onChange={e => {
          const v = e.target;
          const nieuw = maskeerDatum(overschrijfDatum(v.value, tekst, v.selectionStart ?? v.value.length), tekst, scheiding);
          setTekst(nieuw);
          zet(normaliseer(nieuw) ?? '');
        }}
        onBlur={() => {
          if (geldig) setTekst(toonDatum(geldig, scheiding));
          if (geldig || !tekst.trim()) bevestig(geldig ?? '');
        }}
        className="md-invoer-vakje"
      />
      {!disabled && <KiesKnop knopRef={knop} label={t.kalender} open={open} icoon="schema" onClick={() => setOpen(true)} />}
      {open && (
        <KiesVenster label={t.kalender} onSluit={sluit}>
          <Kalender gekozen={iso} taal={taal} teksten={teksten} min={min} onKies={d => {
            setTekst(toonDatum(d, scheiding)); zet(d); bevestig(d); sluit();
          }} />
        </KiesVenster>
      )}
      {name && <input type="hidden" name={name} value={iso} />}
    </Kader>
  );
}

export type TijdVeldProps = VeldBasis & {
  /** "HH:MM" (gestuurd). */
  value?: string;
  defaultValue?: string | null;
  /** Bij elke wijziging: een geldige tijd of "". */
  onChange?: (tijd: string) => void;
};

/** Tijdveld: typen ("1730", "17.30", "17u30") of kiezen op de klok. Geeft "HH:MM" of "". */
export function TijdVeld({
  name, value, defaultValue, onChange, required, disabled, className, id, teksten,
  'aria-label': ariaLabel, 'aria-describedby': beschreven,
}: TijdVeldProps) {
  const t = { ...DATUM_TIJD_NL, ...teksten };
  const [tekst, setTekst] = useState((value ?? defaultValue ?? '').slice(0, 5));
  const [open, setOpen] = useState(false);
  const veld = useRef<HTMLInputElement>(null);
  const knop = useRef<HTMLButtonElement>(null);
  const selecteer = useSelecteerBijFocus(disabled);
  const tijd = normaliseerTijd(tekst);

  const [vorige, setVorige] = useState(value);
  if (value !== vorige) {
    setVorige(value);
    if ((value ?? '').slice(0, 5) !== (tijd ?? '')) setTekst((value ?? '').slice(0, 5));
  }

  useEffect(() => {
    veld.current?.setCustomValidity(tekst.trim() && !tijd ? t.ongeldigeTijd : '');
  }, [tekst, tijd, t.ongeldigeTijd]);

  useEffect(() => {
    const formulier = veld.current?.form;
    if (!formulier || value !== undefined) return;
    const terug = () => setTekst((defaultValue ?? '').slice(0, 5));
    formulier.addEventListener('reset', terug);
    return () => formulier.removeEventListener('reset', terug);
  }, [value, defaultValue]);

  function kies(nieuw: string) { setTekst(nieuw); onChange?.(nieuw); }
  function sluit() { setOpen(false); knop.current?.focus(); }

  return (
    <Kader className={className}>
      <input
        ref={veld}
        id={id}
        type="text"
        inputMode="numeric"
        enterKeyHint="done"
        autoComplete="off"
        data-lpignore="true"
        data-1p-ignore="true"
        data-bwignore="true"
        placeholder={t.tijdVoorbeeld}
        size={5}
        required={required}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-describedby={beschreven}
        aria-invalid={(tekst.trim() !== '' && !tijd) || undefined}
        value={tekst}
        {...selecteer}
        onChange={e => {
          const v = e.target;
          const nieuw = overschrijfTijd(v.value, tekst, v.selectionStart ?? v.value.length);
          setTekst(nieuw);
          onChange?.(normaliseerTijd(nieuw) ?? '');
        }}
        onBlur={() => { if (tijd) setTekst(tijd); }}
        className="md-invoer-vakje"
      />
      {!disabled && <KiesKnop knopRef={knop} label={t.klok} open={open} icoon="klok" onClick={() => setOpen(true)} />}
      {open && (
        <KiesVenster label={t.klok} onSluit={sluit}>
          <Klok tijd={tijd ?? ''} teksten={teksten} onKies={kies} onKlaar={sluit} />
          <div className="md-kies-acties">
            <button type="button" className="md-knop md-knop--tweede md-knop--klein" onClick={() => {
              const n = new Date();
              kies(`${twee(n.getHours())}:${twee(Math.floor(n.getMinutes() / 5) * 5)}`);
              sluit();
            }}>{t.nu}</button>
          </div>
        </KiesVenster>
      )}
      {name && <input type="hidden" name={name} value={tijd ?? tekst} />}
    </Kader>
  );
}

export type DatumTijdVeldProps = Omit<VeldBasis, 'aria-label'> & {
  /** "JJJJ-MM-DDTHH:MM" in lokale tijd, zoals een <input type="datetime-local">. */
  value?: string;
  defaultValue?: string | null;
  onChange?: (waarde: string) => void;
  datumLabel?: string;
  tijdLabel?: string;
  /** Vroegste dag, "JJJJ-MM-DD". */
  min?: string;
  scheiding?: DatumScheiding;
  taal?: string;
};

/**
 * Datum en uur naast elkaar, als vervanger van <input type="datetime-local">. Geeft "JJJJ-MM-DDTHH:MM"
 * (lokale tijd) zodra beide geldig zijn, anders "".
 */
export function DatumTijdVeld({
  name, value, defaultValue, onChange, required, disabled, className, id, taal, teksten, datumLabel, tijdLabel, min, scheiding,
  'aria-describedby': beschreven,
}: DatumTijdVeldProps) {
  const [beginDatum = '', beginTijd = ''] = (value ?? defaultValue ?? '').split('T');
  const [datum, setDatum] = useState(beginDatum);
  const [tijd, setTijd] = useState(beginTijd.slice(0, 5));
  const samen = datum && tijd ? `${datum}T${tijd}` : '';

  const [vorige, setVorige] = useState(value);
  if (value !== vorige) {
    setVorige(value);
    if (value !== undefined && value !== samen) {
      const [d = '', u = ''] = value.split('T');
      setDatum(d);
      setTijd(u.slice(0, 5));
    }
  }

  function zet(d: string, u: string) {
    setDatum(d);
    setTijd(u);
    onChange?.(d && u ? `${d}T${u}` : '');
  }

  return (
    <span className={['md-datumtijd', className].filter(Boolean).join(' ')}>
      <DatumVeld id={id} value={datum} onChange={d => zet(d, tijd)} required={required} disabled={disabled} min={min} scheiding={scheiding}
        taal={taal} teksten={teksten} aria-label={datumLabel} aria-describedby={beschreven} />
      <TijdVeld value={tijd} onChange={u => zet(datum, u)} required={required} disabled={disabled}
        teksten={teksten} aria-label={tijdLabel} aria-describedby={beschreven} />
      {name && <input type="hidden" name={name} value={samen} />}
    </span>
  );
}
