/* Updates what is on screen to match new HTML without replacing it, so the
   cursor, the scroll position and a half-finished click all survive. */
const key = (n) => n.dataset?.key || n.dataset?.block || n.id || null;
const fits = (a, b) => a.nodeType === b.nodeType && a.nodeName === b.nodeName && (a.nodeType !== 1 || key(a) === key(b));

function syncField(el, next, active) {
  if (el === active) return;
  if (el.nodeName === 'TEXTAREA') { if (el.value !== next.textContent) el.value = next.textContent; return; }
  if (el.nodeName === 'SELECT') { const v = next.querySelector('[selected]')?.value; if (v !== undefined && el.value !== v) el.value = v; return; }
  if (el.type === 'checkbox' || el.type === 'radio') el.checked = next.hasAttribute('checked');
  else if (el.type !== 'file' && el.value !== (next.getAttribute('value') ?? '')) el.value = next.getAttribute('value') ?? '';
}
function syncNode(el, next, active) {
  if (el.nodeType !== 1) { if (el.nodeValue !== next.nodeValue) el.nodeValue = next.nodeValue; return; }
  if (el.nodeName === 'CANVAS') return;                      // its size belongs to the effect drawing in it
  for (const { name } of [...el.attributes]) if (!next.hasAttribute(name) && !(name === 'open' && el.nodeName === 'DETAILS')) el.removeAttribute(name);
  for (const { name, value } of next.attributes) if (el.getAttribute(name) !== value && !(name === 'open' && el.nodeName === 'DETAILS')) el.setAttribute(name, value);
  /* Words being typed right now belong to the person typing. */
  if (!(el === active && el.isContentEditable) && el.nodeName !== 'TEXTAREA') morphChildren(el, next, active);
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(el.nodeName)) syncField(el, next, active);
}
function morphChildren(el, next, active) {
  let at = el.firstChild;
  for (const want of [...next.childNodes]) {
    let have = at;
    if (have && !fits(have, want)) { while (have && !(fits(have, want) && (key(want) || have.nodeType === 1))) have = have.nextSibling; }
    if (have && fits(have, want)) {
      if (have !== at) el.insertBefore(have, at); else at = at.nextSibling;
      syncNode(have, want, active);
    } else el.insertBefore(want, at);
  }
  while (at) { const gone = at; at = at.nextSibling; gone.remove(); }
}
export function morph(el, html, active = null) {
  const t = document.createElement('template');
  t.innerHTML = html;
  morphChildren(el, t.content, active);
}
