/* Collects fonts and pictures, builds the files and hands them to the browser. */
import { FONT_LICENCE } from '../catalog/fonts.js';
import { slugify } from '../model/text.js';
import { pictureIds } from '../model/pictures.js';
import { asDataUrl, getPicture, packPictures } from '../store/images.js';
import { facesUsed } from '../render/used.js';
import { buildFiles, singleFile } from './build.js';
import { writeDesign } from './design-file.js';
import { makeZip } from './zip.js';

const FONT_FOLDER = new URL('../../../fonts/', import.meta.url);

function give(name, data, type) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([data], { type })), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const ready = async (blob) => ({ bytes: new Uint8Array(await blob.arrayBuffer()), url: await asDataUrl(blob) });

async function gather(s) {
  const fonts = {}, pictures = {}, faces = facesUsed(s).map((f) => f.file);
  for (const file of faces.length ? [...faces, FONT_LICENCE] : []) {
    const r = await fetch(new URL(file, FONT_FOLDER));
    if (!r.ok) throw new Error('The fonts could not be fetched. Check your connection and try again.');
    fonts[file] = await ready(new Blob([await r.arrayBuffer()], { type: 'font/woff2' }));
  }
  for (const id of pictureIds(s)) { const p = getPicture(id); if (p) pictures[id] = { ...(await ready(p.blob)), w: p.w, h: p.h, ext: p.ext }; }
  return { fonts, pictures };
}

export async function downloadZip(s, estimate) {
  const { folder, files } = buildFiles(s, { ...(await gather(s)), estimate, design: writeDesign(s, await packPictures(s)) });
  give(`${folder}-website.zip`, makeZip(files), 'application/zip');
}
export async function downloadSingle(s) { give(`${slugify(s.business.name)}.html`, singleFile(s, await gather(s)), 'text/html'); }
export async function downloadDesign(s) { give(`${slugify(s.business.name)}-design.json`, writeDesign(s, await packPictures(s)), 'application/json'); }
