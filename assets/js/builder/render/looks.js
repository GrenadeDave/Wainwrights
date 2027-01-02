/* Turns an element's settings into CSS. Pure: same settings, same CSS. */
import { FACES, FONTS } from '../catalog/fonts.js';
import { RADIUS } from '../catalog/options.js';
import { onColor } from '../model/color.js';
import { groundOf, paint, wordColor } from '../model/paint.js';
import { phoneSize } from '../model/phone.js';

const SHADOWS = { soft: '0 14px 34px -16px rgba(0,0,0,.4)', deep: '0 34px 70px -24px rgba(0,0,0,.6)', hard: '7px 7px 0 0 rgba(0,0,0,.85)' };
const WORD_SHADOWS = { soft: '0 2px 14px rgba(0,0,0,.45)', hard: '.05em .05em 0 rgba(0,0,0,.55)', neon: '0 0 .12em #fff,0 0 .35em currentColor,0 0 .8em currentColor' };
export const CLIPS = { hex: 'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)', star: 'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)', tri: 'polygon(50% 0,100% 100%,0 100%)', slant: 'polygon(12% 0,100% 0,88% 100%,0 100%)', wave: 'polygon(0 45%,8% 30%,17% 18%,25% 15%,33% 20%,42% 34%,50% 50%,58% 66%,67% 80%,75% 85%,83% 82%,92% 70%,100% 55%,100% 100%,0 100%)' };
const CURVES = { circle: '50%', blob: '62% 38% 46% 54%/55% 43% 57% 45%', arch: '999px 999px 0 0' };

const css = (o) => Object.entries(o).filter(([, v]) => v !== '' && v !== null && v !== undefined && v !== false).map(([k, v]) => `${k}:${v}`).join(';');
const gradient = (a, b, angle) => (b ? `linear-gradient(${angle}deg,${a},${b})` : '');
const fontOf = (s, id, role) => FACES[id || FONTS[s.style.font][role]];
const round = (s, v) => `${v < 0 ? RADIUS[s.style.corners] : v}px`;
/* Font size follows the page width between phone and computer. */
const fluid = (st) => { const small = st.psize || phoneSize(st.size); return `--fs:${st.size}px;--fw:${Math.round((st.size / 12.4) * 100) / 100}cqw;--ps:${small}px`; };

