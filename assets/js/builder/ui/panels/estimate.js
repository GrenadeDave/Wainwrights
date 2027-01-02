/* Estimate: what building this would likely cost, at the Studio's own rate. */
import { CONTENT, SITE_KIND } from '../../catalog/options.js';
import { PLAN_TERMS } from '../../catalog/plan-terms.js';
import { estimate } from '../../model/estimate.js';
import { money } from '../../model/money.js';
import { esc } from '../../model/text.js';
import { choice, textField } from '../fields.js';

export function estimatePanel({ state: s, rate }) {
  const about = `<section>${choice('content', 'Are your words and photos ready?', CONTENT, s.content)}${choice('notes.kind', 'Is this a new website?', SITE_KIND, s.notes.kind)}${s.notes.kind === 'existing' ? textField('notes.url', 'Its address', s.notes.url, { max: 200, type: 'url', placeholder: 'https://' }) : ''}${textField('notes.changes', 'Anything else we should know', s.notes.changes, { max: 1500, multi: true })}</section>`;
  if (!rate) return `<h2>Estimate</h2>${about}<p>Prices are not shown right now. Send the plan from Finish and you get a written estimate.</p>`;
  const e = estimate(s, rate);
  return `<h2>Estimate</h2>
  <div class="bx-sum" data-key="sum"><b>${money(e.lowCents)} to ${money(e.highCents)}</b><span>${e.low} to ${e.high} hours at $${e.rate} an hour</span></div>${about}
  <section><h3>How it adds up</h3><dl class="bx-lines">${e.lines.map((l) => `<div><dt>${esc(l.label)}</dt><dd>${l.hours} h</dd></div>`).join('')}<div class="is-total"><dt>Planning total</dt><dd>${e.hours} h, ${money(e.total)}</dd></div></dl></section>
  <section><h3>Ways to pay ${money(e.total)}</h3><dl class="bx-lines"><div><dt>In full, before the first day</dt><dd>${money(e.inFull)}</dd></div>${e.plans.map((p) => `<div><dt>${p.months} months, no interest</dt><dd>${money(p.each)} a month</dd></div>`).join('')}</dl>${e.plans.length ? '' : `<p class="bx-note">Monthly plans start at ${money(PLAN_TERMS.planFrom * 100)}.</p>`}<a href="studio-plans.html" target="_blank">Payment plans and terms</a></section>
  <p class="bx-note">A planning estimate, not a quote. You get a written estimate before any paid work. Domain name, hosting and outside fees are extra, at cost.</p>`;
}
