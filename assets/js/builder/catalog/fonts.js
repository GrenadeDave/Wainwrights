/* The font pairings. Files live in assets/fonts and travel with every download. */
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
const archivo = { family: 'Archivo', file: 'archivo.woff2', weight: '100 900' };
const inter = { family: 'Inter', file: 'inter.woff2', weight: '100 900' };
const barlow = { family: 'Barlow Condensed', file: 'barlow-700.woff2', weight: '700' };

export const FONTS = {
  studio:     { label: 'Studio',     note: 'Strong headings, clear text', heading: `"Archivo", ${SANS}`,          body: `"Inter", ${SANS}`, weight: 800, faces: [archivo, inter] },
  industrial: { label: 'Industrial', note: 'Tall, narrow headings',       heading: `"Barlow Condensed", ${SANS}`, body: `"Inter", ${SANS}`, weight: 700, faces: [barlow, inter] },
  modern:     { label: 'Clean',      note: 'One quiet typeface',          heading: `"Inter", ${SANS}`,            body: `"Inter", ${SANS}`, weight: 800, faces: [inter] },
  classic:    { label: 'Classic',    note: 'Bookish serif headings',      heading: 'Georgia, "Times New Roman", Times, serif', body: SANS, weight: 700, faces: [] },
};
export const FONT_LICENCE = 'OFL.txt';
