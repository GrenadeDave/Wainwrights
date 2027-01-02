/* A small picture of a design's Home page, drawn by the same code as the real
   one. Nothing in it can be pressed. */
import { editorContext } from '../render/context.js';
import { pageHtml, siteTag } from '../render/page.js';
import { siteCss } from '../render/css/index.js';
import { CANVAS_CSS } from './canvas-css.js';
import { findPicture } from './canvas.js';

export function miniPage(spot, s, width = 1280) {
  const shadow = spot.shadowRoot || spot.attachShadow({ mode: 'open' }), ctx = editorContext(s, 'home', findPicture, { edit: true });
  const html = pageHtml(ctx).replace(/ (tabindex="0"|data-edit="[^"]*"|href="[^"]*")/g, '');
  shadow.innerHTML = `<style>${siteCss(s, ctx.theme)}${CANVAS_CSS}:host{display:block!important}.site{zoom:${spot.clientWidth / width};width:${width}px;pointer-events:none}.is-empty span{display:none}</style><div class="site js is-edit" inert ${siteTag(s)}>${html}</div>`;
}
