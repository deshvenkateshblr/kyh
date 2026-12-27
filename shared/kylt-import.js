/* KYH <- KYLT: bring in a lab summary file.
   KYLT (the lab-report reader) saves a small JSON file, one line per test: the date it was done, the report's own marks and
   the names it marked. This reads that file here, shows exactly what it will set, and applies it only when you confirm.
   Nothing is uploaded; the file is read in this browser and only the small summary is kept with your other answers
   (state.labs), so it travels in your .kyh file and is gone when the tab closes or you remove it.
   KYH never judges a value: "Flagged" is set only when the report itself marked a value; "Within range" only when every
   analyte in the test has an In range mark; a test with no marks or only some marked gets no result status. */
(function (root) {
  'use strict';
  var SCHEMA = 'kylt-bridge/1', MAX_BYTES = 400000, MAX_TESTS = 300;
  var RECENCY = ['Within 6 months', '6\u201312 months ago', '1\u20132 years ago', '2+ years ago'];
  var FLAGGED = 'Flagged \u2014 needs attention', INRANGE = 'Within range';
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  function str(v, n) { return typeof v === 'string' ? v.replace(/[<>]/g, '').slice(0, n) : ''; }
  function cnt(v) { v = Number(v); return isFinite(v) && v >= 0 && v < 100000 ? Math.floor(v) : 0; }
  function utc(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return NaN;
    var y = +m[1], mo = +m[2], d = +m[3];
    var t = Date.UTC(y, mo - 1, d);
    var dt = new Date(t);
    return (dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d) ? t : NaN;
  }
  function validDate(iso) { return typeof iso === 'string' && isFinite(utc(iso)) ? iso : ''; }
  function todayIso() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fmt(iso) {
    if (!validDate(iso)) return 'no date';
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    return (+m[3]) + ' ' + MON[+m[2] - 1] + ' ' + m[1];
  }

  /* validate and clean the file. Nothing from it is trusted. */
  function parse(text) {
    if (typeof text !== 'string' || text.length > MAX_BYTES) return { ok: false, error: 'This file is too large to be a KYLT summary.' };
    var j; try { j = JSON.parse(text); } catch (e) { return { ok: false, error: 'This is not a KYLT summary file. It should be the file KYLT saves with "Share with KYH (JSON)".' }; }
    if (!j || typeof j !== 'object' || Array.isArray(j) || j.schema !== SCHEMA || !Array.isArray(j.tests)) return { ok: false, error: 'This is not a KYLT summary file (or it is from a newer version). Save a fresh one in KYLT with "Share with KYH (JSON)".' };
    var tests = [];
    j.tests.slice(0, MAX_TESTS).forEach(function (t) {
      if (!t || typeof t !== 'object') return;
      var m = t.marks && typeof t.marks === 'object' ? t.marks : {};
      var date = validDate(t.date);
      var name = str(t.test, 80); if (!name) return;
      tests.push({
        test: name, kind: t.kind === 'report' ? 'report' : 'values', date: date, n: cnt(t.n),
        panels: (Array.isArray(t.panels) ? t.panels : []).slice(0, 6).map(function (p) { return str(p, 40); }).filter(Boolean),
        marks: { high: cnt(m.high), low: cnt(m.low), abnormal: cnt(m.abnormal), normal: cnt(m.normal), none: cnt(m.none) },
        marked: (Array.isArray(t.marked) ? t.marked : []).slice(0, 20).map(function (x) {
          x = x && typeof x === 'object' ? x : {};
          return { name: str(x.name, 60), v: str(x.v, 30), u: str(x.u, 30), s: ['high', 'low', 'abnormal'].indexOf(x.s) >= 0 ? x.s : 'abnormal' };
        }).filter(function (x) { return x.name; })
      });
    });
    return { ok: true, data: { schema: SCHEMA, made: validDate(j.made), from: str(j.from, 20), tests: tests } };
  }

  /* KYH's own four recency choices, from the date alone */
  function recency(iso, today) {
    var a = utc(iso), b = utc(today || todayIso()); if (isNaN(a) || isNaN(b)) return null;
    var d = Math.round((b - a) / 864e5); if (d < 0) return null;
    return d <= 183 ? RECENCY[0] : d <= 366 ? RECENCY[1] : d <= 731 ? RECENCY[2] : RECENCY[3];
  }
  /* only what the report itself printed */
  function result(t) {
    var m = t.marks || {};
    var normal = m.normal || 0, none = m.none || 0, total = t.n || 0;
    if ((m.high || 0) + (m.low || 0) + (m.abnormal || 0) > 0) return FLAGGED;
    if (t.kind === 'report') return null;
    if (normal > 0 && none === 0 && (total === 0 || total <= normal)) return INRANGE;
    return null;
  }
  function note(t) {
    var l = (t.marked || []).slice(0, 3).map(function (x) { return (x.name + ' ' + x.v + (x.u ? ' ' + x.u : '')).trim(); });
    return l.length ? (l.join(', ') + ((t.marked || []).length > 3 ? ' and ' + ((t.marked || []).length - 3) + ' more' : '')).slice(0, 200) : '';
  }
  function marksText(t) {
    if (t.kind === 'report') return 'A written report is on file';
    var m = t.marks, p = [];
    if (m.high) p.push(m.high + ' High'); if (m.low) p.push(m.low + ' Low'); if (m.abnormal) p.push(m.abnormal + ' Flagged'); if (m.normal) p.push(m.normal + ' In range');
    if (p.length && m.none) p.push(m.none + ' Unmarked');
    return p.length ? 'The report marks ' + p.join(', ') : 'The report printed no marks';
  }
  /* the line a test card shows once a file is in */
  function cardLine(t) {
    var r = recency(t.date);
    return 'From your lab file: ' + fmt(t.date) + (r ? ' (' + r.toLowerCase() + ')' : '') + '. ' + marksText(t) + '.';
  }
  function compact(t) { return { test: t.test, kind: t.kind, date: t.date, n: t.n, marks: t.marks, marked: t.marked.slice(0, 5) }; }

  /* apply the chosen tests to the state. Returns the list of tests set. */
  function apply(state, data, chosen) {
    state.diagnostics = state.diagnostics || {};
    var answers = state.diagnostics.answers = state.diagnostics.answers || {}, set = [];
    data.tests.forEach(function (t) {
      if (chosen.indexOf(t.test) < 0) return;
      var r = recency(t.date);
      answers[t.test] = { decision: 'done', done: true, recency: r, resultStatus: result(t), resultNote: note(t) || null, skipReason: null };
      set.push(t.test);
    });
    var prev = (state.labs && state.labs.tests) || [], keep = prev.filter(function (p) { return !data.tests.some(function (t) { return t.test === p.test; }); });
    state.labs = { schema: SCHEMA, made: data.made, from: data.from, imported: todayIso(), tests: keep.concat(data.tests.map(compact)), applied: (state.labs && state.labs.applied || []).filter(function (n) { return set.indexOf(n) < 0; }).concat(set) };
    return set;
  }
  function remove(state) {
    var ap = (state.labs && state.labs.applied) || [], a = state.diagnostics && state.diagnostics.answers;
    if (a) ap.forEach(function (n) { delete a[n]; });
    delete state.labs;
  }

  /* the dialog */
  function open(opts) {
    var state = opts.state, diag = opts.diag || [], names = diag.map(function (d) { return d.test; });
    var prevFocus = document.activeElement, data = null;
    var wrap = document.createElement('div'); wrap.className = 'kli-back'; wrap.id = 'kylt-dialog';
    wrap.innerHTML = '<div class="kli" role="dialog" aria-modal="true" aria-labelledby="kli-h"><h2 id="kli-h">Bring in my lab results</h2>' +
      '<p class="kli-p">Pick the file KYLT saved with <strong>Share with KYH (JSON)</strong>. It is read here on your device and not uploaded. You will see what it sets before anything changes.</p>' +
      '<label class="btn secondary kli-pick" for="kli-file">Choose the file</label><input type="file" id="kli-file" accept=".json,application/json" class="kli-file">' +
      '<div id="kli-body" aria-live="polite"></div><div class="kli-foot"><button type="button" class="btn secondary" id="kli-close">Close</button>' +
      (state.labs ? '<button type="button" class="btn secondary" id="kli-remove">Remove lab results</button>' : '') + '<button type="button" class="btn" id="kli-apply" hidden>Apply</button></div></div>';
    document.body.appendChild(wrap);
    var body = wrap.querySelector('#kli-body'), applyBtn = wrap.querySelector('#kli-apply');
    function close() { wrap.remove(); document.removeEventListener('keydown', onKey); if (prevFocus && prevFocus.focus) prevFocus.focus(); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    wrap.querySelector('#kli-close').onclick = close;
    var rm = wrap.querySelector('#kli-remove');
    if (rm) rm.onclick = function () { if (!confirm('Remove the lab results? The tests set from them go back to unanswered.')) return; remove(state); opts.save(state); close(); opts.done(); };
    function show(d) {
      var mine = d.tests.filter(function (t) { return names.indexOf(t.test) >= 0; }), other = d.tests.length - mine.length, cur = (state.diagnostics && state.diagnostics.answers) || {};
      if (!mine.length) { body.innerHTML = '<p class="kli-err">None of the tests in this file are in the KYH list.</p>'; applyBtn.hidden = true; return; }
      body.innerHTML = '<p class="kli-p">' + mine.length + ' test' + (mine.length === 1 ? '' : 's') + ' found' + (d.made ? ' (file made ' + esc(fmt(d.made)) + ')' : '') + '. Ticked tests are set to <em>Already done</em> with the date below. Untick any you do not want.</p>' +
        '<div class="kli-list" role="table"><div class="kli-r kli-h" role="row"><span></span><span>Test</span><span>Done</span><span>Report marks</span><span>Now</span></div>' + mine.map(function (t, i) {
          var c = cur[t.test], now = c ? ({ done: 'Already done', keep: 'Keep it', later: 'Decide later', skip: 'Not for me' }[c.decision] || '') : '', on = !(c && c.decision === 'skip'), r = recency(t.date);
          return '<label class="kli-r" role="row"><input type="checkbox" data-t="' + esc(t.test) + '"' + (on ? ' checked' : '') + '><span><strong>' + esc(t.test) + '</strong></span><span>' + esc(fmt(t.date)) + '<small>' + esc(r || 'date not usable') + '</small></span><span>' + esc(marksText(t)) + '<small>' + esc(note(t)) + '</small></span><span>' + esc(now || 'not answered') + (c && c.decision === 'skip' ? '<small>left as it is</small>' : '') + '</span></label>';
        }).join('') + '</div>' + (other ? '<p class="kli-p kli-fine">' + other + ' more in the file ' + (other === 1 ? 'is' : 'are') + ' not in the KYH list and ' + (other === 1 ? 'is' : 'are') + ' ignored.</p>' : '') +
        '<p class="kli-p kli-fine">KYH sets "Flagged" only where the report marked a value, and "Within range" only where every analyte in the test has an In range mark. A test with no marks or only some marked gets no result status.</p>';
      applyBtn.hidden = false;
      applyBtn.onclick = function () {
        var chosen = [].slice.call(body.querySelectorAll('input[data-t]:checked')).map(function (c) { return c.getAttribute('data-t'); });
        if (!chosen.length) { body.insertAdjacentHTML('beforeend', '<p class="kli-err">Tick at least one test.</p>'); return; }
        apply(state, d, chosen); opts.save(state); close(); opts.done(chosen.length);
      };
    }
    wrap.querySelector('#kli-file').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      body.innerHTML = ''; applyBtn.hidden = true;
      if (f.size > MAX_BYTES) { body.innerHTML = '<p class="kli-err">This file is too large to be a KYLT summary.</p>'; return; }
      var rd = new FileReader();
      rd.onload = function () { var p = parse(String(rd.result)); if (!p.ok) { body.innerHTML = '<p class="kli-err">' + esc(p.error) + '</p>'; return; } data = p.data; show(data); };
      rd.onerror = function () { body.innerHTML = '<p class="kli-err">The file could not be read.</p>'; };
      rd.readAsText(f);
    });
    var fb = wrap.querySelector('#kli-file'); setTimeout(function () { wrap.querySelector('.kli-pick').focus(); }, 0);
  }
  root.KyltImport = { parse: parse, recency: recency, result: result, note: note, apply: apply, remove: remove, open: open, cardLine: cardLine, fmt: fmt, SCHEMA: SCHEMA };
})(window);
