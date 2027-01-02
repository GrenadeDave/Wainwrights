/* Site colours. Every theme has one of these, and each colour can be changed
   on its own in the Theme panel. */
const p = (label, accent, accent2, bg, surface, ink, body, line, dark = false) => ({ label, accent, accent2, bg, surface, ink, body, line, dark });
export const PALETTES = {
  ember:    p('Ember',         '#c2410c', '#f59e0b', '#f5efe4', '#fffbf3', '#1a1208', '#43382b', '#ddd3c2'),
  forest:   p('Forest',        '#1f6b45', '#8fb339', '#f0f4ec', '#fafcf7', '#12251a', '#33463a', '#d2dccf'),
  ocean:    p('Ocean',         '#145da0', '#22a6b3', '#eef3f8', '#fafcfe', '#0c2135', '#33485c', '#ccd9e6'),
  plum:     p('Plum',          '#7a2e8a', '#e0568f', '#f5f0f6', '#fcf9fd', '#241530', '#4a3a56', '#ded3e3'),
  slate:    p('Slate',         '#334155', '#0ea5a4', '#eff1f4', '#fafbfc', '#111827', '#3a4350', '#d2d7de'),
  sunrise:  p('Sunrise',       '#b45309', '#ec4899', '#fff4e6', '#fffbf4', '#2a1a0a', '#513c26', '#ebd9c0'),
  midnight: p('Midnight',      '#5aa9ff', '#a78bfa', '#0e141b', '#16202b', '#f2f5f8', '#d3dce5', '#2b3746', true),
  starry:   p('Starry night',  '#ffb45e', '#8fb4ff', '#0b1733', '#15224a', '#f6f3e7', '#cbd4ec', '#3d4f84', true),
  tokyo:    p('Neon city',     '#ff62db', '#5fe8ff', '#0b1030', '#141b48', '#f2f0ff', '#c5caee', '#46509b', true),
  racing:   p('Race day',      '#00d5ee', '#ff2db7', '#0a0c12', '#131824', '#f3faff', '#bccad6', '#2b3c4e', true),
  hacker:   p('Terminal',      '#27d968', '#c9ffdd', '#050b07', '#0a1a10', '#c9ffdd', '#9be3b5', '#1c5a35', true),
  marble:   p('Black and gold', '#e0b34c', '#fbedb8', '#0b0b0e', '#17161a', '#fbf4e2', '#ddd6c6', '#6e5524', true),
  glass:    p('Liquid glass',  '#3b5bdb', '#c77dff', '#dce6fa', '#f4f7ff', '#10182e', '#2c3653', '#b9c7ea'),
  steel:    p('Steel',         '#1f3b57', '#7f8993', '#d9dde1', '#f3f5f7', '#14191f', '#2c343d', '#a5aeb7'),
  barn:     p('Barn wood',     '#d9572f', '#ffce85', '#40291a', '#52361f', '#fff3dd', '#f3dfc2', '#8b6340', true),
  goldrush: p('Gold rush',     '#7e2c10', '#b9862b', '#ecd9b2', '#f8eccf', '#2e1a0a', '#47301a', '#a5814a'),
  brick:    p('Brick',         '#ffd27a', '#3aa981', '#46211a', '#5a2e24', '#fff6e6', '#fbe9d2', '#a8765f', true),
  nature:   p('Woodland',      '#2c6a3f', '#c58b2a', '#eef0e0', '#faf7ea', '#1f3320', '#374a33', '#b9c8a2'),
  meadow:   p('Meadow',        '#b82e6c', '#3f9b62', '#e9f6ec', '#ffffff', '#17382a', '#33503f', '#b4dabf'),
  citrus:   p('Citrus',        '#b34b08', '#6d9a2e', '#ffefd2', '#fff9eb', '#43240c', '#5b3e22', '#ebc68a'),
  picnic:   p('Picnic',        '#c23f26', '#4c9a5b', '#d6ecf2', '#fff9e8', '#2b2117', '#392d20', '#b08d5e'),
  sakura:   p('Cherry blossom', '#be2b33', '#e58aa5', '#fbe6e9', '#fffbf7', '#2b2148', '#2f2547', '#e0aebd'),
  desktop:  p('Old computer',  '#fff59a', '#ff9ecf', '#006b6b', '#005757', '#ffffff', '#f0ffff', '#5dafaf', true),
  mono:     p('Black and white', '#111111', '#8a8a8a', '#ffffff', '#f5f5f5', '#0a0a0a', '#333333', '#dadada'),
};
/* What can be changed on its own: [key, label]. */
export const SITE_COLORS = [['accent', 'Main colour'], ['accent2', 'Second colour'], ['bg', 'Page'], ['surface', 'Cards and header'], ['ink', 'Headings'], ['body', 'Text'], ['line', 'Lines']];
/* Turns any light palette into an evening one. */
export const NIGHT = { bg: '#0e141b', surface: '#16202b', ink: '#f2f5f8', body: '#d3dce5', line: '#2b3746' };
