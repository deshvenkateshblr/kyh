/* "Did you know?" card: one quote-checked fact from an approved source, with a Share button.
   A share carries only the generic fact, its source link and a link back to the app. Never the user's answers.
   Needs shared/data.facts.js and shared/utils.js (loadState). Mounts itself after <main>. */
(function () {
  if (!window.FACTS || !window.FACTS.length) return;
  var AREA_BY_PAGE = { 'diagnostics.html': 'tests', 'routine.html': 'routine', 'diet.html': 'diet', 'summary.html': null };
  var page = (location.pathname.split('/').pop() || 'index.html');
  if (!(page in AREA_BY_PAGE)) return;

  function profile() { try { return (loadState() || {}).profile || {}; } catch (e) { return {}; } }
  function applies(f, p) {
    var w = f.when; if (!w) return true;
    var age = Number(p.age) || 0;
    if (w.minAge && age && age < w.minAge) return false;
    if (w.sex && p.sex && String(p.sex).charAt(0).toUpperCase() !== w.sex) return false;
    if (w.smoker && !(typeof isSmokingRisk === 'function' && isSmokingRisk(p.smoking))) return false;
    if (w.diet && !/veg/i.test(String(p.dietType || ''))) return false;
    return true;
  }
  function pick(area) {
    var p = profile();
    var pool = window.FACTS.filter(function (f) { return f.status === 'ready' && (!area || f.area === area) && applies(f, p); })
      .concat((window.EXPLAINERS || []).filter(function (x) { return (!area || x.area === area) && applies(x, p); }));
    if (!pool.length) return null;
    /* A different fact on each visit: random, never the one shown last time on this device (when there is a choice). */
    var last = ''; try { last = localStorage.getItem('kyh_lastfact_' + (area || 'any')) || ''; } catch (e) {}
    var fresh = pool.filter(function (f) { return f.id !== last; });
    var from = fresh.length ? fresh : pool;
    var f = from[Math.floor(Math.random() * from.length)];
    try { localStorage.setItem('kyh_lastfact_' + (area || 'any'), f.id); } catch (e) {}
    return f;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function factLink(f) { return (window.FACTS_SHARE_BASE || '') + 'f/' + f.id + '.html'; }
  function shareText(f) {
    /* The headline and claim are in the picture on the fact's own link, so the post says it once and asks the reader to act. */
    return f.headline + '\n\n' + f.hook.text + ' ' + factLink(f);
  }

  /* One share routine for every Share button: system share sheet when the browser has one, otherwise a small
     menu (WhatsApp, Copy link). Never fails silently: a blocked pop-up or refused clipboard falls back to a visible message. */
  function copyText(s) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s);
    return new Promise(function (ok, no) {
      try { var ta = document.createElement('textarea'); ta.value = s; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(ta); ta.select(); var d = document.execCommand('copy'); ta.remove(); d ? ok() : no(); } catch (e) { no(e); }
    });
  }
  function shareMenu(anchor, o) {
    var old = document.getElementById('kyh-share-menu'); if (old) old.remove();
    var m = document.createElement('div'); m.id = 'kyh-share-menu'; m.setAttribute('role', 'group'); m.setAttribute('aria-label', 'Share options');
    m.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0;';
    var msg = document.createElement('span'); msg.setAttribute('role', 'status'); msg.style.cssText = 'font-size:13px;';
    function b(label, fn) { var x = document.createElement('button'); x.type = 'button'; x.className = 'btn secondary'; x.textContent = label; x.addEventListener('click', fn); m.appendChild(x); return x; }
    b('WhatsApp', function () {
      var w = window.open('https://wa.me/?text=' + encodeURIComponent(o.text + ' ' + o.url), '_blank');
      if (w) { try { w.opener = null; } catch (e) {} } else msg.textContent = 'Your browser blocked the pop-up. Use Copy link instead.';
    });
    b('Post on X', function () {
      var w = window.open('https://x.com/intent/post?text=' + encodeURIComponent(o.text) + '&url=' + encodeURIComponent(o.url), '_blank');
      if (w) { try { w.opener = null; } catch (e) {} } else msg.textContent = 'Your browser blocked the pop-up. Use Copy link instead.';
    });
    b('Copy link', function () { copyText(o.url).then(function () { msg.textContent = 'Link copied \u2713'; }, function () { msg.textContent = 'Could not copy. The link is ' + o.url; }); });
    if (navigator.share) b('More options', function () { sheet(o).catch(function () {}); });
    var cl = b('Close', function () { m.remove(); }); cl.style.border = '0';
    m.appendChild(msg);
    (anchor.parentNode || document.body).insertAdjacentElement('afterend', m);
  }
  function sheet(o) {
    /* The link goes inside the text and no separate `url` is sent: some share targets keep only the `url` field
       and drop the text, which left people with a bare link. */
    return navigator.share({ title: o.title || 'KYH: Know Your Health', text: o.text + '\n\n' + o.url });
  }
  /* Phones: the system share sheet (it lists the apps installed there, X included).
     Computers: our own menu, because the Windows and Mac sheets only list installed apps and leave out X;
     "More options" still opens the system sheet from there. */
  window.KYH_SHARE = function (o, anchor) {
    var phone = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (navigator.share && phone) {
      return sheet(o).catch(function (e) { if (!e || e.name !== 'AbortError') shareMenu(anchor || document.body, o); });
    }
    shareMenu(anchor || document.body, o); return Promise.resolve();
  };
  function mount(f) {
    var main = document.querySelector('main'); if (!main || document.getElementById('fact-card')) return;
    var wrap = document.createElement('div'); wrap.className = 'fact-wrap';
    var card = document.createElement('aside');
    card.id = 'fact-card'; card.className = 'fact-card'; card.setAttribute('aria-label', 'Did you know');
    card.innerHTML =
      '<div class="fact-kicker">' + (f.kind === 'explainer' ? 'Plain English' : f.kind === 'myth' ? 'Myth check' : 'Did you know?') + '</div>' +
      '<h3 class="fact-head">' + esc(f.headline) + '</h3>' +
      '<p class="fact-body">' + esc(f.body || f.claim) + '</p>' +
      '<p class="fact-src">Source: <a href="' + esc(f.source.url) + '" target="_blank" rel="noopener">' + esc(f.source.org) + '</a></p>' +
      '<div class="fact-actions" id="fact-actions"></div>';
    wrap.appendChild(card);
    main.insertAdjacentElement('afterend', wrap);
    var text = shareText(f), link = factLink(f);
    var box = document.getElementById('fact-actions');
    function btn(label, id, secondary) { var b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'btn' + (secondary ? ' secondary' : ''); b.textContent = label; box.appendChild(b); return b; }
    var sb = btn('Share', 'fact-share');
    sb.addEventListener('click', function () { window.KYH_SHARE({ title: f.headline, text: text.replace(' ' + link, ''), url: link }, sb); });
  }
  function init() { var f = pick(AREA_BY_PAGE[page]); if (f) mount(f); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.KYH_FACT_SHARE_TEXT = shareText;
})();
