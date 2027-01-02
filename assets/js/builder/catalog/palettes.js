/* The colour palettes. The only list of them: the Style panel, the site
   colours, the brief and the checks all read this. */
export const PALETTES = {
  ember:   { label: 'Ember',   accent: '#c2410c', bg: '#F5EFE4', surface: '#FFFBF3', ink: '#1A1208', body: '#43382B', muted: '#675A4A', line: '#DDD3C2' },
  forest:  { label: 'Forest',  accent: '#1F6B45', bg: '#F0F4EC', surface: '#FAFCF7', ink: '#12251A', body: '#33463A', muted: '#55675A', line: '#D2DCCF' },
  ocean:   { label: 'Ocean',   accent: '#145DA0', bg: '#EEF3F8', surface: '#FAFCFE', ink: '#0C2135', body: '#33485C', muted: '#54697D', line: '#CCD9E6' },
  plum:    { label: 'Plum',    accent: '#7A2E8A', bg: '#F5F0F6', surface: '#FCF9FD', ink: '#241530', body: '#4A3A56', muted: '#62526E', line: '#DED3E3' },
  slate:   { label: 'Slate',   accent: '#334155', bg: '#EFF1F4', surface: '#FAFBFC', ink: '#111827', body: '#3A4350', muted: '#566171', line: '#D2D7DE' },
  sunrise: { label: 'Sunrise', accent: '#B45309', bg: '#FFF4E6', surface: '#FFFBF4', ink: '#2A1A0A', body: '#513C26', muted: '#6C563D', line: '#EBD9C0' },
};
/* "Your own colour" keeps neutral grounds and swaps the accent. */
export const CUSTOM = 'custom';
export const CUSTOM_BASE = 'slate';
