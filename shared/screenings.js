/* "Checks worth booking, by age": one friendly table with an image per age group.
   Needs shared/data.screenings.js. Mounts itself after <main> on the Tests page. Reads only the age from the saved answers, to mark "You".
   Nothing here is sent anywhere. */
(function () {
  var D = window.SCREENINGS; if (!D) return;
  if ((location.pathname.split('/').pop() || '') !== 'diagnostics.html') return;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var ART = {
    sprout: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#e3f0ec"/><path d="M32 48V32" stroke="#1b7164" stroke-width="3" stroke-linecap="round"/><path d="M32 36C22 36 19 29 19 24c8 0 13 4 13 12z" fill="#1b7164"/><path d="M32 32c9 0 12-6 12-11-8 0-12 4-12 11z" fill="#4aa594"/><path d="M20 48h24" stroke="#8a6a4a" stroke-width="3" stroke-linecap="round"/></svg>',
    sapling: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#e3f0ec"/><path d="M32 50V22" stroke="#1b7164" stroke-width="3" stroke-linecap="round"/><path d="M32 40C21 40 18 33 18 28c9 0 14 4 14 12z" fill="#1b7164"/><path d="M32 34c10 0 13-6 13-11-9 0-13 4-13 11z" fill="#4aa594"/><path d="M32 26c-6-1-9-5-9-9 6 0 9 3 9 9z" fill="#1b7164"/><path d="M20 50h24" stroke="#8a6a4a" stroke-width="3" stroke-linecap="round"/></svg>',
    sun: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#f7e9d8"/><circle cx="32" cy="32" r="9" fill="#c97a2b"/><g stroke="#c97a2b" stroke-width="3" stroke-linecap="round"><path d="M32 14v5M32 45v5M14 32h5M45 32h5M19.5 19.5l3.5 3.5M41 41l3.5 3.5M19.5 44.5l3.5-3.5M41 23l3.5-3.5"/></g></svg>',
    peak: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#e3f0ec"/><circle cx="44" cy="22" r="5" fill="#c97a2b"/><path d="M10 48l15-22 9 13 6-8 14 17z" fill="#1b7164"/><path d="M25 26l-5 7 5-2 3 3z" fill="#fff" opacity=".85"/></svg>',
    tree: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#f3ece0"/><path d="M32 50V34" stroke="#8a6a4a" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="26" r="11" fill="#1b7164"/><circle cx="24" cy="31" r="7" fill="#4aa594"/><circle cx="41" cy="31" r="7" fill="#4aa594"/><path d="M20 50h24" stroke="#8a6a4a" stroke-width="3" stroke-linecap="round"/></svg>'
  };
  var WHO = { all: 'Everyone', women: 'Women', men: 'Men', smokers: 'Smokers and ex-smokers' };
  function link(k) { var s = D.sources[k]; return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.org) + '</a>'; }
  function age() { try { return Number(((loadState() || {}).profile || {}).age) || 0; } catch (e) { return 0; } }
  function mount() {
    var main = document.querySelector('main'); if (!main || document.getElementById('age-screenings')) return;
    var a = age();
    var rows = D.groups.map(function (g) {
      var you = a && a >= g.min && a <= g.max;
      return '<li class="scr-row' + (you ? ' is-you' : '') + '">' +
        '<div class="scr-who"><div class="scr-art">' + ART[g.art] + '</div><div><div class="scr-age">' + esc(g.label) + (you ? ' <span class="scr-you">You</span>' : '') + '</div><div class="scr-sub">' + esc(g.sub) + '</div></div></div>' +
        '<ul class="scr-items">' + g.items.map(function (it) {
          return '<li><span class="scr-name">' + esc(it.name) + '</span><span class="scr-tag scr-' + it.who + '">' + esc(WHO[it.who]) + '</span><span class="scr-when">' + esc(it.when) + '</span></li>';
        }).join('') + '</ul></li>';
    }).join('');
    var sec = document.createElement('section'); sec.id = 'age-screenings'; sec.className = 'scr-wrap'; sec.setAttribute('aria-labelledby', 'scr-title');
    sec.innerHTML = '<div class="scr-card"><div class="fact-kicker">Looking after future you</div><h2 id="scr-title" class="scr-title">Checks worth booking, by age</h2>' +
      '<p class="scr-lead">' + esc(D.lead) + ' ' + esc(D.leadFact.text) + '</p>' +
      '<ul class="scr-table" role="list">' + rows + '</ul>' +
      '<p class="scr-foot">Guidance for people at average risk, from the ' + link('acs') + ' and the ' + link('aha') + '. Your doctor may suggest a different plan for you.</p></div>';
    main.insertAdjacentElement('afterend', sec);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
