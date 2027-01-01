import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'node:fs';
import { ALIASSEN, BevestigKnop, ICONEN, Icoon, IcoonKnop, Knop, VerwijderKnop, knopKlassen } from '../src';

describe('iconen', () => {
  it('elke alias wijst naar een bestaand icoon', () => {
    for (const [alias, doel] of Object.entries(ALIASSEN)) expect(ICONEN, alias).toHaveProperty(doel);
  });
  it('zonder label is een icoon versiering, met label een afbeelding', () => {
    const { container, rerender } = render(<Icoon naam="vuilbak" />);
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    rerender(<Icoon naam="prullenbak" label="Prullenbak" />);
    expect(screen.getByRole('img', { name: 'Prullenbak' })).toBeTruthy();
  });
});

describe('knoppen', () => {
  it('knopKlassen geeft enkel de nodige modifiers', () => {
    expect(knopKlassen()).toBe('md-knop');
    expect(knopKlassen({ soort: 'gevaar', maat: 'klein', className: 'mt-2' })).toBe('md-knop md-knop--gevaar md-knop--klein mt-2');
  });
  it('een icoonknop heeft altijd een naam', () => {
    render(<IcoonKnop icoon="kopieer" label="Kopieer de link" />);
    const k = screen.getByRole('button', { name: 'Kopieer de link' });
    expect(k.getAttribute('title')).toBe('Kopieer de link');
  });
  it('bezig blokkeert de knop', () => {
    render(<Knop bezig bezigTekst="Bezig met bewaren…">Bewaren</Knop>);
    const k = screen.getByRole('button');
    expect(k).toHaveProperty('disabled', true);
    expect(k.textContent).toBe('Bezig met bewaren…');
  });
});

describe('bevestigen', () => {
  it('vraagt eerst en voert pas na ja uit', async () => {
    const actie = vi.fn();
    render(<BevestigKnop label="Publiceren" vraag="Nu publiceren?" onBevestig={actie} />);
    await userEvent.click(screen.getByRole('button', { name: 'Publiceren' }));
    expect(screen.getByText('Nu publiceren?')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Annuleren' }));
    expect(actie).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Publiceren' }));
    const ja = document.querySelector('[data-bevestig]') as HTMLButtonElement;
    await userEvent.click(ja);
    expect(actie).toHaveBeenCalledOnce();
  });

  it('wacht op een trage actie en sluit daarna', async () => {
    let klaar!: () => void;
    const actie = () => new Promise<void>(r => { klaar = r; });
    render(<BevestigKnop label="Verzenden" vraag="Verzenden?" bezigTekst="Bezig met verzenden…" onBevestig={actie} />);
    await userEvent.click(screen.getByRole('button', { name: 'Verzenden' }));
    await userEvent.click(document.querySelector('[data-bevestig]') as HTMLButtonElement);
    expect(screen.getByText('Bezig met verzenden…')).toBeTruthy();
    klaar();
    await waitFor(() => expect(document.querySelector('dialog')?.hasAttribute('open')).toBe(false));
  });

  it('zonder onBevestig verstuurt ja het omringende formulier', async () => {
    const verstuur = vi.fn((e: SubmitEvent) => e.preventDefault());
    render(<form onSubmit={e => verstuur(e.nativeEvent as SubmitEvent)}><VerwijderKnop label="Verwijder deze post" vraag="Deze post verwijderen?" /></form>);
    const vuilbak = screen.getByRole('button', { name: 'Verwijder deze post' });
    expect(vuilbak.className).toContain('md-knop--gevaar');
    expect(vuilbak.textContent).toBe('');
    await userEvent.click(vuilbak);
    await userEvent.click(screen.getByRole('button', { name: 'Verwijderen' }));
    expect(verstuur).toHaveBeenCalledOnce();
  });
});

describe('css', () => {
  it('componenten kleuren enkel met tokens', () => {
    const css = readFileSync('css/componenten.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const hex = css.match(/#[0-9a-f]{3,8}\b/gi) ?? [];
    expect(hex.filter((h: string) => h.toLowerCase() !== '#ffffff')).toEqual([]);
  });
  it('elke token in componenten.css bestaat in tokens.css', () => {
    const tokens = readFileSync('css/tokens.css', 'utf8');
    const gebruikt = new Set(readFileSync('css/componenten.css', 'utf8').match(/--md-[a-z-]+/g));
    // een optioneel token staat in het commentaar van tokens.css, ook met een dubbelpunt
    for (const t of gebruikt as Set<string>) expect(tokens, t).toContain(`${t}:`);
  });
});
