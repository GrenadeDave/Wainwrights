/* Starting words for the privacy and terms pages. Both can be edited. */
import { formTarget } from './links.js';
import { pagesOn } from '../model/pages.js';
import { siteName } from '../model/state.js';

export function legalText(s, id) {
  if (s.legal[id].trim()) return s.legal[id];
  const used = pagesOn(s).flatMap((p) => s.sections[p.id]).flatMap((sec) => sec.els), has = (type) => used.some((e) => e.type === type), sends = has('form') && formTarget(s.business.formTo).to;
  const others = [has('map') && 'Google Maps', has('embed') && 'YouTube or Vimeo'].filter(Boolean);
  const outside = `${others.length ? ` Some pages show something from ${others.join(' and ')}, which may set their own cookies.` : ''}${sends ? ` The contact form is delivered by ${new URL(sends).hostname}, which handles the message for us.` : ''}`;
  const name = siteName(s), email = s.business.email.trim() || 'the contact address shown on this site';
  if (id === 'privacy') return `${name} respects your privacy. This website has no accounts, no advertising trackers and no analytics cookies of its own.${outside}

If you call, email or use the contact form, we receive only the details you choose to share, such as your name, contact details and message. We use them to answer you and do the work you asked for. We do not sell your details or share them for advertising.

The company that hosts this website may keep basic request logs, such as an internet address and the page requested, for security.

To ask for a copy of your details or to have them removed, contact ${email}.

This notice is a plain-language starting point, not legal advice. Update it before launch to match your business.`;
  return `This website is operated by ${name}. By using it you agree to these plain terms.

The information here is general information about ${name} and what we offer. Prices shown are starting points unless a written quote says otherwise. A written quote confirms the work, the price and the timing before any paid work begins.

Nothing on this website is a promise of a particular result, and nothing here limits rights you have under consumer law.

The content, layout and logo belong to ${name}, unless noted. Please do not reuse them without permission.

These terms are a plain-language starting point, not legal advice. Update them before launch to match your business.`;
}
