/* Help page: the query opens the person's own email app with the message ready (mailto:), so nothing is sent by this website to any server
   or company: it only leaves when the person presses Send in their email app. */
(() => {
'use strict';
const TO = 'easy@physica.in';
const f = document.getElementById('qform'); if (!f) return;
const $ = id => document.getElementById(id), msg = $('qmsg');
f.addEventListener('submit', e => {
  e.preventDefault(); msg.className = 'qmsg';
  if ($('qtrap').value) return;
  const name = $('qname').value.trim(), mail = $('qmail').value.trim(), type = $('qtype').value, text = $('qtext').value.trim();
  if (!name || text.length < 5) { msg.textContent = 'Please write your name and your query.'; msg.className = 'qmsg err'; return }
  if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) { msg.textContent = 'That email does not look right.'; msg.className = 'qmsg err'; return }
  const body = `${text.slice(0, 1500)}\n\n— ${name.slice(0, 80)}${mail ? ' (' + mail.slice(0, 120) + ')' : ''}`;
  location.href = `mailto:${TO}?subject=${encodeURIComponent('Physica query: ' + type)}&body=${encodeURIComponent(body)}`;
  msg.textContent = 'Your email app is opening with the query ready. Press Send there. If nothing opens, write to ' + TO + '.'; msg.className = 'qmsg ok';
});
})();
