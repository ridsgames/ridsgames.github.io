'use strict';
(function () {
  const H = document.documentElement;
  let q = null, s = null;
  try { q = new URLSearchParams(location.search).get('lang'); } catch (e) {}
  try { s = localStorage.getItem('lang'); } catch (e) {}
  const lang = /^tr/i.test(q || s || navigator.language || 'tr') ? 'tr' : 'en';
  const en = lang === 'en';
  function yaz(el, v) {
    if (!el.firstElementChild) { el.textContent = v; return; }
    for (const n of el.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) { n.nodeValue = v; return; }
    el.insertBefore(document.createTextNode(v), el.firstChild);
  }
  function uygula(kok) {
    if (!en) return;
    const r = kok || document;
    r.querySelectorAll('[data-en]').forEach((el) => yaz(el, el.getAttribute('data-en')));
    r.querySelectorAll('[data-en-html]').forEach((el) => { el.innerHTML = el.getAttribute('data-en-html'); });
    r.querySelectorAll('[data-en-label]').forEach((el) => el.setAttribute('aria-label', el.getAttribute('data-en-label')));
  }
  function degis(yeni) {
    try { localStorage.setItem('lang', yeni); } catch (e) {}
    location.replace(location.pathname + '?lang=' + yeni);
  }
  H.lang = lang;
  if (en && H.getAttribute('data-en-title')) document.title = H.getAttribute('data-en-title');
  uygula();
  document.querySelectorAll('a[href="../"]').forEach((a) => { a.href = '../?lang=' + lang; });
  document.querySelectorAll('.langBtn, .langRow').forEach((b) => {
    const o = en ? 'tr' : 'en';
    if (b.classList.contains('langBtn')) {
      b.textContent = o.toUpperCase();
      b.setAttribute('lang', o);
      b.setAttribute('aria-label', en ? 'Türkçe' : 'English');
    }
    b.addEventListener('click', () => degis(o));
  });
  window.RidsDil = { lang: lang, en: en, L: (tr, e) => (en ? e : tr), uygula: uygula };
})();
