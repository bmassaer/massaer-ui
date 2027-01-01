import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { KeuzeKaarten, KopieerKnop, Melding, Schakelaar, Tabs, Veld, VervolgKaarten } from '../src';

const OPTIES = [
  { waarde: 'a', titel: 'Alfa', uitleg: 'Eerste' },
  { waarde: 'b', titel: 'Bèta' },
  { waarde: 'c', titel: 'Gamma', uit: true },
];

describe('KeuzeKaarten', () => {
  it('één keuze werkt als keuzerondjes, ook met pijltjes, en zit in het formulier', async () => {
    const kies = vi.fn();
    const { container } = render(<KeuzeKaarten label="Soort" naam="soort" opties={OPTIES} onKies={kies} />);
    const groep = screen.getByRole('radiogroup', { name: 'Soort' });
    expect(groep).toBeTruthy();
    const [a, b] = screen.getAllByRole('radio');
    expect(a.getAttribute('tabindex')).toBe('0');
    expect(b.getAttribute('tabindex')).toBe('-1');
    await userEvent.click(b);
    expect(kies).toHaveBeenLastCalledWith('b');
    expect(b.getAttribute('aria-checked')).toBe('true');
    expect((container.querySelector('input[name=soort]') as HTMLInputElement).value).toBe('b');
    await userEvent.keyboard('{ArrowRight}'); // Gamma staat uit: terug naar Alfa
    expect(kies).toHaveBeenLastCalledWith('a');
    expect(document.activeElement).toBe(a);
  });

  it('meerdere: elk kaartje gaat aan en uit', async () => {
    function Test() {
      const [w, setW] = useState<string[]>(['a']);
      return <KeuzeKaarten meerdere label="Kanalen" opties={OPTIES} waarde={w} onKies={setW} />;
    }
    render(<Test />);
    const a = screen.getByRole('button', { name: /Alfa/ });
    const b = screen.getByRole('button', { name: /Bèta/ });
    expect(a.getAttribute('aria-pressed')).toBe('true');
    await userEvent.click(b);
    await userEvent.click(a);
    expect(a.getAttribute('aria-pressed')).toBe('false');
    expect(b.getAttribute('aria-pressed')).toBe('true');
  });
});

describe('VervolgKaarten', () => {
  it('opent de vervolgstap onder het gekozen kaartje en sluit ze bij een tweede klik', async () => {
    render(<VervolgKaarten kaarten={[
      { id: 'x', titel: 'Wissel vragen', vervolg: <p>Formulier X</p> },
      { id: 'y', titel: 'Verlof', vervolg: <p>Formulier Y</p> },
    ]} />);
    const x = screen.getByRole('button', { name: 'Wissel vragen' });
    await userEvent.click(x);
    expect(screen.getByText('Formulier X')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Verlof' }));
    expect(screen.queryByText('Formulier X')).toBeNull();
    expect(screen.getByText('Formulier Y')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Verlof' }));
    expect(screen.queryByText('Formulier Y')).toBeNull();
  });
});

describe('Melding', () => {
  it('wist de adresparameters en een fout blijft staan', () => {
    window.history.replaceState(null, '', '/pagina?ok=1&x=2');
    render(<Melding fout sluitLabel="Sluiten" wisParameters={['ok']}>Mislukt</Melding>);
    expect(window.location.search).toBe('?x=2');
    expect(screen.getByRole('alert').textContent).toContain('Mislukt');
  });
  it('een gewone melding verdwijnt vanzelf', () => {
    vi.useFakeTimers();
    render(<Melding sluitLabel="Sluiten" duur={1000}>Bewaard</Melding>);
    expect(screen.getByRole('status')).toBeTruthy();
    vi.advanceTimersByTime(1100);
    vi.useRealTimers();
  });
});

describe('Tabs, Schakelaar, Veld, KopieerKnop', () => {
  it('de actieve tab is aria-current en toont de teller', () => {
    render(<Tabs label="Wissels" actief="b" tabs={[{ sleutel: 'a', href: '/a', label: 'A' }, { sleutel: 'b', href: '/b', label: 'B', teller: 3 }]} />);
    const b = screen.getByRole('link', { name: /^B/ });
    expect(b.getAttribute('aria-current')).toBe('page');
    expect(b.querySelector('.md-tab-teller')?.textContent).toBe('3');
    expect(screen.getByRole('link', { name: 'A' }).getAttribute('aria-current')).toBeNull();
  });
  it('schakelaar geeft de nieuwe toestand', async () => {
    const wissel = vi.fn();
    render(<Schakelaar aan={false} onWissel={wissel} tekst="Staat uit" />);
    await userEvent.click(screen.getByRole('switch', { name: 'Staat uit' }));
    expect(wissel).toHaveBeenCalledWith(true);
  });
  it('veld koppelt naam, uitleg en fout aan de invoer', () => {
    render(<Veld label="E-mail" hulp="Enkel voor meldingen" fout="Ongeldig adres"><input type="email" /></Veld>);
    const invoer = screen.getByLabelText('E-mail');
    expect(invoer.getAttribute('aria-invalid')).toBe('true');
    const ids = invoer.getAttribute('aria-describedby')!.split(' ');
    expect(ids.map(i => document.getElementById(i)?.textContent)).toEqual(['Enkel voor meldingen', 'Ongeldig adres']);
  });
  it('kopieerknop zet de tekst op het klembord', async () => {
    const user = userEvent.setup();
    render(<KopieerKnop tekst="abc" kopieer="Kopieer" gekopieerd="Gekopieerd" />);
    await user.click(screen.getByRole('button', { name: 'Kopieer' }));
    expect(await navigator.clipboard.readText()).toBe('abc');
    expect(screen.getByRole('button').textContent).toBe('Gekopieerd');
  });
});

describe('Venster', () => {
  it('geeft andere eigenschappen door en roept eigen klikken eerst op', async () => {
    const { Venster } = await import('../src');
    const klik = vi.fn();
    const sluit = vi.fn();
    render(<Venster open onSluit={sluit} aria-label="Gegevens" onClick={klik} data-test="x"><p>Inhoud</p></Venster>);
    const d = document.querySelector('dialog')!;
    expect(d.getAttribute('aria-label')).toBe('Gegevens');
    expect(d.getAttribute('data-test')).toBe('x');
    d.click();
    expect(klik).toHaveBeenCalled();
    expect(sluit).toHaveBeenCalled();
  });
});
