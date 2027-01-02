/* Pages, the menu, the footer, and lists inside an element. */
import { makeSection } from '../../catalog/sections/index.js';
import { EXTRA_START } from '../../catalog/pages.js';
import { blankPage, canAddPage, nextPageId } from '../../model/pages.js';
import { clone, idMaker } from '../../model/state.js';
import { findEl, findSection, getAt } from '../../model/paths.js';
import { putSection } from '../../model/secs.js';

export const siteActions = ({ store, session, say, get, a }) => {
  const s = () => store.get(), go = (page) => session.set({ page, ids: [], sec: null, typing: null });
  const swap = (list, i, by) => { const to = i + by; if (to >= 0 && to < list.length) list.splice(to, 0, list.splice(i, 1)[0]); };
  return {
    addPage() {
      if (!canAddPage(s())) { say('That is as many pages as this editor holds.'); return; }
      const id = nextPageId(s());
      store.change('add a page', (d) => { d.pages[id] = blankPage('New page'); d.order.push(id); const next = idMaker(d); d.sections[id] = EXTRA_START.map((x) => makeSection(x, next, { page: 'New page' })); });
      go(id); say('Page added. Give it a name in the panel.');
    },
    copyPage(from) {
      if (!canAddPage(s())) { say('That is as many pages as this editor holds.'); return; }
      const id = nextPageId(s()), name = `${s().pages[from].label} copy`.slice(0, 24);
      store.change('copy a page', (d) => { d.pages[id] = { ...clone(d.pages[from]), on: true, label: name, title: '' }; d.order.splice(d.order.indexOf(from) + 1, 0, id); d.sections[id] = []; for (const sec of d.sections[from]) putSection(d, id, sec, 999); });
      go(id); say(`${name} is ready.`);
    },
    removePage(id) { const { label } = s().pages[id]; store.change(`delete the ${label} page`, (d) => { delete d.pages[id]; delete d.sections[id]; d.order = d.order.filter((x) => x !== id); }); say(`${label || 'Page'} deleted.`, { undo: true }); },
    movePage(id, by) { store.change('change the page order', (d) => { const i = d.order.indexOf(id); if (i + by > 0) swap(d.order, i, by); }); },

    addLink() { store.change('add a menu link', (d) => d.menu.links.push({ label: '', url: '' })); },
    removeLink(i) { store.change('remove a menu link', (d) => d.menu.links.splice(i, 1)); },
    addSocial() { store.change('add a link to the footer', (d) => d.footer.social.push({ kind: ['facebook', 'instagram', 'google', 'youtube'][d.footer.social.length] || 'facebook', url: '' })); },
    removeSocial(i) { store.change('remove a link from the footer', (d) => d.footer.social.splice(i, 1)); },

    /* A button that opens a pop-up, put on the first ordinary section of its page. */
    popOpener(id) {
      const at = findSection(s(), id), sec = s().sections[at.page].find((x) => !x.pop);
      if (!sec) { say('Add an ordinary section to this page first.'); return; }
      a.addPart('button', { sec: sec.id, x: 38, y: a.clearSpot(sec.id, 7) });
      const [el] = session.get().ids;
      store.amend((d) => { const { el: b } = findEl(d, el); b.link = `pop:${id}`; b.label = at.sec.name.slice(0, 30); });
      say('The button is on the page. Change its words if you like.', { undo: true });
    },
    moveItem(path, i, by) { store.change('change the order', (d) => swap(getAt(d, path), i, by)); },
    addTabPart(id) { store.change('add a tab', (d) => findEl(d, id).el.items.push({ q: 'New tab', a: 'What this tab says.' })); },
    addSlides(id) { get().library.choose((pics) => a.putSlides(id, pics), { several: true, title: 'Pictures for the slider' }); },
    putSlides(id, pics) { if (pics.length) store.change('add pictures', (d) => { const { el } = findEl(d, id); el.items = [...el.items.filter((r) => r.pic || r.text.trim()), ...pics.map((pic) => ({ pic: { id: pic, alt: '' }, text: '' }))]; }); },
  };
};
