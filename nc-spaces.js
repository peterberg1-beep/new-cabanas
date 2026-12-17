/* nc-spaces.js — photo galleries + lightbox for The garden / Cabana Cigar Lounge / Cavalli / Cabana Bar (www.new-cabanas.com)
   Enhancement only: injects idempotently after React renders, and follows the FR <-> EN switch via <html lang>. */
(function () {
  'use strict';
  var CIGAR = ['Salon Cigare Cabana', 'Cabana Cigar Lounge'];
  var CAVALLI = 'Cavalli Cabana Lounge Restaurant';
  var T = {
    fr: {
      barTitle: 'Cabana Bar',
      barText: 'Un bar en plein air \u00e0 l\u2019ombre des arbres, avec comptoir en granit noir et salon ext\u00e9rieur pour profiter d\u2019un cocktail ou d\u2019un verre en toute d\u00e9tente.',
      hint: 'Touchez une photo pour l\u2019agrandir',
      enlarge: 'Agrandir la photo : ',
      close: 'Fermer', prev: 'Photo pr\u00e9c\u00e9dente', next: 'Photo suivante', dialog: 'Galerie photos'
    },
    en: {
      barTitle: 'Cabana Bar',
      barText: 'An open-air bar shaded by the trees, with a black granite counter and outdoor lounge seating for relaxed cocktails and drinks.',
      hint: 'Tap a photo to enlarge it',
      enlarge: 'Enlarge photo: ',
      close: 'Close', prev: 'Previous photo', next: 'Next photo', dialog: 'Photo gallery'
    }
  };
  var G = {
    cigar: [
      { src: '/photos/cigar-lounge-chesterfield.jpg?v=20261217-framed', w: 1400, h: 1988, fr: 'Salon Cigare Cabana \u2014 fauteuils club en cuir', en: 'Cabana Cigar Lounge \u2014 leather club armchairs' },
      { src: '/photos/cigar-lounge-seating.jpg?v=20261217-framed', w: 1400, h: 1988, fr: 'Salon Cigare Cabana \u2014 espace salon et boiseries', en: 'Cabana Cigar Lounge \u2014 lounge seating and wood panelling' },
      { src: '/photos/cigar-lounge-bar.jpg?v=20261217-framed', w: 1400, h: 1988, fr: 'Salon Cigare Cabana \u2014 bar priv\u00e9 et spiritueux', en: 'Cabana Cigar Lounge \u2014 private bar and spirits' }
    ],
    garden: [
      { src: '/photos/garden-fountain-walkway.jpg?v=20261217-framed', fr: 'Le jardin \u2014 l\u2019all\u00e9e et la fontaine en marbre', en: 'The garden \u2014 the walkway and marble fountain' },
      { src: '/photos/garden-lounge-shade.jpg?v=20261217-framed', fr: 'Le jardin \u2014 salon ext\u00e9rieur \u00e0 l\u2019ombre des arbres', en: 'The garden \u2014 outdoor lounge seating in the shade of the trees' }
    ],
    cavalli: [
      { src: '/photos/cavalli-main-lounge.jpg?v=20261217-framed', fr: 'Cavalli Cabana Lounge Restaurant \u2014 le salon principal', en: 'Cavalli Cabana Lounge Restaurant \u2014 the main lounge' },
      { src: '/photos/cavalli-seating-mirrors.jpg?v=20261217-framed', fr: 'Cavalli Cabana Lounge Restaurant \u2014 banquettes et miroirs', en: 'Cavalli Cabana Lounge Restaurant \u2014 seating and mirrors' },
      { src: '/photos/cavalli-evening-booths.jpg?v=20261217-framed', fr: 'Cavalli Cabana Lounge Restaurant \u2014 le salon en soir\u00e9e', en: 'Cavalli Cabana Lounge Restaurant \u2014 the lounge in the evening' }
    ],
    bar: [
      { src: '/photos/cabana-bar-counter.jpg?v=20261217-framed', fr: 'Cabana Bar \u2014 le comptoir en granit et les tabourets rouges', en: 'Cabana Bar \u2014 the granite counter and red bar stools' },
      { src: '/photos/cabana-bar-seating.jpg?v=20261217-framed', fr: 'Cabana Bar \u2014 le salon ext\u00e9rieur', en: 'Cabana Bar \u2014 the outdoor lounge seating' }
    ]
  };
  var ZOOM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg>';

  function lang() { return (document.documentElement.lang || 'fr').toLowerCase().indexOf('en') === 0 ? 'en' : 'fr'; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function setText(node, text) { if (node && node.textContent !== text) node.textContent = text; }
  function setAttr(node, name, val) { if (node && node.getAttribute(name) !== val) node.setAttribute(name, val); }
  function txt(n) { return (n && n.textContent || '').replace(/\s+/g, ' ').trim(); }

  function gallery(key) {
    var g = el('div', 'nc-space-gallery');
    g.setAttribute('data-nc-spaces', key);
    g.setAttribute('data-count', String(G[key].length));
    G[key].forEach(function (p, i) {
      var b = el('button', 'nc-space-thumb'); b.type = 'button';
      b.setAttribute('data-gallery', key); b.setAttribute('data-index', String(i));
      var img = el('img'); img.src = p.src; img.loading = 'lazy'; img.decoding = 'async';
      img.width = p.w || 1600; img.height = p.h || 1200;
      b.appendChild(img);
      var z = el('span', 'nc-space-zoom'); z.setAttribute('aria-hidden', 'true'); z.innerHTML = ZOOM;
      b.appendChild(z);
      g.appendChild(b);
    });
    g.appendChild(el('p', 'nc-space-hint'));
    return g;
  }
  function barBlock() {
    var f = document.createDocumentFragment();
    var h = el('h3', 'mt-4 font-display text-3xl text-[#101C36]'); h.id = 'nc-cabana-bar'; h.setAttribute('data-nc-spaces', 'bar-title');
    var p = el('p', 'text-base leading-7 sm:text-lg sm:leading-8'); p.setAttribute('data-nc-spaces', 'bar-text');
    f.appendChild(h); f.appendChild(p); f.appendChild(gallery('bar'));
    return f;
  }

  function findParts() {
    var sec = document.querySelector('section[aria-labelledby="new-cabanas-supplied"]');
    if (!sec) return null;
    var col = sec.querySelector('div.flex.flex-col');
    if (!col) return null;
    var kids = Array.prototype.slice.call(col.children);
    var cigarH = null, cavH = null;
    kids.forEach(function (k) {
      if (k.tagName !== 'H3' || k.hasAttribute('data-nc-spaces')) return;
      var t = txt(k);
      if (!cigarH && CIGAR.indexOf(t) !== -1) cigarH = k;
      else if (!cavH && t === CAVALLI) cavH = k;
    });
    if (!cigarH || !cavH) return null;
    // Garden paragraph: last React <p> before the cigar heading.
    var gardenP = null, n = cigarH.previousElementSibling;
    while (n) { if (n.tagName === 'P' && !n.hasAttribute('data-nc-spaces')) { gardenP = n; break; } n = n.previousElementSibling; }
    // Cavalli paragraph: first React <p> after the Cavalli heading.
    var cavP = null; n = cavH.nextElementSibling;
    while (n) { if (n.tagName === 'P' && !n.hasAttribute('data-nc-spaces')) { cavP = n; break; } if (n.tagName === 'H3' && !n.hasAttribute('data-nc-spaces')) break; n = n.nextElementSibling; }
    if (!gardenP || !cavP) return null;
    // Cigar paragraph: first React <p> after the cigar heading (before the Cavalli heading).
    var cigarP = null; n = cigarH.nextElementSibling;
    while (n && n !== cavH) { if (n.tagName === 'P' && !n.hasAttribute('data-nc-spaces')) { cigarP = n; break; } n = n.nextElementSibling; }
    if (!cigarP) return null;
    return { col: col, gardenP: gardenP, cigarP: cigarP, cavP: cavP };
  }

  function placeAfter(anchor, node) {
    if (anchor.nextElementSibling !== node) anchor.parentNode.insertBefore(node, anchor.nextElementSibling);
  }
  function owned(col, key) {
    return Array.prototype.slice.call(col.querySelectorAll('[data-nc-spaces="' + key + '"]'));
  }

  function apply() {
    var parts = findParts();
    if (!parts) return;
    var col = parts.col, lg = lang(), t = T[lg];

    // Remove duplicates / strays (keep first of each key).
    ['garden', 'cigar', 'cavalli', 'bar', 'bar-title', 'bar-text'].forEach(function (k) {
      owned(col, k).slice(1).forEach(function (x) { x.remove(); });
    });
    Array.prototype.slice.call(document.querySelectorAll('[data-nc-spaces]')).forEach(function (x) {
      if (!col.contains(x)) x.remove();
    });

    var gg = owned(col, 'garden')[0] || gallery('garden');
    placeAfter(parts.gardenP, gg);

    var xg = owned(col, 'cigar')[0] || gallery('cigar');
    placeAfter(parts.cigarP, xg);

    var cg = owned(col, 'cavalli')[0] || gallery('cavalli');
    placeAfter(parts.cavP, cg);

    var bh = owned(col, 'bar-title')[0];
    if (!bh) { cg.parentNode.insertBefore(barBlock(), cg.nextSibling); bh = owned(col, 'bar-title')[0]; }
    var bt = owned(col, 'bar-text')[0], bg = owned(col, 'bar')[0];
    if (!bt || !bg) { // repair partial block
      ['bar-title', 'bar-text', 'bar'].forEach(function (k) { owned(col, k).forEach(function (x) { x.remove(); }); });
      cg.parentNode.insertBefore(barBlock(), cg.nextSibling);
      bh = owned(col, 'bar-title')[0]; bt = owned(col, 'bar-text')[0]; bg = owned(col, 'bar')[0];
    }
    placeAfter(cg, bh); placeAfter(bh, bt); placeAfter(bt, bg);

    // Language-dependent text (only written when it differs, so no flicker).
    setText(bh, t.barTitle); setText(bt, t.barText); setAttr(bh, 'lang', lg);
    [['garden', gg], ['cigar', xg], ['cavalli', cg], ['bar', bg]].forEach(function (pair) {
      var key = pair[0], g = pair[1];
      setAttr(g, 'lang', lg);
      Array.prototype.forEach.call(g.querySelectorAll('.nc-space-thumb'), function (b, i) {
        var p = G[key][i];
        setAttr(b, 'aria-label', t.enlarge + p[lg]);
        setAttr(b.querySelector('img'), 'alt', p[lg]);
      });
      setText(g.querySelector('.nc-space-hint'), t.hint);
    });
    updateLightboxLang();
  }

  /* ---------- Lightbox ---------- */
  var lb = null, cur = null, idx = 0, lastFocus = null;
  function buildLightbox() {
    if (lb) return lb;
    lb = el('div'); lb.id = 'nc-lightbox';
    lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.hidden = false;
    var close = el('button', 'nc-lb-close', '\u00d7'); close.type = 'button';
    var prev = el('button', 'nc-lb-prev', '\u2039'); prev.type = 'button';
    var next = el('button', 'nc-lb-next', '\u203a'); next.type = 'button';
    var stage = el('div', 'nc-lb-stage');
    var img = el('img', 'nc-lb-img'); img.decoding = 'async';
    stage.appendChild(img);
    lb.appendChild(close); lb.appendChild(prev); lb.appendChild(stage); lb.appendChild(next);
    lb.appendChild(el('p', 'nc-lb-caption'));
    lb.appendChild(el('p', 'nc-lb-count'));
    close.addEventListener('click', closeLb);
    prev.addEventListener('click', function () { step(-1); });
    next.addEventListener('click', function () { step(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target === stage) closeLb(); });
    document.body.appendChild(lb);
    return lb;
  }
  function render() {
    var lg = lang(), p = G[cur][idx], box = buildLightbox();
    var img = box.querySelector('.nc-lb-img');
    if (img.getAttribute('src') !== p.src) img.src = p.src;
    setAttr(img, 'alt', p[lg]);
    setText(box.querySelector('.nc-lb-caption'), p[lg]);
    setText(box.querySelector('.nc-lb-count'), (idx + 1) + ' / ' + G[cur].length);
    if (G[cur].length < 2) box.setAttribute('data-single', ''); else box.removeAttribute('data-single');
    // Preload neighbours.
    [1, -1].forEach(function (d) { var q = G[cur][(idx + d + G[cur].length) % G[cur].length]; var im = new Image(); im.src = q.src; });
  }
  function updateLightboxLang() {
    if (!lb) return;
    var lg = lang(), t = T[lg];
    setAttr(lb, 'lang', lg); setAttr(lb, 'aria-label', t.dialog);
    setAttr(lb.querySelector('.nc-lb-close'), 'aria-label', t.close);
    setAttr(lb.querySelector('.nc-lb-prev'), 'aria-label', t.prev);
    setAttr(lb.querySelector('.nc-lb-next'), 'aria-label', t.next);
    if (cur && lb.hasAttribute('data-open')) render();
  }
  function openLb(key, i, from) {
    cur = key; idx = i; lastFocus = from || document.activeElement;
    var box = buildLightbox();
    updateLightboxLang(); render();
    box.setAttribute('data-open', '');
    document.documentElement.classList.add('nc-lb-open');
    box.querySelector('.nc-lb-close').focus({ preventScroll: true });
  }
  function closeLb() {
    if (!lb || !lb.hasAttribute('data-open')) return;
    lb.removeAttribute('data-open');
    document.documentElement.classList.remove('nc-lb-open');
    cur = null;
    if (lastFocus && document.contains(lastFocus)) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
    lastFocus = null;
  }
  function step(d) {
    if (!cur) return;
    var n = G[cur].length; idx = (idx + d + n) % n; render();
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('.nc-space-thumb') : null;
    if (!b) return;
    e.preventDefault();
    openLb(b.getAttribute('data-gallery'), +b.getAttribute('data-index') || 0, b);
  });
  document.addEventListener('keydown', function (e) {
    if (!lb || !lb.hasAttribute('data-open')) return;
    if (e.key === 'Escape') { e.preventDefault(); closeLb(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    else if (e.key === 'Tab') {
      var f = Array.prototype.filter.call(lb.querySelectorAll('button'), function (b) { return b.offsetParent !== null; });
      var i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  /* ---------- Lifecycle (same guard pattern as nc-events.js) ---------- */
  var hydrated = false, scheduled = false;
  // Run synchronously inside the MutationObserver microtask (before the browser paints), so when the
  // language switch makes React drop our injected nodes they are restored within the same frame: no flicker.
  function run() { scheduled = false; if (!hydrated) return; try { apply(); } catch (e) {} }
  function schedule() { if (!scheduled) { scheduled = true; Promise.resolve().then(run); } }
  function start() {
    setTimeout(function () { hydrated = true; run(); }, 1500);
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(schedule).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
