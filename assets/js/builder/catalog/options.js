/* Every either/or choice: [value, label]. The first is the default. */
export const STYLE_OPTIONS = {
  mood:    { label: 'Light or dark',   options: [['light', 'Light'], ['dark', 'Dark']] },
  buttons: { label: 'Buttons',         options: [['solid', 'Solid'], ['outline', 'Outline'], ['pill', 'Pill'], ['lift', 'Lift'], ['press', 'Press']] },
  tiles:   { label: 'Cards',           options: [['raised', 'Raised'], ['outline', 'Outline'], ['bar', 'Accent bar'], ['sharp', 'Sharp']] },
  corners: { label: 'Corners',         options: [['round', 'Round'], ['soft', 'Soft'], ['sharp', 'Square']] },
  motion:  { label: 'Movement',        options: [['subtle', 'Subtle'], ['off', 'Off'], ['lively', 'Lively']] },
  reveal:  { label: 'How things appear', options: [['slide', 'Slide up'], ['fade', 'Fade'], ['scale', 'Grow'], ['stagger', 'One by one']] },
};
export const GOALS = [['calls', 'Get phone calls'], ['bookings', 'Get bookings'], ['sales', 'Sell products'], ['info', 'Share information']];
export const CONTENT = [['some', 'Some of it is ready'], ['ready', 'All ready'], ['help', 'I need help writing it']];
export const SITE_KIND = [['new', 'A brand new website'], ['existing', 'I have a website already']];

/* Block choices */
export const TONES = [['auto', 'Automatic'], ['plain', 'Page'], ['panel', 'Panel'], ['soft', 'Soft tint'], ['accent', 'Accent'], ['ink', 'Dark']];
export const ALIGN = [['left', 'Left'], ['center', 'Centre']];
export const PICTURE_PLACE = [['beside', 'Beside the words'], ['behind', 'Behind the words']];
export const PICTURE_SIDE = [['right', 'Right'], ['left', 'Left']];
export const SPANS = [[12, 'Full'], [8, 'Wide'], [6, 'Half'], [4, 'Third']];

/* Where a button can go. Pages are added to this list by the panel. */
export const LINKS = [['auto', 'Best way to reach you'], ['phone', 'Call you'], ['email', 'Email you'], ['url', 'Another web address']];

export const values = (options) => options.map(([v]) => v);
export const labelOf = (options, value) => (options.find(([v]) => v === value) || ['', String(value)])[1];
