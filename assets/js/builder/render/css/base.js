/* Colours, type and the grid. --c-* are the site's colours; the plain names
   are what a band uses, so a tinted band only swaps those. */
export const baseCss = (t, font) => `
*,*::before,*::after{box-sizing:border-box}
.site{--c-bg:${t.bg};--c-surface:${t.surface};--c-ink:${t.ink};--c-body:${t.body};--c-muted:${t.muted};--c-line:${t.line};--c-accent:${t.accent};--c-on:${t.onAccent};--c-soft:${t.soft};--c-softlink:${t.accentOnSoft};
--radius:18px;--btn-r:var(--radius);--head:${font.heading};--hw:${font.weight};
container:site/inline-size;display:flex;flex-direction:column;min-height:100vh;background:var(--c-bg);font-family:${font.body};font-size:16px;line-height:1.6;text-align:left;overflow-x:clip;-webkit-font-smoothing:antialiased}
.site[data-corners="soft"]{--radius:10px}.site[data-corners="sharp"]{--radius:0px}.site[data-buttons="pill"]{--btn-r:999px}
.site,.t-plain,.t-panel,.card,.qa,.facts li,.field{--bg:var(--c-bg);--ink:var(--c-ink);--body:var(--c-body);--muted:var(--c-muted);--line:var(--c-line);--link:var(--c-accent);--fill:var(--c-accent);--on:var(--c-on)}
.t-panel{--bg:var(--c-surface)}
.t-soft{--bg:var(--c-soft);--ink:var(--c-ink);--body:var(--c-body);--muted:var(--c-muted);--link:var(--c-softlink);--fill:var(--c-accent);--on:var(--c-on);--line:var(--c-line)}
.t-accent{--bg:var(--c-accent);--ink:var(--c-on);--body:var(--c-on);--muted:var(--c-on);--link:var(--c-on);--fill:var(--c-bg);--on:var(--c-ink);--line:var(--c-on)}
.t-ink{--bg:var(--c-ink);--ink:var(--c-bg);--body:var(--c-bg);--muted:var(--c-bg);--link:var(--c-bg);--fill:var(--c-bg);--on:var(--c-ink);--line:var(--c-bg)}
.t-photo{--bg:#14181f;--ink:#fff;--body:#fff;--muted:#fff;--link:#fff;--fill:var(--c-accent);--on:var(--c-on);--line:#fff;background-image:linear-gradient(rgba(12,16,22,.7),rgba(12,16,22,.7)),var(--photo);background-size:cover;background-position:center}
.site img,.site svg{max-width:100%;display:block}:where(.site) a{color:inherit;text-underline-offset:.18em}
.site :is(h1,h2,h3,p,ul,figure,blockquote){margin:0;padding:0}.site ul{list-style:none}
.site :is(h1,h2,h3){font-family:var(--head);font-weight:var(--hw);color:var(--ink);line-height:1.1;letter-spacing:-.025em;text-wrap:balance;overflow-wrap:break-word}
.site .t-hero{font-size:clamp(2.2rem,6.4cqw,4.2rem);letter-spacing:-.04em;max-width:18ch}.site .t-page{font-size:clamp(2rem,5cqw,3.2rem);max-width:22ch}.site .t-sec{font-size:clamp(1.6rem,3.8cqw,2.5rem)}.site h3{font-size:1.18rem;line-height:1.25;letter-spacing:-.015em}
.kicker{font-family:var(--head);font-weight:700;font-size:.8rem;letter-spacing:.14em;text-transform:uppercase;color:var(--link)}
.lede{font-size:clamp(1.06rem,1.8cqw,1.25rem);max-width:60ch}.lede,.sec-lede,.body{color:var(--body)}
.body p+p,.lede p+p,.sec-lede p+p,.prose>p+p,.qa-a p+p{margin-top:1em}
.site-wrap{width:100%;max-width:1160px;margin:0 auto;padding:0 clamp(18px,5cqw,44px)}
.prose{max-width:68ch;color:var(--body)}
.site-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr))}
.gblock{grid-column:1/-1;min-width:0;display:flex;flex-direction:column;container:block/inline-size}
.gblock>.band{flex:1}
@container site (min-width:720px){.gblock[data-span="8"]{grid-column:span 8}.gblock[data-span="6"]{grid-column:span 6}.gblock[data-span="4"]{grid-column:span 4}}
.band{padding:clamp(44px,7cqw,88px) 0;background-color:var(--bg);color:var(--body)}
.a-center{text-align:center}.a-center :is(.t-hero,.t-page,.t-sec,.lede,.sec-head,.body,.prose){margin-inline:auto}.a-center .actions{justify-content:center}
.site :focus-visible{outline:3px solid var(--c-accent);outline-offset:3px}.site :is(.t-accent,.t-ink,.t-photo) :focus-visible{outline-color:var(--ink)}
`;
