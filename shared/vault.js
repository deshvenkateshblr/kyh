/* KYH Save and Open: your answers in one small file you keep (.kyh), the same idea as KYF's Save Data and Open.
   - Save: one tap downloads the file. Nothing is asked first and nothing nags while you work.
   - The saving and picking itself is the shared engine, shared/vivid-vault.js (from the `common` repo).
   - Open: pick a .kyh file and your answers come back, on any device or after the tab was closed.
   The file holds what you entered (profile, symptoms, routine, diet) plus any Doctor Brief notes, as plain JSON.
   It stays on your device: nothing is sent anywhere. Keep it private, it is your health information. */
(function () {
  'use strict';
  var STATE_KEY = 'chart_state_v1', HISTORY_KEY = 'kyh_brief_history_v1', NOTE_KEY = 'kyh_opened_note';
  var FILE_TYPE = 'kyh-vault', EXT = '.kyh';

  function readStore(key) {
    try { return sessionStorage.getItem(key); } catch (e) { return null; }
  }
  function currentState() {
    try { var s = JSON.parse(readStore(STATE_KEY) || 'null'); return s && typeof s === 'object' && !Array.isArray(s) ? s : null; } catch (e) { return null; }
  }
  function hasAnswers(s) { return !!(s && Object.keys(s).some(function (k) { var v = s[k]; return v && (typeof v !== 'object' || Object.keys(v).length); })); }

  function note(html, withOpen) {
    var old = document.getElementById('kyh-vault-note'); if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'kyh-vault-note'; el.setAttribute('role', 'status');
    el.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(48px + env(safe-area-inset-bottom));z-index:9999;max-width:520px;margin:0 auto;padding:12px 16px;border-radius:12px;background:#1b2a2a;color:#fff;font:600 13.5px/1.45 system-ui,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.3)';
    var saved = /\u2713 (Saved|Sent)/.test(html.replace('&#10003;', '\u2713'));
    var linkCss = 'margin-left:6px;background:none;border:0;color:#9ee0d3;font:700 13.5px system-ui;text-decoration:underline;padding:6px 2px;cursor:pointer';
    el.innerHTML = html;
    function link(id, text, act) {
      var a = document.createElement('button'); a.type = 'button'; a.id = id; a.textContent = text; a.style.cssText = linkCss;
      a.onclick = function () { el.remove(); act(); };
      el.appendChild(a);
    }
    if (withOpen && !saved) link('kyh-vault-open2', 'Open a file', pick);
    if (withOpen && saved) link('kyh-vault-rename', 'Change name', function () { engine.saveUnderNewName(); });
    if (withOpen && saved && engine.canSendElsewhere()) link('kyh-vault-send', 'Send it elsewhere', function () { engine.sendElsewhere(); });
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 8000);
  }
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var isPhone = function () { return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent); };

  function buildFile() {
    var state = currentState();
    var history = null; try { history = readStore(HISTORY_KEY); } catch (e) { /* none */ }
    return { app: 'Know Your Health', fileType: FILE_TYPE, version: '1.0.0', savedAt: new Date().toISOString(), data: { state: state || {}, briefHistory: history || null } };
  }

  var opened = '';   // name of the file being opened
  var engine = new window.VividVault({
    appName: 'Know Your Health', appSlug: 'kyh', fileExtension: EXT, fileType: FILE_TYPE, version: '1.0.0', defaultBaseName: 'kyh',
    keepUnknown: false,   // health answers stay in this tab only
    askName: true,        // first Save asks for a name; later ones reuse it
    onEvent: function (n) { if (window.KYH_COUNT) window.KYH_COUNT(n); },
    onError: function (e) { note(esc(e.message || e)); },
    showToast: function (msg) { note(esc(msg), true); },
    normalizePayload: function (r) {
      var state = window.sanitizeIncomingState(r.state);
      if (!hasAnswers(state)) throw new Error('That file has no answers in it, so nothing was changed.');
      var h = typeof r.history === 'string' && r.history.length < 200000 ? r.history : null;
      return { data: { state: state, briefHistory: h } };
    },
    beforeImport: function (payload, name) {
      if (hasAnswers(currentState()) && !confirm('Open this file? It replaces the answers in this browser now. (Save first if you want to keep them.)')) return false;
      opened = name;
    }
  });
  engine.registerSection('state', {
    read: function () { return currentState() || {}; },
    write: function (v) { window.persistState(v); }
  });
  engine.registerSection('briefHistory', {
    read: function () { return readStore(HISTORY_KEY) || null; },
    write: function (v) { try { if (v) sessionStorage.setItem(HISTORY_KEY, v); } catch (e) { /* ignore */ } }
  });
  engine.registerPageHook({
    pageName: 'kyh',
    onAfterOpen: function () {
      try { sessionStorage.setItem(NOTE_KEY, opened || 'file'); } catch (e) { /* ignore */ }
      var onHome = /(^|\/)(index\.html)?$/.test(location.pathname);
      setTimeout(function () { if (onHome) location.href = 'profile.html'; else location.reload(); }, 0);
    }
  });

  function save() {
    if (!hasAnswers(currentState())) { note('Nothing to save yet. Fill in a step first, then save.', true); return Promise.resolve(null); }
    return engine.save();
  }

  /* utils.js (sanitizeIncomingState, persistState) is on every step page; the home page does not load it, so fetch it on demand. */
  function withUtils() {
    if (typeof window.sanitizeIncomingState === 'function') return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      var me = document.querySelector('script[src*="shared/vault.js"]');
      s.src = (me ? me.getAttribute('src').replace(/vault\.js/, 'utils.js') : 'shared/utils.js');
      s.onload = resolve; s.onerror = function () { reject(new Error('could not load')); };
      document.head.appendChild(s);
    });
  }

  function parse(text) {
    var j; try { j = JSON.parse(text); } catch (e) { return { error: 'That file could not be read. Is it a KYH file (.kyh)?' }; }
    if (j && j.fileType === FILE_TYPE && j.data && typeof j.data.state === 'object' && j.data.state && !Array.isArray(j.data.state)) return { state: j.data.state, history: j.data.briefHistory };
    return { error: 'This is not a KYH file. Pick a file that was saved from KYH (it ends in .kyh).' };
  }

  async function openFile(file) {
    var parsed;
    try {
      parsed = parse(await file.text());
      if (parsed.error) return note(esc(parsed.error));
      await withUtils();
    } catch (e) { return note('Could not open that file: ' + esc(e.message || e)); }
    try { await engine.openFile({ name: file.name, text: function () { return Promise.resolve(JSON.stringify(parsed)); } }); }
    catch (e) { /* already shown by onError */ }
  }

  function pick() {
    var inp = document.getElementById('kyh-vault-file');
    if (!inp) {
      inp = document.createElement('input');
      inp.type = 'file'; inp.id = 'kyh-vault-file'; inp.hidden = true;
      // Computers show only .kyh files. Phones get no filter: iPhone greys out files with an unknown extension, which would make the saved file impossible to pick.
      if (!/iPhone|iPad|iPod|Android/i.test(navigator.userAgent) && !(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) inp.accept = '.kyh';
      inp.addEventListener('change', function () { var f = inp.files && inp.files[0]; if (f) openFile(f); inp.value = ''; });
      document.body.appendChild(inp);
    }
    inp.click();
  }

  var CSS = '.masthead{position:relative}.kyh-vault{position:absolute;top:50%;transform:translateY(-50%);right:clamp(16px,4vw,48px);display:flex;gap:14px;margin:0;font:600 12px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase}' +
    '.kyh-vault button,.nav-links button[data-kyh]{background:none;border:0;padding:8px 2px;min-height:36px;font:inherit;letter-spacing:inherit;text-transform:inherit;color:inherit;cursor:pointer}' +
    '.kyh-vault button:hover,.nav-links button[data-kyh]:hover{color:#1f7a6c;text-decoration:underline}' +
    '@media(min-width:769px){.masthead{padding-right:calc(clamp(16px,4vw,48px) + 118px)}}' +
    '@media(max-width:768px){.kyh-vault{top:12px;transform:none;right:10px;gap:10px}}';
  function wire(root) {
    root.querySelectorAll('[data-kyh="save"]').forEach(function (b) { if (!b.dataset.bound) { b.dataset.bound = '1'; b.addEventListener('click', save); } });
    root.querySelectorAll('[data-kyh="open"]').forEach(function (b) { if (!b.dataset.bound) { b.dataset.bound = '1'; b.addEventListener('click', pick); } });
  }
  function mount() {
    if (!document.getElementById('kyh-vault-css')) { var st = document.createElement('style'); st.id = 'kyh-vault-css'; st.textContent = CSS; document.head.appendChild(st); }
    var bar = document.querySelector('.masthead');
    if (bar && !bar.querySelector('.kyh-vault')) {
      var d = document.createElement('div'); d.className = 'kyh-vault';
      d.innerHTML = '<button type="button" data-kyh="open" title="Open a saved .kyh file">Open</button><button type="button" data-kyh="save" title="Save your answers to a .kyh file">Save</button>';
      bar.appendChild(d);
    }
    var nav = document.querySelector('.nav-links');
    if (nav && !nav.querySelector('[data-kyh]')) {
      var start = nav.querySelector('.btn');
      ['open', 'save'].forEach(function (k) {
        var b = document.createElement('button'); b.type = 'button'; b.dataset.kyh = k; b.textContent = k === 'open' ? 'Open' : 'Save'; b.title = k === 'open' ? 'Open a saved .kyh file' : 'Save your answers to a .kyh file';
        nav.insertBefore(b, start);
      });
    }
    wire(document);
    try { var n = sessionStorage.getItem(NOTE_KEY); if (n) { sessionStorage.removeItem(NOTE_KEY); note('✓ Opened <strong>' + esc(n) + '</strong>. Your answers are back.'); } } catch (e) { /* ignore */ }
  }
  window.KYHVault = { save: save, openFile: openFile, pick: pick, mount: mount, parse: parse, engine: engine };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
