// Datum en tijd: vrij getypte invoer omzetten en rekenen voor de kalender. Overgenomen uit Shifora
// (lib/datumInvoer.ts en lib/tijdInvoer.ts, oktober–december 2026), zonder 'use client': ook bruikbaar op de server.

// Vrij getypte datum ("10/11", "10-11-2026", "10.11.26", "1011", "10112026")
// omzetten naar "JJJJ-MM-DD". Dag eerst, zoals in België. Zonder jaar: dit
// jaar, of volgend jaar als die dag al voorbij is. Geeft null terug als het
// geen bestaande datum is. Met `verleden` (bv. een geboortedatum) wordt een
// jaar in twee cijfers 19xx als 20xx nog niet voorbij is.
export function normaliseerDatum(
  invoer: string,
  vandaag: Date = new Date(),
  { verleden = false }: { verleden?: boolean } = {}
): string | null {
  // Een scheidingsteken achteraan ("10/11/", dat het veld zelf aanvult) telt niet.
  const t = invoer.trim().replace(/[/.\- ]$/, "");
  if (!t) return null;
  let dag: number;
  let maand: number;
  let jaar: number | null = null;
  const gescheiden = t.match(/^(\d{1,2})[/.\- ](\d{1,2})(?:[/.\- ](\d{2}|\d{4}))?$/);
  if (gescheiden) {
    dag = Number(gescheiden[1]);
    maand = Number(gescheiden[2]);
    if (gescheiden[3]) jaar = Number(gescheiden[3]);
  } else if (/^\d{4}$|^\d{6}$|^\d{8}$/.test(t)) {
    dag = Number(t.slice(0, 2));
    maand = Number(t.slice(2, 4));
    if (t.length > 4) jaar = Number(t.slice(4));
  } else if (/^\d{4}-\d{2}-\d{2}$/.test(t)) {
    [jaar, maand, dag] = t.split("-").map(Number);
  } else {
    return null;
  }
  const huidigJaar = vandaag.getFullYear();
  if (jaar !== null && jaar < 100) jaar += verleden && jaar > huidigJaar % 100 ? 1900 : 2000;
  const kandidaat = (j: number) => new Date(Date.UTC(j, maand - 1, dag));
  let j = jaar ?? huidigJaar;
  let d = kandidaat(j);
  if (d.getUTCFullYear() !== j || d.getUTCMonth() !== maand - 1 || d.getUTCDate() !== dag) return null;
  if (jaar === null && !verleden) {
    const begin = Date.UTC(huidigJaar, vandaag.getMonth(), vandaag.getDate());
    if (d.getTime() < begin) {
      j += 1;
      d = kandidaat(j);
      // 29 februari bestaat niet elk jaar.
      if (d.getUTCMonth() !== maand - 1) return null;
    }
  }
  return d.toISOString().slice(0, 10);
}

// Teken tussen dag, maand en jaar in het veld: "/" (standaard), "-" of ".".
export type DatumScheiding = "/" | "-" | ".";

// "2026-11-10" → "10/11/2026" (of "10-11-2026"), zoals het veld het na het verlaten toont.
export function toonDatum(iso: string, scheiding: DatumScheiding = "/"): string {
  const [j, m, d] = iso.split("-");
  return `${d}${scheiding}${m}${scheiding}${j}`;
}

// Typt iemand enkel cijfers, dan zet het veld zelf de schuine strepen: "12"
// wordt "12/", "1211" wordt "12/11/" en "121126" wordt "12/11/26" (12 november
// 2026, Bart: op de gsm kon hij geen dd/mm/jj typen, want het cijferklavier van
// een iPhone heeft geen schuine streep). Wissen laat het veld met rust, en een
// zelf getypte streep na een aangevulde valt weg.
export function maskeerDatum(nieuw: string, oud: string, scheiding: DatumScheiding = "/"): string {
  if (nieuw.length <= oud.length) return nieuw;
  if (scheiding !== "/") {
    const naar = (t: string) => t.split(scheiding).join("/");
    return maskeerDatum(naar(nieuw), naar(oud)).split("/").join(scheiding);
  }
  const schoon = nieuw.replace(/\/{2,}/g, "/");
  if (/^\d{3,8}$/.test(schoon)) {
    const [d, m, j] = [schoon.slice(0, 2), schoon.slice(2, 4), schoon.slice(4)];
    return j ? `${d}/${m}/${j}` : m.length === 2 ? `${d}/${m}/` : `${d}/${m}`;
  }
  if (/^\d{2}$/.test(schoon) || /^\d{1,2}\/\d{2}$/.test(schoon)) return `${schoon}/`;
  if (/^\d{1,2}\/\d{3}$/.test(schoon)) return `${schoon.slice(0, -1)}/${schoon.slice(-1)}`;
  return schoon;
}

