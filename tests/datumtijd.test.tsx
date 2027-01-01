import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DatumTijdVeld, DatumVeld, Kalender, TijdVeld, normaliseerDatum, normaliseerTijd } from '../src';

describe('omzetten', () => {
  it('datum: dag eerst, zonder jaar dit of volgend jaar', () => {
    const v = new Date(2027, 0, 1);
    expect(normaliseerDatum('10/11', v)).toBe('2027-11-10');
    expect(normaliseerDatum('1011', v)).toBe('2027-11-10');
    expect(normaliseerDatum('31/02', v)).toBeNull();
    expect(normaliseerDatum('3/4/85', v, { verleden: true })).toBe('1985-04-03');
  });
  it('tijd', () => {
    expect(normaliseerTijd('1730')).toBe('17:30');
    expect(normaliseerTijd('8u5')).toBe('08:05');
    expect(normaliseerTijd('25:00')).toBeNull();
  });
});

describe('DatumVeld', () => {
  it('zet zelf de streepjes en stuurt JJJJ-MM-DD naar het formulier', async () => {
    const wijzig = vi.fn();
    const { container } = render(<form><DatumVeld name="dag" aria-label="Datum" onChange={wijzig} /></form>);
    const veld = screen.getByLabelText('Datum') as HTMLInputElement;
    await userEvent.type(veld, '10112027');
    expect(veld.value).toBe('10/11/2027');
    expect(wijzig).toHaveBeenLastCalledWith('2027-11-10');
    expect((container.querySelector('input[name=dag]') as HTMLInputElement).value).toBe('2027-11-10');
  });
  it('kalender opent in een venster en een dag kiezen vult het veld', async () => {
    render(<DatumVeld aria-label="Datum" defaultValue="2027-03-15" />);
    await userEvent.click(screen.getByRole('button', { name: 'Kalender openen' }));
    expect(screen.getByRole('dialog', { name: 'Kalender openen' })).toBeTruthy();
    const dag = document.querySelector('[data-dag="2027-03-20"]') as HTMLButtonElement;
    await userEvent.click(dag);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect((screen.getByLabelText('Datum') as HTMLInputElement).value).toBe('20/03/2027');
  });
  it('Escape sluit de kalender', async () => {
    render(<DatumVeld aria-label="Datum" />);
    await userEvent.click(screen.getByRole('button', { name: 'Kalender openen' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Kalender', () => {
  it('maandag eerst en PageDown gaat een maand verder', () => {
    render(<Kalender gekozen="2027-03-15" onKies={() => {}} />);
    const dagen = [...document.querySelectorAll<HTMLButtonElement>('[data-dag]')];
    expect(dagen[0].dataset.dag).toBe('2027-03-01'); // 1 maart 2027 is een maandag
    fireEvent.keyDown(document.querySelector('[role=grid]')!, { key: 'PageDown' });
    expect(document.querySelector('[tabindex="0"]')!.getAttribute('data-dag')).toBe('2027-04-15');
  });
});

describe('TijdVeld en DatumTijdVeld', () => {
  it('tijd typen geeft HH:MM', async () => {
    const wijzig = vi.fn();
    render(<TijdVeld aria-label="Uur" onChange={wijzig} />);
    await userEvent.type(screen.getByLabelText('Uur'), '930');
    expect(wijzig).toHaveBeenLastCalledWith('09:30');
  });
  it('datum en uur samen zoals datetime-local', async () => {
    const wijzig = vi.fn();
    const { container } = render(<DatumTijdVeld name="wanneer" datumLabel="Dag" tijdLabel="Uur" onChange={wijzig} />);
    await userEvent.type(screen.getByLabelText('Dag'), '05032027');
    expect((container.querySelector('input[name=wanneer]') as HTMLInputElement).value).toBe('');
    await userEvent.type(screen.getByLabelText('Uur'), '1415');
    expect(wijzig).toHaveBeenLastCalledWith('2027-03-05T14:15');
    expect((container.querySelector('input[name=wanneer]') as HTMLInputElement).value).toBe('2027-03-05T14:15');
  });
});

describe('min', () => {
  it('vroegere dagen staan uit en een te vroege getypte datum is ongeldig', async () => {
    render(<DatumVeld aria-label="Datum" min="2027-03-10" />);
    const veld = screen.getByLabelText('Datum') as HTMLInputElement;
    await userEvent.type(veld, '05032027');
    expect(veld.value).toBe('05/03/2027');
    expect(veld.validationMessage).toBe('Kies 10/03/2027 of later.');
    await userEvent.click(screen.getByRole('button', { name: 'Kalender openen' }));
    expect((document.querySelector('[data-dag="2027-03-09"]') as HTMLButtonElement).disabled).toBe(true);
    expect((document.querySelector('[data-dag="2027-03-10"]') as HTMLButtonElement).disabled).toBe(false);
  });
});

describe('scheiding', () => {
  it('toont en maskeert met streepjes', async () => {
    render(<DatumVeld aria-label="Datum" scheiding="-" defaultValue="2027-03-15" />);
    const veld = screen.getByLabelText('Datum') as HTMLInputElement;
    expect(veld.value).toBe('15-03-2027');
    expect(veld.placeholder).toBe('dd-mm-jjjj');
    await userEvent.clear(veld);
    await userEvent.type(veld, '1011');
    expect(veld.value).toBe('10-11-');
    await userEvent.type(veld, '2027');
    expect(veld.value).toBe('10-11-2027');
  });
});