export function textLook(ctx, sec, el) {
  const { st } = el, s = ctx.state, t = ctx.theme, big = st.role !== 'p', ground = groundOf(t, sec, el), color = wordColor(t, ground, st.color, big ? 'ink' : 'body');
  return `${fluid(st)};${css({
    'font-family': st.font || big ? fontOf(s, st.font, big ? 'head' : 'body').css : '', 'font-weight': st.weight || (big ? FONTS[s.style.font].weight : ''), 'font-style': st.italic && 'italic', 'text-decoration': st.under && 'underline', 'text-transform': st.caps && 'uppercase',
    'text-align': st.align, 'line-height': st.lh || (big ? 1.08 : ''), 'letter-spacing': st.ls ? `${st.ls}em` : big ? '-.025em' : '',
    color, '--mark': wordColor(t, ground, 't:accent'), 'background-image': gradient(color, paint(t, st.color2), st.angle), 'text-shadow': WORD_SHADOWS[st.shadow], 'align-content': { middle: 'center', bottom: 'end' }[st.valign],
  })}`.replace(/"/g, "'");
}
export const textClass = (st) => `txt${st.color2 ? ' is-grad' : ''}${st.shadow === 'outline' ? ' is-line' : ''}`;

export function buttonLook(ctx, sec, el) {
  const { st } = el, t = ctx.theme, ground = groundOf(t, sec, el), fill = paint(t, st.fill) || t.accent, full = st.look === 'solid';
  const quiet = wordColor(t, ground, st.ink || (st.fill.startsWith('t:') ? st.fill : '') || 't:accent', 'ink');
  const fillSafe = full && st.fill.startsWith('t:') && fill === ground ? onColor(ground) : fill;
  return `${fluid({ ...st, psize: Math.min(st.size, 20) })};${css({
    'font-family': fontOf(ctx.state, st.font, 'head').css, 'font-weight': st.weight || '700', 'font-style': st.italic && 'italic', 'text-transform': st.caps && 'uppercase', 'letter-spacing': st.ls ? `${st.ls}em` : '', 'border-radius': round(ctx.state, st.radius),
    color: full ? (paint(t, st.ink) || onColor(fillSafe)) : st.look === 'soft' ? paint(t, st.ink) || t.accentOnSoft : quiet,
    background: { solid: fillSafe, soft: t.soft, glass: 'rgba(255,255,255,.18)' }[st.look] || 'transparent', 'background-image': full ? gradient(fillSafe, paint(t, st.fill2), st.angle) : '',
    border: `${st.look === 'link' ? 0 : st.bw}px solid ${{ outline: 'currentColor', glass: 'rgba(255,255,255,.5)', soft: 'transparent' }[st.look] || (st.fill2 ? 'transparent' : fillSafe)}`,
    'backdrop-filter': st.look === 'glass' && 'blur(14px) saturate(1.5)', 'text-decoration': (st.under || st.look === 'link') && 'underline', 'box-shadow': SHADOWS[st.shadow],
  })}`.replace(/"/g, "'");
}
const outline = (ctx, st) => (st.bw ? `${st.bw}px solid ${paint(ctx.theme, st.bcolor) || ctx.theme.line}` : '');
export function shapeLook(ctx, el) {
  const { st } = el, t = ctx.theme, fill = paint(t, st.fill), thin = st.shape === 'line';
  return css({
    'border-radius': CURVES[st.shape] || (st.shape === 'box' ? round(ctx.state, st.radius) : thin ? '99px' : ''), 'clip-path': CLIPS[st.shape], border: CLIPS[st.shape] || thin ? '' : outline(ctx, st), 'box-shadow': SHADOWS[st.shadow],
    background: st.glass ? `color-mix(in srgb,${fill || '#fff'} 45%,transparent)` : fill, 'background-image': gradient(fill || 'transparent', paint(t, st.fill2), st.angle), 'backdrop-filter': st.glass && `blur(${st.glass}px) saturate(1.4)`,
  });
}
export function frameLook(ctx, el) {
  const { st } = el, soft = st.mask === 'fade';
  return css({ 'border-radius': CURVES[st.mask] || (CLIPS[st.mask] || soft ? '' : round(ctx.state, st.radius)), 'clip-path': CLIPS[st.mask], border: CLIPS[st.mask] ? '' : outline(ctx, st), 'box-shadow': soft ? '' : SHADOWS[st.shadow], '-webkit-mask-image': soft && 'radial-gradient(closest-side,#000 45%,transparent)', 'mask-image': soft && 'radial-gradient(closest-side,#000 45%,transparent)' });
}
export const boxLook = (ctx, st) => css({ 'border-radius': round(ctx.state, st.radius), 'box-shadow': SHADOWS[st.shadow] });
export const photoLook = ({ st }) => css({
  'object-fit': st.fit, 'object-position': `${st.px}% ${st.py}%`, transform: st.zoom > 100 && `scale(${st.zoom / 100})`, 'transform-origin': st.zoom > 100 && `${st.px}% ${st.py}%`,
  filter: [st.bright !== 100 && `brightness(${st.bright}%)`, st.contrast !== 100 && `contrast(${st.contrast}%)`, st.sat !== 100 && `saturate(${st.sat}%)`, st.blur && `blur(${st.blur}px)`].filter(Boolean).join(' '),
});
export const roundOf = (ctx, st) => round(ctx.state, st.radius);
export const inkOf = (ctx, sec, el, v, usual) => wordColor(ctx.theme, groundOf(ctx.theme, sec, el), v, usual);
export const tintLook = (ctx, st) => `background:${paint(ctx.theme, st.tint)};opacity:${st.tintop / 100}`;
export { css, SHADOWS };
