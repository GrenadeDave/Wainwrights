/* Every typeface, and the theme pairings made from them. Files live in
   assets/fonts; a download only carries the ones the design uses. */
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif', SERIF = 'Georgia, "Times New Roman", Times, serif';
const face = (family, file, weight, back = SANS) => ({ label: family, family, file, weight, css: `"${family}", ${back}` });

export const FACES = {
  inter:    face('Inter', 'inter.woff2', '100 900'),
  archivo:  face('Archivo', 'archivo.woff2', '100 900'),
  dmsans:   face('DM Sans', 'dm-sans.woff2', '100 1000'),
  nunito:   face('Nunito', 'nunito.woff2', '200 1000'),
  grotesk:  face('Space Grotesk', 'space-grotesk.woff2', '300 700'),
  oswald:   face('Oswald', 'oswald.woff2', '200 700'),
  barlow:   face('Barlow Condensed', 'barlow-700.woff2', '700'),
  bebas:    face('Bebas Neue', 'bebas-neue.woff2', '400'),
  playfair: face('Playfair Display', 'playfair-display.woff2', '400 900', SERIF),
  lora:     face('Lora', 'lora.woff2', '400 700', SERIF),
  abril:    face('Abril Fatface', 'abril-fatface.woff2', '400', SERIF),
  georgia:  { label: 'Georgia', css: SERIF },
  caveat:   face('Caveat', 'caveat.woff2', '400 700', 'cursive'),
  pacifico: face('Pacifico', 'pacifico.woff2', '400', 'cursive'),
};
export const FONTS = {
  studio:     { label: 'Studio',     note: 'Strong headings, clear text', head: 'archivo',  body: 'inter',  weight: 800 },
  industrial: { label: 'Industrial', note: 'Tall, narrow headings',       head: 'barlow',   body: 'inter',  weight: 700 },
  modern:     { label: 'Clean',      note: 'One quiet typeface',          head: 'inter',    body: 'inter',  weight: 800 },
  tech:       { label: 'Tech',       note: 'Square and modern',           head: 'grotesk',  body: 'dmsans', weight: 700 },
  friendly:   { label: 'Friendly',   note: 'Soft and round',              head: 'nunito',   body: 'nunito', weight: 900 },
  elegant:    { label: 'Elegant',    note: 'High-contrast serif',         head: 'playfair', body: 'lora',   weight: 700 },
  poster:     { label: 'Poster',     note: 'Big capitals',                head: 'bebas',    body: 'dmsans', weight: 400 },
  classic:    { label: 'Classic',    note: 'Bookish serif headings',      head: 'georgia',  body: 'inter',  weight: 700 },
};
export const FONT_LICENCE = 'OFL.txt';
