/* Movement: opacity and transform only, and none for people who ask for none. */
export function motionCss({ style }) {
  const print = '@media print{.site-head{position:static}.nav-toggle,.site-nav{display:none!important}.site.js .reveal,.site.js .reveal *{opacity:1!important;animation:none!important}}';
  const calm = '@media (prefers-reduced-motion:reduce){.site *{animation:none!important;transition:none!important}.site.js .reveal,.site.js .reveal *{opacity:1!important}}';
  if (style.motion === 'off') return calm + print;
  const lively = style.motion === 'lively', time = lively ? '.7s' : '.55s', far = lively ? 28 : 16;
  const from = { fade: '', scale: 'transform:scale(.94)', slide: `transform:translateY(${far}px)`, stagger: `transform:translateY(${far}px)` }[style.reveal];
  const go = `animation:siteReveal ${time} cubic-bezier(.2,.7,.2,1) both`;
  const parts = ':is(.cards,.gallery,.faq,.price-list)>*';
  return `@keyframes siteReveal{from{opacity:0;${from}}}
${style.reveal === 'stagger'
    ? `.site.js .reveal:not(.is-in) ${parts}{opacity:0}.site.js .reveal.is-in ${parts}{${go};animation-delay:calc(var(--i,0)*70ms)}`
    : `.site.js .reveal:not(.is-in)>*{opacity:0}.site.js .reveal.is-in>*{${go}}`}
${calm}${print}`;
}
