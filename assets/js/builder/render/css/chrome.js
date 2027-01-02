/* The site's own header, menu and footer. */
export const chromeCss = (t) => `
.skip{position:absolute;left:-9999px;top:0;z-index:99;background:${t.ink};color:${t.bg};padding:10px 16px}.skip:focus{left:0}
.site-head{position:sticky;top:0;z-index:20;background:var(--c-surface);border-bottom:1px solid var(--c-line)}
.site-head__in{display:flex;align-items:center;gap:14px;min-height:68px;padding-top:8px;padding-bottom:8px}
.brand{display:inline-flex;align-items:center;gap:10px;min-height:44px;min-width:0;text-decoration:none;color:var(--c-ink);font-family:var(--head);font-weight:var(--hw);font-size:1.06rem;line-height:1.2}
.brand img{width:40px;height:40px;flex:none;object-fit:contain}
.site-nav{margin-left:auto;display:flex;align-items:center;gap:2px}
.site .call{display:inline-flex;min-height:44px;margin-left:8px;border-radius:min(var(--radius),14px);background:var(--c-accent);color:var(--c-on);font-weight:700;font-size:16px}
.site-nav a:not(.btn){display:inline-flex;align-items:center;min-height:44px;padding:8px 12px;text-decoration:none;color:var(--c-ink);font-weight:600;font-size:.95rem;border-radius:min(var(--radius),10px)}
.site-nav a:not(.btn):is(:hover,[aria-current]){background:var(--c-soft);color:var(--c-softlink)}
.nav-toggle{display:none;margin-left:auto;place-items:center;width:46px;height:46px;border:1px solid var(--c-line);border-radius:min(var(--radius),10px);background:none;color:var(--c-ink);cursor:pointer}.nav-toggle svg{width:22px}
@container site (max-width:719px){.site-head__in{flex-wrap:wrap;gap:4px 14px}.brand{max-width:calc(100% - 62px)}.site.js .nav-toggle{display:grid}.site-nav{width:100%;margin:0;flex-direction:column;align-items:stretch}.site.js .site-nav:not(.is-open){display:none}.site-head{position:static}}
.site[data-header="glass"] .site-head{background:color-mix(in srgb,var(--c-surface) 72%,transparent);-webkit-backdrop-filter:blur(16px) saturate(1.5);backdrop-filter:blur(16px) saturate(1.5)}
.site[data-header="accent"] .site-head{background:var(--c-accent);border-color:transparent;--c-ink:var(--c-on)}.site[data-header="dark"] .site-head{background:${t.footBg};border-color:transparent;--c-ink:${t.footInk}}
.site:is([data-header="accent"],[data-header="dark"]) .site-nav a:is(:hover,[aria-current]):not(.btn){background:rgba(127,127,127,.28);color:var(--c-ink)}.site[data-header="accent"] .call{background:var(--c-bg);color:${t.ink}}
.site-foot{margin-top:auto;background:${t.footBg};color:${t.footMuted};padding:clamp(40px,6cqw,64px) 0 26px;font-size:.95rem}
.site-foot a{color:${t.footInk};text-decoration:none;display:inline-block;padding:4px 0}.site-foot a:hover{text-decoration:underline}
.site .site-foot h2{color:${t.footInk};font-family:inherit;font-size:.8rem;letter-spacing:.12em;text-transform:uppercase;margin-bottom:10px}
.site .foot-name{font-family:var(--head);font-weight:var(--hw);font-size:1.15rem;color:${t.footInk};margin-bottom:8px}.foot-blurb{max-width:44ch}
.foot-grid{display:grid;gap:26px}@container site (min-width:720px){.foot-grid{grid-template-columns:1.5fr;grid-auto-columns:1fr;grid-auto-flow:column;gap:36px}}
.foot-simple,.foot-centred{display:flex;flex-wrap:wrap;gap:10px 34px;align-items:center;justify-content:space-between}.foot-centred{flex-direction:column;text-align:center}:is(.foot-simple,.foot-centred) ul{display:flex;flex-wrap:wrap;gap:4px 22px}.foot-centred ul{justify-content:center}.foot-centred~.foot-base{text-align:center}
.site .foot-base{margin-top:32px;padding-top:18px;border-top:1px solid rgba(255,255,255,.16);font-size:.86rem}
`;
