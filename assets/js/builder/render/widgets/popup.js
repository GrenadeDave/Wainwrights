/* A pop-up: opened by a button, after a while, or when the pointer leaves. It
   opens by itself only once in a visit. */
export default {
  run(el, env) {
    var when = el.getAttribute('data-when'), id = el.id, timer = 0, seen = 'ww-seen-' + id, root = env.root;
    function had() { try { return !env.demo && sessionStorage.getItem(seen); } catch (e) { return false; } }
    function open() { if (el.open || el.closest('[hidden]')) return; try { if (!env.demo) sessionStorage.setItem(seen, '1'); } catch (e) { /* private mode */ } el.showModal(); }
    function itself() { if (!had() && !root.querySelector('dialog[open]')) open(); }
    function click(e) { var a = e.target.closest && e.target.closest('a[href="#' + id + '"]'); if (a && (!e.defaultPrevented || env.demo)) { e.preventDefault(); open(); } }
    function hash() { if (location.hash === '#' + id) { open(); history.replaceState(null, '', location.pathname + location.search); } }
    function leave(e) { if (e.clientY <= 0 && !e.relatedTarget) itself(); }
    function inside(e) { if (e.target === el || e.target.closest('[data-close]')) { el.close(); return; } var a = e.target.closest('a[href^="#"]'); if (a) el.close(); }
    root.addEventListener('click', click); el.addEventListener('click', inside);
    if (!env.demo) { window.addEventListener('hashchange', hash); hash(); }
    if (when === 'time') timer = setTimeout(itself, Number(el.getAttribute('data-wait')) * 1000);
    if (when === 'leave') document.addEventListener('mouseout', leave);
    return function () { clearTimeout(timer); if (el.open) el.close(); root.removeEventListener('click', click); el.removeEventListener('click', inside); window.removeEventListener('hashchange', hash); document.removeEventListener('mouseout', leave); };
  },
};
