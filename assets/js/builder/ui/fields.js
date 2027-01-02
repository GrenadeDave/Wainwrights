/* The form controls the panels are built from. Each one carries the address of
   the value it edits (data-bind); ui/bind.js does the rest. */
import { SWATCHES, paint } from '../model/paint.js';
import { esc } from '../model/text.js';

export const textField = (path, label, value, { max = 200, multi = false, hint = '', type = 'text', placeholder = '', auto = 'off' } = {}) => {
  const a = `data-bind="${esc(path)}" maxlength="${max}" placeholder="${esc(placeholder)}"`;
  return `<label class="bx-field" data-key="f-${esc(path)}"><span>${esc(label)}</span>${multi ? `<textarea ${a} rows="3">${esc(value)}</textarea>` : `<input ${a} type="${type}" autocomplete="${auto}" value="${esc(value)}">`}${hint ? `<small>${esc(hint)}</small>` : ''}</label>`;
};
export const choice = (path, label, options, value) => `<fieldset class="bx-choice" data-key="c-${esc(path)}"><legend>${esc(label)}</legend><div>${options.map(([v, name, swatch]) => `<label><input type="radio" name="${esc(path)}" data-bind="${esc(path)}" value="${esc(v)}"${v === String(value) ? ' checked' : ''}><span>${swatch ? `<i style="background:${esc(swatch)}"></i>` : ''}${esc(name)}</span></label>`).join('')}</div></fieldset>`;
export const select = (path, label, options, value) => `<label class="bx-field is-row" data-key="s-${esc(path)}"><span>${esc(label)}</span><select data-bind="${esc(path)}">${options.map(([v, name]) => `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(name)}</option>`).join('')}</select></label>`;
export const toggle = (path, label, on, note = '') => `<label class="bx-toggle" data-key="t-${esc(path)}"><input type="checkbox" role="switch" data-bind="${esc(path)}"${on ? ' checked' : ''}><span>${esc(label)}${note ? `<small>${esc(note)}</small>` : ''}</span></label>`;
export const slider = (path, label, value, { min, max, step, unit = '', def, auto }) => `<div class="bx-slide" data-key="n-${esc(path)}"><label><span>${esc(label)}</span><input type="range" data-bind="${esc(path)}" data-num min="${min}" max="${max}" step="${step}" value="${value}"></label><input type="number" data-bind="${esc(path)}" data-num min="${min}" max="${max}" step="${step}" value="${auto && value === def ? '' : value}"${auto ? ` placeholder="Auto" data-auto="${def}"` : ''} aria-label="${esc(label)}${unit ? `, ${esc(unit)}` : ''}"></div>`;
export const colour = (theme, path, label, value, auto = '') => `<fieldset class="bx-colour" data-key="k-${esc(path)}"><legend>${esc(label)}</legend><div>${auto ? `<label title="${esc(auto)}"><input type="radio" name="${esc(path)}" data-bind="${esc(path)}" value=""${value ? '' : ' checked'} aria-label="${esc(auto)}"><i class="is-auto"></i></label>` : ''}${SWATCHES.map(([v, name]) => `<label title="${name}"><input type="radio" name="${esc(path)}" data-bind="${esc(path)}" value="${v}"${v === value ? ' checked' : ''} aria-label="${name}"><i style="background:${paint(theme, v)}"></i></label>`).join('')}<label class="bx-own" title="Any colour"><input type="color" data-bind="${esc(path)}" value="${paint(theme, value) || '#888888'}" aria-label="${esc(label)}: any colour"><i${value && !value.startsWith('t:') ? ` class="is-on" style="background:${value}"` : ''}></i></label></div></fieldset>`;
/* A setting described in catalog/props.js, drawn with the right control. */
export function setting(theme, path, p, value) {
  if (p.kind === 'num') return slider(path, p.label, value, p);
  if (p.kind === 'flag') return toggle(path, p.label, value);
  if (p.kind === 'color') return colour(theme, path, p.label, value, p.def === '' ? (/gradient/.test(p.label) ? 'None' : 'Automatic') : '');
  if (p.kind === 'words') return textField(path, p.label, value, { max: p.max });
  return p.options.length <= 4 ? choice(path, p.label, p.options, value) : select(path, p.label, p.options, value);
}
/* data-do runs an action; the rest of the list are its arguments. */
export const act = (name, label, args = [], cls = 'bx-btn', extra = '') => `<button type="button" class="${cls}" data-do="${name}" data-args="${esc(JSON.stringify(args))}" ${extra}>${label}</button>`;

export function pictureField(path, label, pic, file) {
  return `<div class="bx-pic" data-key="p-${esc(path)}"><span class="bx-label">${esc(label)}</span>
    ${pic ? `<div class="bx-pic-row">${file ? `<img src="${esc(file.url)}" alt="">` : ''}<div>${act('picture', 'Replace', [path])}${act('removePicture', 'Remove', [path])}</div></div>${textField(`${path}.alt`, 'Describe the picture', pic.alt, { max: 160, hint: 'Read out to people who cannot see it.' })}`
    : act('picture', 'Choose a picture', [path], 'bx-btn bx-wide')}</div>`;
}
