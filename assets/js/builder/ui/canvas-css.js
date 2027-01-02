/* Marks drawn on the page while editing. They live only here: downloads are
   made by a different path that never loads this file. */
export const CANVAS_CSS = `
:host{display:block;all:initial}
.site.is-edit{min-height:100%;user-select:none;-webkit-user-select:none}
.site.is-edit .en>.a{opacity:1!important}
.is-edit .el{cursor:move;outline:none}.is-edit .el.is-lock{cursor:default}.is-edit .el.is-sel{touch-action:none}
.is-edit .el:hover::after{content:"";position:absolute;inset:0;border:1.5px solid #2F7DE1;border-radius:2px;pointer-events:none;z-index:9}.is-edit .el.is-sel::after{display:none}
.is-edit .no-phone,.is-edit .no-computer{opacity:.35}
.is-edit .btn{cursor:move}.is-edit .frm *{pointer-events:none}
.is-edit [data-edit]:empty::before{content:attr(data-ph);opacity:.55;font-style:italic}.is-edit [data-edit]{min-width:1ch}
.is-edit [contenteditable]{cursor:text;user-select:text;-webkit-user-select:text;outline:none;white-space:pre-wrap}
.is-edit .el.is-typing{cursor:text}.is-edit .el.is-typing .a,.is-edit .el.is-typing .b,.is-edit .el.is-typing .c{animation:none!important;transform:none!important;translate:none!important;scale:none!important}
.is-edit .el.is-typing .txt{background-clip:border-box;-webkit-text-fill-color:currentColor}
.site.is-busy .el{pointer-events:none}.el.is-moving{opacity:.85;z-index:9999!important;will-change:transform}.el.is-moving .b,.el.is-moving .c{animation:none!important;transform:none!important}
.is-empty{display:grid;place-items:center;min-height:0;background:repeating-linear-gradient(45deg,rgba(127,127,127,.16) 0 12px,rgba(127,127,127,.26) 12px 24px);color:inherit}.is-empty span{position:relative;z-index:2;padding:6px 12px;border-radius:8px;background:rgba(16,25,42,.82);color:#fff;font:600 14px/1.3 system-ui,sans-serif;text-align:center}
.hint{padding:14px 16px;border:2px dashed currentColor;border-radius:12px;font-size:16px}
.is-edit .gr::after{content:"";grid-column:2/-2;grid-row:1/-1;pointer-events:none;opacity:0;transition:opacity .15s;background:linear-gradient(90deg,rgba(47,125,225,.5) 1px,transparent 1px) 0 0/calc(100%/12) 100%,linear-gradient(rgba(47,125,225,.22) 1px,transparent 1px) 0 0/100% 32px;border-right:1px solid rgba(47,125,225,.5)}
.is-edit.is-busy.has-grid .gr::after{opacity:1}
.is-edit .sec.is-on::after{content:"";position:absolute;inset:0;border:2px solid #2F7DE1;pointer-events:none;z-index:9}
::selection{background:rgba(60,140,250,.34)}::highlight(bx-kept){background:rgba(60,140,250,.34)}
.pin{--view:var(--tall,100vh)}.is-edit .sld *,.is-edit .cmp *,.is-edit .tb-l,.is-edit .tb-p{pointer-events:none}.is-edit .tbs [data-edit]{pointer-events:auto}.is-edit :is(.sl-b,.sl-d){pointer-events:none}
.is-edit .sec.is-pop{outline:2px dashed #2F7DE1;outline-offset:-2px}.is-edit .sec.is-pop::before{content:"Pop-up";position:absolute;top:8px;right:8px;z-index:5;padding:3px 10px;border-radius:99px;background:#2F7DE1;color:#fff;font:600 13px/1.4 system-ui,sans-serif}
.bare{padding:120px 24px;text-align:center;font-weight:600}
.is-edit .site-head,.is-edit .site-foot{cursor:pointer}
`;
