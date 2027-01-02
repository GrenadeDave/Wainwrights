/* Everything that opens over the editor. */
import { lighten } from '../../store/images.js';
import { weigh } from '../../model/speed.js';
import { findEl } from '../../model/paths.js';

export const windowActions = ({ store, session, say, get, a }) => ({
  pagesTab(id) { session.set({ pagesTab: id }); },
  crop(id) { session.set({ crop: session.get().crop === id ? null : id }); },
  ideas(id) { get().ideas.open(id); },
  guide() { get().guide.open(); },
  tour() { get().tour.open(); },
  find() { get().search.open(); },
  logoTheme() { get().logo.open(); },
  library() { get().library.choose(([id]) => id && a.addPicture(id), { title: 'Your pictures' }); },
  addPicture(id) { a.addPart('image'); const [el] = session.get().ids; if (el) store.change('add a picture', (d) => { findEl(d, el).el.pic = { id, alt: '' }; }); },
  async lighten(ids) {
    say('Making the pictures lighter…');
    let saved = 0;
    for (const id of ids) { try { saved += await lighten(id); } catch { /* this one stays as it is */ } }
    say(saved ? `Done. ${weigh(saved)} lighter.` : 'They are as light as they get without looking worse.');
    get().refresh();
  },
});
