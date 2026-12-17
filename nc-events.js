(function () {
  'use strict';
  var BASE = window.NC_EVENTS_FEED || 'https://portal.new-cabanas.com';
  var FEED = BASE + '/api/public/events';
  var events = null;
  function lang() { return (document.documentElement.lang || 'fr').toLowerCase().indexOf('en') === 0 ? 'en' : 'fr'; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function frenchDate(iso, time, lg) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return '';
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    var s = new Intl.DateTimeFormat(lg === 'en' ? 'en-GB' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
    if (time) s += lg === 'en' ? ' at ' + time : ' \u00e0 ' + time.replace(':', ' h ');
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function coverOf(imgs) { return imgs.filter(function (i) { return i.isCover; })[0] || imgs[0]; }
  function eventCard(e, lg) {
    var art = el('article', 'flex flex-col overflow-hidden rounded-2xl border border-[#E7D7B0] bg-[#FBF8F2]');
    var imgs = Array.isArray(e.images) ? e.images : [];
    var cover = imgs.length ? coverOf(imgs) : null;
    if (cover) {
      var img = el('img', 'block aspect-[3/2] w-full object-cover');
      img.src = BASE + cover.url; img.alt = e.title_fr || ''; img.loading = 'lazy'; img.decoding = 'async';
      if (cover.width && cover.height) { img.width = cover.width; img.height = cover.height; }
      art.appendChild(img);
    }
    var body = el('div', 'flex flex-col gap-2 p-5');
    var when = frenchDate(e.event_date, e.event_time, lg);
    if (when) body.appendChild(el('p', 'text-sm tracking-[0.12em] uppercase text-[#6F5318]', when));
    body.appendChild(el('h3', 'font-display text-2xl leading-tight text-[#101C36]', e.title_fr || ''));
    if (e.details_fr) { var p = el('p', 'text-base leading-7 text-[#14233F]', e.details_fr); p.style.whiteSpace = 'pre-line'; body.appendChild(p); }
    var rest = imgs.filter(function (i) { return i !== cover; });
    if (rest.length) {
      var g = el('div', 'mt-2 flex flex-wrap gap-2');
      rest.forEach(function (i) { var t = el('img', 'h-20 w-28 rounded-md border border-[#E7D7B0] object-cover'); t.src = BASE + i.url; t.alt = ''; t.loading = 'lazy'; t.decoding = 'async'; g.appendChild(t); });
      body.appendChild(g);
    }
    art.appendChild(body);
    return art;
  }
  function ensureEvents() {
    if (!hydrated) return;
    var existing = document.getElementById('new-cabanas-events');
    if (!events || !events.length) { if (existing) existing.remove(); return; }
    var anchor = document.querySelector('section[aria-labelledby="new-cabanas-dining"]');
    if (!anchor || !anchor.parentNode) return;
    var lg = lang();
    var sig = lg + '|' + JSON.stringify(events);
    if (existing && existing.getAttribute('data-sig') === sig && existing.parentNode === anchor.parentNode) return;
    if (existing) existing.remove();
    var sec = el('section', 'flex flex-col gap-6');
    sec.id = 'new-cabanas-events'; sec.setAttribute('aria-labelledby', 'new-cabanas-events-heading'); sec.setAttribute('data-sig', sig); sec.lang = lg;
    var h = el('h2', 'font-display text-4xl text-[#101C36]', lg === 'en' ? 'Events' : '\u00c9v\u00e9nements'); h.id = 'new-cabanas-events-heading';
    sec.appendChild(h);
    var grid = el('div', 'grid gap-6 sm:grid-cols-2');
    events.forEach(function (e) { grid.appendChild(eventCard(e, lg)); });
    sec.appendChild(grid);
    anchor.parentNode.insertBefore(sec, anchor);
  }
  function ensureCard() {
    if (document.readyState !== 'complete' || !hydrated) return;
    var contact = document.querySelector('section[aria-labelledby="contact-new-cabanas"]');
    if (!contact) return;
    var lg = lang();
    var old = document.getElementById('nc-business-card');
    if (old) { if (old.getAttribute('data-lang') === lg) return; old.remove(); }
    var box = el('div', 'flex flex-col gap-3 border-t border-[#E7D7B0] pt-5'); box.id = 'nc-business-card'; box.setAttribute('data-lang', lg);
    box.appendChild(el('p', 'text-sm tracking-[0.16em] text-[#6F5318] uppercase', lg === 'en' ? 'Secondary contact \u2014 General Management' : 'Contact secondaire \u2014 Direction G\u00e9n\u00e9rale'));
    var img = el('img', 'block h-auto w-full max-w-md rounded-lg border border-[#E7D7B0] bg-white shadow-sm');
    img.src = '/images/peter-berg-business-card.jpg';
    img.alt = lg === 'en' ? 'Business card of Mr Peter Berg, General Manager \u2014 New Cabanas Boutique Hotel' : 'Carte de visite de M. Peter Berg, Directeur G\u00e9n\u00e9ral \u2014 New Cabanas Boutique Hotel';
    img.width = 1280; img.height = 853; img.loading = 'lazy'; img.decoding = 'async';
    box.appendChild(img);
    contact.appendChild(box);
  }
  var hydrated = false;
  var scheduled = false;
  function apply() { scheduled = false; try { ensureEvents(); ensureCard(); } catch (e) {} }
  function schedule() { if (!scheduled) { scheduled = true; setTimeout(apply, 50); } }
  function start() {
    setTimeout(function () { hydrated = true; apply(); }, 1500);
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(schedule).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 8000) : null;
    fetch(FEED, { credentials: 'omit', cache: 'no-store', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error('feed ' + r.status); return r.json(); })
      .then(function (d) { events = (d && Array.isArray(d.events) ? d.events : []).filter(function (e) { return e && typeof e.title_fr === 'string' && e.title_fr; }); if (timer) clearTimeout(timer); apply(); })
      .catch(function () { events = null; apply(); });
  }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
