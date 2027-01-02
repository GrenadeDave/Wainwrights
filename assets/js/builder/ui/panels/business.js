/* Business details: used in the header, the footer, contact details and links. */
import { GOALS } from '../../catalog/options.js';
import { formTarget } from '../../render/links.js';
import { TRADES } from '../../catalog/trades.js';
import { choice, pictureField, select, textField } from '../fields.js';

export function businessPanel({ state: { business: b }, picture }) {
  const f = (key, label, more) => textField(`business.${key}`, label, b[key], more);
  return `<h2>Your business</h2><p class="bx-note">Filled in once, used everywhere.</p>
  <section>${select('business.trade', 'Kind of work', [['', 'Choose one'], ...TRADES.map((t) => [t.id, t.label])], b.trade)}${f('name', 'Business name', { max: 80, auto: 'organization', placeholder: 'Groveland Dog Walking' })}${f('tagline', 'Headline', { max: 120, hint: 'Shown in search results.', placeholder: 'Friendly walks, happy dogs' })}${f('about', 'What you do', { max: 900, multi: true })}</section>
  <section>${f('phone', 'Phone', { max: 40, type: 'tel', auto: 'tel', placeholder: '(209) 555-0123' })}${f('email', 'Email', { max: 160, type: 'email', auto: 'email', placeholder: 'you@example.com' })}${f('address', 'Address or area', { max: 140 })}${f('hours', 'Hours', { max: 140, placeholder: 'Mon to Fri, 8am to 5pm' })}</section>
  <section data-key="links"><h3>Booking and payment</h3><p class="bx-note">Paste the address of your booking page (Calendly, Square Appointments) and payment page (Stripe, Square, PayPal). Any button can then lead there.</p>${f('booking', 'Booking page', { max: 300, type: 'url', placeholder: 'https://calendly.com/you' })}${f('payment', 'Payment page', { max: 300, type: 'url', placeholder: 'https://buy.stripe.com/…' })}</section>
  <section data-key="form"><h3>Message form</h3><p class="bx-note">${formTarget(b.formTo).to ? `<b>On.</b> Messages are sent from the page through ${new URL(formTarget(b.formTo).to).hostname}. Send yourself one once the site is online.` : 'Right now the form opens the visitor’s own email app. To send from the page instead, get a free access key at web3forms.com (they email it to you), or make a form at formspree.io, and paste it here.'}</p>${f('formTo', 'Access key or form address', { max: 300, placeholder: 'Key, or https://formspree.io/f/…', hint: b.formTo.trim() && !formTarget(b.formTo).to ? 'That does not look like a key or a web address.' : '' })}</section>
  <section>${pictureField('business.logo', 'Logo', b.logo, picture(b.logo?.id))}</section>
  <section>${choice('business.goal', 'What should the site do?', GOALS, b.goal)}</section>`;
}
