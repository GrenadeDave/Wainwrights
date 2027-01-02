/* Services behind the editor. Both are off while their address is empty, and
   the editor works without them. Addresses only: never put a key here.
   designs  keeps a design privately and gives back a code for the estimate
   words    writes new lines with an AI */
export const SERVICES = { designs: '', words: '', ...(globalThis.WW_BUILDER_SERVICES || {}) };
