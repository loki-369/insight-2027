/* INSIGHT 5.0 — progressive enhancement. The page is fully usable without this file. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };

  /* ---------- header: shadow when scrolled ---------- */
  var hdr = $('.hdr');
  function onScroll() { if (hdr) hdr.classList.toggle('stuck', window.scrollY > 8); }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Subjects dropdown (desktop) ---------- */
  var dd = $('.nav .dd');
  if (dd) {
    var ddb = $('button', dd), hoverAt = 0, pinned = false, t = 0;
    var setDd = function (o) { dd.classList.toggle('open', o); ddb.setAttribute('aria-expanded', String(o)); if (!o) pinned = false; };
    ddb.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = dd.classList.contains('open');
      /* If mouseenter just opened the menu moments ago, pin it open instead of immediately toggling shut */
      if (open && !pinned && (Date.now() - hoverAt < 450)) { pinned = true; return; }
      if (open) setDd(false);
      else { pinned = true; setDd(true); }
    });
    d.addEventListener('click', function (e) { if (!dd.contains(e.target)) setDd(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && dd.classList.contains('open')) { setDd(false); ddb.focus(); } });
    dd.addEventListener('focusout', function (e) { if (!dd.contains(e.relatedTarget)) setDd(false); });
    if (window.matchMedia && matchMedia('(hover:hover)').matches) {
      dd.addEventListener('mouseenter', function () {
        clearTimeout(t);
        if (!dd.classList.contains('open')) { hoverAt = Date.now(); setDd(true); }
      });
      dd.addEventListener('mouseleave', function () {
        if (pinned) return;
        t = setTimeout(function () { setDd(false); }, 180);
      });
    }
  }

  /* ---------- Back to top (reliable even with sticky header) ---------- */
  $$('a[href="#top"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', '#top');
    });
  });

  /* ---------- mobile drawer ---------- */
  var bg = $('.burger'), dr = $('.drawer');
  if (bg && dr) {
    var setDr = function (o) {
      dr.classList.toggle('open', o); bg.setAttribute('aria-expanded', String(o));
      bg.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
      root.classList.toggle('lock', o);
      dr.toggleAttribute('inert', !o);
    };
    dr.setAttribute('inert', '');
    bg.addEventListener('click', function () { setDr(!dr.classList.contains('open')); });
    dr.addEventListener('click', function (e) { if (e.target.closest('a')) setDr(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && dr.classList.contains('open')) { setDr(false); bg.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1240) setDr(false); });
  }

  /* ---------- active section in nav ---------- */
  var links = $$('.nav a[href^="#"]');
  if (links.length && 'IntersectionObserver' in window) {
    var map = {}, ids = [];
    links.forEach(function (a) { var id = a.getAttribute('href').slice(1); map[id] = a; ids.push(id); });
    var subj = $('.nav .dd');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute('aria-current'); });
        var a = map[en.target.id]; if (a) a.setAttribute('aria-current', 'true');
        if (subj) subj.classList.toggle('cur', en.target.id === 'subjects');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ids.concat(['subjects']).forEach(function (id) { var s = d.getElementById(id); if (s) io.observe(s); });
  }

  /* ---------- reveal on scroll ---------- */
  var rv = $$('.rv');
  if (rv.length) {
    if (reduce || !('IntersectionObserver' in window)) rv.forEach(function (n) { n.classList.add('in'); });
    else {
      var ro = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: .06 });
      rv.forEach(function (n) { ro.observe(n); });
      window.addEventListener('beforeprint', function () { rv.forEach(function (n) { n.classList.add('in'); }); });
    }
  }

  /* ---------- hero parallax (transform only, no layout work) ---------- */
  var pimg = $('.plate-img img');
  if (pimg && !reduce) {
    var raf = 0, pbox = pimg.parentNode;
    var upd = function () {
      raf = 0; var r = pbox.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var p = (window.innerHeight - r.top) / (window.innerHeight + r.height);
      pimg.style.transform = 'translate3d(0,' + ((p - .5) * -28).toFixed(1) + 'px,0) scale(1.06)';
    };
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
  }

  /* ---------- helpers for staged reveal of extra cards ---------- */
  function revealMore(grid, sel) {
    var n = 0;
    $$(sel, grid).forEach(function (c) {
      if (c.dataset.shown) return;
      c.dataset.shown = '1';
      if (!c.classList.contains('base')) { c.style.setProperty('--i', Math.min(n++, 14)); c.classList.add('new'); }
    });
  }

  /* ---------- speakers: expand + search ---------- */
  var sg = $('#spk-grid');
  if (sg) {
    var cards = $$('.spk', sg), more = $('#spk-more'), q = $('#spk-q'), cnt = $('#spk-cnt'), emp = $('#spk-empty');
    cards.forEach(function (c, i) { if (i < 8) c.classList.add('base'); });
    var expanded = false;
    var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
    var idx = cards.map(function (c) { return norm(c.textContent); });
    var setExp = function (o) {
      expanded = o; sg.classList.toggle('collapsed', !o);
      if (o) revealMore(sg, '.spk');
      if (more) { more.setAttribute('aria-expanded', String(o)); $('span', more).textContent = o ? 'Show fewer speakers' : 'View all ' + cards.length + ' speakers'; }
      cnt.textContent = o ? 'Showing all ' + cards.length + ' speakers' : 'Showing 8 of ' + cards.length + ' speakers';
    };
    if (more) {
      setExp(false);
      more.addEventListener('click', function () {
        var was = expanded; setExp(!was);
        if (was) { var h = $('#speakers-dir'); if (h) h.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
      });
    }
    if (q) q.addEventListener('input', function () {
      var v = norm(q.value.trim()), hit = 0;
      if (v) { sg.classList.remove('collapsed'); if (more) more.hidden = true; }
      else { sg.classList.toggle('collapsed', !expanded); if (more) more.hidden = false; }
      cards.forEach(function (c, i) { var ok = !v || idx[i].indexOf(v) > -1; c.hidden = !ok; if (ok) hit++; });
      if (v) { cnt.textContent = hit + (hit === 1 ? ' speaker matches' : ' speakers match'); }
      else cnt.textContent = expanded ? 'Showing all ' + cards.length + ' speakers' : 'Showing 8 of ' + cards.length + ' speakers';
      if (emp) emp.hidden = hit > 0;
    });
  }

  /* ---------- profile dialog ---------- */
  var pf = $('#pf'), PROF = null, loading = null, last = null;
  function esc(s) { var x = d.createElement('div'); x.textContent = s; return x.innerHTML; }
  function load() {
    if (PROF) return Promise.resolve(PROF);
    if (!loading) loading = fetch('data/profiles.json').then(function (r) { return r.json(); }).then(function (j) { PROF = j; return j; });
    return loading;
  }
  if (pf) {
    var idle = window.requestIdleCallback || function (f) { setTimeout(f, 2500); };
    idle(function () { load().catch(function () { }); });
    var fill = function (key, p, src) {
      $('#pf-img', pf).src = src; $('#pf-img', pf).alt = p.n;
      $('#pf-t', pf).textContent = p.n;
      $('#pf-d', pf).innerHTML = p.h.map(function (l) { return '<span>' + esc(l) + '</span>'; }).join('');
      var ct = [];
      if (p.e) ct.push('<a href="mailto:' + esc(p.e) + '">' + esc(p.e) + '</a>');
      if (p.p) ct.push('<a href="tel:' + esc(p.p.replace(/\s/g, '')) + '">' + esc(p.p) + '</a>');
      $('#pf-c', pf).innerHTML = ct.join('');
      $('#pf-b', pf).innerHTML = p.b.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
      $('#pf-b', pf).scrollTop = 0;
    };
    var openPf = function (key, btn) {
      last = btn;
      load().then(function (j) {
        var p = j[key]; if (!p) return;
        fill(key, p, btn.getAttribute('data-img'));
        if (typeof pf.showModal === 'function') { if (!pf.open) pf.showModal(); } else pf.setAttribute('open', '');
        root.classList.add('pf-lock');
        $('.pf-x', pf).focus();
      });
    };
    var closePf = function () {
      if (typeof pf.close === 'function' && pf.open) pf.close(); else pf.removeAttribute('open');
      root.classList.remove('pf-lock'); if (last) last.focus();
    };
    d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pf]'); if (b) { e.preventDefault(); openPf(b.getAttribute('data-pf'), b); return; }
      if (e.target.closest('[data-pf-close]') || e.target === $('.pf-wrap', pf)) closePf();
    });
    pf.addEventListener('cancel', function (e) { e.preventDefault(); closePf(); });
  }

  /* ---------- copy account details ---------- */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-copy'), lab = b.textContent;
      var done = function () { b.classList.add('ok'); b.textContent = 'Copied'; setTimeout(function () { b.classList.remove('ok'); b.textContent = lab; }, 1800); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(v).then(done, fallback);
      else fallback();
      function fallback() {
        var t = d.createElement('textarea'); t.value = v; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0';
        d.body.appendChild(t); t.select(); try { d.execCommand('copy'); done(); } catch (e) { } d.body.removeChild(t);
      }
    });
  });

  /* ---------- gallery: expand + lightbox ---------- */
  var gg = $('#gl-grid');
  if (gg) {
    var its = $$('.it', gg), gm = $('#gl-more'), lb = $('#lb'), cur = 0, opener = null, tx = null;
    its.forEach(function (c, i) { if (i < 12) c.classList.add('base'); });
    if (gm) gm.addEventListener('click', function () {
      var o = gg.classList.contains('collapsed'); gg.classList.toggle('collapsed', !o);
      if (o) revealMore(gg, '.it');
      gm.setAttribute('aria-expanded', String(o)); $('span', gm).textContent = o ? 'Show fewer photos' : 'View all ' + its.length + ' photos';
      if (!o) gg.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
    if (lb) {
      var im = $('img', lb), cap = $('figcaption', lb);
      var show = function (n) {
        cur = (n + its.length) % its.length;
        var s = $('img', its[cur]); im.src = s.currentSrc || s.src; im.alt = s.alt; cap.textContent = (cur + 1) + ' / ' + its.length;
      };
      var openLb = function (n) {
        opener = d.activeElement; show(n);
        if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
        root.classList.add('pf-lock'); $('.x', lb).focus();
      };
      var closeLb = function () {
        if (typeof lb.close === 'function' && lb.open) lb.close(); else lb.removeAttribute('open');
        root.classList.remove('pf-lock'); if (opener) opener.focus();
      };
      its.forEach(function (it, i) { it.addEventListener('click', function () { openLb(i); }); });
      $('.x', lb).addEventListener('click', closeLb);
      $('.p', lb).addEventListener('click', function () { show(cur - 1); });
      $('.n', lb).addEventListener('click', function () { show(cur + 1); });
      lb.addEventListener('click', function (e) { if (e.target.classList.contains('lb-in')) closeLb(); });
      lb.addEventListener('cancel', function (e) { e.preventDefault(); closeLb(); });
      lb.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') show(cur - 1); else if (e.key === 'ArrowRight') show(cur + 1);
      });
      lb.addEventListener('touchstart', function (e) { tx = e.changedTouches[0].clientX; }, { passive: true });
      lb.addEventListener('touchend', function (e) {
        if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; tx = null;
        if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
      }, { passive: true });
    }
  }
})();
