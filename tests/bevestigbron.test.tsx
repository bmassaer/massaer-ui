import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BevestigBron, useBevestig, useBevestigFormulier } from '../src';

function Proef({ gevaar, op }: { gevaar?: boolean; op: (ja: boolean) => void }) {
  const bevestig = useBevestig();
  return <button onClick={async () => op(await bevestig({ vraag: 'Deze shift verwijderen?', gevaar }))}>Vraag</button>;
}

describe('BevestigBron', () => {
  it('geeft true na ja en false na annuleren', async () => {
    const op = vi.fn();
    render(<BevestigBron annuleerTekst="Annuleren" verwijderTekst="Verwijderen"><Proef gevaar op={op} /></BevestigBron>);
    await userEvent.click(screen.getByText('Vraag'));
    expect(screen.getByRole('heading', { name: 'Deze shift verwijderen?' })).toBeTruthy();
    const ja = screen.getByRole('button', { name: 'Verwijderen' });
    expect(ja.className).toContain('md-knop--gevaar');
    await userEvent.click(ja);
    await waitFor(() => expect(op).toHaveBeenLastCalledWith(true));
    await userEvent.click(screen.getByText('Vraag'));
    await userEvent.click(screen.getByRole('button', { name: 'Annuleren' }));
    await waitFor(() => expect(op).toHaveBeenLastCalledWith(false));
  });

  it('Esc of sluiten geldt als nee', async () => {
    const op = vi.fn();
    render(<BevestigBron><Proef op={op} /></BevestigBron>);
    await userEvent.click(screen.getByText('Vraag'));
    act(() => { document.querySelector('dialog')!.dispatchEvent(new Event('cancel', { cancelable: true })); });
    await waitFor(() => expect(op).toHaveBeenLastCalledWith(false));
  });

  it('valt zonder bron terug op confirm()', async () => {
    const op = vi.fn();
    const conf = vi.spyOn(window, 'confirm').mockReturnValue(true);
    render(<Proef op={op} />);
    await userEvent.click(screen.getByText('Vraag'));
    await waitFor(() => expect(op).toHaveBeenLastCalledWith(true));
    expect(conf).toHaveBeenCalledWith('Deze shift verwijderen?');
    conf.mockRestore();
  });

  it('useBevestigFormulier verstuurt pas na ja, met dezelfde knop', async () => {
    const verstuurd = vi.fn();
    function Formulier() {
      const bevestigFormulier = useBevestigFormulier();
      return (
        <form onSubmit={e => { void bevestigFormulier(e, 'Afsluiten?'); if (!e.defaultPrevented) { e.preventDefault(); verstuurd((e.nativeEvent as SubmitEvent).submitter?.getAttribute('value')); } }}>
          <button type="submit" name="soort" value="a">Afsluiten</button>
        </form>
      );
    }
    // jsdom kent requestSubmit met submitter
    render(<BevestigBron bevestigTekst="Ja"><Formulier /></BevestigBron>);
    await userEvent.click(screen.getByRole('button', { name: 'Afsluiten' }));
    expect(verstuurd).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Ja' }));
    await waitFor(() => expect(verstuurd).toHaveBeenCalledWith('a'));
  });
});
