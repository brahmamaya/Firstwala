/* Visit statistics with Google Analytics, ONLY after the visitor taps "Allow analytics" (owner's decision, 2026-12-24).
   - Before a choice, and after "Reject analytics", nothing is requested from Google and no Google cookie is set.
   - The choice is kept in this browser (localStorage "physica-analytics": "1" allowed, "0" rejected) and can be changed on the privacy page.
   - Page views only (landing page and simulation id). Nothing typed, no answers or scores, nothing while the Test Series is open.
   - Not started when the browser sends Do Not Track / Global Privacy Control, on localhost, or under automated test browsers.
   - Google signals and ad personalisation are off; IP anonymisation is on. Google still receives the normal web request (IP address, browser).
   Kept out of the HTML so the Content Security Policy can forbid inline scripts. */
(() => {
'use strict';
const ID = 'G-Z1BGVQBEJ6', KEY = 'physica-analytics';
window['ga-disable-' + ID] = true;                       // off until the visitor allows it
const get = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const set = v => { try { localStorage.setItem(KEY, v); } catch {} };
const dnt = navigator.doNotTrack === '1' || navigator.globalPrivacyControl;
const local = /^(localhost|127\.|\[::1\])/.test(location.hostname) && !window.__GA_TEST;   // own development copies are not counted (the e2e test sets __GA_TEST)
const el = (t, a, ...k) => { const e = document.createElement(t); for (const x in a || {}) x === 'class' ? e.className = a[x] : x.startsWith('on') ? e.addEventListener(x.slice(2), a[x]) : e.setAttribute(x, a[x]); e.append(...k); return e; };

// starts Google Analytics (called only after consent): page views for the landing page and each simulation
function startGA() {
  if (window.__gaStarted) return; window.__gaStarted = true;
  window['ga-disable-' + ID] = false;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  window.gtag('js', new Date());
  window.gtag('config', ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, anonymize_ip: true, cookie_expires: 7776000, cookie_flags: 'SameSite=Lax;Secure' });
  let last = '';
  const view = () => {
    if (document.querySelector('.ps-ov:not([hidden])')) return;   // never while the Test Series is open
    const id = decodeURIComponent(location.hash.slice(1)), path = id ? '/sim/' + id : '/';
    if (path === last) return; last = path;
    window.gtag('event', 'page_view', { page_location: location.origin + path, page_path: path, page_title: id || 'Landing' });
  };
  const s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.append(s);
  view();
  addEventListener('hashchange', view);
}
// removes Google's cookies (_ga, _ga_XXXX) when the visitor rejects after having allowed
function clearCookies() {
  for (const c of document.cookie.split(';')) { const n = c.split('=')[0].trim(); if (/^_ga/.test(n)) for (const d of ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')]) document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d; }
}

// Privacy page: shows the current choice and lets the visitor change it (does not start analytics on that page).
const slot = document.getElementById('analytics-choice');
if (slot) {
  const paint = () => {
    const v = get();
    slot.replaceChildren(el('p', null, 'Visit statistics are currently ', el('b', null, v === '1' ? 'ALLOWED' : v === '0' ? 'REJECTED' : 'NOT CHOSEN YET (nothing is sent to Google)'), ' in this browser. '),
      el('button', { type: 'button', onclick: () => { set('0'); clearCookies(); paint(); } }, 'Reject analytics'), ' ',
      el('button', { type: 'button', onclick: () => { set('1'); paint(); } }, 'Allow analytics'));
  };
  paint();
} else if (!dnt && !local && !navigator.webdriver) {
  const v = get();
  if (v === '1') startGA();
  else if (v !== '0') {
    // the question: nothing is sent anywhere until the visitor taps Allow
    const done = (val) => { set(val); box.remove(); if (val === '1') startGA(); else clearCookies(); };
    const box = el('section', { class: 'ga-banner', role: 'region', 'aria-label': 'Analytics cookies', 'data-testid': 'ga-banner' },
      el('h2', null, 'Analytics cookies'),
      el('p', null, 'Allow optional Google Analytics cookies to help Physica understand visits and improve its simulations? We count page views only. Nothing you type, no answers or scores, and nothing from the Test Series is sent. You can change your choice any time on the ',
        el('a', { href: 'privacy.html#analytics' }, 'privacy page'), '. ', el('a', { href: 'https://policies.google.com/privacy', target: '_blank', rel: 'noopener noreferrer' }, 'Google privacy policy'), '.'),
      el('div', { class: 'ga-btns' },
        el('button', { type: 'button', 'data-testid': 'ga-reject', onclick: () => done('0') }, 'Reject analytics'),
        el('button', { type: 'button', 'data-testid': 'ga-allow', onclick: () => done('1') }, 'Allow analytics')));
    const show = () => document.body.append(box);
    document.body ? show() : addEventListener('DOMContentLoaded', show, { once: true });
  }
}
})();
