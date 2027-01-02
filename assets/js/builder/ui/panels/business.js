/* Business details: used in the header, the footer, contact details and links. */
import { GOALS } from '../../catalog/options.js';
import { choice, pictureField, textField } from '../fields.js';

export function businessPanel({ state: { business: b }, picture }) {
  const f = (key, label, more) => textField(`business.${key}`, label, b[key], more);
  return `<h2>Your business</h2><p class="bx-note">Filled in once, used everywhere.</p>
  <section>${f('name', 'Business name', { max: 80, auto: 'organization', placeholder: 'Groveland Dog Walking' })}${f('tagline', 'Headline', { max: 120, hint: 'Shown in search results.', placeholder: 'Friendly walks, happy dogs' })}${f('about', 'What you do', { max: 900, multi: true })}</section>
  <section>${f('phone', 'Phone', { max: 40, type: 'tel', auto: 'tel', placeholder: '(209) 555-0123' })}${f('email', 'Email', { max: 160, type: 'email', auto: 'email', placeholder: 'you@example.com' })}${f('address', 'Address or area', { max: 140 })}${f('hours', 'Hours', { max: 140, placeholder: 'Mon to Fri, 8am to 5pm' })}</section>
  <section>${pictureField('business.logo', 'Logo', b.logo, picture(b.logo?.id))}</section>
  <section>${choice('business.goal', 'What should the site do?', GOALS, b.goal)}</section>`;
}
