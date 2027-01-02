/* The grid and its elements. --c and --r place something on a computer, --pc
   and --pr on a phone. Each element has three wrappers, so effects can pile up:
   .a arrives, .b drifts, .c follows the pointer. */
import { PHONE_MAX, ROW } from '../../model/grid.js';
export const gridCss = () => `
.sec{position:relative;isolation:isolate;background-size:cover;background-position:center;overflow-x:clip}
.gr{position:relative;display:grid;grid-template-columns:minmax(22px,1fr) repeat(96,minmax(0,12.5px)) minmax(22px,1fr);grid-template-rows:repeat(var(--rows),minmax(${ROW}px,auto))}
.el{position:relative;grid-column:var(--c);grid-row:var(--r)}.el,.a,.b,.c{display:grid;grid-template-columns:minmax(0,1fr);min-width:0}
.b{animation:var(--an4,none 0s),var(--an5,none 0s)}
.c{transform:perspective(900px) translate(var(--x,0),var(--y,0)) rotateX(var(--rx,0)) rotateY(var(--ry,0));transition:transform .45s cubic-bezier(.2,1.5,.4,1),translate .25s ease,scale .25s ease,filter .25s ease;animation:var(--an1,none 0s),var(--an2,none 0s),var(--an3,none 0s)}
.skin{position:relative;min-width:0}
.fxl{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none}.pic>.fxl{z-index:1}
.bk{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
.site .txt{font-size:clamp(var(--ps),var(--fw),var(--fs));white-space:pre-wrap;overflow-wrap:break-word;text-wrap:pretty}
.txt a{text-decoration:inherit}.is-grad{-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}.is-line{-webkit-text-stroke:.025em currentColor;-webkit-text-fill-color:transparent}
.m-b{font-weight:800}.m-n{font-weight:400}.m-i{font-style:italic}.m-u{text-decoration:underline;text-underline-offset:.15em}.m-a{color:var(--mark);-webkit-text-fill-color:currentColor}.m-h{background:color-mix(in srgb,var(--c-accent) 28%,transparent);box-decoration-break:clone;-webkit-box-decoration-break:clone;border-radius:.2em;padding:.02em .18em}
.txt li{position:relative;padding-left:1.7em}.txt li+li{margin-top:.35em}.txt li::before{position:absolute;left:0}
.li-dots li::before{content:"";width:.42em;height:.42em;left:.4em;top:.6em;border-radius:50%;background:var(--mark)}.li-ticks li::before{content:"";width:.38em;height:.75em;left:.35em;top:.3em;border:solid var(--mark);border-width:0 .15em .15em 0;rotate:42deg}
.li-numbers{counter-reset:n;list-style:none}.li-numbers li{counter-increment:n}.li-numbers li::before{content:counter(n) ".";font-weight:700;color:var(--mark)}
.btn{display:flex;align-items:center;justify-content:center;min-height:44px;padding:.45em 1.1em;font-size:clamp(var(--ps,17px),var(--fw,17px),var(--fs,17px));line-height:1.2;text-align:center;text-decoration:none;cursor:pointer;transition:background-color .25s,color .25s,border-color .25s}
.lb{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;gap:.5em;min-width:0}.lb svg{width:1.25em;height:1.25em;flex:none}
.pic{overflow:hidden}.m-circle{aspect-ratio:1;max-height:100%;max-width:100%;width:100%;place-self:center}.pic img{position:absolute;inset:0;width:100%;height:100%;display:block}
:is(.is-shape,.is-image,.is-embed,.is-slides,.is-compare,.is-map){min-height:0}.s-circle{aspect-ratio:1;max-height:100%;max-width:100%;place-self:center;width:100%}.is-shape .s-line{min-height:2px;align-self:center;height:100%;max-height:100%}
.ico svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.vid{width:100%;height:100%;border:0;min-height:200px}
.frm.is-card{padding:28px;border:1px solid var(--c-line);border-radius:var(--r);background:var(--c-surface)}.field{display:grid;gap:6px;margin-bottom:14px}.field label{font-size:15px;font-weight:600}
.field :is(input,textarea){width:100%;min-height:48px;padding:11px 13px;border:1px solid var(--c-muted);border-radius:min(var(--r),12px);background:var(--c-surface);color:var(--c-ink);font:inherit;font-size:17px}.field textarea{min-height:120px;resize:vertical}
.frm .btn{width:100%;min-height:52px;border:0;border-radius:var(--r);background:var(--c-accent);color:var(--c-on);font-family:var(--head);font-weight:700}.note{margin-top:10px!important;font-size:14px!important}
.faq{display:grid;align-content:start;gap:10px}.q{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:16px 0;font-family:var(--head);font-weight:700;list-style:none;cursor:pointer}.q::-webkit-details-marker{display:none}summary.q::after{content:"+";font-size:1.4em;line-height:1}[open]>.q::after{content:"\\2013"}.a-{padding-bottom:16px}.a- p+p{margin-top:.8em}
.l-cards .qa{padding:0 20px;border:1px solid var(--c-line);border-radius:min(var(--r),16px);background:var(--c-surface)}.l-cards .a-{color:var(--c-body)}.l-lines{gap:0}.l-lines .qa{border-top:1px solid currentColor}
.dts{display:grid;align-content:start;gap:16px;overflow-wrap:anywhere}.dts b{display:block;font-size:.8em;opacity:.85}.dts a{font-weight:600}.dts.l-row{display:flex;flex-wrap:wrap;gap:14px 36px}
@container site (min-width:${PHONE_MAX + 1}px){.no-computer{display:none}}
@container site (max-width:${PHONE_MAX}px){.gr{grid-template-columns:22px repeat(24,minmax(0,1fr)) 22px;grid-template-rows:repeat(var(--prows),minmax(${ROW}px,auto))}.el{grid-column:var(--pc);grid-row:var(--pr)}.site .txt,.btn{font-size:var(--ps,17px)}.no-phone{display:none}}
`;
