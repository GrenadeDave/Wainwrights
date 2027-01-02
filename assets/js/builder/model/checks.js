/* What is still missing before a design is ready to show anyone. Each note says
   where to go, so the Finish panel can take the person straight there. */
import { SAMPLES } from '../catalog/samples.js';
import { contrast } from './color.js';
import { themeTokens } from './theme.js';
import { pagesOn } from './state.js';
import { plain } from './runs.js';
import { isEmail, plural, safeUrl } from './text.js';
import { videoUrl } from '../render/links.js';

export function checkDesign(s) {
  const notes = [], add = (text, go) => notes.push({ text, go }), b = s.business;
  if (!b.name.trim()) add('Add your business name.', { panel: 'business', focus: 'business.name' });
  if (!b.phone.trim() && !b.email.trim()) add('Add a phone number or an email address, so people can reach you.', { panel: 'business', focus: 'business.phone' });
  if (b.email.trim() && !isEmail(b.email)) add('Check your email address. It does not look complete.', { panel: 'business', focus: 'business.email' });
  const t = themeTokens(s);
  for (const [k, what] of [['ink', 'headings'], ['body', 'text']]) if (t.own[k] && Math.min(contrast(t[k], t.bg), contrast(t[k], t.surface)) < 4.5) add(`The colour you picked for ${what} may be hard to read.`, { panel: 'style', focus: `style.own.${k}` });
  const samples = SAMPLES();
  for (const page of pagesOn(s)) for (const sec of s.sections[page.id]) {
    const at = `${sec.name} on ${page.label}`, say = (list, text) => { if (list.length) add(`${at}: ${text(list.length)}`, { el: list[0].id }); };
    if (!sec.els.length) { add(`${at} is empty.`, { sec: sec.id }); continue; }
    say(sec.els.filter((e) => e.type === 'text' && samples.has(plain(e.text))), (n) => `${plural(n, 'piece')} of sample text to replace.`);
    say(sec.els.filter((e) => e.type === 'faq' && e.items.some((r) => samples.has(r.a))), () => 'the answers are still samples.');
    say(sec.els.filter((e) => e.type === 'image' && !e.pic), (n) => `${plural(n, 'picture')} to add. Empty frames are left out.`);
    say(sec.els.filter((e) => e.pic && !e.pic.alt.trim()), (n) => `describe ${plural(n, 'picture')} for people who cannot see ${n === 1 ? 'it' : 'them'}.`);
    say(sec.els.filter((e) => e.link === 'url' && !safeUrl(e.url)), (n) => `${plural(n, 'link')} ${n === 1 ? 'needs' : 'need'} a web address.`);
    say(sec.els.filter((e) => e.type === 'form' && !isEmail(b.email)), () => 'the message form needs your email address.');
    say(sec.els.filter((e) => e.type === 'embed' && !videoUrl(e.video)), () => 'the video needs a YouTube or Vimeo address.');
  }
  return notes;
}
