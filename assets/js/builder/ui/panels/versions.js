/* Saved versions of the whole design. */
import { versions } from '../../store/library.js';
import { esc } from '../../model/text.js';
import { themeTokens } from '../../model/theme.js';
import { act } from '../fields.js';
import { icon } from '../icons.js';

const when = (at) => new Date(at).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
export function versionsPanel() {
  const list = versions.list(), row = (v) => { const t = themeTokens(v.state); return `<li class="bx-version" data-key="${v.id}"><span class="bx-dots" aria-hidden="true">${[t.bg, t.accent, t.accent2].map((c) => `<i style="background:${c}"></i>`).join('')}</span><label><span class="bx-hide">Name</span><input type="text" maxlength="60" data-version="${v.id}" value="${esc(v.name)}"></label><small>${when(v.at)}</small><div class="bx-actions">${act('openVersion', 'Open', [v.id])}${act('dropVersion', icon('bin'), [v.id], 'bx-icon', `aria-label="Delete ${esc(v.name)}"`)}</div></li>`; };
  const own = list.filter((v) => !v.auto), auto = list.filter((v) => v.auto);
  return `<div data-key="versions"><h2>Versions</h2><p class="bx-note">Keep the design as it is now, try something else, and come back. Kept in this browser.</p>${act('keepVersion', `${icon('plus')}Save this version`, [], 'bx-btn bx-wide is-main')}
  <section data-key="own"><h3>Yours</h3>${own.length ? `<ul class="bx-versions">${own.map(row).join('')}</ul>` : '<p class="bx-note">None yet.</p>'}</section>
  ${auto.length ? `<section data-key="auto"><h3>Saved for you</h3><p class="bx-note">Made before something replaced the whole design.</p><ul class="bx-versions">${auto.map(row).join('')}</ul></section>` : ''}</div>`;
}