// Typt iemand achter een volledige datum (bv. in "10/11/2026" zonder ze eerst
// te selecteren), dan begint het veld opnieuw met wat er net getypt werd
// (12 december 2026, Bart: "als er al een datum staat, reageert het systeem
// niet"). `cursor` is de plaats van de cursor na het typen.
export function overschrijfDatum(nieuw: string, oud: string, cursor: number): string {
  if (nieuw.length <= 10) return nieuw;
  const erbij = nieuw.length - oud.length;
  if (erbij <= 0) return nieuw.slice(0, 10);
  return nieuw.slice(Math.max(0, cursor - erbij), cursor);
}

// Rekenwerk voor het kalendervenster (Kalender), in UTC.
const twee2 = (n: number) => String(n).padStart(2, "0");
const isoVan = (d: Date) => `${d.getUTCFullYear()}-${twee2(d.getUTCMonth() + 1)}-${twee2(d.getUTCDate())}`;
export const datumVan = (iso: string) => new Date(`${iso}T00:00:00Z`);

export function plusDagen(iso: string, n: number) {
  const d = datumVan(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return isoVan(d);
}

export function plusMaanden(iso: string, n: number) {
  const d = datumVan(iso);
  const dag = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const laatste = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(dag, laatste));
  return isoVan(d);
}

export function vandaagIso() {
  const n = new Date();
  return `${n.getFullYear()}-${twee2(n.getMonth() + 1)}-${twee2(n.getDate())}`;
}

// De zes weken (maandag eerst) rond de maand van `iso`.
export function maandRaster(iso: string): string[] {
  const eerste = datumVan(`${iso.slice(0, 7)}-01`);
  const terug = (eerste.getUTCDay() + 6) % 7;
  const begin = plusDagen(isoVan(eerste), -terug);
  return Array.from({ length: 42 }, (_, i) => plusDagen(begin, i));
}


// Vrij getypte tijd ("1730", "17:30", "17.30", "17u30", "8", "8:5") omzetten
// naar "HH:MM". Geeft null terug als het geen geldige tijd is.
export function normaliseerTijd(invoer: string): string | null {
  const t = invoer.trim().toLowerCase().replace(/\s+/g, "");
  if (!t) return null;
  let uur: string;
  let min: string;
  const gescheiden = t.match(/^(\d{1,2})[:.hu,](\d{0,2})$/);
  if (gescheiden) {
    uur = gescheiden[1];
    min = gescheiden[2] || "0";
  } else if (/^\d{1,4}$/.test(t)) {
    // Enkel cijfers: 1-2 cijfers = uur, 3-4 cijfers = uur + twee minutencijfers.
    uur = t.length <= 2 ? t : t.slice(0, t.length - 2);
    min = t.length <= 2 ? "0" : t.slice(-2);
  } else {
    return null;
  }
  const h = Number(uur);
  const m = Number(min);
  if (h > 23 || m > 59) return null;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

// Typt iemand achter een volledige tijd (bv. in "17:30" zonder ze eerst te
// selecteren), dan begint het veld opnieuw met wat er net getypt werd, zoals
// bij een datum (overschrijfDatum, 12 december 2026). `cursor` is de plaats
// van de cursor na het typen.
export function overschrijfTijd(nieuw: string, oud: string, cursor: number): string {
  if (nieuw.length <= 5) return nieuw;
  const erbij = nieuw.length - oud.length;
  if (erbij <= 0) return nieuw.slice(0, 5);
  return nieuw.slice(Math.max(0, cursor - erbij), cursor);
}
