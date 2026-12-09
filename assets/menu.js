(function () {
  var btn = document.querySelector('.mbtn'), box = document.getElementById('menu');
  if (!btn || !box) return;
  var panel = box.querySelector('.mnu-p'), d = document.documentElement, timer = 0;
  var home = box.getAttribute('data-home') || '', built = false, loading = false, pairs = [];
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9.5l5 5 5-5"/></svg>';
  function el(tag, cls) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    return e;
  }
  function label(src) {
    var s = el('span'), k = src.getAttribute('data-i18n');
    if (k && !home) {
      s.setAttribute('data-i18n', k);
      s.setAttribute('data-tr', src.getAttribute('data-tr') || src.textContent);
    }
    s.textContent = src.textContent;
    return s;
  }
  function list(sec) {
    var ul = el('ul', 'mnu-gl'), cards = sec.querySelectorAll('a.game');
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i], h = c.querySelector('h3'), im = c.querySelector('img');
      if (!h) continue;
      var li = el('li'), a = el('a');
      a.setAttribute('href', home ? home + c.getAttribute('href').split('?')[0] : c.getAttribute('href'));
      if (c.getAttribute('data-cat')) a.setAttribute('data-cat', c.getAttribute('data-cat'));
      if (im) {
        var g = el('img', 'gi');
        g.setAttribute('data-src', home + im.getAttribute('src'));
        g.alt = '';
        g.width = 34;
        g.height = 34;
        a.appendChild(g);
      }
      a.appendChild(label(h));
      li.appendChild(a);
      ul.appendChild(li);
      if (!home) pairs.push([a, c]);
    }
    return ul;
  }
  function setCount(key, n) {
    var s = box.querySelector('[data-grp="' + key + '"] > summary small');
    if (s) s.textContent = n;
  }
  function pics(root) {
    var kids = root.children;
    for (var i = 0; i < kids.length; i++) {
      if (!kids[i].classList.contains('mnu-gl')) continue;
      var imgs = kids[i].querySelectorAll('img[data-src]');
      for (var j = 0; j < imgs.length; j++) {
        imgs[j].src = imgs[j].getAttribute('data-src');
        imgs[j].removeAttribute('data-src');
      }
    }
  }
  function build(doc) {
    var mob = doc.getElementById('mobil'), secs = doc.querySelectorAll('.gsec');
    var inMob = box.querySelector('[data-src="mobil"]'), inKat = box.querySelector('[data-src="kat"]');
    if (!mob || !secs.length || !inMob || !inKat) return;
    var ul = list(mob), wrap = document.createDocumentFragment(), total = 0;
    for (var i = 0; i < secs.length; i++) {
      var sec = secs[i], t = sec.querySelector('.gcat [data-i18n]'), ic = sec.querySelector('.gcat .ic svg');
      if (!t) continue;
      var gl = list(sec), n = gl.children.length;
      if (!n) continue;
      total += n;
      var det = el('details', 'mc'), sm = el('summary'), icon = el('span', 'ic'), cnt = el('small');
      det.setAttribute('data-cat', sec.getAttribute('data-cat') || '');
      if (ic) icon.appendChild(document.importNode(ic, true));
      cnt.textContent = n;
      sm.appendChild(icon);
      sm.appendChild(label(t));
      sm.appendChild(cnt);
      sm.insertAdjacentHTML('beforeend', CHEV);
      det.appendChild(sm);
      det.appendChild(gl);
      wrap.appendChild(det);
    }
    if (!total || !ul.children.length) return;
    var was = inKat.querySelector('details[open]'), wasCat = was ? was.getAttribute('data-cat') : '';
    inMob.innerHTML = '';
    inMob.appendChild(ul);
    inKat.innerHTML = '';
    inKat.appendChild(wrap);
    setCount('mobil', ul.children.length);
    setCount('kat', total);
    var g = box.querySelector('[data-grp="mobil"]');
    if (g && g.open) pics(inMob);
    built = true;
    if (wasCat) { var nd = inKat.querySelector('details[data-cat="' + wasCat + '"]'); if (nd) nd.open = true; }
  }
  function load() {
    if (built || loading || !home || !window.fetch || !window.DOMParser) return;
    loading = true;
    fetch(home, { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      loading = false;
      if (t) build(new DOMParser().parseFromString(t, 'text/html'));
    }).catch(function () { loading = false; });
  }
  function reveal(det) {
    var pr = panel.getBoundingClientRect(), r = det.getBoundingClientRect(), over = r.bottom - pr.bottom + 12;
    if (over <= 0) return;
    var up = Math.min(over, r.top - pr.top - 8);
    if (up > 0) panel.scrollTo({ top: panel.scrollTop + up, behavior: reduce ? 'auto' : 'smooth' });
  }
  box.addEventListener('toggle', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'DETAILS' || !t.open) return;
    var sib = t.parentNode.children;
    for (var i = 0; i < sib.length; i++) if (sib[i] !== t && sib[i].tagName === 'DETAILS' && sib[i].open) sib[i].open = false;
    pics(t);
    var inner = t.querySelector('.mnu-in');
    if (inner && inner.parentNode === t) pics(inner);
    reveal(t);
  }, true);
  function open() {
    clearTimeout(timer);
    load();
    for (var i = 0; i < pairs.length; i++) pairs[i][0].setAttribute('href', pairs[i][1].getAttribute('href'));
    box.hidden = false;
    void box.offsetWidth;
    box.classList.add('open');
    d.classList.add('mnu-on');
    btn.setAttribute('aria-expanded', 'true');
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
  btn.addEventListener('pointerdown', load);
  btn.addEventListener('mouseenter', load);
  btn.addEventListener('focus', load);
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
    else if (sec) { e.preventDefault(); sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  });
  document.addEventListener('keydown', function (e) {
    if (box.hidden || !box.classList.contains('open')) return;
    if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    var f = panel.querySelectorAll('a[href], button, summary');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
  });
  window.addEventListener('pageshow', function () {
    if (box.classList.contains('open')) { box.classList.remove('open'); box.hidden = true; d.classList.remove('mnu-on'); btn.setAttribute('aria-expanded', 'false'); }
  });
  if (!home) build(document);
})();
