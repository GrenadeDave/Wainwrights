/* Settings an effect can have. Same kinds as catalog/props.js. */
export const num = (label, min, max, def, { step = 1, unit = '' } = {}) => ({ kind: 'num', label, min, max, step, def, unit });
export const pick = (label, options, def = options[0][0]) => ({ kind: 'pick', label, options, def });
export const flag = (label, def = false) => ({ kind: 'flag', label, def });
export const color = (label, def = 't:accent') => ({ kind: 'color', label, def });
export const words = (label, def, max = 40) => ({ kind: 'words', label, def, max });
export const secs = (label, def, min = 0.1, max = 10) => num(label, min, max, def, { step: 0.1, unit: 's' });
