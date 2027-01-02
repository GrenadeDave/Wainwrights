/* Every either/or choice for the whole site: [value, label]. The first is the default. */
export const STYLE_OPTIONS = {
  mood:    { label: 'Light or dark', options: [['light', 'Light'], ['dark', 'Dark']] },
  corners: { label: 'Corners',       options: [['round', 'Round'], ['soft', 'Soft'], ['sharp', 'Square'], ['pill', 'Very round']] },
  header:  { label: 'Header',        options: [['solid', 'Solid'], ['glass', 'Glass'], ['accent', 'Accent'], ['dark', 'Dark']] },
  enter:   { label: 'How things appear', options: [['', 'No movement'], ['move', 'Slide in'], ['fade', 'Fade in'], ['zoom', 'Grow in'], ['blur', 'Come into focus']] },
};
export const RADIUS = { round: 18, soft: 10, sharp: 0, pill: 32 };
export const GOALS = [['calls', 'Get phone calls'], ['bookings', 'Get bookings'], ['sales', 'Sell products'], ['info', 'Share information']];
export const CONTENT = [['some', 'Some of it is ready'], ['ready', 'All ready'], ['help', 'I need help writing it']];
export const SITE_KIND = [['new', 'A brand new website'], ['existing', 'I have a website already']];

/* Where a button, or anything else, can lead. Pages are added by the panel. */
export const LINKS = [['', 'Nowhere'], ['auto', 'Best way to reach you'], ['phone', 'Call you'], ['email', 'Email you'], ['top', 'Top of the page'], ['url', 'A web address']];

export const values = (options) => options.map(([v]) => v);
export const labelOf = (options, value) => (options.find(([v]) => v === value) || ['', String(value)])[1];
