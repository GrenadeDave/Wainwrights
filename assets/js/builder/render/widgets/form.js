/* The message form. With a form service it is sent from the page; without one,
   or if the service cannot be reached, it opens the visitor's own email app. */
export default {
  run(form, env) {
    var note = form.querySelector('.note'), button = form.querySelector('button'), label = button.textContent, was = note.textContent, to = form.getAttribute('data-to'), key = form.getAttribute('data-key'), email = form.getAttribute('data-email');
    function value(n) { return form.elements[n].value.trim(); }
    function say(text, kind) { note.textContent = text; note.className = 'note' + (kind ? ' is-' + kind : ''); }
    function byMail() { window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent('Message from ' + value('name')) + '&body=' + encodeURIComponent(value('message') + '\n\nFrom: ' + value('name') + ' <' + value('email') + '>'); }
    function done(ok) { button.disabled = false; button.textContent = label; if (ok) { form.reset(); say('Thank you. Your message was sent.', 'ok'); } else say('That did not go through. Nothing was lost: try again, or write to ' + email + '.', 'bad'); }
    function submit(e) {
      e.preventDefault();
      if (form.elements.botcheck && form.elements.botcheck.checked) return;
      if (env.demo) { say('This is the preview, so nothing was sent. On the real site it ' + (to ? 'goes straight to you.' : 'opens their email app.'), 'ok'); return; }
      if (!to) { byMail(); return; }
      var body = { name: value('name'), email: value('email'), message: value('message'), subject: 'Website message from ' + value('name') };
      if (key) body.access_key = key;
      button.disabled = true; button.textContent = 'Sending…'; say(was);
      fetch(to, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { done(r.ok && j.success !== false); }); }, function () { done(false); });
    }
    form.addEventListener('submit', submit);
    return function () { form.removeEventListener('submit', submit); button.disabled = false; button.textContent = label; say(was); };
  },
};
