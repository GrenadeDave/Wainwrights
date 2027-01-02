/* The buttons in Finish that save, open, download and send. */
import { estimate } from '../model/estimate.js';
import { normalize } from '../model/normalize.js';
import { briefText } from '../export/notes.js';
import { downloadDesign, downloadSingle, downloadZip } from '../export/download.js';
import { readDesign } from '../export/design-file.js';
import { unpackPictures } from '../store/images.js';

/* assets/js/estimate-brief.js reads this on the contact page. */
const HANDOVER = 'ww-builder-brief', FORM = 'contact.html?service=tech&from=builder#estimate';

export function createFiles({ root, store, actions, rate, projectRate, say, save }) {
  const input = root.querySelector('[data-design-input]');
  const make = (waiting, done, work) => async () => { say(waiting); try { await work(store.get()); say(done); } catch (err) { say(err.message || 'That did not work. Please try again.'); } };
  input.addEventListener('change', async () => {
    const file = input.files[0];
    input.value = '';
    if (!file) return;
    try {
      const { state, pictures } = readDesign(await file.text());
      await unpackPictures(pictures);
      actions.replace(normalize(state));
    } catch { say('That is not a design file from this builder.'); }
  });
  return {
    zip: make('Packing your website…', 'Your website is in your downloads.', (s) => downloadZip(s, estimate(s, projectRate))),
    single: make('Packing your website…', 'Your website is in your downloads.', downloadSingle),
    design: make('Saving the design…', 'Your design file is in your downloads.', downloadDesign),
    open: () => input.click(),
    send() {
      save();
      const text = briefText(store.get(), estimate(store.get(), projectRate));
      try { sessionStorage.setItem(HANDOVER, rate ? text : text.replace(/^Planning estimate:.*\n?/m, '')); } catch { say('This browser will not pass the plan along. Save the design file and email it to us.'); return; }
      location.href = FORM;
    },
  };
}
