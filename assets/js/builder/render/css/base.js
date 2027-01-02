/* Colours, type and the frame every page shares. */
export const baseCss = (t, { head, body, weight, radius }) => `
*,*::before,*::after{box-sizing:border-box}
.site{--c-bg:${t.bg};--c-surface:${t.surface};--c-ink:${t.ink};--c-body:${t.body};--c-muted:${t.muted};--c-line:${t.line};--c-accent:${t.accent};--c-on:${t.onAccent};--c-soft:${t.soft};--c-softlink:${t.accentOnSoft};--radius:${radius}px;--head:${head};--hw:${weight};
container:site/inline-size;display:flex;flex-direction:column;min-height:100vh;background:var(--c-bg);color:var(--c-body);font-family:${body};font-size:18px;line-height:1.6;text-align:left;overflow-x:clip;-webkit-font-smoothing:antialiased}
.site :is(h1,h2,h3,p,ul,ol){margin:0;padding:0;font-size:inherit;font-weight:inherit}.site ul{list-style:none}:where(.site) a{color:inherit}
.site-wrap{width:100%;max-width:1244px;margin:0 auto;padding:0 22px}
.legal{width:100%;max-width:820px;margin:0 auto;padding:64px 22px 88px;white-space:pre-line}.legal h1{font-family:var(--head);font-weight:var(--hw);font-size:clamp(34px,5cqw,52px);line-height:1.1;color:var(--c-ink);margin-bottom:28px}.prose p+p{margin-top:1em}
.site :focus-visible{outline:3px solid var(--c-accent);outline-offset:3px}.site .is-dark :focus-visible{outline-color:#fff}
`;
