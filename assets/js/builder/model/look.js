/* Putting a theme on a design. Words, pictures and places stay as they are. */
import { startingEffect } from '../catalog/effects/index.js';
import { SITE_COLORS } from '../catalog/palettes.js';
import { themeOf } from '../catalog/themes.js';

export function putTheme(d, id) {
  const next = themeOf(id), was = themeOf(d.style.palette), [top] = d.sections.home;
  Object.assign(d.style, next.style);
  d.style.own = Object.fromEntries(SITE_COLORS.map(([k]) => [k, '']));
  /* The moving background belongs to the theme, unless one was chosen by hand. */
  if (top && (!top.back || top.back.id === was?.back)) top.back = next.back ? startingEffect(next.back) : null;
}
