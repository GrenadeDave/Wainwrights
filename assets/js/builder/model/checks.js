/* What is still missing before a design is ready to show anyone. Each note says
   where to go, so the Finish panel can take the person straight there. */
import { SAMPLES, WRITTEN } from '../catalog/samples.js';
import { LINKS, labelOf } from '../catalog/options.js';
import { contrast } from './color.js';
import { themeTokens } from './theme.js';
import { pagesOn } from './pages.js';
import { plain } from './runs.js';
import { isEmail, plural, safeUrl } from './text.js';
import { formTarget, videoUrl } from '../render/links.js';

export function checkDesign(s) {
  const notes = [], add = (text, go) => notes.push({ text, go }), b = s.business;
  if (!b.name.trim()) add('Add your business name.', { panel: 'business', focus: 'business.name' });
  if (!b.phone.trim() && !b.email.trim()) add('Add a phone number or an email address, so people can reach you.', { panel: 'business', focus: 'business.phone' });
  if (b.email.trim() && !isEmail(b.email)) add('Check your email address. It does not look complete.', { panel: 'business', focus: 'business.email' });
  const t = themeTokens(s);
  for (const [k, what] of [['ink', 'headings'], ['body', 'text']]) if (t.own[k] && Math.min(contrast(t[k], t.bg), contrast(t[k], t.surface)) < 4.5) add(`The colour you picked for ${what} may be hard to read.`, { panel: 'style', focus: `style.own.${k}` });
  const links = (v) => s.menu.button.link === v || pagesOn(s).some((p) => s.sections[p.id].some((x) => x.els.some((e) => e.link === v)));
  for (const [v, k] of [['book', 'booking'], ['pay', 'payment']]) if (links(v) && !safeUrl(b[k])) add(`${labelOf(LINKS, v)} needs its web address.`, { panel: 'business', focus: `business.${k}` });
  for (const p of pagesOn(s)) if (!p.label.trim()) add('One of your pages has no name.', { panel: 'pages' });
  if (s.menu.links.some((l) => !l.label.trim() || !safeUrl(l.url))) add('A link in your menu needs a name and a web address.', { panel: 'pages' });
  if (s.footer.social.some((l) => !safeUrl(l.url))) add('A social link in your footer needs its web address.', { panel: 'pages' });
  const samples = SAMPLES(), written = WRITTEN();
  for (const page of pagesOn(s)) for (const sec of s.sections[page.id]) {
    const at = `${sec.name} on ${page.label}`, say = (list, text) => { if (list.length) add(`${at}: ${text(list.length)}`, { el: list[0].id }); };
    if (!sec.els.length) { add(`${at} is empty.`, { sec: sec.id }); continue; }
    say(sec.els.filter((e) => e.type === 'text' && samples.has(plain(e.text))), (n) => `${plural(n, 'piece')} of sample text to replace.`);
    say(sec.els.filter((e) => e.type === 'text' && written.has(plain(e.text))), (n) => `${plural(n, 'line')} written by the guided start. Keep ${n === 1 ? 'it' : 'them'} only if ${n === 1 ? 'it is' : 'they are'} true for you.`);
    say(sec.els.filter((e) => e.type === 'slides' && !e.items.some((r) => r.pic)), () => 'the picture slider is empty, so it is left out.');
    say(sec.els.filter((e) => e.type === 'slides' && e.items.some((r) => r.pic && !r.pic.alt.trim())), () => 'describe the pictures in the slider for people who cannot see them.');
    say(sec.els.filter((e) => e.type === 'compare' && !(e.before && e.after)), () => 'before and after needs both pictures.');
    say(sec.els.filter((e) => e.type === 'map' && !(e.place.trim() || b.address.trim())), () => 'the map needs a place.');
    if (sec.pop === 'click' && !s.sections[page.id].some((x) => x.els.some((e) => e.link === `pop:${sec.id}`))) add(`${at}: no button opens this pop-up yet.`, { sec: sec.id });
    say(sec.els.filter((e) => ['faq', 'tabs'].includes(e.type) && e.items.some((r) => samples.has(r.a))), () => 'the answers are still samples.');
    say(sec.els.filter((e) => e.type === 'image' && !e.pic), (n) => `${plural(n, 'picture')} to add. Empty frames are left out.`);
    say(sec.els.filter((e) => e.pic && !e.pic.alt.trim()), (n) => `describe ${plural(n, 'picture')} for people who cannot see ${n === 1 ? 'it' : 'them'}.`);
    say(sec.els.filter((e) => e.link === 'url' && !safeUrl(e.url)), (n) => `${plural(n, 'link')} ${n === 1 ? 'needs' : 'need'} a web address.`);
    say(sec.els.filter((e) => e.type === 'form' && !formTarget(b.formTo).to && !isEmail(b.email)), () => 'the message form needs somewhere to send to.');
    say(sec.els.filter((e) => e.type === 'embed' && !videoUrl(e.video)), () => 'the video needs a YouTube or Vimeo address.');
  }
  return notes;
}
