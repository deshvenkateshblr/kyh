/* "Health checks worth getting done, by age": one friendly table with an image per age group.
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
    sec.innerHTML = '<div class="scr-card"><div class="fact-kicker">Looking after future you</div><h2 id="scr-title" class="scr-title">Health checks worth getting done, by age</h2>' +
      '<p class="scr-lead">' + esc(D.lead) + ' ' + esc(D.leadFact.text) + '</p>' +
      '<ul class="scr-table" role="list">' + rows + '</ul>' +
      '<div class="scr-actions"><button type="button" id="scr-share" class="btn secondary">Share this chart as an image</button><span id="scr-msg" class="scr-msg" role="status"></span></div>' +
      '<p class="scr-foot">Guidance for people at average risk, from the ' + link('acs') + ' and the ' + link('aha') + '. Your doctor may suggest a different plan for you.</p></div>';
    main.insertAdjacentElement('afterend', sec);
    document.getElementById('scr-share').addEventListener('click', shareImage);
  }

  /* ---- the chart as a picture: drawn on a canvas in the browser, nothing is uploaded; the "You" marker is left out ---- */
  function wrap(ctx, text, maxW) {
    var words = String(text).split(' '), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function artImg(key) {
    return new Promise(function (res) {
      var img = new Image(), svg = ART[key].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
      img.onload = function () { res(img); }; img.onerror = function () { res(null); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }
  function drawChart() {
    return Promise.all(D.groups.map(function (g) { return artImg(g.art); })).then(function (arts) {
      var W = 1080, P = 56, SANS = 'Arial, Helvetica, sans-serif', SERIF = 'Georgia, "Times New Roman", serif';
      var cv = document.createElement('canvas'), ctx = cv.getContext('2d');
      cv.width = W; cv.height = 4000; /* measured first, then cropped to the real height */
      var y = P + 8;
      function paint(draw) {
        ctx.fillStyle = '#eef0ea'; ctx.fillRect(0, 0, W, cv.height);
        y = P + 8; draw();
      }
      function body(draw) {
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#1b7164'; ctx.font = '700 22px ' + SANS; ctx.fillText('LOOKING AFTER FUTURE YOU', P, y + 18); y += 52;
        ctx.fillStyle = '#182620'; ctx.font = '700 46px ' + SERIF;
        wrap(ctx, 'Health checks worth getting done, by age', W - 2 * P).forEach(function (l) { ctx.fillText(l, P, y + 40); y += 56; });
        y += 8; ctx.fillStyle = '#3d4a44'; ctx.font = '26px ' + SANS;
        wrap(ctx, D.lead, W - 2 * P).forEach(function (l) { ctx.fillText(l, P, y + 28); y += 38; });
        y += 22;
        D.groups.forEach(function (g, gi) {
          var x0 = P + 120, maxW = W - P - x0, rows = [];
          ctx.font = '600 25px ' + SANS;
          g.items.forEach(function (it) {
            ctx.font = '700 25px ' + SANS; var nameW = ctx.measureText(it.name).width;
            ctx.font = '24px ' + SANS;
            rows.push({ name: it.name, lines: wrap(ctx, it.when + (it.who !== 'all' ? ' (' + WHO[it.who] + ')' : ''), maxW) });
          });
          var h = 24 + 36 + 50; rows.forEach(function (r) { h += 34 + r.lines.length * 32; }); h = Math.max(h, 130);
          ctx.fillStyle = '#fff'; ctx.fillRect(P, y, W - 2 * P, h);
          ctx.fillStyle = '#1b7164'; ctx.fillRect(P, y, 6, h);
          if (arts[gi]) ctx.drawImage(arts[gi], P + 24, y + 22, 76, 76);
          var ty = y + 36; ctx.fillStyle = '#182620'; ctx.font = '700 30px ' + SANS; ctx.fillText(g.label, x0, ty + 4);
          ty += 32; ctx.fillStyle = '#3d4a44'; ctx.font = '22px ' + SANS; ctx.fillText(g.sub, x0, ty); ty += 20;
          rows.forEach(function (r) {
            ty += 34; ctx.fillStyle = '#182620'; ctx.font = '700 25px ' + SANS; ctx.fillText(r.name, x0, ty);
            ctx.fillStyle = '#3d4a44'; ctx.font = '24px ' + SANS;
            r.lines.forEach(function (l) { ty += 32; ctx.fillText(l, x0, ty); });
          });
          y += h + 16;
        });
        y += 10; ctx.fillStyle = '#3d4a44'; ctx.font = '21px ' + SANS;
        wrap(ctx, 'Guidance for people at average risk, from the American Cancer Society and the American Heart Association. Your doctor may suggest a different plan for you.', W - 2 * P).forEach(function (l) { ctx.fillText(l, P, y + 20); y += 30; });
        y += 14; ctx.fillStyle = '#1b7164'; ctx.font = '700 26px ' + SANS; ctx.fillText('KYH \u00b7 Know Your Health  \u2022  vividnova.com/kyh', P, y + 26); y += 56;
      }
      paint(function () { body(); });
      var H = y; cv.height = H; paint(function () { body(); });
      return cv;
    });
  }
  function note(t) { var m = document.getElementById('scr-msg'); if (m) m.textContent = t; }
  function shareImage() {
    var btn = document.getElementById('scr-share'); btn.disabled = true; note('Making your picture\u2026');
    var link = (window.FACTS_SHARE_BASE || 'https://vividnova.com/kyh/');
    drawChart().then(function (cv) {
      return new Promise(function (res) { cv.toBlob(res, 'image/png'); });
    }).then(function (blob) {
      var file = new File([blob], 'kyh-health-checks-by-age.png', { type: 'image/png' });
      var data = { files: [file], title: 'Health checks by age', text: 'Health checks worth getting done at every age. ' + link };
      if (navigator.canShare && navigator.canShare({ files: [file] }) && window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches) {
        return navigator.share(data).then(function () { note(''); }).catch(function (e) { note(e && e.name === 'AbortError' ? '' : 'Could not open the share sheet. Try again.'); });
      }
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      note('Picture saved. Attach it to your post or message.');
    }).catch(function () { note('Could not make the picture on this device.'); }).then(function () { btn.disabled = false; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
