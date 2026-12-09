(function () {
  var btn = document.querySelector('.mbtn'), box = document.getElementById('menu');
  if (!btn || !box) return;
  var panel = box.querySelector('.mnu-p'), d = document.documentElement, timer = 0;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function counts() {
    var links = panel.querySelectorAll('a[data-n]');
    for (var i = 0; i < links.length; i++) {
      var h = links[i].getAttribute('href');
      if (h.charAt(0) !== '#') continue;
      var s = document.getElementById(h.slice(1)), n = s ? s.querySelectorAll('.game').length : 0, sm = links[i].querySelector('small');
      if (n && sm) sm.textContent = n;
    }
  }
  function open() {
    clearTimeout(timer);
    box.hidden = false;
    void box.offsetWidth;
    box.classList.add('open');
    d.classList.add('mnu-on');
    btn.setAttribute('aria-expanded', 'true');
    counts();
    var x = panel.querySelector('.mnu-x');
    if (x) x.focus();
  }
  function close(keep) {
    if (box.hidden) return;
    box.classList.remove('open');
    d.classList.remove('mnu-on');
    btn.setAttribute('aria-expanded', 'false');
    clearTimeout(timer);
    timer = setTimeout(function () { box.hidden = true; }, reduce ? 0 : 320);
    if (!keep) btn.focus();
  }
  btn.addEventListener('click', function () {
    if (box.classList.contains('open')) close(); else open();
  });
  box.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('[data-close]')) { close(); return; }
    var a = t.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href');
    close(true);
    if (h.charAt(0) !== '#') return;
    var q = document.getElementById('ara');
    if (q && q.value) { q.value = ''; try { q.dispatchEvent(new Event('input')); } catch (err) {} }
    var chip = document.querySelector('.cats a[href="' + h + '"]'), sec = document.getElementById(h.slice(1));
    if (chip) { e.preventDefault(); chip.click(); }
    else if (sec && a.hasAttribute('data-top')) { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }
    else if (sec) { e.preventDefault(); sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  });
  document.addEventListener('keydown', function (e) {
    if (box.hidden || !box.classList.contains('open')) return;
    if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    var f = panel.querySelectorAll('a[href], button');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
  });
  window.addEventListener('pageshow', function () {
    if (box.classList.contains('open')) { box.classList.remove('open'); box.hidden = true; d.classList.remove('mnu-on'); btn.setAttribute('aria-expanded', 'false'); }
  });
})();
