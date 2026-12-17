/* nc-menu.js — makes the header "Menu" button open a section selector for the homepage sections. */
(function () {
  'use strict';
  var TRIGGER = '[data-slot="sheet-trigger"]';
  var HOME_PATHS = ['/', '/index.html'];
  var ITEMS = [
    { id: 'accueil', fr: 'Accueil', en: 'Home' },
    { id: 'contact', fr: 'Contact', en: 'Contact' },
    { id: 'evenements', fr: '\u00c9v\u00e9nements', en: 'Events', optional: true },
    { id: 'presentation', fr: 'Pr\u00e9sentation', en: 'Overview' },
    { id: 'jardin', fr: 'Le jardin', en: 'The garden' },
    { id: 'equipements', fr: '\u00c9quipements', en: 'Facilities' },
    { id: 'chambres', fr: 'Chambres', en: 'Rooms' },
    { id: 'cuisine', fr: 'Cuisine et boissons', en: 'Food and drinks' },
    { id: 'photographies', fr: 'Photographies', en: 'Photographs' },
    { id: 'adresse', fr: 'Adresse', en: 'Address' },
    { id: 'grand-palacio', fr: 'Grand Palacio', en: 'Grand Palacio' }
  ];
  var TARGETS = {
    accueil: '#new-cabanas > header, main#content',
    contact: 'section[aria-labelledby="contact-new-cabanas"], #contact-new-cabanas',
    evenements: '#new-cabanas-events',
    presentation: 'section[aria-labelledby="new-cabanas-overview"]',
    jardin: 'section[aria-labelledby="new-cabanas-supplied"]',
    equipements: 'section[aria-labelledby="new-cabanas-facilities"]',
    chambres: 'section[aria-labelledby="new-cabanas-rooms"]',
    cuisine: 'section[aria-labelledby="new-cabanas-dining"]',
    photographies: 'section[aria-labelledby="new-cabanas-photos"]',
    adresse: 'section[aria-labelledby="new-cabanas-address"]',
    'grand-palacio': 'section[aria-labelledby="sister-heading"]'
  };
  var panel = null, backdrop = null, list = null, opener = null, isOpen = false;
  var pendingHash = null, pendingSince = 0;

  function isHome() { return HOME_PATHS.indexOf(location.pathname) !== -1; }
  function lang() { return (document.documentElement.lang || 'fr').toLowerCase().indexOf('en') === 0 ? 'en' : 'fr'; }
  function trigger() { return document.querySelector(TRIGGER); }
  function headerH() { var h = document.querySelector('body > header'); return h ? Math.ceil(h.getBoundingClientRect().height) : 0; }
  function setHeaderVar() { document.documentElement.style.setProperty('--nc-header-h', headerH() + 'px'); }
  function reduceMotion() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  // Section anchors. React owns the homepage DOM, so ids are never written onto React elements
  // (that caused hydration error #418). Instead each anchor is an empty marker element placed
  // immediately before its section, outside React-managed children where possible, and re-placed if moved.
  var hydrated = false;
  function anchorHost(id) {
    var el = document.querySelector(TARGETS[id]);
    if (!el) return null;
    if (id === 'contact') { var sec = el.closest('section[aria-labelledby="new-cabanas-stays"]'); if (sec) el = sec; }
    return el;
  }
  function ensureAnchors() {
    if (!isHome() || !hydrated) return;
    Object.keys(TARGETS).forEach(function (id) {
      var host = anchorHost(id);
      var marker = document.getElementById(id);
      if (!host) {
        if (id === 'evenements' && marker && marker.getAttribute('data-nc-anchor') === 'placeholder') return;
        if (id === 'evenements') {
          // Live events not (yet) shown: anchor the spot where nc-events.js inserts them (before Cuisine et boissons).
          host = document.querySelector(TARGETS.cuisine);
          if (!host) return;
          if (!marker) { marker = document.createElement('span'); marker.id = id; marker.className = 'nc-anchor'; marker.setAttribute('aria-hidden', 'true'); }
          marker.setAttribute('data-nc-anchor', 'placeholder');
          if (marker.nextSibling !== host) host.parentNode.insertBefore(marker, host);
        }
        return;
      }
      if (marker && marker.getAttribute('data-nc-anchor') !== '1') marker.setAttribute('data-nc-anchor', '1');
      if (!marker) { marker = document.createElement('span'); marker.id = id; marker.className = 'nc-anchor'; marker.setAttribute('aria-hidden', 'true'); marker.setAttribute('data-nc-anchor', '1'); }
      if (marker.nextSibling !== host || marker.parentNode !== host.parentNode) host.parentNode.insertBefore(marker, host);
    });
  }

  function targetFor(id) {
    return document.getElementById(id) || anchorHost(id);
  }

  function scrollToId(id, updateHash) {
    ensureAnchors();
    setHeaderVar();
    var el = id === 'accueil' ? null : targetFor(id);
    if (id !== 'accueil' && !el) return false;
    var top = 0;
    if (el) top = Math.max(0, Math.round(el.getBoundingClientRect().top + window.pageYOffset - headerH() - 16));
    window.scrollTo({ top: top, behavior: reduceMotion() ? 'auto' : 'smooth' });
    if (updateHash) {
      var h = '#' + id;
      if (location.hash !== h) { try { history.pushState(null, '', h); } catch (e) { location.hash = h; } }
    }
    return true;
  }

  function buildList() {
    if (!list) return;
    var lg = lang();
    list.textContent = '';
    var n = 0;
    ITEMS.forEach(function (it) {
      if (it.optional && isHome() && !document.getElementById('new-cabanas-events') && pendingHash !== 'evenements') {
        // keep Événements listed: the section is injected once the live feed has loaded
      }
      n++;
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '/#' + it.id;
      a.setAttribute('data-nc-target', it.id);
      var num = document.createElement('span'); num.className = 'nc-menu-num'; num.setAttribute('aria-hidden', 'true'); num.textContent = (n < 10 ? '0' : '') + n;
      a.appendChild(num);
      a.appendChild(document.createTextNode(it[lg]));
      li.appendChild(a);
      list.appendChild(li);
    });
    var nav = list.parentNode;
    nav.setAttribute('aria-label', lg === 'en' ? 'Sections' : 'Sections du site');
    panel.querySelector('.nc-menu-title').textContent = 'Menu';
    panel.querySelector('.nc-menu-sub').textContent = 'New Cabanas Boutique Hotel';
    var c = panel.querySelector('.nc-menu-close');
    c.setAttribute('aria-label', lg === 'en' ? 'Close' : 'Fermer');
  }

  function ensurePanel() {
    if (panel && document.body.contains(panel)) return;
    backdrop = document.createElement('div');
    backdrop.id = 'nc-menu-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    panel = document.createElement('div');
    panel.id = 'nc-menu';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'nc-menu-title');
    panel.setAttribute('tabindex', '-1');
    panel.innerHTML = '<div class="nc-menu-head"><div><p class="nc-menu-title" id="nc-menu-title">Menu</p><p class="nc-menu-sub">New Cabanas Boutique Hotel</p></div>' +
      '<button type="button" class="nc-menu-close" aria-label="Fermer"><span aria-hidden="true">\u00d7</span></button></div>' +
      '<nav aria-label="Sections du site"><ul></ul></nav>';
    list = panel.querySelector('ul');
    document.body.appendChild(backdrop);
    document.body.appendChild(panel);
    buildList();
    backdrop.addEventListener('click', function () { close(true); });
    panel.querySelector('.nc-menu-close').addEventListener('click', function () { close(true); });
    panel.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[data-nc-target]') : null;
      if (!a) return;
      var id = a.getAttribute('data-nc-target');
      if (isHome()) {
        e.preventDefault();
        close(false);
        scrollToId(id, true);
        var t = targetFor(id);

      } else {
        close(false); // normal navigation to /#section
      }
    });
    panel.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = [].slice.call(panel.querySelectorAll('a[href],button'));
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  function open(btn) {
    ensurePanel();
    ensureAnchors();
    buildList();
    opener = btn || trigger();
    isOpen = true;
    backdrop.setAttribute('data-open', '');
    panel.setAttribute('data-open', '');
    document.documentElement.classList.add('nc-menu-open');
    var t = trigger(); if (t) t.setAttribute('aria-expanded', 'true');
    var firstLink = panel.querySelector('a[data-nc-target]');
    setTimeout(function () { try { (firstLink || panel).focus({ preventScroll: true }); } catch (e) {} }, 30);
  }
  function close(restoreFocus) {
    if (!isOpen) return;
    isOpen = false;
    backdrop.removeAttribute('data-open');
    panel.removeAttribute('data-open');
    document.documentElement.classList.remove('nc-menu-open');
    var t = trigger(); if (t) t.setAttribute('aria-expanded', 'false');
    if (restoreFocus && opener) { try { opener.focus({ preventScroll: true }); } catch (e) {} }
  }

  // Take over the existing Menu button before React's own sheet handler runs.
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest(TRIGGER) : null;
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    if (isOpen) close(true); else open(btn);
  }, true);
  document.addEventListener('keydown', function (e) {
    if (!isOpen) return;
    if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); e.stopPropagation(); close(true); }
  }, true);

  function handleHash() {
    var h = decodeURIComponent((location.hash || '').slice(1));
    if (!h || !isHome()) return;
    if (!ITEMS.some(function (it) { return it.id === h; })) return;
    pendingHash = h; pendingSince = Date.now();
    settleHash();
  }
  function settleHash() {
    if (!pendingHash) return;
    ensureAnchors();
    var ready = pendingHash === 'accueil' || document.getElementById(pendingHash) || (pendingHash !== 'evenements' && Date.now() - pendingSince > 2500) || Date.now() - pendingSince > 6000;
    if (!ready) { setTimeout(settleHash, 150); return; }
    var id = pendingHash; pendingHash = null;
    scrollToId(id, false);
    // Layout can still shift (images, injected events); correct once more shortly after.
    setTimeout(function () { if (!pendingHash) scrollToId(id, false); }, 800);
  }
  window.addEventListener('hashchange', handleHash);

  var scheduled = false;
  function maintain() {
    scheduled = false;
    try {
      ensureAnchors(); setHeaderVar();
      var t = hydrated ? trigger() : null;
      if (t) { t.setAttribute('aria-haspopup', 'dialog'); t.setAttribute('aria-controls', 'nc-menu'); if (t.getAttribute('aria-expanded') !== String(isOpen)) t.setAttribute('aria-expanded', String(isOpen)); }
      if (panel && !document.body.contains(panel)) { panel = null; ensurePanel(); }
    } catch (e) {}
  }
  function schedule() { if (!scheduled) { scheduled = true; setTimeout(maintain, 60); } }

  function start() {
    setTimeout(function () { hydrated = true; maintain(); ensurePanel(); handleHash(); }, 1600);
    maintain();
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['lang'] });
    window.addEventListener('resize', setHeaderVar);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
