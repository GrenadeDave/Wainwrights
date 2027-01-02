/* Marks drawn on the page while editing. They live only here: downloads are
   made by a different path that never loads this file. */
export const CANVAS_CSS = `
:host{display:block;all:initial}
.site.is-edit .reveal,.site.is-edit .reveal *{opacity:1}
.site.is-edit .gblock{position:relative;cursor:default;scroll-margin:70px 0}
.site.is-edit .gblock:focus{outline:none}
.site.is-edit .gblock::after{content:"";position:absolute;inset:0;z-index:4;pointer-events:none;border:2px solid transparent}
.site.is-edit .gblock:hover::after{border-color:rgba(37,110,200,.45)}
.site.is-edit .gblock.is-sel::after{border-color:#256EC8}.site.is-edit .gblock:focus-visible::after{border-width:4px;border-color:#256EC8}
.site.is-edit [data-edit]{cursor:text;min-width:1ch;outline:none;border-radius:3px;white-space:pre-wrap}
.site.is-edit [data-edit]:hover{box-shadow:0 0 0 2px rgba(37,110,200,.5)}.site.is-edit [data-edit]:focus{box-shadow:0 0 0 3px #256EC8;outline:none}
.site.is-edit [data-edit]:empty{display:none}.site.is-edit :is(.is-sel,.site-head) [data-edit]:empty{display:block;min-width:8ch}
.site.is-edit :is(.is-sel,.site-head) [data-edit]:empty::before{content:attr(data-ph);opacity:.72;font-style:italic}
.site.is-edit .gblock:not(.is-sel) .is-blank{display:none}
.site.is-edit :is(.btn,.qa-q){cursor:default}.site.is-edit .is-blank.btn{border-style:dashed}
.site.is-edit [data-picture]{cursor:pointer}
.add-pic,.gap{display:grid;place-items:center;min-height:120px;padding:16px;border:2px dashed currentColor;border-radius:12px;background:rgba(127,127,127,.1);color:inherit;font:600 15px/1.3 system-ui,sans-serif;cursor:pointer}
.add-pic.pic{aspect-ratio:4/3}.add-pic:hover,.gap:hover{background:rgba(37,110,200,.16)}
.gap{grid-column:1/-1;margin:12px;color:var(--c-muted);display:none}
@container site (min-width:720px){.gap{display:grid}.gap[data-span="8"]{grid-column:span 8}.gap[data-span="6"]{grid-column:span 6}.gap[data-span="4"]{grid-column:span 4}}
.gap[data-span="12"]{display:grid;min-height:220px}
.hint-box{padding:14px 16px;border:2px dashed var(--line);border-radius:12px;font-size:15px}
.site :is([data-edit],.add-pic,.gap):focus-visible{outline:3px solid #256EC8;outline-offset:2px}
`;
