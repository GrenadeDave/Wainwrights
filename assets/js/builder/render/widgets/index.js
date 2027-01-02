/* Parts of a page that need a script of their own, one file each. As with
   effects, run() is copied into downloads as text: it may only use what it is
   given, and must return a function that undoes it. */
import slides from './slides.js';
import compare from './compare.js';
import tabs from './tabs.js';
import popup from './popup.js';
import form from './form.js';
import pin from './pin.js';

export const WIDGETS = { slides, compare, tabs, popup, form, pin };
/* Which of them a design's pages need. */
export const widgetsUsed = (sections) => [...new Set(sections.flatMap((sec) => [sec.pop && 'popup', sec.pin && 'pin', ...sec.els.map((e) => e.type)]).filter((x) => Object.hasOwn(WIDGETS, x)))];
