/* Line icons, 20 px. */
const D = {
  grip: '<path d="M7 5h.01M13 5h.01M7 10h.01M13 10h.01M7 15h.01M13 15h.01" stroke-width="2.6"/>', up: '<path d="m5 12 5-5 5 5"/>', down: '<path d="m5 8 5 5 5-5"/>', back: '<path d="m12 5-5 5 5 5"/>',
  copy: '<rect x="7" y="7" width="9" height="9" rx="1.5"/><path d="M4 13V5.5A1.5 1.5 0 0 1 5.500 4H13"/>', plus: '<path d="M10 4v12M4 10h12"/>', bin: '<path d="M4 6h12M8 6V4h4v2M6 6l.7 10h6.600L14 6"/>',
  undo: '<path d="M7 5 4 8l3 3"/><path d="M4 8h7.500a4 4 0 0 1 0 8H8"/>', redo: '<path d="m13 5 3 3-3 3"/><path d="M16 8H8.500a4 4 0 0 0 0 8H12"/>',
  blocks: '<rect x="3.500" y="3.500" width="13" height="5" rx="1"/><rect x="3.500" y="11.500" width="5.500" height="5" rx="1"/><rect x="11.500" y="11.500" width="5" height="5" rx="1"/>', pages: '<path d="M5 3.500h7l3 3v10H5z"/><path d="M12 3.500v3h3"/>',
  business: '<path d="M4 8.500v8h12v-8M3 8.500l1.500-5h11l1.500 5z"/><path d="M8.500 16.500v-4h3v4"/>', style: '<path d="M10 3.500s5 5 5 8.500a5 5 0 0 1-10 0c0-3.500 5-8.500 5-8.500z"/>', estimate: '<path d="M10 3v14M13.500 6.500c-.5-1.200-1.800-1.800-3.500-1.800-2 0-3.500.9-3.500 2.500 0 3.600 7.200 1.800 7.200 5.300 0 1.700-1.600 2.700-3.700 2.700-1.900 0-3.300-.8-3.800-2.200"/>', finish: '<path d="m4 10.500 4 4 8-9"/>',
  computer: '<rect x="3" y="4" width="14" height="9.500" rx="1.200"/><path d="M7.500 16.500h5"/>', tablet: '<rect x="5" y="3" width="10" height="14" rx="1.500"/>', phone: '<rect x="6.500" y="3" width="7" height="14" rx="1.500"/>', keys: '<rect x="2.500" y="5" width="15" height="10" rx="1.500"/><path d="M6 8.500h.01M10 8.500h.01M14 8.500h.01M7 12h6"/>', play: '<path d="M7 5v10l8-5z"/>',
};
export const icon = (name) => `<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${D[name]}</svg>`;
