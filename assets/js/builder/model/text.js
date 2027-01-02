/* Small text helpers with no opinion about the editor. */
const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => MAP[c]);
export const clip = (v, max = 400) => String(v ?? '').replace(/\u0000/g, '').slice(0, max);
export const digits = (v) => String(v || '').replace(/[^\d+]/g, '');
export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim());

export const paragraphs = (v) => String(v || '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
  .map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');

export function slugify(v) {
  const s = String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').slice(0, 40).replace(/^-+|-+$/g, '');
  return s || 'my-website';
}
export const initials = (name) => String(name || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'W';

/* Only links a customer's site should ever contain. Anything else becomes ''. */
export function safeUrl(v) {
  const raw = String(v || '').trim();
  if (!raw) return '';
  const full = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
  try { const u = new URL(full); return /^https?:$/.test(u.protocol) ? u.href : ''; } catch { return ''; }
}
