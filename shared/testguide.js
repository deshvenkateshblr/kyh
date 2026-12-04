/* "What the main kinds of tests look for": an educational guide, one row per group of tests, an image for each.
   Needs shared/data.testguide.js. Mounts itself after <main> on the Tests page. Nothing personal is read, nothing is sent anywhere. */
(function () {
  var D = window.TESTGUIDE; if (!D) return;
  if ((location.pathname.split('/').pop() || '') !== 'diagnostics.html') return;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var BG = '<circle cx="32" cy="32" r="30" fill="#e3f0ec"/>', G = 'fill="#1b7164"', ST = 'fill="none" stroke="#1b7164" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"';
  var ART = {
    drop: BG + '<path d="M32 13C25 23 20 29 20 36a12 12 0 0 0 24 0c0-7-5-13-12-23z" ' + G + '/>',
    heart: BG + '<path d="M32 49C18 39 15 31 15 26a9 9 0 0 1 17-4 9 9 0 0 1 17 4c0 5-3 13-17 23z" ' + G + '/>',
    cells: BG + '<circle cx="25" cy="26" r="9" ' + G + '/><circle cx="40" cy="38" r="9" fill="#c97a2b"/><circle cx="24" cy="42" r="5" ' + G + ' opacity=".6"/>',
    wings: BG + '<path d="M32 22c-5-9-17-6-17 3 0 8 8 10 14 9-2 5-1 9 3 9s5-4 3-9c6 1 14-1 14-9 0-9-12-12-17-3z" ' + G + '/>',
    bean: BG + '<path d="M40 16c-9-3-20 2-21 14-1 10 5 17 13 18 6 1 9-4 6-8-3-5 0-8 4-10 5-3 3-12-2-14z" ' + G + '/>',
    liver: BG + '<path d="M12 28c0-8 8-11 22-11 10 0 18 5 18 13 0 11-12 17-22 17-9 0-18-6-18-19z" ' + G + '/><path d="M30 20v12" stroke="#e3f0ec" stroke-width="3" stroke-linecap="round"/>',
    sun: BG + '<circle cx="32" cy="32" r="9" fill="#c97a2b"/><g stroke="#c97a2b" stroke-width="3" stroke-linecap="round"><path d="M32 14v5M32 45v5M14 32h5M45 32h5M19 19l3.5 3.5M41.5 41.5L45 45M19 45l3.5-3.5M41.5 22.5L45 19"/></g>',
    pulse: BG + '<path d="M10 33h12l5-12 8 24 6-12h13" ' + ST + '/>',
    ribbon: BG + '<path d="M32 14c-8 0-12 6-10 12 2 5 6 8 10 12 4-4 8-7 10-12 2-6-2-12-10-12z" ' + G + '/><path d="M28 38l-6 12 8-4 2 6 2-6 8 4-6-12" ' + G + ' opacity=".75"/>'
  };
  function svg(key) { return '<svg viewBox="0 0 64 64" aria-hidden="true">' + ART[key] + '</svg>'; }
  function quotes(c) { return Array.isArray(c.q) ? c.q : [c.q]; }
  function mount() {
    var main = document.querySelector('main'); if (!main || document.getElementById('test-guide')) return;
    var rows = D.classes.map(function (c) {
      var s = D.sources[c.src];
      return '<li class="tg-row"><div class="tg-who"><div class="tg-art">' + svg(c.art) + '</div><div class="tg-name">' + esc(c.label) + '</div></div>' +
        '<div class="tg-body"><p class="tg-looks">' + esc(c.looks) + '</p>' +
        '<ul class="tg-tests" aria-label="Typical tests">' + c.tests.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
        '<p class="tg-src">Source: <a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.org) + '</a></p></div></li>';
    }).join('');
    var sec = document.createElement('section'); sec.id = 'test-guide'; sec.className = 'scr-wrap'; sec.setAttribute('aria-labelledby', 'tg-title');
    sec.innerHTML = '<div class="scr-card"><div class="fact-kicker">Plain English</div><h2 id="tg-title" class="scr-title">' + esc(D.title) + '</h2>' +
      '<p class="scr-lead">' + esc(D.lead) + '</p><ul class="tg-table" role="list">' + rows + '</ul>' +
      '<div class="scr-actions"><button type="button" id="tg-share" class="btn secondary">Share this guide as an image</button><span id="tg-msg" class="scr-msg" role="status"></span></div>' +
      '<p class="scr-foot">For learning only. Which tests you need, and when, is a decision for you and your doctor.</p></div>';
    main.insertAdjacentElement('afterend', sec);
    document.getElementById('tg-share').addEventListener('click', shareImage);
  }

  /* ---- the guide as a picture, drawn in the browser; nothing is uploaded ---- */
  function wrap(ctx, text, maxW) {
    var words = String(text).split(' '), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function artImg(key) {
    return new Promise(function (res) {
      var img = new Image();
      img.onload = function () { res(img); }; img.onerror = function () { res(null); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' + ART[key] + '</svg>');
    });
  }
  function drawGuide() {
    return Promise.all(D.classes.map(function (c) { return artImg(c.art); })).then(function (arts) {
      var W = 1080, P = 56, SANS = 'Arial, Helvetica, sans-serif', SERIF = 'Georgia, "Times New Roman", serif';
      var cv = document.createElement('canvas'), ctx = cv.getContext('2d'), y;
      function paint() {
        ctx.fillStyle = '#eef0ea'; ctx.fillRect(0, 0, W, cv.height); y = P + 8;
        ctx.fillStyle = '#1b7164'; ctx.font = '700 22px ' + SANS; ctx.fillText('PLAIN ENGLISH', P, y + 18); y += 52;
        ctx.fillStyle = '#182620'; ctx.font = '700 46px ' + SERIF;
        wrap(ctx, D.title, W - 2 * P).forEach(function (l) { ctx.fillText(l, P, y + 40); y += 56; });
        y += 8; ctx.fillStyle = '#3d4a44'; ctx.font = '26px ' + SANS;
        wrap(ctx, D.lead, W - 2 * P).forEach(function (l) { ctx.fillText(l, P, y + 28); y += 38; });
        y += 22;
        D.classes.forEach(function (c, i) {
          var x0 = P + 120, maxW = W - P - x0 - 20;
          ctx.font = '25px ' + SANS; var lines = wrap(ctx, c.looks, maxW);
          ctx.font = '700 22px ' + SANS; var tl = wrap(ctx, c.tests.join('  ·  '), maxW);
          var h = Math.max(132, 28 + 38 + lines.length * 33 + 10 + tl.length * 30 + 24);
          ctx.fillStyle = '#fff'; ctx.fillRect(P, y, W - 2 * P, h); ctx.fillStyle = '#1b7164'; ctx.fillRect(P, y, 6, h);
          if (arts[i]) ctx.drawImage(arts[i], P + 24, y + 24, 76, 76);
          var ty = y + 40; ctx.fillStyle = '#182620'; ctx.font = '700 30px ' + SANS; ctx.fillText(c.label, x0, ty);
          ctx.fillStyle = '#3d4a44'; ctx.font = '25px ' + SANS; lines.forEach(function (l) { ty += 33; ctx.fillText(l, x0, ty); });
          ty += 10; ctx.fillStyle = '#1b7164'; ctx.font = '700 22px ' + SANS; tl.forEach(function (l) { ty += 30; ctx.fillText(l, x0, ty); });
          y += h + 16;
        });
        y += 10; ctx.fillStyle = '#3d4a44'; ctx.font = '21px ' + SANS;
        wrap(ctx, 'For learning only. Which tests you need, and when, is a decision for you and your doctor.', W - 2 * P).forEach(function (l) { ctx.fillText(l, P, y + 20); y += 30; });
        y += 14; ctx.fillStyle = '#1b7164'; ctx.font = '700 26px ' + SANS; ctx.fillText('KYH · Know Your Health  •  vividnova.com/kyh', P, y + 26); y += 56;
      }
      cv.width = W; cv.height = 4000; paint();
      var H = y; cv.height = H; paint();
      return cv;
    });
  }
  function note(t) { var m = document.getElementById('tg-msg'); if (m) m.textContent = t; }
  function shareImage() {
    var btn = document.getElementById('tg-share'); btn.disabled = true; note('Making your picture…');
    var link = window.FACTS_SHARE_BASE || 'https://vividnova.com/kyh/';
    drawGuide().then(function (cv) { return new Promise(function (res) { cv.toBlob(res, 'image/png'); }); }).then(function (blob) {
      var file = new File([blob], 'kyh-what-tests-look-for.png', { type: 'image/png' });
      var data = { files: [file], title: 'What the main kinds of tests look for', text: 'A plain-English guide to what common health tests look for. ' + link };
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
