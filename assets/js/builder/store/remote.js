/* Talks to the two services in config.js. */
import { SERVICES } from '../config.js';
import { clip } from '../model/text.js';

const WHY = { 413: 'The pictures are too big to send. Make them lighter under Speed.', 429: 'Too many requests just now. Try again later.' };
async function ask(url, options = {}, wait = 45000) {
  const r = await fetch(url, { ...options, signal: AbortSignal.timeout(wait) });
  if (!r.ok) throw new Error(WHY[r.status] || 'The service did not answer.');
  return r.json();
}
export const canSendDesign = () => Boolean(SERVICES.designs);
export const canWrite = () => Boolean(SERVICES.words);
/* Resolves to the code of the stored design. */
export async function keepDesign(file) {
  const { code } = await ask(SERVICES.designs, { method: 'POST', headers: { 'content-type': 'application/json' }, body: file }, 90000);
  if (!/^[0-9a-f]{32}$/.test(code)) throw new Error('The service did not answer.');
  return code;
}
export const openDesign = (code) => (canSendDesign() && /^[0-9a-f]{32}$/.test(code) ? ask(`${SERVICES.designs}?code=${code}`) : Promise.reject(new Error('That link does not work.')));
export async function writeWords(about) {
  const { options } = await ask(SERVICES.words, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(about) });
  return (Array.isArray(options) ? options : []).map((x) => clip(x, 400)).filter(Boolean).slice(0, 5);
}
