/* The inside of each block. */
export const blocksCss = () => `
.b-hero{padding:clamp(56px,10cqw,124px) 0;position:relative}.t-plain.b-hero{background-image:radial-gradient(60cqw 36cqw at 12% 0%,var(--c-soft),transparent 70%)}
.b-hero :is(.kicker,.t-hero),.b-pagehead .kicker,.prose .kicker,.duo .kicker,.b-cta .kicker,.promo__copy .kicker,.sec-head .kicker{margin-bottom:12px}.b-hero .lede{margin-top:16px}
.b-pagehead{padding:clamp(36px,6cqw,72px) 0}.b-pagehead .lede{margin-top:14px}
.actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}.actions:empty{display:none}
.duo{display:grid;gap:clamp(24px,5cqw,56px)}
@container block (min-width:700px){.duo{grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);align-items:center}.duo--top{align-items:start}.duo--left>.pic{order:-1}.duo--left{grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr)}}
.pic,.card-pic,.gallery img{width:100%;height:auto;object-fit:cover;border-radius:var(--radius)}.pic{max-height:560px}.stack{display:grid;gap:16px}
.card-pic{aspect-ratio:4/3;margin-bottom:16px;border-radius:calc(var(--radius)*.7)}
.gallery{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr))}.gallery img{aspect-ratio:4/3}
.sec-head{max-width:66ch;margin-bottom:clamp(22px,3.5cqw,38px)}.sec-lede{font-size:1.06rem;margin-top:12px}.t-sec+.body{margin-top:16px}.sec-head+.body{margin-top:-8px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:.75rem 1.4rem;border:2px solid var(--fill);border-radius:var(--btn-r);background:var(--fill);color:var(--on);font-family:var(--head);font-weight:700;font-size:1rem;line-height:1.2;text-decoration:none;cursor:pointer;transition:transform .18s,box-shadow .18s,background-color .18s,color .18s}
.site .btn{color:var(--on)}.btn--small{min-height:44px;padding:.5rem 1.1rem;margin-left:8px}
.site .btn--ghost,.site[data-buttons="outline"] .btn{background:transparent;color:var(--link);border-color:currentColor}
.site .btn--ghost:hover,.site[data-buttons="outline"] .btn:hover{background:var(--fill);color:var(--on);border-color:var(--fill)}
.site[data-buttons="lift"] .btn:not(.btn--ghost){box-shadow:0 12px 24px -12px rgba(0,0,0,.55)}.site[data-buttons="lift"] .btn:hover{transform:translateY(-2px)}
.site[data-buttons="press"] .btn{box-shadow:4px 4px 0 0 var(--ink)}.site[data-buttons="press"] .btn:hover{transform:translate(2px,2px);box-shadow:2px 2px 0 0 var(--ink)}
.more{margin-top:24px!important}
.cards{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(min(100%,235px),1fr))}
.card{display:flex;flex-direction:column;background:var(--c-surface);border:1px solid var(--c-line);border-radius:var(--radius);padding:24px 22px;color:var(--c-body)}.card .body{margin-top:8px;font-size:.98rem}
.t-panel .card{background:var(--c-bg)}.site[data-tiles="outline"] :is(.t-plain,.t-panel) .card{background:transparent}
.site[data-tiles="raised"] .card{box-shadow:0 18px 40px -30px rgba(0,0,0,.45)}.site[data-tiles="bar"] .card{border-left:5px solid var(--c-accent)}.site[data-tiles="sharp"] .card{border:2px solid var(--c-ink);border-radius:0}
.price{font-family:var(--head);font-weight:700;color:var(--link)}.card .price{margin-top:auto;padding-top:14px}
.tag{align-self:flex-start;margin-bottom:10px!important;padding:3px 10px!important;font-size:.76rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--c-softlink);background:var(--c-soft);border-radius:99px}
.quote{color:var(--ink);font-size:1.06rem}.quote::before{content:"\\201C"}.quote::after{content:"\\201D"}.who{margin-top:12px!important;color:var(--muted);font-weight:600;font-size:.94rem}
.price-list{display:grid;max-width:820px}.price-row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 28px;padding:18px 0;border-top:1px solid var(--line)}.price-row>div{flex:1 1 260px}
.facts{display:grid;gap:10px}.facts li{padding:12px 16px;border:1px solid var(--c-line);border-radius:min(var(--radius),12px);background:var(--c-surface);color:var(--c-body);overflow-wrap:anywhere}
.facts b,.contact-list b{display:block;font-size:.8rem;color:var(--muted);font-weight:600}.contact-list{display:grid;gap:14px}.contact-list li{overflow-wrap:anywhere}.contact-list a{color:var(--link);font-weight:600}
.faq{display:grid;gap:10px;max-width:820px}.qa{background:var(--c-surface);border:1px solid var(--c-line);border-radius:min(var(--radius),14px);padding:0 18px;color:var(--c-body)}
.qa-q{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:16px 0;font-family:var(--head);font-weight:700;color:var(--ink);list-style:none;cursor:pointer}.qa-q::-webkit-details-marker{display:none}.qa-q::after{content:"+";font-size:1.4rem;line-height:1;color:var(--link)}.qa[open] .qa-q::after{content:"\\2013"}.qa-a{padding-bottom:16px}
.b-announce{padding:0}.announce__in{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 18px;padding:10px 0;text-align:center;font-weight:600}.announce__link{display:inline-flex;align-items:center;min-height:32px;text-decoration:underline;font-weight:700}
.b-promo{padding:clamp(34px,5cqw,60px) 0}.promo__in{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:20px 28px}.promo__copy{flex:1 1 260px;min-width:0}.promo__copy .body{margin-top:10px;max-width:56ch}
.b-cta .body{margin-top:14px;max-width:56ch}
.field{display:grid;gap:6px;margin-bottom:14px}.field label{font-size:.92rem;font-weight:600;color:var(--ink)}.t-accent .field label,.t-ink .field label{color:inherit}
.field :is(input,textarea){width:100%;min-height:48px;padding:11px 13px;border:1px solid var(--c-muted);border-radius:min(var(--radius),12px);background:var(--c-surface);color:var(--c-ink);font:inherit}.field textarea{min-height:130px;resize:vertical}
.form-note{margin-top:10px!important;font-size:.9rem;color:var(--muted)}
`;
