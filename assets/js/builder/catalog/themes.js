/* One-click looks: colours, fonts, corners, header, and for some a moving
   background behind the top of Home. The same names as the Studio's own themes. */
const t = (palette, font, corners, header, back = '') => ({ id: palette, style: { palette, font, corners, header, mood: 'light' }, back });
export const THEMES = [
  t('ember', 'studio', 'round', 'solid'), t('midnight', 'modern', 'round', 'glass', 'aurora'), t('mono', 'modern', 'sharp', 'solid'), t('starry', 'elegant', 'round', 'glass', 'stars'),
  t('glass', 'modern', 'pill', 'glass', 'aurora'), t('tokyo', 'friendly', 'round', 'glass', 'aurora'), t('marble', 'elegant', 'sharp', 'solid'), t('sakura', 'classic', 'pill', 'solid', 'bubbles'),
  t('forest', 'studio', 'soft', 'solid'), t('ocean', 'modern', 'soft', 'solid'), t('barn', 'classic', 'soft', 'solid'), t('steel', 'industrial', 'soft', 'solid'),
  t('goldrush', 'classic', 'sharp', 'solid'), t('brick', 'poster', 'sharp', 'solid'), t('racing', 'industrial', 'sharp', 'dark', 'dots'), t('hacker', 'tech', 'sharp', 'solid', 'dots'),
  t('nature', 'classic', 'pill', 'solid'), t('meadow', 'friendly', 'pill', 'solid', 'bubbles'), t('citrus', 'elegant', 'round', 'solid'), t('picnic', 'friendly', 'pill', 'solid'),
  t('plum', 'elegant', 'round', 'solid'), t('sunrise', 'friendly', 'pill', 'glass'), t('slate', 'tech', 'soft', 'solid'), t('desktop', 'tech', 'sharp', 'solid'),
];
export const themeOf = (id) => THEMES.find((x) => x.id === id);
