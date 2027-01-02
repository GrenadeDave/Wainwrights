/* The form controls the panels are built from. Each one carries the address of
   the value it edits (data-bind); ui/panels.js does the rest. */
import { esc } from '../model/text.js';

export const textField = (path, label, value, { max = 200, multi = false, hint = '', type = 'text', placeholder = '', auto = 'off' } = {}) => {
  const a = `data-bind="${esc(path)}" maxlength="${max}" placeholder="${esc(placeholder)}"`;
  return `<label class="bx-field" data-key="f-${esc(path)}"><span>${esc(label)}</span>${multi ? `<textarea ${a} rows="3">${esc(value)}</textarea>` : `<input ${a} type="${type}" autocomplete="${auto}" value="${esc(value)}">`}${hint ? `<small>${esc(hint)}</small>` : ''}</label>`;
};
export const choice = (path, label, options, value) => `<fieldset class="bx-choice" data-key="c-${esc(path)}"><legend>${esc(label)}</legend><div>${options.map(([v, name, swatch]) => `<label><input type="radio" name="${esc(path)}" data-bind="${esc(path)}" value="${esc(v)}"${v === String(value) ? ' checked' : ''}><span>${swatch ? `<i style="background:${esc(swatch)}"></i>` : ''}${esc(name)}</span></label>`).join('')}</div></fieldset>`;
export const select = (path, label, options, value) => `<label class="bx-field" data-key="s-${esc(path)}"><span>${esc(label)}</span><select data-bind="${esc(path)}">${options.map(([v, name]) => `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(name)}</option>`).join('')}</select></label>`;
export const toggle = (path, label, on, note = '') => `<label class="bx-toggle" data-key="t-${esc(path)}"><input type="checkbox" role="switch" data-bind="${esc(path)}"${on ? ' checked' : ''}><span>${esc(label)}${note ? `<small>${esc(note)}</small>` : ''}</span></label>`;
/* data-do runs an action; the rest of the list are its arguments. */
export const act = (name, label, args = [], cls = 'bx-btn', extra = '') => `<button type="button" class="${cls}" data-do="${name}" data-args="${esc(JSON.stringify(args))}" ${extra}>${label}</button>`;

export function pictureField(path, label, pic, file) {
  return `<div class="bx-pic" data-key="p-${esc(path)}"><span class="bx-label">${esc(label)}</span>
    ${pic ? `<div class="bx-pic-row">${file ? `<img src="${esc(file.url)}" alt="">` : ''}<div><button type="button" class="bx-btn" data-choose="${esc(path)}">Replace</button>${act('removePicture', 'Remove', [path])}</div></div>${textField(`${path}.alt`, 'Describe the picture', pic.alt, { max: 160, hint: 'Read out to people who cannot see it.' })}`
    : `<button type="button" class="bx-btn bx-wide" data-choose="${esc(path)}">Choose a picture</button>`}</div>`;
}
