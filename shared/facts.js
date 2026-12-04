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
    if (!pool.length) return [];
    /* A different item on each visit: shuffled, and never starting with the one shown last time on this device (when there is a choice).
       The whole shuffled pool is returned so the card can step through it with the arrows. */
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    var last = ''; try { last = localStorage.getItem('kyh_lastfact_' + (area || 'any')) || ''; } catch (e) {}
    if (pool.length > 1 && pool[0].id === last) { var k = 1 + Math.floor(Math.random() * (pool.length - 1)), t2 = pool[0]; pool[0] = pool[k]; pool[k] = t2; }
    return pool;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function isMobileDevice() {
    var n = navigator, ua = n.userAgent || '';
    if (n.userAgentData && typeof n.userAgentData.mobile === 'boolean' && n.userAgentData.mobile) return true;
    if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua)) return true;
    return n.platform === 'MacIntel' && n.maxTouchPoints > 1;   /* iPad that asks for the desktop site */
  }
  function factLink(f) { return (window.FACTS_SHARE_BASE || '') + 'f/' + f.id + '.html'; }
  function shareText(f) {
    /* A fact's headline is a full statement; an explainer's headline is only a label ("Iron stores: Ferritin"), so it also carries
       the first sentence of its text. The rest is in the picture on the item's own link. Kept well under X's 280 characters. */
    var lead = f.headline;
    if (f.kind === 'explainer' && f.body) { var m = f.body.match(/^.*?[.?!](\s|$)/); var one = (m ? m[0] : f.body).trim();
      if (one.length > 140 && one.indexOf('\u2014') > 20) one = one.split('\u2014')[0].trim() + '.';
      if (one.length > 160) one = one.slice(0, 157).replace(/\s+\S*$/, '') + '\u2026';
      lead += '\n' + one; }
    return lead + '\n\n' + f.hook.text + ' ' + factLink(f);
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
    /* Only real phones and tablets get the system share sheet. A Windows or Mac computer, even with a touch screen, gets our own menu, because the system sheet there lists only installed apps and has no X. */
    var phone = isMobileDevice();
    if (navigator.share && phone) {
      return sheet(o).catch(function (e) { if (!e || e.name !== 'AbortError') shareMenu(anchor || document.body, o); });
    }
    shareMenu(anchor || document.body, o); return Promise.resolve();
  };
  function mount(pool, area) {
    var main = document.querySelector('main'); if (!main || document.getElementById('fact-card')) return;
    var idx = 0, f = pool[0];
    var wrap = document.createElement('div'); wrap.className = 'fact-wrap';
    var card = document.createElement('aside');
    card.id = 'fact-card'; card.className = 'fact-card'; card.setAttribute('aria-label', 'Did you know');
    card.innerHTML =
      '<div class="fact-kicker"></div><h3 class="fact-head"></h3><p class="fact-body"></p>' +
      '<p class="fact-src">Source: <a target="_blank" rel="noopener"></a></p>' +
      '<div class="fact-actions" id="fact-actions"></div>';
    wrap.appendChild(card);
    main.insertAdjacentElement('afterend', wrap);
    var box = document.getElementById('fact-actions');
    function btn(label, id, secondary) { var b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'btn' + (secondary ? ' secondary' : ''); b.textContent = label; box.appendChild(b); return b; }
    var sb = btn('Share', 'fact-share');
    sb.addEventListener('click', function () { var link = factLink(f); window.KYH_SHARE({ title: f.headline, text: shareText(f).replace(' ' + link, ''), url: link }, sb); });
    var nav = null, count = null;
    function show(i) {
      idx = (i + pool.length) % pool.length; f = pool[idx];
      card.querySelector('.fact-kicker').textContent = f.kind === 'explainer' ? 'Plain English' : f.kind === 'myth' ? 'Myth check' : 'Did you know?';
      card.querySelector('.fact-head').textContent = f.headline;
      card.querySelector('.fact-body').textContent = f.body || f.claim;
      var a = card.querySelector('.fact-src a'); a.href = f.source.url; a.textContent = f.source.org;
      if (count) count.textContent = (idx + 1) + ' / ' + pool.length;
      var m = document.getElementById('kyh-share-menu'); if (m) m.remove();
      try { localStorage.setItem('kyh_lastfact_' + (area || 'any'), f.id); } catch (e) {}
    }
    if (pool.length > 1) {
      nav = document.createElement('div'); nav.className = 'fact-nav';
      function arrow(label, id, d, glyph) { var b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'fact-arrow'; b.setAttribute('aria-label', label); b.title = label; b.textContent = glyph; b.addEventListener('click', function () { show(idx + d); }); nav.appendChild(b); return b; }
      arrow('Previous', 'fact-prev', -1, '\u2039');
      count = document.createElement('span'); count.className = 'fact-count'; count.setAttribute('aria-live', 'polite'); nav.appendChild(count);
      arrow('Next', 'fact-next', 1, '\u203A');
      box.appendChild(nav);
    }
    show(0);
  }
  function init() { var area = AREA_BY_PAGE[page], pool = pick(area); if (pool.length) mount(pool, area); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.KYH_FACT_SHARE_TEXT = shareText;
})();
