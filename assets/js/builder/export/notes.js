/* The written parts: the summary that goes to the Studio, and the two notes
   inside a download. */
import { LEGAL } from '../catalog/pages.js';
import { PALETTES, SITE_COLORS } from '../catalog/palettes.js';
import { FONTS } from '../catalog/fonts.js';
import { CONTENT, GOALS, STYLE_OPTIONS, labelOf } from '../catalog/options.js';
import { siteName } from '../model/state.js';
import { pagesOn } from '../model/pages.js';
import { effectsUsed, facesUsed } from '../render/used.js';
import { formTarget } from '../render/links.js';
import { money } from '../model/money.js';

const paletteName = (s) => { const own = SITE_COLORS.filter(([k]) => s.style.own[k]).map(([k, name]) => `${name.toLowerCase()} ${s.style.own[k]}`); return `${PALETTES[s.style.palette].label} theme${own.length ? ` with own ${own.join(', ')}` : ''}`; };
const sectionsLine = (list) => list.map((x) => `${x.name} (${x.els.length})`).join(', ');

/* Goes into the estimate form, which keeps 4,000 characters. */
export function briefText(s, est) {
  const st = s.style, lines = [
    `Website plan: ${siteName(s)}`,
    `Goal: ${labelOf(GOALS, s.business.goal)}`,
    s.business.tagline.trim() && `Headline: ${s.business.tagline.trim()}`,
    ...pagesOn(s).map((p) => `${p.label} page: ${sectionsLine(s.sections[p.id]) || 'empty'}`),
    s.legal.on && 'Also: privacy and terms pages',
    `Look: ${paletteName(s)}, ${st.mood}, ${FONTS[st.font].label} fonts, ${labelOf(STYLE_OPTIONS.corners.options, st.corners).toLowerCase()} corners`,
    effectsUsed(s).length && `Effects: ${effectsUsed(s).map((e) => e.label.toLowerCase()).join(', ')}`,
    `Words and photos: ${labelOf(CONTENT, s.content)}`,
    `Planning estimate: ${est.low} to ${est.high} hours, ${money(est.lowCents)} to ${money(est.highCents)} at $${est.rate} an hour`,
    s.notes.kind === 'existing' && `Existing website: ${s.notes.url.trim() || 'yes, address not given'}`,
    s.notes.changes.trim() && `Notes: ${s.notes.changes.trim()}`,
  ];
  return lines.filter(Boolean).join('\n').slice(0, 3600);
}

export function estimateText(s, est) {
  return `# Planning estimate: ${siteName(s)}

This is a planning estimate, not a quote. The Studio confirms the work and writes the final estimate before anything is paid.

${est.lines.map((l) => `- ${l.label}: ${l.hours} h`).join('\n')}

Planning total: ${est.hours} hours at $${est.rate} an hour = ${money(est.total)}
Likely range: ${est.low} to ${est.high} hours, ${money(est.lowCents)} to ${money(est.highCents)}
Paid in full before the first day: ${money(est.inFull)} (saves ${money(est.saving)})
${est.plans.map((p) => `${p.months} monthly payments of ${money(p.each)}, the last one ${money(p.last)}`).join('\n')}

Domain name, hosting and outside fees are extra, at cost.
`;
}

export function readmeText(s) {
  const fonts = facesUsed(s).length;
  return `# ${siteName(s)}: your website files

Open index.html to see the site. single-file.html is the whole site in one file.

- ${pagesOn(s).map((p) => `${p.file} (${p.label})`).join('\n- ')}${s.legal.on ? `\n- ${LEGAL.map((p) => `${p.file} (${p.title})`).join('\n- ')}` : ''}
- assets/css/site.css: colours, type and layout
- assets/js/site.js: the menu, the effects and the message form
- assets/img: your pictures${fonts ? '\n- assets/fonts: the fonts, free to use under the SIL Open Font License (OFL.txt)' : ''}
- design.json: open this in the builder to carry on editing
- ESTIMATE.md: the planning estimate

To put it online, upload everything to any web host. No server or build step is needed. ${formTarget(s.business.formTo).to ? 'The message form sends straight to you through the form service you chose: send yourself a test message first.' : "The message form opens the visitor's own email app."} The privacy and terms pages are starting points, not legal advice.

Made with the website builder from Wainwright's Handy Studios, wainwrightshandyman.com
`;
}
