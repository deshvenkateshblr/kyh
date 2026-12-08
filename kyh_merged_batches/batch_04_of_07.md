## File: `routine.html`

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <meta name="description" content="Describe a typical day: sleep, work and movement. KYH estimates your daily energy use, then shortlists exercises matched to you. Stays in your browser.">
      <title>Your daily routine — KYH</title>
     <link rel="stylesheet" href="shared/styles.css?v=20261202-143b60e">
<style>
.dt-grid { display:grid; gap:10px; grid-template-columns:1fr; }
.dt-card { text-align:left; background:#fff; border:1px solid var(--line); padding:14px 16px; cursor:pointer; font:inherit; display:flex; flex-direction:column; gap:4px; }
.dt-card .dt-title { font-weight:700; font-size:15.5px; color:var(--ink, #1f2a24); }
.dt-card .dt-eg { font-size:13.5px; color:var(--muted); line-height:1.45; }
.dt-card.selected { background:var(--ink, #1f2a24); border-color:var(--ink, #1f2a24); }
.dt-card.selected .dt-title, .dt-card.selected .dt-eg { color:#fff; }
.dt-card:focus-visible { outline:2px solid var(--teal); outline-offset:2px; }
@media (min-width:640px) { .dt-grid { grid-template-columns:1fr 1fr; } }
</style>
<!-- share:start -->
<meta name="robots" content="noindex, follow">
<link rel="icon" href="shared/assets/kyh_logo_final.png?v=20261202-143b60e">
<meta name="theme-color" content="#1f7a6d">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_IN">
<meta property="og:site_name" content="KYH — Know Your Health">
<meta property="og:title" content="Your daily routine — KYH">
<meta property="og:description" content="Describe a typical day: sleep, work and movement. KYH estimates your daily energy use, then shortlists exercises matched to you. Stays in your browser.">
<meta property="og:url" content="https://vividnova.com/kyh/routine.html">
<meta property="og:image" content="https://vividnova.com/kyh/shared/assets/og-image.png?v=20261202-143b60e">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="KYH — Know Your Health">
<meta name="twitter:card" content="summary_large_image">
<!-- share:end -->
</head>
  <body>

    <header class="masthead" id="app-header"></header>

    <main id="main-content">
      <div class="empty-state">Loading your profile&hellip;</div>
    </main>

    <footer id="app-footer"></footer>

    <script src="shared/data.activities.js?v=20261202-143b60e"></script>
    <script src="shared/data.exercises.js?v=20261202-143b60e"></script>
    <script src="shared/utils.js?v=20261202-143b60e"></script>
    <script src="shared/movement-plan.js?v=20261202-143b60e"></script>
<script src="shared/vault.js?v=20261202-143b60e"></script>
    <script>
      const state = loadState();
      const profile = state.profile;
      const main = document.getElementById('main-content');
      renderHeader('routine', 'KYH-Daily Routine');
      renderFooter();

      const weightKg = Number(profile && profile.weightKg) || 70;
      const defOf = id => window.ACTIVITIES.find(a => a.id === id);
      const catIds = c => window.ACTIVITIES.filter(a => a.category === c).map(a => a.id);

      /* Each question groups activities of a similar kind and effort. "daily" sections ask
         how long a day; "weekly" sections ask days a week and how long each time. */
      const WORK_IDS = ['act_015', 'act_027', 'act_028', 'act_023'];
      const LABEL = { act_015: 'Desk, computer or study', act_027: 'On my feet: teaching, retail, nursing, kitchen', act_028: 'Physical work: construction, farming, delivery', act_023: 'Looking after children or family', act_013: 'Bus, train or passenger', act_014: 'Driving', act_022: 'Standing (at a desk or on the move)', act_012: 'Watching TV or lying down', act_017: 'Sitting and relaxing', act_501: 'Wheelchair (manual)' };
      const SECTIONS = [
        { key: 'main',   title: 'Your work and daytime', q: 'What takes up your day? Choose all that apply.', mode: 'daily', ids: WORK_IDS },
        { key: 'home',   title: 'At home and free time', q: 'Which of these do you do on most days?', mode: 'daily', ids: ['act_002', 'act_016', 'act_004', 'act_005', 'act_012', 'act_017', 'act_018', 'act_212'] },
        { key: 'travel', title: 'Getting around', q: 'Do you spend time travelling on a normal day?', hint: 'If you walk to work or school, add it under Walking below.', mode: 'daily', ids: ['act_014', 'act_013'] },
        { key: 'walk',   title: 'Walking and moving about', q: 'Do you walk or stay on your feet outside work?', mode: 'daily', ids: ['act_101', 'act_102', 'act_103', 'act_025', 'act_026', 'act_022', 'act_501'] },
        { key: 'mind',   title: 'Mind and body', q: 'Do you practise any of these on most days?', mode: 'daily', ids: ['act_211', 'act_203', 'act_208', 'act_210', 'act_209'] },
        { key: 'gym',    title: 'Gym and fitness', q: 'Do you do any of these?', mode: 'weekly', ids: catIds('Gym & Vigorous') },
        { key: 'sport',  title: 'Sports', q: 'Do you play any of these?', mode: 'weekly', ids: catIds('Sports & Agility'),
          }
      ];
      const SEC_OF = {}; SECTIONS.forEach(s => s.ids.forEach(id => SEC_OF[id] = s));

      const DAILY_OPTS = [[15,'15 min'],[30,'30 min'],[45,'45 min'],[60,'1 h'],[90,'1.5 h'],[120,'2 h'],[180,'3 h']];
      const WORK_OPTS  = [[120,'2 h'],[240,'4 h'],[360,'6 h'],[480,'8 h'],[600,'10 h'],[720,'12 h']];
      const CARE_OPTS  = [[60,'1 h'],[120,'2 h'],[180,'3 h'],[240,'4 h'],[360,'6 h'],[480,'8 h']];
      const WORK_DEFAULT = { act_015: 1, act_027: 1, act_028: 1, act_023: 1 };   // marks work-style activities (longer hour choices); no default hours
      const EACH_OPTS  = [[15,'15 min'],[30,'30 min'],[45,'45 min'],[60,'1 h'],[90,'1.5 h'],[120,'2 h']];
      const DAYS_OPTS  = [1,2,3,4,5,6,7].map(n => [n, String(n)]);
      const SLEEP_OPTS = [4,5,6,7,8,9,10];

      // Nothing is pre-filled: only what the person chooses.
      let sleepH = null;
      let items = [];            // { id, freq, mins (per day or per session), perWeek? }
      let habits = {};
      let mode = 'simple';       // 'simple' (day type) or 'detailed' (hour by hour)
      let dayType = null, exDays = null;

      const nameOf = id => LABEL[id] || (defOf(id) || {}).name || id;
      const find = id => items.find(a => a.id === id);
      const minsOf = a => Number(a.mins) || 0;
      const hhmm = m => ({ hours: Math.floor(m / 60), mins: Math.round(m % 60) });

      function restore() {
        const r = state.routine;
        habits = (r && r.habits) || {};
        if (r && r.dayType) { dayType = r.dayType; exDays = r.exerciseDays || null; }
        // Someone who built their day hour by hour keeps that view, so nothing they entered is hidden.
        if (r && r.mode === 'detailed' || (r && !r.dayType && Array.isArray(r.activities) && r.activities.length && r.activitiesConfirmed !== false)) mode = 'detailed';
        // A pre-filled placeholder week from an earlier version is not the person's data.
        if (!r || !Array.isArray(r.activities) || r.activitiesConfirmed === false) return;
        r.activities.forEach(a => {
          if (!defOf(a.id)) return;
          const m = (Number(a.hours) || 0) * 60 + (Number(a.mins) || 0);
          if (a.id === 'act_011') { sleepH = m / 60 || null; return; }
          const sec = SEC_OF[a.id];
          if (!sec) return;
          if (sec.mode === 'weekly') items.push({ id: a.id, freq: 'weekly', mins: m || null, perWeek: a.freq === 'weekly' ? (Number(a.perWeek) || null) : 7 });
          else items.push({ id: a.id, freq: 'daily', mins: m || null });
        });
      }

      function ledger() {
        const daily = items.filter(a => a.freq === 'daily');
        const acts = [];
        if (sleepH) acts.push({ id: 'act_011', freq: 'daily', hours: Math.floor(sleepH), mins: 0 });
        daily.filter(a => a.mins > 0).forEach(a => acts.push(Object.assign({ id: a.id, freq: 'daily' }, hhmm(a.mins))));
        const logged = (sleepH || 0) + daily.reduce((s, a) => s + (a.mins || 0) / 60, 0);
        return { logged, rest: Math.max(0, 24 - logged), acts, burn: acts.length ? estimateTdeeFromActivities(acts, weightKg, undefined, profile) : 0 };
      }

      function readHabits() {
        const num = id => { const el = document.getElementById(id); const v = el ? parseFloat(el.value) : NaN; return isNaN(v) ? null : v; };
        const pm = document.getElementById('hab-post-meal');
        return pm ? { steps: num('hab-steps'), sun: num('hab-sun'), dinner: num('hab-dinner'), postMealWalk: pm.checked === true } : habits;
      }

      function buildRoutine() {
        if (mode === 'simple') {
          const q = estimateTdeeFromDayType(dayType, exDays, profile);
          return Object.assign({}, state.routine || {}, {
            mode: 'simple', dayType, exerciseDays: exDays,
            activities: [], activitiesConfirmed: true,
            estimatedCalories: q ? q.kcal : 0, estimatedRange: q ? [q.low, q.high] : null,
            unloggedHours: null, habits: readHabits()
          });
        }
        const L = ledger();
        const weekly = items.filter(a => a.freq === 'weekly' && a.mins > 0 && a.perWeek).map(a => Object.assign({ id: a.id, freq: 'weekly', perWeek: a.perWeek }, hhmm(a.mins)));
        return Object.assign({}, state.routine || {}, {
          mode: 'detailed', dayType: null, exerciseDays: null, estimatedRange: null,
          activities: L.acts.concat(weekly), activitiesConfirmed: true,
          estimatedCalories: L.burn, unloggedHours: Math.round(L.rest * 4) / 4, habits: readHabits()
        });
      }

      /* ---------- markup, all from the app's own classes ---------- */
      function radios(name, label, opts, cur) {
        return `<div class="rt-q"><span class="intake-label" style="margin:0;" id="${name}-l">${esc(label)}</span>
          <div class="radio-pair" role="radiogroup" aria-labelledby="${name}-l">${opts.map(([v, t]) =>
            `<input type="radio" name="${name}" id="${name}-${v}" value="${v}"${Number(cur) === Number(v) ? ' checked' : ''}><label for="${name}-${v}">${esc(t)}</label>`).join('')}</div></div>`;
      }
      function chip(id, label, on, kind) {
        return `<button type="button" class="browse-chip${on ? ' selected' : ''}" data-kind="${kind}" data-id="${esc(id)}" aria-pressed="${on}">${esc(label)}</button>`;
      }
      function detailCard(a, sec) {
        const d = defOf(a.id), mk = a.id.replace(/\W/g, '');
        const need = t => `<div class="symptom" style="color:var(--amber-text);">${t}</div>`;
        if (sec && sec.mode === 'weekly') return `<div class="test-card" data-need="${a.perWeek && a.mins ? '' : '1'}"><div class="name">${esc(nameOf(a.id))}</div><div class="symptom">${d.met.toFixed(1)} METs</div>
          ${a.perWeek && a.mins ? '' : need('Choose days a week and how long each time.')}
          ${radios('pw-' + mk, 'Days a week', DAYS_OPTS, a.perWeek)}${radios('ln-' + mk, 'Each time', EACH_OPTS, a.mins)}</div>`;
        const opts = a.id === 'act_023' ? CARE_OPTS : WORK_DEFAULT[a.id] ? WORK_OPTS : DAILY_OPTS;
        return `<div class="test-card" data-need="${a.mins ? '' : '1'}"><div class="name">${esc(nameOf(a.id))}</div><div class="symptom">${d.met.toFixed(1)} METs</div>
          ${a.mins ? '' : need('Choose how long. It is not counted until you do.')}
          ${radios('hd-' + mk, WORK_DEFAULT[a.id] ? 'Hours a day' : 'How long a day?', opts, a.mins)}</div>`;
      }

      function renderSections(focusSel) {
        const sleep = `<div class="cat-title">Sleep</div>
          <p class="lede" style="font-size:15px;margin-bottom:12px;">How many hours do you usually sleep?</p>
          <div class="browse-grid" role="group" aria-label="Hours of sleep">${SLEEP_OPTS.map(h => chip('sleep-' + h, h + ' h', sleepH === h, 'sleep')).join('')}</div>`;
        const secs = SECTIONS.map(sec => `<div class="cat-title">${esc(sec.title)}</div>
          <p class="lede" style="font-size:15px;margin-bottom:12px;">${esc(sec.q)}</p>
          ${sec.hint ? `<p class="rt-hint" style="margin-top:-6px;margin-bottom:12px;">${esc(sec.hint)}</p>` : ''}
          <div class="browse-grid" role="group" aria-label="${esc(sec.title)}">${sec.ids.map(id => chip(id, nameOf(id), !!find(id), 'act')).join('')}</div>
          ${items.filter(a => SEC_OF[a.id] === sec).map(a => detailCard(a, sec)).join('')}
          ${sec.mode === 'weekly' && items.some(a => SEC_OF[a.id] === sec) ? `<p class="rt-hint">These are counted per week and shown to your doctor. They are not included in the daily hours or energy figure.</p>` : ''}`).join('');
        document.getElementById('rt-secs').innerHTML = sleep + secs;
        if (focusSel) { const el = document.querySelector(focusSel); if (el) el.focus(); }
        updateSummary();
      }


      /* Weekly practice is listed separately: it is not part of the 24-hour day. */
      function weeklyHtml() {
        const w = items.filter(a => a.freq === 'weekly' && a.mins > 0 && a.perWeek);
        if (!w.length) return '';
        const hrs = w.reduce((t, a) => t + a.perWeek * a.mins / 60, 0);
        let weekKcal = 0, priced = 0;
        const parts = w.map(a => {
          const b = weeklyActivityBurn({ id: a.id, perWeek: a.perWeek, mins: a.mins }, profile);
          if (b) { weekKcal += b.week; priced++; }
          return esc(nameOf(a.id)) + ' ' + a.perWeek + ' \u00d7 ' + (a.mins >= 60 ? (a.mins / 60) + ' h' : a.mins + ' min') + (b ? ' (about ' + approxKcal(b.session).toLocaleString() + ' kcal each time)' : '');
        });
        const total = priced === w.length && priced > 0 ? ` Together about ${approxKcal(weekKcal).toLocaleString()} kcal a week.` : '';
        return `<p style="margin:10px 0 0 0;">Not in the daily total: ${parts.join(', ')} a week (${hrs.toFixed(1)} h a week).${total} These are rough figures that show how active your week is; your doctor sees them alongside your day.</p>`;
      }

      /* Hours and kcal per part of the day, priced the same way as the total. */
      function nudgeHtml(L) {
        const rest = restingKcalPerDay(profile);
        const kcalOf = (met, h) => rest > 0 ? rest / 24 * met * h : met * weightKg * h * MET_KCAL_FACTOR;
        const groups = [['Sleep', null], ['Work and daytime', 'main'], ['At home and free time', 'home'], ['Getting around', 'travel'], ['Walking and moving about', 'walk'], ['Mind and body', 'mind']];
        const rows = groups.map(([label, key]) => {
          let h = 0, k = 0;
          if (key === null) { h = sleepH || 0; k = kcalOf(0.9, h); }
          else items.filter(a => a.freq === 'daily' && SEC_OF[a.id] && SEC_OF[a.id].key === key).forEach(a => { const hh = a.mins / 60; h += hh; k += kcalOf(defOf(a.id).met, hh); });
          return { label, h, k: Math.round(k) };
        }).filter(r => r.h > 0);
        if (L.rest > 0.05) rows.push({ label: 'Not described (light activity)', h: L.rest, k: L.burn - rows.reduce((t, r) => t + r.k, 0) });
        const fix = v => v.toFixed(1);
        return `<span>You have described <strong>${fix(L.logged)} of 24 hours</strong>, which gives an estimated <strong>${L.burn.toLocaleString()} kcal</strong> a day. Take a moment to check whether you would like to adjust any hours so they describe your typical day.</span>
          <table class="rt-table"><thead><tr><th scope="col">Part of your day</th><th scope="col">Hours</th><th scope="col">kcal</th></tr></thead><tbody>
          ${rows.map(r => `<tr><td>${esc(r.label)}</td><td>${fix(r.h)}</td><td>${r.k.toLocaleString()}</td></tr>`).join('')}
          <tr class="tot"><td>Total</td><td>${fix(Math.min(24, L.logged + L.rest))}</td><td>${L.burn.toLocaleString()}</td></tr></tbody></table>${weeklyHtml()}`;
      }

      function updateSummary() {
        const L = ledger(), over = L.logged > 24.1;
        document.getElementById('rt-sum').innerHTML = `
          <div class="stat-card hero"><div class="k">Est. Daily Energy Use</div><div class="v">~${L.burn.toLocaleString()}</div><div class="u">kcal / day</div></div>
          <div class="stat-card"><div class="k">Hours Described</div><div class="v"${over ? ' style="color:var(--rose)"' : ''}>${L.logged.toFixed(1)}</div><div class="u">out of 24 hrs</div></div>`;
        const nd = document.getElementById('rt-nudge');
        if (nd) nd.innerHTML = L.logged > 0 ? nudgeHtml(L) : '';
        document.getElementById('rt-over').textContent = over ? `That adds up to more than 24 hours. Shorten something so the day fits.` : '';
        const tm = document.getElementById('time-msg'); if (tm && !over) tm.textContent = '';
      }

      function onChip(btn) {
        const kind = btn.dataset.kind, id = btn.dataset.id;
        if (kind === 'sleep') sleepH = sleepH === Number(id.slice(6)) ? null : Number(id.slice(6));
        else {
          const i = items.findIndex(a => a.id === id);
          if (i >= 0) items.splice(i, 1);
          else items.push(SEC_OF[id].mode === 'weekly' ? { id, freq: 'weekly', mins: null, perWeek: null } : { id, freq: 'daily', mins: null });
        }
        renderSections('[data-kind="' + kind + '"][data-id="' + CSS.escape(id) + '"]');
      }

      function onRadio(inp) {
        const m = inp.name.match(/^(pw|ln|hd)-(.+)$/); if (!m) return;
        const a = items.find(x => x.id.replace(/\W/g, '') === m[2]); if (!a) return;
        if (m[1] === 'pw') a.perWeek = Number(inp.value); else a.mins = Number(inp.value);
        renderSections('#' + CSS.escape(inp.id));
      }

      /* ---------- the quick view: two questions, one number ---------- */
      function quickHtml() {
        const dayCards = DAY_TYPES.map(d => `<button type="button" class="dt-card${dayType === d.key ? ' selected' : ''}" data-day="${d.key}" aria-pressed="${dayType === d.key}">
            <span class="dt-title">${esc(d.title)}</span><span class="dt-eg">${esc(d.eg)}</span></button>`).join('');
        const exOpts = EXERCISE_LEVELS.map(e => `<input type="radio" name="ex-days" id="ex-${e.key}" value="${e.key}"${exDays === e.key ? ' checked' : ''}><label for="ex-${e.key}">${esc(e.title)}</label>`).join('');
        return `<div class="cat-title">Your usual day</div>
          <p class="lede" style="font-size:15px;margin-bottom:12px;">Which sounds most like it?</p>
          <div class="dt-grid" role="group" aria-label="Your usual day">${dayCards}</div>
          <div class="cat-title">Exercise</div>
          <p class="lede" style="font-size:15px;margin-bottom:4px;">Do you exercise on purpose?</p>
          <p class="rt-hint" style="margin-top:0;">A walk, gym, sport or yoga that makes you breathe a little harder, for 20 minutes or more.</p>
          <div class="rt-q"><div class="radio-pair" role="radiogroup" aria-label="Days a week you exercise">${exOpts}</div></div>
          <div class="note-block teal" id="qk-result" style="margin-top:22px;" aria-live="polite"></div>`;
      }
      function paintQuick() {
        const box = document.getElementById('qk-result'); if (!box) return;
        const q = estimateTdeeFromDayType(dayType, exDays, profile);
        if (!q) {
          box.innerHTML = dayType ? 'Choose how often you exercise to see your estimate.' : 'Choose your usual day to see your estimate.';
          return;
        }
        box.innerHTML = `<span class="k">Est. daily energy use</span>
          <div style="font-size:26px;font-weight:700;margin:4px 0 2px;">About ${approxKcal(q.kcal).toLocaleString()} kcal a day</div>
          <div style="font-size:14.5px;">Likely between ${approxKcal(q.low).toLocaleString()} and ${approxKcal(q.high).toLocaleString()}.</div>
          <p class="rt-hint" style="margin:8px 0 0;">Your resting energy from age, sex, height and weight${q.bodyAssumed ? ` (using ${TYPICAL_BODY_TEXT}, because you have not added yours)` : ''}, scaled for your kind of day and exercise. It is an estimate, not a measurement.</p>`;
      }
      function setMode(m) {
        mode = m;
        const simple = m === 'simple';
        document.getElementById('rt-simple').hidden = !simple;
        document.getElementById('rt-detail').hidden = simple;
        document.getElementById('rt-lede').textContent = simple
          ? 'Two quick questions, and no hours to add up.'
          : 'Answer a few quick questions about a normal day. You do not need to add up to 24 hours: anything we do not ask about is counted as light time, like sitting, standing and moving about (about 1.5 METs).';
        document.getElementById('rt-switch').innerHTML = simple
          ? 'Want more detail? <a href="#" id="rt-switch-a">Build my day hour by hour &rarr;</a>'
          : '<a href="#" id="rt-switch-a">&larr; Use the quick version instead</a>';
        document.getElementById('rt-switch-a').addEventListener('click', e => { e.preventDefault(); setMode(simple ? 'detailed' : 'simple'); });
        if (simple) paintQuick(); else renderSections();
      }

      function init() {
        restore();
        main.innerHTML = `
          <div class="section-head"><h2>Your typical day</h2></div>
          <p class="lede" id="rt-lede"></p>
          ${bodySizeNoticeHtml(profile, 'routine.html')}
          <div id="rt-simple">${quickHtml()}</div>
          <div id="rt-detail" hidden>
            <div class="stat-strip" id="rt-sum"></div>
            <p class="rt-hint">Worked out from your age, height, weight and sex, scaled by how active each part of your day is. It is an estimate, not a measurement.</p>
            <p class="rt-hint" id="rt-over" style="color:var(--rose);" aria-live="polite"></p>
            <div id="rt-secs"></div>
            <div class="note-block teal" style="margin:20px 0;"><p id="rt-nudge" style="margin:0;" aria-live="polite"></p></div>
          </div>
          <p class="rt-hint" id="rt-switch" style="margin:18px 0 6px;"></p>

          <details class="rt-fine" id="rt-fine" style="margin:18px 0 28px;">
            <summary class="cat-title" style="cursor:pointer;margin:0;">Fine-tune (optional)</summary>
            <p class="lede" style="font-size:14px; margin:10px 0 16px;">Steps, daylight and meal timing affect recovery and glucose in ways an activity list does not capture. These sharpen your insights.</p>
            <div class="field-row" style="margin-bottom:18px;">
              <div class="field"><label class="intake-label" for="hab-steps">Steps per day</label>
                <input type="number" id="hab-steps" min="0" max="40000" step="500" placeholder="e.g. 6000"></div>
              <div class="field"><label class="intake-label" for="hab-sun">Daylight outdoors</label>
                <input type="number" id="hab-sun" min="0" max="300" step="5" placeholder="minutes / day"></div>
              <div class="field"><label class="intake-label" for="hab-dinner">Dinner &rarr; sleep gap</label>
                <input type="number" id="hab-dinner" min="0" max="8" step="0.5" placeholder="hours"></div>
            </div>
            <div class="check-field"><input type="checkbox" id="hab-post-meal"><label for="hab-post-meal">I usually walk 10+ minutes after my largest meal</label></div>
          </details>

          <div class="validation-msg alert-banner" id="time-msg" aria-live="polite"></div>
          <div class="page-footer-nav">
            <a href="#" id="back-btn" class="btn secondary">&larr; Back</a>
            <a href="#" id="skip-btn" class="btn secondary">Skip routine and exercises &rarr;</a>
            <button type="button" class="btn" id="continue-btn">Show my movement plan &darr;</button>
          </div>
          <div id="movement-plan" style="display:none;margin-top:48px;"></div>`;
        if (habits.steps != null) document.getElementById('hab-steps').value = habits.steps;
        if (habits.sun != null) document.getElementById('hab-sun').value = habits.sun;
        if (habits.dinner != null) document.getElementById('hab-dinner').value = habits.dinner;
        if (habits.postMealWalk) document.getElementById('hab-post-meal').checked = true;
        if (habits.steps != null || habits.sun != null || habits.dinner != null || habits.postMealWalk) document.getElementById('rt-fine').open = true;
        setMode(mode);
        document.getElementById('rt-simple').addEventListener('click', e => {
          const b = e.target.closest('.dt-card'); if (!b) return;
          dayType = b.dataset.day;
          document.querySelectorAll('.dt-card').forEach(x => { const on = x.dataset.day === dayType; x.classList.toggle('selected', on); x.setAttribute('aria-pressed', on); });
          clearMsg(); paintQuick();
        });
        document.getElementById('rt-simple').addEventListener('change', e => { if (e.target.name === 'ex-days') { exDays = e.target.value; clearMsg(); paintQuick(); } });

        // an old "please choose..." message goes away as soon as the person answers
        function clearMsg() { const m = document.getElementById('time-msg'); if (m) m.textContent = ''; }
        const secs = document.getElementById('rt-secs');
        secs.addEventListener('click', e => { const b = e.target.closest('.browse-chip'); if (b) { clearMsg(); onChip(b); } });
        secs.addEventListener('change', e => { if (e.target.type === 'radio') { clearMsg(); onRadio(e.target); } });
        document.getElementById('rt-fine').addEventListener('input', clearMsg);

        document.getElementById('back-btn').addEventListener('click', e => {
          e.preventDefault();
          goTo('diagnostics.html', Object.assign({}, state, { routine: buildRoutine() }));
        });
        document.getElementById('continue-btn').addEventListener('click', () => {
          const msg = document.getElementById('time-msg');
          const fail = (t, el) => { msg.style.color = 'var(--rose)'; msg.textContent = t; (el || msg).scrollIntoView({ block: 'center' }); if (el && el.focus) el.focus(); };
          const CHECKS = [['hab-steps', 'Steps per day', 0, 40000], ['hab-sun', 'Daylight outdoors', 0, 300], ['hab-dinner', 'Dinner to sleep gap', 0, 8]];
          for (const [id, label, min, max] of CHECKS) {
            const el = document.getElementById(id);
            if (!el || el.value === '') continue;
            const v = parseFloat(el.value);
            if (isNaN(v) || v < min || v > max) return fail(`${label} looks out of range. Please enter a value between ${min} and ${max}.`, el);
          }
          if (mode === 'simple') {
            if (!dayType) return fail('Please choose which sounds most like your usual day.', document.querySelector('.dt-card'));
            if (!exDays) return fail('Please choose how often you exercise on purpose.', document.querySelector('[name="ex-days"] + label'));
            msg.textContent = '';
            return showPlan(true);
          }
          if (sleepH == null) return fail('Please choose how long you usually sleep.', document.querySelector('[data-kind="sleep"]'));
          if (!items.length) return fail('Please add at least one thing you do on a normal day, such as work, cooking or a walk.', document.querySelector('#rt-secs .browse-chip:not([data-kind=sleep])'));
          const missing = items.filter(a => a.freq === 'weekly' ? !(a.perWeek && a.mins) : !a.mins);
          if (missing.length) return fail('Please choose how long for: ' + missing.map(a => nameOf(a.id)).join(', ') + '.', document.querySelector('[data-need="1"] input'));
          const L = ledger();
          if (L.logged > 24.1) return fail(`You have described ${L.logged.toFixed(1)} hours in a day. Please shorten something so it fits in 24.`);
          msg.textContent = '';
          showPlan(true);
        });
        document.getElementById('skip-btn').addEventListener('click', e => {
          e.preventDefault();
          goTo('diet.html', state);
        });
        // Deep link from the old Exercises page: #plan reopens the plan if the day was already confirmed.
        if (/(^|[#&])plan(&|$)/.test(location.hash) && state.routine && state.routine.activitiesConfirmed) showPlan(false);
      }

      /* The exercise shortlist now lives on this page, under the day builder. */
      let planShown = false;
      function showPlan(scroll) {
        const box = document.getElementById('movement-plan');
        if (planShown) { if (scroll) box.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
        planShown = true;
        const next = Object.assign({}, state, { routine: buildRoutine() });
        persistState(next);
        box.style.display = '';
        window.mountMovementPlan(box, next, exercises => goTo('diet.html', Object.assign({}, state, { routine: buildRoutine(), exercises })));
        document.getElementById('continue-btn').textContent = 'Go to my movement plan \u2193';
        document.getElementById('skip-btn').style.display = 'none';
        if (scroll) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      if (!profile) {
        main.innerHTML = `<div class="empty-state">We need your profile first. <a href="profile.html">Go back to start &rarr;</a></div>`;
      } else {
        init();
      }
    </script>
  <script src="shared/data.facts.js?v=20261202-143b60e"></script>
<script src="shared/facts.js?v=20261202-143b60e"></script>
<script src="shared/statusbar.js?v=20261202-143b60e"></script>
</body>
</html>

```

---

## File: `shared\assets\readme.txt`

```txt
Place to store all app images

```

---

## File: `shared\ayushyp_video_data.js`

```js
window.AYUSH_VIDEOS = [
{"id": "nWDzklFZTnU", "title": "Uttana Padasana", "url": "https://www.youtube.com/watch?v=nWDzklFZTnU", "description_short": "", "tags": [], "upload_date": "20210604", "duration": 51, "view_count": 3623, "thumbnail": "https://i.ytimg.com/vi/nWDzklFZTnU/sddefault.jpg?sqp=-oaymwEmCIAFEOAD8quKqQMa8AEB-AH-DoACuAiKAgwIABABGEggZShGMA8=&rs=AOn4CLAbXY3d_-Y--M3vWq_ktMhfuvZS3w"},
{"id": "WEfqpI2zGhQ", "title": "Ardhahalasana", "url": "https://www.youtube.com/watch?v=WEfqpI2zGhQ", "description_short": "Ardhahalasana", "tags": [], "upload_date": "20210603", "duration": 57, "view_count": 3675, "thumbnail": "https://i.ytimg.com/vi/WEfqpI2zGhQ/sddefault.jpg"},
{"id": "Ucu4xRAvXvs", "title": "Kapalbhati", "url": "https://www.youtube.com/watch?v=Ucu4xRAvXvs", "description_short": "Kapalbhati", "tags": [], "upload_date": "20210603", "duration": 77, "view_count": 9273, "thumbnail": "https://i.ytimg.com/vi/Ucu4xRAvXvs/sddefault.jpg?sqp=-oaymwEmCIAFEOAD8quKqQMa8AEB-AH-DoACuAiKAgwIABABGH8gEygwMA8=&rs=AOn4CLCCzdbTZIM7qkCRfjvotJdrOely3g"},
{"id": "hpPHP-y89Ok", "title": "Makarasana", "url": "https://www.youtube.com/watch?v=hpPHP-y89Ok", "description_short": "Makarasana", "tags": [], "upload_date": "20210603", "duration": 55, "view_count": 3219, "thumbnail": "https://i.ytimg.com/vi/hpPHP-y89Ok/maxresdefault.jpg"},
{"id": "92mrObVpQtw", "title": "YOGA FOR  TRUNK MOVEMENT", "url": "https://www.youtube.com/watch?v=92mrObVpQtw", "description_short": "", "tags": [], "upload_date": "20210531", "duration": 74, "view_count": 4622, "thumbnail": "https://i.ytimg.com/vi/92mrObVpQtw/sddefault.jpg?sqp=-oaymwEmCIAFEOAD8quKqQMa8AEB-AH-BIAC6AKKAgwIABABGH8gEygkMA8=&rs=AOn4CLAAPxm2hOGVseuJ9IN8Eu1qYuCzlw"},
{"id": "2Plst9PTWvQ", "title": "YOGA FOR SHOLDER MOVEMENT", "url": "https://www.youtube.com/watch?v=2Plst9PTWvQ", "description_short": "", "tags": [], "upload_date": "20210531", "duration": 122, "view_count": 1457, "thumbnail": "https://i.ytimg.com/vi/2Plst9PTWvQ/sddefault.jpg?sqp=-oaymwEmCIAFEOAD8quKqQMa8AEB-AH-BIAC6AKKAgwIABABGH8gLSgpMA8=&rs=AOn4CLDxpQ2Rcuv-h-DdwVqGadE5prU3VA"},
{"id": "WydEHzslOhE", "title": "YOGA FOR NECK MOVEMENT", "url": "https://www.youtube.com/watch?v=WydEHzslOhE", "description_short": "", "tags": [], "upload_date": "20210531", "duration": 172, "view_count": 11566, "thumbnail": "https://i.ytimg.com/vi/WydEHzslOhE/sddefault.jpg?sqp=-oaymwEmCIAFEOAD8quKqQMa8AEB-AH-BIAC6AKKAgwIABABGH8gGCgiMA8=&rs=AOn4CLCgh9_dWFYMlPGmKotwKbRKAq5fiw"},
{"id": "t-EaQcADr1o", "title": "YOGA FOR KNEE MOVEMENT", "url": "https://www.youtube.com/watch?v=t-EaQcADr1o", "description_short": "", "tags": [], "upload_date": "20210531", "duration": 55, "view_count": 3276, "thumbnail": "https://i.ytimg.com/vi/t-EaQcADr1o/sddefault.jpg"},
{"id": "Tpgi4Y3hgYo", "title": "VAKRASANA   ENGLISH 19", "url": "https://www.youtube.com/watch?v=Tpgi4Y3hgYo", "description_short": "", "tags": [], "upload_date": "20210416", "duration": 51, "view_count": 3789, "thumbnail": "https://i.ytimg.com/vi/Tpgi4Y3hgYo/maxresdefault.jpg"},
{"id": "cyW_gQLnOuU", "title": "TRIKONASANA   ENGLISH 15", "url": "https://www.youtube.com/watch?v=cyW_gQLnOuU", "description_short": "", "tags": [], "upload_date": "20210416", "duration": 53, "view_count": 3446, "thumbnail": "https://i.ytimg.com/vi/cyW_gQLnOuU/maxresdefault.jpg"},
{"id": "byksElYt_zU", "title": "PADHASTASANA   ENGLISH 7", "url": "https://www.youtube.com/watch?v=byksElYt_zU", "description_short": "", "tags": [], "upload_date": "20210416", "duration": 52, "view_count": 2411, "thumbnail": "https://i.ytimg.com/vi/byksElYt_zU/maxresdefault.jpg"},
{"id": "97kzExeOMRs", "title": "ARDHA CHAKRASANA | ENGLISH", "url": "https://www.youtube.com/watch?v=97kzExeOMRs", "description_short": "", "tags": [], "upload_date": "20190618", "duration": 60, "view_count": 40258, "thumbnail": "https://i.ytimg.com/vi/97kzExeOMRs/maxresdefault.jpg"},
{"id": "imSHRZO-YJw", "title": "BHADRASANA | ENGLISH", "url": "https://www.youtube.com/watch?v=imSHRZO-YJw", "description_short": "", "tags": [], "upload_date": "20190618", "duration": 60, "view_count": 4964, "thumbnail": "https://i.ytimg.com/vi/imSHRZO-YJw/maxresdefault.jpg"},
{"id": "hR2ewXJIZSo", "title": "BHRAMARI PRANAYAMA | ENGLISH", "url": "https://www.youtube.com/watch?v=hR2ewXJIZSo", "description_short": "", "tags": [], "upload_date": "20190618", "duration": 59, "view_count": 890390, "thumbnail": "https://i.ytimg.com/vi/hR2ewXJIZSo/maxresdefault.jpg"},
{"id": "mg9DwM8LIOk", "title": "BHUJANGASANA | ENGLISH", "url": "https://www.youtube.com/watch?v=mg9DwM8LIOk", "description_short": "", "tags": [], "upload_date": "20190618", "duration": 60, "view_count": 6650, "thumbnail": "https://i.ytimg.com/vi/mg9DwM8LIOk/maxresdefault.jpg"},
{"id": "vlMaBtm_UCA", "title": "NADISHODHANA PRANAYAMA | ENGLISH", "url": "https://www.youtube.com/watch?v=vlMaBtm_UCA", "description_short": "", "tags": [], "upload_date": "20190618", "duration": 60, "view_count": 14236, "thumbnail": "https://i.ytimg.com/vi/vlMaBtm_UCA/maxresdefault.jpg"},
{"id": "9ZpfX9aipgI", "title": "PAVANAMUKTASANA | ENGLISH", "url": "https://www.youtube.com/watch?v=9ZpfX9aipgI", "description_short": "", "tags": [], "upload_date": "20190618", "duration": 60, "view_count": 17702, "thumbnail": "https://i.ytimg.com/vi/9ZpfX9aipgI/maxresdefault.jpg"},
{"id": "nRwkgZZ55_A", "title": "SETUBANDHASANA | ENGLISH", "url": "https://www.youtube.com/watch?v=nRwkgZZ55_A", "description_short": "", "tags": [], "upload_date": "20190618", "duration": 60, "view_count": 4244, "thumbnail": "https://i.ytimg.com/vi/nRwkgZZ55_A/hqdefault.jpg"},
{"id": "QXSMDkkkJII", "title": "SHALABHASANA ENGLISH", "url": "https://www.youtube.com/watch?v=QXSMDkkkJII", "description_short": "", "tags": [], "upload_date": "20190618", "duration": 60, "view_count": 3082, "thumbnail": "https://i.ytimg.com/vi/QXSMDkkkJII/maxresdefault.jpg"},
{"id": "WjLzm-seYbM", "title": "SHAVASANA | ENGLISH", "url": "https://www.youtube.com/watch?v=WjLzm-seYbM", "description_short": "", "tags": [], "upload_date": "20190618", "duration": 60, "view_count": 1385, "thumbnail": "https://i.ytimg.com/vi/WjLzm-seYbM/maxresdefault.jpg"},
{"id": "yqhZfUXgVbk", "title": "SHEETALI PRANAYAMA | ENGLISH", "url": "https://www.youtube.com/watch?v=yqhZfUXgVbk", "description_short": "", "tags": [], "upload_date": "20190618", "duration": 60, "view_count": 274254, "thumbnail": "https://i.ytimg.com/vi/yqhZfUXgVbk/maxresdefault.jpg"},
{"id": "dccBihALY7Y", "title": "TADASANA | ENGLISH", "url": "https://www.youtube.com/watch?v=dccBihALY7Y", "description_short": "", "tags": [], "upload_date": "20190618", "duration": 60, "view_count": 7856, "thumbnail": "https://i.ytimg.com/vi/dccBihALY7Y/hqdefault.jpg"},
{"id": "21LKk5CwMQE", "title": "USHTRASANA | ENGLISH", "url": "https://www.youtube.com/watch?v=21LKk5CwMQE", "description_short": "", "tags": [], "upload_date": "20190618", "duration": 60, "view_count": 10372, "thumbnail": "https://i.ytimg.com/vi/21LKk5CwMQE/hqdefault.jpg"},
{"id": "85DGB8naHJ8", "title": "UTTANA MANDUKASANA | ENGLISH", "url": "https://www.youtube.com/watch?v=85DGB8naHJ8", "description_short": "", "tags": [], "upload_date": "20190618", "duration": 60, "view_count": 8293, "thumbnail": "https://i.ytimg.com/vi/85DGB8naHJ8/maxresdefault.jpg"},
{"id": "JeM9RBHSbQw", "title": "VAJRASANA | ENGLISH", "url": "https://www.youtube.com/watch?v=JeM9RBHSbQw", "description_short": "", "tags": [], "upload_date": "20190618", "duration": 60, "view_count": 8784, "thumbnail": "https://i.ytimg.com/vi/JeM9RBHSbQw/hqdefault.jpg"},
{"id": "1aFD-QtL4X8", "title": "VRIKSHASANA | ENGLISH", "url": "https://www.youtube.com/watch?v=1aFD-QtL4X8", "description_short": "", "tags": [], "upload_date": "20190618", "duration": 60, "view_count": 9214, "thumbnail": "https://i.ytimg.com/vi/1aFD-QtL4X8/maxresdefault.jpg"},
{"id": "ydOqPn8cghA", "title": "Dhyan", "url": "https://www.youtube.com/watch?v=ydOqPn8cghA", "description_short": "", "tags": [], "upload_date": "20160618", "duration": 59, "view_count": 13784, "thumbnail": "https://i.ytimg.com/vi/ydOqPn8cghA/maxresdefault.jpg"},
{"id": "zLro1VTkEnI", "title": "Sasankasana", "url": "https://www.youtube.com/watch?v=zLro1VTkEnI", "description_short": "", "tags": [], "upload_date": "20160617", "duration": 59, "view_count": 10318, "thumbnail": "https://i.ytimg.com/vi/zLro1VTkEnI/maxresdefault.jpg"},
];

```

---

## File: `shared\curated_routine_video_data.js`

```js
window.CURATED_VIDEOS = [
{"id": "OrMzeb1IGXw", "title": "Lunge progression for you! Good for almost any age :)", "url": "https://www.youtube.com/watch?v=OrMzeb1IGXw", "description_short": "", "tags": ["lunge progression", "lunge workout", "beginner lunge", "how to do lunges", "proper lunge form", "reverse lunge", "forward lunge", "walking lunges", "split squat", "lower body workout", "leg workout", "glute workout", "quad workout", "hamstring workout", "balance exercises", "knee stability", "hip mobility", "functional fitness", "bodyweight exercise", "strength training", "fitness for beginners", "exercise progression", "physical therapy", "injury prevention", "home workout", "workout tips", "leg strength", "mobility"], "upload_date": "20260723", "duration": 25, "view_count": 11793, "thumbnail": "https://i.ytimg.com/vi/OrMzeb1IGXw/maxresdefault.jpg"},
{"id": "nj_vpVTii28", "title": "Great Seated Marching Exercise", "url": "https://www.youtube.com/watch?v=nj_vpVTii28", "description_short": "#seatedexercise #bobandbrad #legexercises #athomeworkout", "tags": ["family friendly", "physicaltherapyvideo", "famouspt", "bob schrupp", "brad heineck", "famous physical therapists", "physical therapy", "Bob and Brad", "pain free", "seated execises", "leg exercises", "senior fitness", "leg exercises for beginners", "leg exercises for seniors", "seated marching"], "upload_date": "20251221", "duration": 31, "view_count": 9418, "thumbnail": "https://i.ytimg.com/vi/nj_vpVTii28/maxresdefault.jpg"},
{"id": "bYsgk9SrJ48", "title": "How to Do Band Pull Aparts: A Guide from Physical Therapists", "url": "https://www.youtube.com/watch?v=bYsgk9SrJ48", "description_short": "Check if your employer or health plan covers our program, at no cost to you: https://hinge.health/band-pull-aparts-enroll Learn how to do band pull aparts from physical therapists. Strengthen your upper back and improve posture with this simple yet ", "tags": ["band pull aparts"], "upload_date": "20250522", "duration": 71, "view_count": 20725, "thumbnail": "https://i.ytimg.com/vi/bYsgk9SrJ48/maxresdefault.jpg"},
{"id": "GbSC02oU3To", "title": "How to Do a Dead Bug: A Guide from Physical Therapists", "url": "https://www.youtube.com/watch?v=GbSC02oU3To", "description_short": "Check if your employer or health plan covers our program, at no cost to you: https://hinge.health/dead-bug-enroll Learn how to do a dead bug from physical therapists. The dead bug exercise strengthens your core, improves stability, and enhances post", "tags": ["dead bug"], "upload_date": "20250521", "duration": 72, "view_count": 709073, "thumbnail": "https://i.ytimg.com/vi/GbSC02oU3To/maxresdefault.jpg"},
{"id": "DsuQQMzFU-4", "title": "How to Do the Happy Baby Pose: A Guide from Physical Therapists", "url": "https://www.youtube.com/watch?v=DsuQQMzFU-4", "description_short": "Check if your employer or health plan covers our program, at no cost to you: https://hinge.health/happy-baby-enroll Learn how to do a happy baby from physical therapists. The happy baby pose relaxes your lower back and hips, improving flexibility an", "tags": ["happy baby", "happy baby pose", "happy baby stretch", "happy baby pose benefits"], "upload_date": "20250416", "duration": 76, "view_count": 40108, "thumbnail": "https://i.ytimg.com/vi/DsuQQMzFU-4/maxresdefault.jpg"},
{"id": "Fds75EgxR_Y", "title": "Walking Workout 🔥 10 Minute Walk at Home - LISS Cardio | Low Intensity Steady State Cardio", "url": "https://www.youtube.com/watch?v=Fds75EgxR_Y", "description_short": "Get ready to energise your day with this Walking Workout 🔥 10 Minute Walk at Home! Which is also known as LISS Low-Intensity Steady State Cardio. Perfect for beginners and anyone looking to improve their health, this indoor walking workout is designe", "tags": ["walking workout", "indoor walking exercise", "daily workout at home", "10 minute walking workout", "workout for seniors", "10 minute walking workout at home", "walking exercise", "walk walk exercise", "walking workouts at home", "walk exercise at home", "easy 10 minute walking workout", "fun walking workout", "low impact walk", "walking exercise at home", "walking with lucy", "lucy wyndham-read", "lucy wyndham-read walking", "10 min walking workout", "walking execise at home", "lucy read walking workout"], "upload_date": "20250217", "duration": 644, "view_count": 235904, "thumbnail": "https://i.ytimg.com/vi/Fds75EgxR_Y/maxresdefault.jpg"},
{"id": "Z9MYzZRs_38", "title": "CAN’T do Surya Namaskars? TRY THIS! | Saurabh Bothra Yoga", "url": "https://www.youtube.com/watch?v=Z9MYzZRs_38", "description_short": "Join Free Yoga Challenge -  https://habuild.yoga/free Join our WhatsApp Community: https://habuild.yoga/community Check out my last video on Fitness in 4 Minutes | Daily TABATA - https://youtu.be/Ni6LWqFK7Vo -----------------------------------------", "tags": ["surya", "namaskar", "surya namaskar", "sun salutation", "sun", "salutation", "suryanamaskar", "surya namaskar yoga", "suryanamaskar asan steps", "suryanamaskar asan", "suryanamaskar asan for beginners", "surya namaskar asana benefits", "सूर्यनमस्कार", "surya namaskar steps", "surya namaskar count", "surya namaskar asanas for weight loss", "surya namaskar variations", "surya namaskar different variations", "different surya namaskar variations", "surya namaskar poses", "how to do surya namaskar?", "surya namaskar exercises"], "upload_date": "20240612", "duration": 460, "view_count": 696598, "thumbnail": "https://i.ytimg.com/vi/Z9MYzZRs_38/maxresdefault.jpg"},
{"id": "0bBOgmc45Cs", "title": "My New Favorite Vagus Nerve Exercise for Anxiety or Trauma Recovery - The Voo Breath or Foghorn", "url": "https://www.youtube.com/watch?v=0bBOgmc45Cs", "description_short": "Do you want to learn How to Process Emotions and improve your Mental Health? Sign up for a Therapy in a Nutshell Membership, you'll get access to all of Emma’s courses, workbooks, and a Live Q and A with 100’s of exclusive videos: https://courses.the", "tags": ["therapy in a nutshell", "emma mcadam", "mental health", "depression", "anxiety", "overthinking", "social anxiety", "vagus nerve", "vagal nerve", "vagus nerve exercise", "vagus nerve exercises", "vagus nerve stimulation"], "upload_date": "20240404", "duration": 274, "view_count": 385148, "thumbnail": "https://i.ytimg.com/vi/0bBOgmc45Cs/maxresdefault.jpg"},
{"id": "1Nmazl2nGe8", "title": "Sphinx Pose // Back Pain Physiotherapy Exercises", "url": "https://www.youtube.com/watch?v=1Nmazl2nGe8", "description_short": "Lie down, slowly raise onto your elbows Relax into this position, we are aiming to relax into extension Slowly breathe in and out, on the out breathe picture your stomach falling into the floor and your lumbar spine muscles relax 🔱 For more inform", "tags": ["#backpain", "#neckpain", "#health", "#painrelief", "#wellness", "#backpainrelief", "#kneepain", "#pain", "#physicaltherapy", "#physiotherapy", "#fitness", "#lowbackpain", "#shoulderpain", "#spine", "#healthylifestyle", "#posture", "#sciatica", "#massage", "#chronicpain", "#rehab", "#physio", "#jointpain", "#massagetherapy", "#exercise", "#lowerbackpain", "#painmanagement", "#mobility"], "upload_date": "20240401", "duration": 72, "view_count": 507, "thumbnail": "https://i.ytimg.com/vi/1Nmazl2nGe8/maxresdefault.jpg"},
{"id": "ykYAgrJ__-o", "title": "Walk to Lower Blood sugar levels", "url": "https://www.youtube.com/watch?v=ykYAgrJ__-o", "description_short": "5 Minute Walk Indoors to Lower Blood Sugar Levels. Doing light exercises 30-60 minutes after eating a meal is a great way to lower blood sugar. Exercise also helps to improve your blood circulation and energy levels. In this quick indoor walk, I wi", "tags": ["walk to lower blood sugar", "how to lower blood sugar", "high blood sugar", "lower blood sugar exercise", "diabetes exercise", "walk after a meal", "5 minute walking workout", "5 minute walk", "gentle walking workout", "5 minutes walking workout", "5 minute indoor walk", "5 minute indoor walking workout", "exercises to lower blood sugar", "5 minute walking workout 7 day challange", "walking at home", "lower blood sugar", "lucy wyndham-read", "lucys fitness"], "upload_date": "20231225", "duration": 347, "view_count": 485046, "thumbnail": "https://i.ytimg.com/vi/ykYAgrJ__-o/maxresdefault.jpg"},
{"id": "cWTZ8Am1Ee0", "title": "How to Do a Wall Sit Exercise | 30 Seconds | MedBridge", "url": "https://www.youtube.com/watch?v=cWTZ8Am1Ee0", "description_short": "The wall sit exercise is a simple yet effective lower body strengthening movement that primarily targets the quadriceps, hamstrings, and glutes. Here's how to perform it: • Find a clear wall space and stand with your back against the wall. • Slowly ", "tags": ["Continuing Education", "CEUs", "Clinical Pearl", "Education", "Health", "wall sit", "exercise", "demonstration", "Wall Sit Exercise", "Lower Body Workout", "Leg Strengthening", "Quadriceps Exercise", "Isometric Exercise", "Fitness Routine", "Workout Variation", "Exercise Demonstration", "Fitness Instruction", "Muscle Endurance", "Strength Training", "Home Workout", "Bodyweight Exercise", "Fitness Tips", "Leg Workout", "Wall Exercise", "Functional Fitness", "Leg Day", "Exercise Form", "Physical Activity"], "upload_date": "20230419", "duration": 27, "view_count": 284790, "thumbnail": "https://i.ytimg.com/vi/cWTZ8Am1Ee0/maxresdefault.jpg"},
{"id": "TsGgGJAhY9Y", "title": "Exercises For Constipation, IBS Bloating, And Abdominal Pain", "url": "https://www.youtube.com/watch?v=TsGgGJAhY9Y", "description_short": "Brad and Mike discuss exercises for constipation, IBS bloating, and abdominal pain. Website: https://bobandbrad.com/ Youtube Channel: https://www.youtube.com/user/physicaltherapyvideo Bob and Brad Amazon Store: https://amzn.to/3jAM0JN Bob (the tall", "tags": ["family friendly", "physicaltherapyvideo", "famouspt", "bob schrupp", "brad heineck", "famous physical therapists", "physical therapy", "Bob and Brad", "irritable bowel syndrome", "ulcerative colitis", "rehab and revive", "dr. lin", "stomach pain", "chronic pain", "visceral mobilization", "digestion yoga", "yoga for digestion", "low fodmap", "constipation exercises", "upset stomach", "fodmap diet", "stomach ache", "organ mobilization", "gut health", "workout for bloating", "abdominal pain"], "upload_date": "20230409", "duration": 415, "view_count": 111343, "thumbnail": "https://i.ytimg.com/vi/TsGgGJAhY9Y/maxresdefault.jpg"},
{"id": "3l31E2cMGMk", "title": "Leg Swings - Dynamic Warm Up", "url": "https://www.youtube.com/watch?v=3l31E2cMGMk", "description_short": "Leg swings are a common exercise people will use for a dynamic warm up. Unfortunately, most people who are doing leg swings are doing leg swings incorrectly. Most people keep the heel down and do not think about rotation when performing leg swings as", "tags": ["leg swings", "dynamic warm up", "leg swings dynamic warm up", "dynamic warm up leg swings", "dynamic warm up leg swing", "leg swing dynamic warm up", "leg swing", "leg swing drill", "leg swings drill", "leg swings exercise", "leg swing exercise"], "upload_date": "20221017", "duration": 8, "view_count": 347694, "thumbnail": "https://i.ytimg.com/vi/3l31E2cMGMk/sd2.jpg?sqp=-oaymwEoCIAFEOAD8quKqQMcGADwAQH4Ac4FgAKACooCDAgAEAEYZSBcKFMwDw==&rs=AOn4CLAhS-gwVs4bUrylQnKLTbdwKf5QEA"},
{"id": "SdjLqIKLaII", "title": "5-Minute Seated Shadow Boxing For Pulmonary Rehab", "url": "https://www.youtube.com/watch?v=SdjLqIKLaII", "description_short": "Join me in a 5-minute seated shadow boxing workout! This is perfect for beginners and can be completed anywhere! 👉🏼Join the iMaster Health Virtual Pulmonary Rehabilitation App: https://www.imasterhealth.com/ #pulmonaryrehabilitation #shadowboxing ", "tags": [], "upload_date": "20220912", "duration": 268, "view_count": 5488, "thumbnail": "https://i.ytimg.com/vi/SdjLqIKLaII/maxresdefault.jpg"},
{"id": "wD3jQJ-dGnY", "title": "Pendulum Exercises Done Correctly!", "url": "https://www.youtube.com/watch?v=wD3jQJ-dGnY", "description_short": "Pendulum exercises are prescribed a lot. Especially after shoulder surgery. If done incorrectly, pendulums can be harmful. In this video, I talk about how to perform pendulum exercises safely and effectively with proper technique. Enjoy NEED CEU's???", "tags": ["Pendulum exercises", "pendulum exercise after shoulder surgery", "pendulum exercises for shoulder", "pendulums", "shoulder post op", "shoulder post op exercises", "shoulder post op protocol", "after shoulder surgery exercises", "exercises for the shoulder"], "upload_date": "20220111", "duration": 170, "view_count": 172693, "thumbnail": "https://i.ytimg.com/vi/wD3jQJ-dGnY/maxresdefault.jpg"},
{"id": "o4J7V_qRuPI", "title": "Heel Drops Exercise to Strengthen Bone", "url": "https://www.youtube.com/watch?v=o4J7V_qRuPI", "description_short": "Physical Therapist Margaret Martin demonstrates the heel drop exercise to strengthen bone. The heel drop exercise targets the muscles in your calf. It also targets your heel, lower leg bones and upper leg bones, including your femoral neck. The heel", "tags": ["heel drops exercise strengthen bone", "heel drops exercise", "heel drops exercise osteoporosis", "heel drops", "plantar fasciitis", "heel drop", "heel drops workout", "heel drops for osteoporosis"], "upload_date": "20201107", "duration": 257, "view_count": 101865, "thumbnail": "https://i.ytimg.com/vi/o4J7V_qRuPI/maxresdefault.jpg"},
{"id": "rto2xsfqWx8", "title": "How to Do：DOWNWARD FACING DOG ON THE WALL", "url": "https://www.youtube.com/watch?v=rto2xsfqWx8", "description_short": "👉 Subscribe to our channel to get more videos 💪This exercise elongates your spine and stretches your shoulders and legs. 😊Follow our coach to correct your position and train effectively. 👍Best Choice for Home Workout: # iOS Home Workout: https://apps", "tags": [], "upload_date": "20201104", "duration": 43, "view_count": 97376, "thumbnail": "https://i.ytimg.com/vi/rto2xsfqWx8/maxresdefault.jpg"},
{"id": "B9uY01NoqBg", "title": "Doorway Stretch", "url": "https://www.youtube.com/watch?v=B9uY01NoqBg", "description_short": "- [Instructor] Doorway stretch, begin by standing in a doorway. Place your arms on the door jam with elbows and shoulder bent at a 90 degree angle. Place one foot forward through the doorway as shown, next, bend the front knee until a stretch is fe", "tags": [], "upload_date": "20200723", "duration": 59, "view_count": 451484, "thumbnail": "https://i.ytimg.com/vi/B9uY01NoqBg/sddefault.jpg"},
{"id": "e353-KuHhKc", "title": "Reduce Anxiety & Improve Sleep With Progressive Muscle Relaxation + Giveaway!", "url": "https://www.youtube.com/watch?v=e353-KuHhKc", "description_short": "Reduce Anxiety & Improve Sleep with Progressive Muscle Relaxation + Giveaway! Youtube Channel: https://www.youtube.com/user/physicaltherapyvideo Website: https://bobandbrad.com/ Bob and Brad present a progressive muscle relaxation exercise that can", "tags": ["family friendly", "physicaltherapyvideo", "famouspt", "bob schrupp", "brad heineck", "famous physical therapists", "physical therapy", "Bob and Brad", "progressive muscle relaxation", "guided meditation", "guided relaxation", "relaxation technique", "stress relief", "how to fall asleep", "relaxation technique (medical treatment)", "sleep meditation", "sleep relaxation", "progressive muscle relaxation (medical treatment)", "how to reduce stress", "guided relaxation technique", "guided muscle relaxation"], "upload_date": "20200712", "duration": 765, "view_count": 270968, "thumbnail": "https://i.ytimg.com/vi/e353-KuHhKc/maxresdefault.jpg"},
{"id": "1UU4VvklQ44", "title": "How to Perform Wall Angel for Tight Upper Back", "url": "https://www.youtube.com/watch?v=1UU4VvklQ44", "description_short": "Learn how to perform wall angels. Focused on opening tight shoulders & chest and improving posture, this exercise will help to relieve pain in the shoulders and upper back. In this video, Dr. David Lee demonstrates the proper form to help you get s", "tags": ["wall angels", "upper back pain relief", "back pain", "wall exercises", "tight shoulders", "poor posture", "improve posture", "posture exercises", "physical therapy", "back exercises", "shoulder exercises", "back relief"], "upload_date": "20200309", "duration": 77, "view_count": 534951, "thumbnail": "https://i.ytimg.com/vi/1UU4VvklQ44/maxresdefault.jpg"},
{"id": "k1eqBkQQP3g", "title": "Basic YOGA positions - The PLANK POSE (KUMBHAKASANA)", "url": "https://www.youtube.com/watch?v=k1eqBkQQP3g", "description_short": "In this YOGA pose tutorial, we are going to teach you a YOGA posture to exercise the abdominal muscles. This yoga class is for beginners, but you can subscribe to our channel to see more tutorials for different levels of difficulty. This yoga tutoria", "tags": ["beginners yoga", "abdominal yoga", "Abdominal yoga", "abdominal exercises", "abdomen exercises", "ABS", "abdominal routine", "flat stomach", "flat abdomen exercises", "Exercise routine", "yoga at home", "abdominals at home", "abdomen routine", "abdomen yoga", "abdomen and waist yoga", "lower abdomen yoga", "yoga slimming", "yoga lose weight", "plank pose in yoga", "yoga plank pose", "yoga planking", "how to plank in yoga", "KUMBHAKASANA", "KUMBHAKASANA yoga"], "upload_date": "20200214", "duration": 76, "view_count": 38375, "thumbnail": "https://i.ytimg.com/vi/k1eqBkQQP3g/maxresdefault.jpg"},
{"id": "UkXW1tKJyqc", "title": "Pedal Exerciser - Chair Cardio Workout", "url": "https://www.youtube.com/watch?v=UkXW1tKJyqc", "description_short": "A pedal exerciser, also known as an under desk bike, is perfect for a low impact cardiovascular workout. This seated exercise helps improve stamina & circulation while toning both your arms and legs. Get Your Pedal Exerciser Here: Shop Amazon 👉 http", "tags": ["chair exercises", "senior chair exercise", "chair exercise for legs", "chair exercise for elderly", "seated exercies", "senior fitness", "in chair exercises for seniors", "chair workout", "leg exercises at home", "seated cardio workout", "pedal exerciser", "under desk bike"], "upload_date": "20200205", "duration": 86, "view_count": 115889, "thumbnail": "https://i.ytimg.com/vi/UkXW1tKJyqc/maxresdefault.jpg"},
{"id": "p5MNNosenJc", "title": "The Dumbbell Farmers Carry", "url": "https://www.youtube.com/watch?v=p5MNNosenJc", "description_short": "To learn more about human movement and the CrossFit methodology, visit https://training.crossfit.com CrossFit® - Forging Elite Fitness® (https://www.crossfit.com/)", "tags": ["The Dumbbell Farmer Carry", "crossfit", "demo", "exercise", "movement", "functional", "infinity wall", "infinity", "dumbbell", "farmer carry", "carry", "fitness", "farmers", "db"], "upload_date": "20190505", "duration": 39, "view_count": 802087, "thumbnail": "https://i.ytimg.com/vi/p5MNNosenJc/maxresdefault.jpg"},
{"id": "6NrITJ2EKa4", "title": "Salamba  Bhujangasana (Sphinx Pose) Benefits  by Yogi Sandeep - Siddhi Yoga", "url": "https://www.youtube.com/watch?v=6NrITJ2EKa4", "description_short": "Please check our online yoga classes here https://www.siddhiyoga.com/onlineclassesyteng Join Facebook Group: https://www.siddhiyoga.com/community LEARN How to do Salamba  Bhujangasana (Sphinx Pose) properly.  Know the benefits and contraindications", "tags": ["Salamba Bhujangasana", "Sphinx Pose Benefits", "How to Do Salamba Bhujangasana", "Salamba Bhujangasana Contraindications", "Salamba Bhujangasana Benefits", "Sphinx Pose Contraindications", "How to Do Sphinx Pose", "Sphinx Pose", "yoga for energy", "yoga", "yoga at home", "free yoga", "online yoga", "free yoga videos", "online yoga class", "healing yoga", "siddhi yoga", "yogi sandeep", "Yoga for beginners"], "upload_date": "20190418", "duration": 447, "view_count": 16351, "thumbnail": "https://i.ytimg.com/vi/6NrITJ2EKa4/maxresdefault.jpg"},
{"id": "9vecqcKGucU", "title": "Carolyn Cowan The power of Sufi grind", "url": "https://www.youtube.com/watch?v=9vecqcKGucU", "description_short": "Fall in love with Sufi Grind! One of the most amazing postures, it releases Seratonin, relaxes the fascia, massages the history and releases anxiety. And lie back for a few minutes after to allow the brain to scavenge all the serotonin. Music: great ", "tags": ["kundalini", "kundalini yoga", "seratonin", "fascia", "carolyncowan", "sevdaliza", "releasing anxiety"], "upload_date": "20190411", "duration": 229, "view_count": 25188, "thumbnail": "https://i.ytimg.com/vi/9vecqcKGucU/maxresdefault.jpg"},
{"id": "LSkyinhmA8k", "title": "How To Do A Resistance Band Row", "url": "https://www.youtube.com/watch?v=LSkyinhmA8k", "description_short": "Watch Chris Freytag as she demonstrates how to perform a  Resistance Band Row: 1) Begin in a seated position on the floor with legs straight out in front of you. 2) Holding handles, place the center of the band around feet, then wrap each end insid", "tags": ["Chris Freytag", "Freytag", "fitness videos", "fitness", "weight loss", "exercises", "workouts", "workout videos", "exercise videos"], "upload_date": "20190129", "duration": 48, "view_count": 324820, "thumbnail": "https://i.ytimg.com/vi/LSkyinhmA8k/hqdefault.jpg"},
{"id": "SWXIx5Sy4Qw", "title": "Utkatasana (Chair Pose) Benefits, How to Do & Contraindications by Yogi Sandeep - Siddhi Yoga", "url": "https://www.youtube.com/watch?v=SWXIx5Sy4Qw", "description_short": "Please check our online yoga classes here https://www.siddhiyoga.com/onlineclassesyteng Join Facebook Group: https://www.siddhiyoga.com/community LEARN How to do Utkatasana (Chair Pose) properly.  Know the benefits and contraindications from Indian", "tags": ["Utkatasana", "Chair Pose", "how to do Utkatasana", "Learn Utkatasana", "how to do Chair Pose", "Learn Chair Pose", "Yoga for Flat Feet", "Poses for Your Ankles", "Poses for Your Back", "Poses for Your Belly", "Poses for Your Chest", "Poses for Your Feet", "Poses for Your Heart", "Poses for Your Legs", "Poses for Your Lower Back", "Poses for Your Spine", "Poses for Your Thighs", "yogi sandeep", "yoga for beginners", "utkatasana", "chair pose technique", "how to do chair pose", "chair pose yoga", "utkatasana yoga"], "upload_date": "20180623", "duration": 277, "view_count": 72753, "thumbnail": "https://i.ytimg.com/vi/SWXIx5Sy4Qw/maxresdefault.jpg"},
{"id": "T8sgVyF4Ux4", "title": "Paschimottanasana | Seated Forward Bend Yoga Pose | Steps | Benefits | Yogic Fitness", "url": "https://www.youtube.com/watch?v=T8sgVyF4Ux4", "description_short": "Benefits of Paschimottanasana is that it stretches the lower back, hamstrings and hips. Massages and tones the abdominal and pelvic organs as well as tones the shoulders. Steps: Paschimottanasana (Seated Forward Bend Yoga Pose) is a seated pose. Be", "tags": ["Paschimottanasana", "Seated Forward Bend Yoga Pose", "yoga for hamstrings", "yoga for hips", "paschimottanasana", "how to do paschimottanasana", "paschimottanasana step by step", "How to Do Seated Forward Bend", "Paschimottanasana yoga pose benefits", "paschimottanasana benefits", "seated forward bend pose benefits", "how to do seated forward bend", "hatha yoga", "yoga for beginners", "seated forward bend", "seated forward bend pose", "forward bend for beginners", "forward bend stretch", "forward bend flexibility"], "upload_date": "20180618", "duration": 95, "view_count": 1034241, "thumbnail": "https://i.ytimg.com/vi/T8sgVyF4Ux4/maxresdefault.jpg"},
{"id": "t4Zz6-aG8Iw", "title": "90 90 Hip Stretch (Best Hip Mobility Exercise!)", "url": "https://www.youtube.com/watch?v=t4Zz6-aG8Iw", "description_short": "Rebuild your body with my proven training programs: https://link.rebuildtraining.com/rt Here's a tutorial on how to set up and perform the 90 90 hip stretch, in my opinion, the best hip mobility exercise there is. This targets the deepest layers of ", "tags": ["hip stretch", "mobility", "hip opener", "90 90", "90/90", "90 90 hip stretch", "hip mobility", "stretch for squats", "jack hanrahan", "stretch before lifting"], "upload_date": "20180510", "duration": 61, "view_count": 956102, "thumbnail": "https://i.ytimg.com/vi/t4Zz6-aG8Iw/maxresdefault.jpg"},
{"id": "8wddPSIEpvE", "title": "Qigong for Vitality: Opening the Door of Life", "url": "https://www.youtube.com/watch?v=8wddPSIEpvE", "description_short": "This short and dynamic Qigong Flow routine focuses on opening the door of life, called the Ming Men in Chinese. View over 200 more videos in the YOQI® video on demand library. Subscribe now! To get your free 1-month trial, enter the code: YT4823 C", "tags": [], "upload_date": "20171207", "duration": 792, "view_count": 950468, "thumbnail": "https://i.ytimg.com/vi/8wddPSIEpvE/hqdefault.jpg"},
{"id": "51EqCa6ZGCw", "title": "Ardha Matsyendrasana | The Half Fish Pose | Steps | Benefits | Yogic Fitness", "url": "https://www.youtube.com/watch?v=51EqCa6ZGCw", "description_short": "Ardha = half; Matsyendra = king of the fish matsya = fish; indra = ruler (Pronounced: ARE-dah MAT-see-en-DRAHS-anna) Ardha Matsyendrasana also known as Sitting Half Spinal Twist Pose makes spine supple, Increases the elasticity of the spine & opens ", "tags": ["ardha matsyendrasana", "half fish pose", "health and wellness", "art of living", "patanjali yoga", "art of living yoga", "yoga poses", "Ardha Matsyendrasana Benefits", "Ardha Matsyendrasana Yoga", "Ardha Matsyendrasana Yoga Pose", "Ardha Matsyendrasana Yoga Steps", "Ardha Matsyendrasana Yoga Asana", "Half Fish Pose", "Half Fish Yoga Pose", "Half Fish Yoga Pose benefits", "Half Fish Pose benefits", "Half Fish Yoga benefits", "Half fish yoga steps", "Half fish yoga pose steps"], "upload_date": "20170621", "duration": 143, "view_count": 360686, "thumbnail": "https://i.ytimg.com/vi/51EqCa6ZGCw/maxresdefault.jpg"},
{"id": "XwN3hXN4ZZE", "title": "Scapular Wall Slide Stretch", "url": "https://www.youtube.com/watch?v=XwN3hXN4ZZE", "description_short": "Shop Fitness Gear @ Sears: http://www.sears.com/fitness-sports/b-1020006?sid=OlvxSRSxyoutubechannelxXwN3hXN4ZZE This exercise stretches out your chest and back. It's great for swimmers. 1. Stand with your back against a wall, feet hip-width apart. ", "tags": ["Sears", "fitness", "workout", "exercise", "cardio", "stretch"], "upload_date": "20170217", "duration": 20, "view_count": 8582, "thumbnail": "https://i.ytimg.com/vi/XwN3hXN4ZZE/maxresdefault.jpg"},
{"id": "YTVZUMuEKPA", "title": "Ankle Alphabet - Ask Doctor Jo", "url": "https://www.youtube.com/watch?v=YTVZUMuEKPA", "description_short": "The ankle alphabet is a great way to stretch out your ankle before or after an injury. Watch more Ask Doctor Jo videos featuring full routines for common injuries and syndromes at http://www.askdoctorjo.com To perform the ankle alphabet: 1. With yo", "tags": ["ankle alphabet", "ankle pain", "ankle stretch", "ankle ROM", "ankle sprain", "physical therapy", "askdoctorjo", "doctorjo", "ask doctor jo", "dr jo", "ankle"], "upload_date": "20160825", "duration": 27, "view_count": 38903, "thumbnail": "https://i.ytimg.com/vi/YTVZUMuEKPA/maxresdefault.jpg"},
{"id": "Xpy1Ge847eI", "title": "Convergence & Divergence", "url": "https://www.youtube.com/watch?v=Xpy1Ge847eI", "description_short": "Convergence/divergence. is a requisite movement of the eye and dysfunction with this simple movement can correlate to areas of other dysfunction. Use these simple drills to groove better eye movement and control. -- Thank you for watching this video.", "tags": ["Beau Beard", "Sloan Beard", "chiropractic", "Birmingham", "Alabama", "Chelsea", "functional", "rehabilitation", "training", "fitness", "health", "golf", "running", "sports performance", "mobility", "stability", "crossfit", "dr. beau beard", "dr. sloan beard", "mobilization", "exercise", "gymnastics"], "upload_date": "20160816", "duration": 46, "view_count": 36432, "thumbnail": "https://i.ytimg.com/vi/Xpy1Ge847eI/sddefault.jpg?sqp=-oaymwEmCIAFEOAD8quKqQMa8AEB-AH-BIAC4AOKAgwIABABGGUgZShlMA8=&rs=AOn4CLA2-g_uTPgX-Vq9xMkMR9af4V3VNA"},
{"id": "DzSU2FiFKTM", "title": "What Exactly is Foam Rolling and Why Should I Roll?", "url": "https://www.youtube.com/watch?v=DzSU2FiFKTM", "description_short": "Learn the importance of #foamrolling and the best tips to maximizing your #foamrolling session.", "tags": ["Foam Rolling", "Health (Industry)", "Fitness Professional (Profession)", "Fascia (Anatomical Structure)", "Flexibility (Anatomical Structure)", "Injury Prevention", "Mobility", "Injury"], "upload_date": "20151122", "duration": 221, "view_count": 2333492, "thumbnail": "https://i.ytimg.com/vi/DzSU2FiFKTM/maxresdefault.jpg"},
{"id": "7kpJ0QlRss4", "title": "Pursed Lip Breathing", "url": "https://www.youtube.com/watch?v=7kpJ0QlRss4", "description_short": "Learn how to use pursed lip breathing to help with shortness of breath from COPD or other lung diseases with the American Lung Association.", "tags": ["breathing", "pursed lip breathing", "breathing exercises", "copd", "lung disease", "emphysema", "asthma", "shortness of breath", "stress breathing", "calm breath"], "upload_date": "20150909", "duration": 146, "view_count": 994845, "thumbnail": "https://i.ytimg.com/vi/7kpJ0QlRss4/maxresdefault.jpg"},
{"id": "2GkoI6VOxZM", "title": "Yoga Pose: Bridge - With a Block", "url": "https://www.youtube.com/watch?v=2GkoI6VOxZM", "description_short": "Bridge pose is great because it stretches the chest, neck, and spine as well stretching your hip flexors and activating the legs. This pose is also fantastic for calming your mind and alleviating stress. In this video, I show you two ways to use a bl", "tags": ["yoga", "gigi yogini", "kevin paris", "yoga pose", "yoga modifications", "beginners yoga", "yoga props", "bridge pose", "yoga for every body", "yoga for everybody", "yoga block", "yoga with a block", "yoga posture", "how to do bridge pose"], "upload_date": "20150112", "duration": 118, "view_count": 24712, "thumbnail": "https://i.ytimg.com/vi/2GkoI6VOxZM/maxresdefault.jpg"},
{"id": "vsQugiJgZZE", "title": "Clam Shells (single step) Exercise for Hips", "url": "https://www.youtube.com/watch?v=vsQugiJgZZE", "description_short": "The Clam Shell is an effective exercise to target the outer hip and glute muscles. This video tutorial is courtesy of Release Physical Therapy, Washington, DC. All rights reserved. For more information, resources, tips and videos visit http://release", "tags": ["hip exercises", "physical therapy", "clam shells", "outer hips", "lower body workout", "hip slimming workout", "hip slimming exercises", "release physical therapy", "fitness", "clam shell exercise"], "upload_date": "20141008", "duration": 63, "view_count": 413358, "thumbnail": "https://i.ytimg.com/vi/vsQugiJgZZE/maxresdefault.jpg"},
{"id": "dQqApCGd5Ss", "title": "How to Do Step-Ups", "url": "https://www.youtube.com/watch?v=dQqApCGd5Ss", "description_short": "Step-ups are good exercises for building strength and endurance in your legs.  Learn how to do barbell step-up exercises in this strength training video.", "tags": ["exercises", "strength", "training", "step", "ups"], "upload_date": "20090120", "duration": 183, "view_count": 1707464, "thumbnail": "https://i.ytimg.com/vi/dQqApCGd5Ss/maxresdefault.jpg"}
];

```

---

## File: `shared\data.activities.js`

```js
// shared/data.activities.js
// MET (Metabolic Equivalent of Task) Database for KYH App

window.ACTIVITIES = [
  // --- REST & PASSIVE (The Baselines) ---
  { id: "act_011", category: "Rest & Passive", name: "Sleeping", met: 0.9 },
  { id: "act_012", category: "Rest & Passive", name: "Watching TV / Lying Down", met: 1.0 },
  { id: "act_017", category: "Rest & Passive", name: "Sitting (Idle / Relaxing)", met: 1.0 },
  { id: "act_013", category: "Rest & Passive", name: "Sitting (Passenger in vehicle)", met: 1.3 },

  // --- ROUTINE & CHORES ---
  { id: "act_015", category: "Routine & Chores", name: "Office Work (Desk/Typing)", met: 1.5 },
  { id: "act_018", category: "Routine & Chores", name: "Reading / Studying", met: 1.3 },
  { id: "act_022", category: "Routine & Chores", name: "Standing (Active / Desk)", met: 1.8 },
  { id: "act_014", category: "Routine & Chores", name: "Driving a Car (Traffic)", met: 2.0 },
  { id: "act_002", category: "Routine & Chores", name: "Cooking or Meal Prep", met: 2.0 },
  { id: "act_004", category: "Routine & Chores", name: "Light Cleaning (Dusting)", met: 2.5 },
  { id: "act_023", category: "Routine & Chores", name: "Childcare (Active)", met: 3.0 },
  { id: "act_005", category: "Routine & Chores", name: "Heavy Cleaning (Mopping)", met: 3.3 },
  { id: "act_016", category: "Routine & Chores", name: "Personal Care (Bathing, Dressing)", met: 2.0 },
  { id: "act_027", category: "Routine & Chores", name: "On your feet at work (teaching, retail, nursing)", met: 2.5 },
  { id: "act_028", category: "Routine & Chores", name: "Physical work (construction, farming, delivery)", met: 4.0 },

  // --- WALKING & MOBILITY ---
  { id: "act_101", category: "Walking & Mobility", name: "Strolling (Leisurely)", met: 2.0 },
  { id: "act_026", category: "Walking & Mobility", name: "Shopping / Errands", met: 2.3 },
  { id: "act_025", category: "Walking & Mobility", name: "Walking the Dog", met: 3.0 },
  { id: "act_102", category: "Walking & Mobility", name: "Walking (Moderate pace)", met: 3.3 },
  { id: "act_103", category: "Walking & Mobility", name: "Brisk Walking", met: 5.0 },
  { id: "act_501", category: "Walking & Mobility", name: "Wheelchair (Manual)", met: 2.0 },

  // --- MIND & BODY ---
  { id: "act_211", category: "Mind & Body", name: "Meditation", met: 1.0 },
    { id: "act_203", category: "Mind & Body", name: "Stretching (Light)", met: 2.3 },
  { id: "act_208", category: "Mind & Body", name: "Yoga (Hatha / Restorative)", met: 2.5 },
  { id: "act_210", category: "Mind & Body", name: "Pilates (Mat)", met: 3.0 },
  { id: "act_209", category: "Mind & Body", name: "Yoga (Vinyasa / Power)", met: 4.0 },
  { id: "act_212", category: "Mind & Body", name: "Social / Community time", met: 1.8 },

  // --- SPORTS & AGILITY ---
  { id: "act_412", category: "Sports & Agility", name: "Table Tennis", met: 4.0 },
  { id: "act_206", category: "Sports & Agility", name: "Golf (Walking)", met: 4.3 },
  { id: "act_401", category: "Sports & Agility", name: "Basketball (Casual)", met: 4.5 },
  { id: "act_405", category: "Sports & Agility", name: "Tennis (Doubles)", met: 5.0 },
  { id: "act_413", category: "Sports & Agility", name: "Cricket", met: 5.0 },
  { id: "act_414", category: "Sports & Agility", name: "Badminton", met: 5.5 },
  { id: "act_403", category: "Sports & Agility", name: "Soccer (Casual)", met: 7.0 },
  { id: "act_406", category: "Sports & Agility", name: "Tennis (Singles)", met: 8.0 },
  { id: "act_404", category: "Sports & Agility", name: "Soccer (Competitive)", met: 10.0 },

  // --- GYM & VIGOROUS ---
  { id: "act_207", category: "Gym & Vigorous", name: "Weightlifting (Light)", met: 3.0 },
  { id: "act_301", category: "Gym & Vigorous", name: "Weightlifting (Heavy)", met: 6.0 },
  { id: "act_303", category: "Gym & Vigorous", name: "Swimming (Moderate)", met: 5.8 },
  { id: "act_311", category: "Gym & Vigorous", name: "Rowing Machine", met: 4.8 },
  { id: "act_305", category: "Gym & Vigorous", name: "Aerobics / High Impact", met: 7.3 },
  { id: "act_315", category: "Gym & Vigorous", name: "Cycling", met: 7.5 },
  { id: "act_307", category: "Gym & Vigorous", name: "Running (Jogging)", met: 8.3 },
  { id: "act_314", category: "Gym & Vigorous", name: "Martial Arts / Boxing", met: 9.0 },
  { id: "act_309", category: "Gym & Vigorous", name: "Running (Vigorous)", met: 11.8 },


];
```

---

## File: `shared\data.cuisine.js`

```js
window.CUISINE_DISHES = {
  "South Indian": [
    {"name":"Idli with coconut chutney", "kcal":250, "meal":"Breakfast", "diet":["Vegan","Vegetarian","Eggetarian","Jain","Non-Vegetarian"]},
    {"name":"Plain dosa with chutney", "kcal":280, "meal":"Breakfast", "diet":["Vegan","Vegetarian","Eggetarian","Jain","Non-Vegetarian"]},
    {"name":"Vegetable upma", "kcal":280, "meal":"Breakfast", "diet":["Vegan","Vegetarian","Eggetarian","Jain","Non-Vegetarian"]},
    {"name":"Sambar rice with vegetables", "kcal":380, "meal":"Lunch", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Curd rice", "kcal":320, "meal":"Lunch", "diet":["Vegetarian","Eggetarian","Jain","Non-Vegetarian"]},
    {"name":"Moong dal khichdi with vegetables", "kcal":400, "meal":"Lunch", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Grilled fish curry with rice", "kcal":450, "meal":"Dinner", "diet":["Non-Vegetarian"]},
    {"name":"Egg curry with appam", "kcal":420, "meal":"Dinner", "diet":["Eggetarian","Non-Vegetarian"]}
  ],
  "North Indian": [
    {"name":"Roti with dal and sabzi", "kcal":450, "meal":"Lunch", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Sprouts salad / chaat", "kcal":250, "meal":"Snack", "diet":["Vegan","Vegetarian","Eggetarian","Jain","Non-Vegetarian"]},
    {"name":"Chana masala with roti", "kcal":420, "meal":"Lunch", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Rajma with rice", "kcal":450, "meal":"Lunch", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Palak paneer with roti", "kcal":400, "meal":"Dinner", "diet":["Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Egg bhurji with roti", "kcal":380, "meal":"Breakfast", "diet":["Eggetarian","Non-Vegetarian"]},
    {"name":"Tandoori chicken with salad", "kcal":350, "meal":"Dinner", "diet":["Non-Vegetarian"]}
  ],
  "Mediterranean": [
    {"name":"Lentil soup", "kcal":300, "meal":"Lunch", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Falafel wrap", "kcal":450, "meal":"Lunch", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Hummus with whole wheat pita & veggies", "kcal":400, "meal":"Snack", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Greek yogurt with honey & walnuts", "kcal":280, "meal":"Breakfast", "diet":["Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Greek salad with feta", "kcal":350, "meal":"Lunch", "diet":["Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Grilled fish with lemon & vegetables", "kcal":420, "meal":"Dinner", "diet":["Non-Vegetarian"]},
    {"name":"Grilled chicken souvlaki", "kcal":400, "meal":"Dinner", "diet":["Non-Vegetarian"]}
  ],
  "East Asian": [
    {"name":"Miso soup with steamed vegetables", "kcal":250, "meal":"Lunch", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Edamame & vegetable fried rice", "kcal":400, "meal":"Lunch", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Vegetable stir-fry with tofu & rice", "kcal":420, "meal":"Dinner", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Kimchi with steamed rice", "kcal":300, "meal":"Snack", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Egg fried rice with vegetables", "kcal":400, "meal":"Lunch", "diet":["Eggetarian","Non-Vegetarian"]},
    {"name":"Steamed fish with bok choy & rice", "kcal":400, "meal":"Dinner", "diet":["Non-Vegetarian"]},
    {"name":"Chicken & vegetable stir-fry", "kcal":420, "meal":"Dinner", "diet":["Non-Vegetarian"]}
  ],
  "Western/Continental": [
    {"name":"Oatmeal with berries & nuts", "kcal":350, "meal":"Breakfast", "diet":["Vegan","Vegetarian","Eggetarian","Jain","Non-Vegetarian"]},
    {"name":"Quinoa salad with chickpeas & vegetables", "kcal":400, "meal":"Lunch", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Vegetable & bean chili", "kcal":400, "meal":"Dinner", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Greek yogurt parfait with granola", "kcal":320, "meal":"Breakfast", "diet":["Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Scrambled eggs with whole grain toast & avocado", "kcal":420, "meal":"Breakfast", "diet":["Eggetarian","Non-Vegetarian"]},
    {"name":"Grilled chicken salad", "kcal":380, "meal":"Lunch", "diet":["Non-Vegetarian"]},
    {"name":"Baked salmon with roasted vegetables", "kcal":450, "meal":"Dinner", "diet":["Non-Vegetarian"]}
  ],
  "Middle Eastern": [
    {"name":"Tabbouleh salad", "kcal":300, "meal":"Lunch", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Baba ganoush with pita", "kcal":350, "meal":"Snack", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Lentil & vegetable stew", "kcal":380, "meal":"Dinner", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Shakshuka (eggs in tomato sauce)", "kcal":400, "meal":"Breakfast", "diet":["Eggetarian","Non-Vegetarian"]},
    {"name":"Grilled kebabs with flatbread", "kcal":450, "meal":"Dinner", "diet":["Non-Vegetarian"]},
    {"name":"Grilled chicken shawarma", "kcal":420, "meal":"Lunch", "diet":["Non-Vegetarian"]}
  ],
  "Latin American": [
    {"name":"Black bean & vegetable burrito bowl", "kcal":450, "meal":"Lunch", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Quinoa & black bean salad", "kcal":400, "meal":"Lunch", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Avocado & bean salad", "kcal":350, "meal":"Snack", "diet":["Vegan","Vegetarian","Eggetarian","Non-Vegetarian"]},
    {"name":"Huevos rancheros (eggs, beans & salsa)", "kcal":420, "meal":"Breakfast", "diet":["Eggetarian","Non-Vegetarian"]},
    {"name":"Grilled fish tacos", "kcal":400, "meal":"Dinner", "diet":["Non-Vegetarian"]},
    {"name":"Chicken fajitas with peppers", "kcal":420, "meal":"Dinner", "diet":["Non-Vegetarian"]}
  ],
  "General": [
    {"name":"Mixed salad bowl with legumes and whole grains", "kcal":400, "meal":"Lunch", "diet":["Vegan","Vegetarian","Eggetarian","Jain","Non-Vegetarian"]},
    {"name":"Oats or porridge with fruit and nuts", "kcal":350, "meal":"Breakfast", "diet":["Vegan","Vegetarian","Eggetarian","Jain","Non-Vegetarian"]},
    {"name":"Vegetable and lentil soup", "kcal":320, "meal":"Dinner", "diet":["Vegan","Vegetarian","Eggetarian","Jain","Non-Vegetarian"]},
    {"name":"Grilled protein of choice with steamed vegetables and rice", "kcal":450, "meal":"Dinner", "diet":["Eggetarian","Non-Vegetarian"]}
  ]
};

```

---

## File: `shared\data.diagnostics.js`

```js
window.DIAG = [
  {
    "test": "CBC",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Screens for anemia and infection",
    "symptoms": [
      "Fatigue",
      "Headache",
      "Migraine",
      "Immune Weakness",
      "Frequent Infections",
      "Fever",
      "Bruising Easily",
      "Low Energy",
      "Cold",
      "Eczema",
      "Postpartum Recovery",
      "Pregnancy Discomfort",
      "Underweight",
      "Fainting / Passing Out",
      "Blood in Stool",
      "Balance Issues",
      "Vertigo",
      "Ringing in Ears"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Blood draw",
    "prep": "None",
    "extended_info": "Think of a CBC as a general roll call for your blood cells. It checks your red cells, white cells, and platelets to make sure your immune system is happy and you're not running low on iron or fighting off a hidden bug."
  },
  {
    "test": "Lipid Profile",
    "profile": "Low Risk;Metabolic;Cardiovascular;Cardiometabolic",
    "gender": "All",
    "age": ">30",
    "note": "Checks cholesterol and triglycerides",
    "symptoms": [
      "High Cholesterol",
      "Poor Circulation",
      "Chest Pain",
      "Ringing in Ears"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours)",
    "extended_info": "This is the classic 'good vs. bad' cholesterol check. It measures the fats in your blood to help keep your heart healthy and make sure your arteries stay clear of any traffic jams."
  },
  {
    "test": "Vitamin D",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Monitors bone and immune health",
    "symptoms": [
      "Vitamin D Deficiency",
      "Fatigue",
      "Headache",
      "Migraine",
      "Stress",
      "Back Pain",
      "Muscle Weakness",
      "Depression",
      "Hair Loss",
      "Immune Weakness",
      "Frequent Infections",
      "Joint Stiffness",
      "Poor Concentration",
      "Brain Fog",
      "Low Energy",
      "Osteoporosis",
      "Sciatica",
      "Weak Core"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Blood draw",
    "prep": "None",
    "extended_info": "The 'sunshine vitamin' test! It checks if you have enough Vitamin D, which is super important for keeping your bones strong, your mood up, and your immune system ready to fight."
  },
  {
    "test": "Thyroid Function Test",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Detects thyroid imbalance",
    "symptoms": [
      "Fatigue",
      "Headache",
      "Migraine",
      "Stress",
      "Weight Loss",
      "Overweight",
      "Cold Intolerance",
      "Heat Intolerance",
      "Hair Loss",
      "Dry Skin",
      "Constipation",
      "Irritability",
      "Mood Swings",
      "Brain Fog",
      "Thyroid Disorder",
      "Anxiety",
      "Carpal Tunnel",
      "Frozen Shoulder",
      "Postpartum Recovery",
      "Underweight",
      "Sweaty Hands"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Blood draw",
    "prep": "None",
    "extended_info": "Your thyroid is basically your body's thermostat. This test checks if it's running too hot or too cold, which can explain things like unexplained fatigue, weight changes, or feeling constantly chilly."
  },
  {
    "test": "Basic Metabolic Panel",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Evaluates your metabolism, kidney and electrolyte balance",
    "symptoms": [
      "Fatigue",
      "Headache",
      "Migraine",
      "Nausea",
      "Vomiting",
      "Muscle Weakness",
      "Underweight",
      "Pregnancy Discomfort"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours) recommended",
    "extended_info": "A great all-in-one snapshot of your body's engine. It checks your blood sugar, your hydration (electrolytes), and makes sure your kidneys are filtering waste properly."
  },
  {
    "test": "Iron Studies",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Detects iron deficiency or overload",
    "symptoms": [
      "Iron Deficiency",
      "Fatigue",
      "Headache",
      "Migraine",
      "Hair Loss",
      "Low Energy",
      "Blood in Stool",
      "Balance Issues",
      "Vertigo",
      "Ringing in Ears",
      "Mouth Ulcers",
      "Postpartum Recovery"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours) recommended",
    "extended_info": "This checks your body's iron supply. It looks at how much iron you have in the bank and whether it's actually getting delivered to where you need it for energy."
  },
  {
    "test": "Urinalysis",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Screens for kidney and urinary tract health",
    "symptoms": [
      "Urinary Tract Infection",
      "Frequent Urination",
      "Kidney Stones",
      "Pregnancy Discomfort"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Urine sample",
    "prep": "None (midstream, clean-catch)",
    "extended_info": "A simple pee test that tells us a surprising amount about what your kidneys are flushing out. It’s great for catching early signs of urinary bugs, kidney issues, or even how your body handles sugar."
  },
  {
    "test": "Electrolyte Panel",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Checks sodium",
    "symptoms": [
      "Muscle Weakness",
      "Leg Cramps",
      "Heart Palpitations",
      "Nausea",
      "Vomiting"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "None",
    "extended_info": "Checks your body's internal spark plugs—like sodium and potassium. If you've been having muscle cramps, feeling dizzy, or are just super dehydrated, this tells us what needs topping up."
  },
  {
    "test": "Calcium Test",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Monitors bone and heart health",
    "symptoms": [
      "Calcium Deficiency",
      "Back Pain",
      "Muscle Weakness",
      "Osteoporosis",
      "Leg Cramps"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "None",
    "extended_info": "Not just for strong bones! Calcium acts like a messenger for your muscles and nerves. This checks if you have exactly the right amount floating in your blood to keep everything firing smoothly."
  },
  {
    "test": "Vitamin B12",
    "profile": "Low Risk;Cardiometabolic",
    "gender": "All",
    "age": "All",
    "note": "Detects deficiency common in restricted diets",
    "symptoms": [
      "B12 Deficiency",
      "Fatigue",
      "Headache",
      "Migraine",
      "Stress",
      "Numbness or Tingling",
      "Memory Loss",
      "Poor Concentration",
      "Brain Fog",
      "Low Energy",
      "Balance Issues",
      "Vertigo",
      "Ringing in Ears",
      "Mouth Ulcers"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours) recommended",
    "extended_info": "B12 is brain and nerve fuel. If you're feeling unusually tired, foggy, or getting weird tingling in your hands and feet, this test checks if your tank is running low."
  },
  {
    "test": "Folic Acid",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Checks for anemia risk",
    "symptoms": [
      "Fatigue",
      "Low Energy"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours) recommended",
    "extended_info": "Folic acid (Vitamin B9) helps your body build fresh, healthy cells. It's especially famous for supporting pregnancy, but everyone needs it to keep their energy up and their blood cells happy."
  },
  {
    "test": "ESR",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Inflammation marker",
    "symptoms": [
      "Inflammation",
      "Arthritis",
      "Joint Stiffness",
      "Fever",
      "Fatigue",
      "Neck Pain",
      "Shoulder Pain",
      "Psoriasis",
      "Plantar Fasciitis"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "None",
    "extended_info": "A simple inflammation radar. It measures how quickly your red blood cells settle in a tube—if they fall too fast, it's a hint that there's some hidden inflammation or stress somewhere in your body."
  },
  {
    "test": "CRP",
    "profile": "Low Risk;Metabolic",
    "gender": "All",
    "age": "All",
    "note": "Detects systemic inflammation",
    "symptoms": [
      "Inflammation",
      "Arthritis",
      "Joint Stiffness",
      "Fever",
      "Fatigue",
      "Neck Pain",
      "Shoulder Pain",
      "Psoriasis",
      "Sciatica",
      "Gut Health",
      "Cold",
      "Plantar Fasciitis"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "None",
    "extended_info": "Your liver releases CRP when something is irritating your body. It's a quick, sensitive way to spot active inflammation, whether it's from a stiff joint, an infection, or even heart stress."
  },
  {
    "test": "Homocysteine",
    "profile": "Low Risk;Cardiovascular",
    "gender": "All",
    "age": ">30",
    "note": "Cardiovascular risk marker",
    "symptoms": [
      "High Cholesterol",
      "Poor Circulation"
    ],
    "exclusions": [],
    "clinical_tier": 3,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours)",
    "extended_info": "Homocysteine is an amino acid that can irritate your blood vessels if it builds up too much. Checking it helps us peek at your long-term heart health and make sure your B-vitamins are doing their job."
  },
  {
    "test": "Uric Acid",
    "profile": "Low Risk;Metabolic",
    "gender": "All",
    "age": ">30",
    "note": "Gout and metabolic syndrome marker",
    "symptoms": [
      "Knee Pain",
      "Arthritis",
      "Joint Stiffness",
      "Plantar Fasciitis",
      "Foot Pain",
      "Toe Pain"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours) recommended",
    "extended_info": "Uric acid is a normal waste product, but if your body makes too much (or doesn't clear it out), it can crystallize in your joints and cause achy toes or gout. This test catches that buildup early."
  },
  {
    "test": "Liver Function Tests",
    "profile": "Metabolic;Cardiometabolic;Cardiovascular",
    "gender": "All",
    "age": ">30",
    "note": "Screens for liver health",
    "symptoms": [
      "Fatigue",
      "Bloating",
      "Indigestion",
      "Itching",
      "Loss of Appetite",
      "Nausea",
      "Fatty Liver",
      "Liver Disorder",
      "Acid Reflux",
      "Gut Health",
      "Pancreatitis",
      "Muscle Weakness",
      "Back Pain"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours) recommended",
    "extended_info": "A full report card for your liver! It checks the enzymes and proteins your liver makes to ensure your body's main detox factory is happy and not overworked."
  },
  {
    "test": "Kidney Function Tests",
    "profile": "Metabolic",
    "gender": "All",
    "age": ">30",
    "note": "Detects kidney disease",
    "symptoms": [
      "Edema",
      "Fatigue",
      "Frequent Urination",
      "High Blood Pressure",
      "Swelling"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Blood draw (sometimes with urine)",
    "prep": "Fasting (8-12 hours) recommended",
    "extended_info": "Your kidneys are your body's natural water filters. This panel checks if they are smoothly clearing out waste products or if they're starting to get a little clogged up."
  },
  {
    "test": "Fasting Glucose",
    "profile": "Metabolic",
    "gender": "All",
    "age": ">30",
    "note": "Detects diabetes risk",
    "symptoms": [
      "Fatigue",
      "Frequent Urination",
      "Excessive Thirst",
      "Sugar Cravings",
      "Diabetes",
      "Carpal Tunnel",
      "Sweaty Hands",
      "Plantar Fasciitis",
      "Blurry Vision",
      "Fainting / Passing Out",
      "Obesity",
      "Overweight",
      "PCOS"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours)",
    "extended_info": "The classic blood sugar check. By testing you after you've fasted, it shows exactly how well your body handles sugar when it's at rest, giving a great early heads-up on diabetes risk."
  },
  {
    "test": "HbA1c",
    "profile": "Metabolic;Cardiometabolic",
    "gender": "All",
    "age": "30-50;>50",
    "note": "Measures long-term glucose control",
    "symptoms": [
      "Fatigue",
      "Frequent Urination",
      "Excessive Thirst",
      "Sugar Cravings",
      "Diabetes",
      "Frozen Shoulder",
      "Sweaty Hands",
      "Plantar Fasciitis",
      "Blurry Vision"
    ],
    "exclusions": [
      "Currently pregnant"
    ],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "None",
    "extended_info": "Instead of just a single snapshot, HbA1c looks at the 'sugar coating' on your red blood cells to give us a 90-day average of your blood sugar. It's the ultimate 'no cheating' test for metabolic health."
  },
  {
    "test": "OGTT",
    "profile": "Metabolic",
    "gender": "All",
    "age": ">30",
    "note": "Oral glucose tolerance test",
    "symptoms": [
      "Fatigue",
      "Sugar Cravings",
      "Frequent Urination",
      "Diabetes"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw (Multiple)",
    "prep": "Fasting (8-12 hours), then drink a glucose liquid",
    "extended_info": "A bit more involved than a regular blood sugar check. You drink a sweet liquid, and we draw your blood a few times over a couple of hours to see exactly how well your body clears the sugar."
  },
  {
    "test": "Insulin",
    "profile": "Metabolic",
    "gender": "All",
    "age": ">30",
    "note": "Detects insulin resistance",
    "symptoms": [
      "Sugar Cravings",
      "Emotional Eating",
      "Fatigue",
      "Obesity",
      "Overweight",
      "PCOS"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours)",
    "extended_info": "Checking insulin tells us how hard your pancreas is working to keep your blood sugar normal. If it's working overtime to push sugar into your cells, it's an early clue for insulin resistance."
  },
  {
    "test": "C-Peptide",
    "profile": "Metabolic",
    "gender": "All",
    "age": ">30",
    "note": "Assesses pancreatic function",
    "symptoms": [
      "Fatigue",
      "Sugar Cravings",
      "Diabetes"
    ],
    "exclusions": [],
    "clinical_tier": 3,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours)",
    "extended_info": "A specialized test that measures exactly how much natural insulin your pancreas is still making. It helps doctors easily tell the difference between different types of diabetes."
  },
  {
    "test": "Microalbuminuria",
    "profile": "Metabolic",
    "gender": "All",
    "age": ">30",
    "note": "Early kidney damage marker",
    "symptoms": [
      "Edema",
      "High Blood Pressure",
      "Diabetes",
      "Swelling"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Urine sample",
    "prep": "None",
    "extended_info": "A simple pee test that looks for tiny amounts of protein. It's a fantastic early warning system to make sure your kidneys aren't feeling the strain from high blood pressure or sugar."
  },
  {
    "test": "Lipid Subfractions",
    "profile": "Metabolic",
    "gender": "All",
    "age": ">30",
    "note": "Advanced cholesterol profiling",
    "symptoms": [
      "High Cholesterol"
    ],
    "exclusions": [],
    "clinical_tier": 3,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours)",
    "extended_info": "Think of this as a high-definition version of a cholesterol test. It looks at the actual size and density of your cholesterol particles to give a much deeper look at your heart risk."
  },
  {
    "test": "Apolipoprotein B",
    "profile": "Metabolic",
    "gender": "All",
    "age": ">30",
    "note": "Cardiovascular risk marker",
    "symptoms": [
      "High Cholesterol"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours)",
    "extended_info": "ApoB is the actual protein that carries 'bad' cholesterol through your blood. Counting these carriers often gives a more accurate picture of your heart health than standard cholesterol tests."
  },
  {
    "test": "Lp(a)",
    "profile": "Metabolic;Cardiovascular",
    "gender": "All",
    "age": ">30",
    "note": "Genetic cholesterol risk marker",
    "symptoms": [
      "High Cholesterol"
    ],
    "exclusions": [],
    "clinical_tier": 3,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours)",
    "extended_info": "A special, genetically inherited type of 'sticky' cholesterol. You usually only need to check this once in your life to see if you have a hidden family risk for heart disease."
  },
  {
    "test": "Creatinine",
    "profile": "Metabolic",
    "gender": "All",
    "age": ">30",
    "note": "Kidney function marker",
    "symptoms": [
      "Edema",
      "Fatigue",
      "Swelling",
      "High Blood Pressure"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "None",
    "extended_info": "A normal waste product from everyday muscle wear and tear. Your kidneys usually filter it out perfectly, so measuring it tells us exactly how well those filters are working."
  },
  {
    "test": "Troponin",
    "profile": "Cardiovascular",
    "gender": "All",
    "age": ">40",
    "note": "Heart attack marker",
    "symptoms": [
      "Chest Pain",
      "Heart Palpitations"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "None",
    "extended_info": "A protein released when the heart muscle is stressed or injured. It's usually checked right away if you're having chest pain to make sure your heart is okay."
  },
  {
    "test": "BNP",
    "profile": "Cardiovascular",
    "gender": "All",
    "age": ">40",
    "note": "Heart failure marker",
    "symptoms": [
      "Shortness of Breath",
      "Edema",
      "Fatigue",
      "Swelling"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "None",
    "extended_info": "A hormone your heart releases when it's working too hard or feeling stretched. It's a great test to check if shortness of breath is coming from your heart or your lungs."
  },
  {
    "test": "ECG",
    "profile": "Cardiovascular",
    "gender": "All",
    "age": ">40",
    "note": "Detects heart rhythm issues",
    "symptoms": [
      "Chest Pain",
      "Heart Palpitations",
      "Shortness of Breath",
      "Vertigo",
      "Fainting / Passing Out"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Physical exam (Skin sensors)",
    "prep": "None",
    "extended_info": "An electrocardiogram is a quick, painless test that records the electrical signals in your heart. It's the standard go-to for checking your heart rhythm and catching palpitations."
  },
  {
    "test": "Stress Test",
    "profile": "Cardiovascular",
    "gender": "All",
    "age": ">40",
    "note": "Assesses heart under exertion",
    "symptoms": [
      "Chest Pain",
      "Shortness of Breath"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Physical exam (Treadmill/Bike)",
    "prep": "Wear comfortable clothes, avoid caffeine",
    "extended_info": "We put you on a treadmill or bike and monitor your heart while it works hard. It helps uncover hidden blood flow issues that only show up when you're exercising."
  },
  {
    "test": "Echocardiogram",
    "profile": "Cardiovascular",
    "gender": "All",
    "age": ">40",
    "note": "Ultrasound of heart function",
    "symptoms": [
      "Shortness of Breath",
      "Heart Palpitations",
      "Edema",
      "Fatigue",
      "Swelling"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Imaging (Ultrasound)",
    "prep": "None",
    "extended_info": "An ultrasound for your heart! It uses sound waves to create a moving picture, letting us see exactly how well your heart valves are working and how strongly the muscle is pumping."
  },
  {
    "test": "Blood Pressure Monitoring",
    "profile": "Cardiovascular",
    "gender": "All",
    "age": "All",
    "note": "Identifies hypertension",
    "symptoms": [
      "High Blood Pressure",
      "Low Blood Pressure",
      "Headache",
      "Vertigo",
      "Stress",
      "Blurry Vision",
      "Fainting / Passing Out",
      "Ringing in Ears"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Physical exam",
    "prep": "Sit quietly for 5 minutes beforehand",
    "extended_info": "The classic arm-squeeze test. It measures how hard your blood is pushing against your artery walls. It is one of the fastest, easiest ways to catch hidden stress on your heart."
  },
  {
    "test": "Chest X-ray",
    "profile": "Cardiovascular",
    "gender": "All",
    "age": ">40",
    "note": "Screens for lung and heart enlargement",
    "symptoms": [
      "Shortness of Breath",
      "Chest Pain",
      "Bronchitis",
      "Chronic Cough"
    ],
    "exclusions": [
      "Currently pregnant"
    ],
    "clinical_tier": 2,
    "sample_type": "Imaging (X-ray)",
    "prep": "None",
    "extended_info": "A quick snapshot of the inside of your chest. It helps doctors make sure your heart is the right size and that your lungs are clear and healthy."
  },
  {
    "test": "Spirometry",
    "profile": "Cardiovascular;Cardiometabolic",
    "gender": "All",
    "age": "All",
    "note": "Evaluates lung function",
    "symptoms": [
      "Shortness of Breath",
      "Asthma",
      "Bronchitis",
      "Chronic Cough"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Physical exam (Breathing)",
    "prep": "None",
    "extended_info": "A simple breathing test where you blow hard into a tube. It shows exactly how much air your lungs can hold and how quickly you can empty them out."
  },
  {
    "test": "Pulse Oximetry",
    "profile": "Cardiovascular",
    "gender": "All",
    "age": "All",
    "note": "Checks oxygen saturation",
    "symptoms": [
      "Shortness of Breath"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Physical exam (Sensor)",
    "prep": "None",
    "extended_info": "That little clip they put on your finger! It shines a light through your skin to instantly check how well oxygen is making its way from your lungs to the rest of your body."
  },
  {
    "test": "Holter Monitor",
    "profile": "Cardiovascular",
    "gender": "All",
    "age": ">40",
    "note": "24-hour ECG monitoring",
    "symptoms": [
      "Heart Palpitations",
      "Chest Pain",
      "Fainting / Passing Out"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Wearable sensor",
    "prep": "Shower beforehand (you cannot get the device wet)",
    "extended_info": "Think of it as a portable ECG. You wear it for 24 to 48 hours to record your heart's rhythm as you go about your normal day, catching flutters that might hide during a quick office visit."
  },
  {
    "test": "Coronary Calcium Score",
    "profile": "Cardiovascular",
    "gender": "All",
    "age": ">40",
    "note": "Detects coronary artery calcification",
    "symptoms": [
      "Chest Pain",
      "High Cholesterol"
    ],
    "exclusions": [
      "Currently pregnant"
    ],
    "clinical_tier": 2,
    "sample_type": "Imaging (CT Scan)",
    "prep": "Avoid caffeine before the test",
    "extended_info": "A fast, specialized CT scan that looks for hardened plaque inside your heart's arteries. It is a fantastic tool to figure out your true, personalized risk for heart disease."
  },
  {
    "test": "CT Angiography",
    "profile": "Cardiovascular",
    "gender": "All",
    "age": ">50",
    "note": "Advanced heart vessel imaging",
    "symptoms": [
      "Chest Pain"
    ],
    "exclusions": [
      "Currently pregnant"
    ],
    "clinical_tier": 3,
    "sample_type": "Imaging (CT with contrast)",
    "prep": "Fasting (a few hours), IV placement",
    "extended_info": "A high-tech 3D scan of your heart and blood vessels. We use a special dye to make your arteries light up on the screen, letting us see exactly where blood flow might be getting pinched."
  },
  {
    "test": "Ankle-Brachial Index",
    "profile": "Cardiovascular",
    "gender": "All",
    "age": ">40",
    "note": "Detects peripheral artery disease",
    "symptoms": [
      "Leg Pain",
      "Poor Circulation",
      "Varicose Veins",
      "Numbness or Tingling",
      "Foot Pain"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Physical exam",
    "prep": "None",
    "extended_info": "A simple check that compares the blood pressure in your ankle to the pressure in your arm. If the ankle pressure is lower, it's a hint that your leg arteries might be narrowing."
  },
  {
    "test": "PSA",
    "profile": "Age Specific;Low Risk",
    "gender": "Male",
    "age": ">50",
    "note": "Prostate cancer screening",
    "symptoms": [
      "Frequent Urination"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Blood draw",
    "prep": "Avoid intense exercise (like cycling) 48 hours prior",
    "extended_info": "The Prostate-Specific Antigen test checks a protein made by the prostate. It is a baseline screening tool used to check for prostate inflammation, enlargement, or early signs of cancer."
  },
  {
    "test": "Testosterone",
    "profile": "Low Risk;Cardiometabolic",
    "gender": "Male",
    "age": "All",
    "note": "Checks hormone balance",
    "symptoms": [
      "Low Energy",
      "Skin Acne",
      "Infertility",
      "Overtraining"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "Morning draw recommended (before 10 AM)",
    "extended_info": "Checks your main male sex hormone. Since testosterone levels naturally peak in the morning and affect energy, mood, and muscle recovery, we usually want to draw this one early."
  },
  {
    "test": "Scrotal Ultrasound",
    "profile": "Cardiometabolic",
    "gender": "Male",
    "age": ">40",
    "note": "Detects testicular abnormalities",
    "symptoms": [],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Imaging (Ultrasound)",
    "prep": "None",
    "extended_info": "A quick, painless ultrasound that uses sound waves to check the health of the testicles and surrounding tissues, looking for fluid, swelling, or lumps."
  },
  {
    "test": "Mammography",
    "profile": "Female Specific;Age Specific;Low Risk",
    "gender": "Female",
    "age": ">40",
    "note": "Breast cancer screening",
    "symptoms": [
      "Palpable Lump"
    ],
    "exclusions": [
      "Currently pregnant"
    ],
    "clinical_tier": 1,
    "sample_type": "Imaging (X-ray)",
    "prep": "Do not wear deodorant or powder on the day of the exam",
    "extended_info": "A specialized X-ray for the breasts. It is the gold standard for catching early signs of breast changes long before they can be felt during a normal physical exam."
  },
  {
    "test": "Pap Smear",
    "profile": "Female Specific;Low Risk",
    "gender": "Female",
    "age": ">21",
    "note": "Cervical cancer screening",
    "symptoms": [
      "Menstrual Pain"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Physical exam (Swab)",
    "prep": "Avoid scheduling during your period",
    "extended_info": "A gentle swab of the cervix during a pelvic exam. It looks for early cell changes so we can keep things healthy and catch any issues years before they turn into cervical cancer."
  },
  {
    "test": "CA-125",
    "profile": "Female Specific",
    "gender": "Female",
    "age": ">40",
    "note": "Ovarian cancer marker",
    "symptoms": [
      "Bloating",
      "Palpable Lump"
    ],
    "exclusions": [],
    "clinical_tier": 3,
    "sample_type": "Blood draw",
    "prep": "None",
    "extended_info": "A blood test that looks for a specific protein. While it's mainly used to monitor ovarian cancer, it can also go up for benign reasons like endometriosis or a normal menstrual cycle."
  },
  {
    "test": "Bone Density (DEXA)",
    "profile": "Low Risk;Metabolic",
    "gender": "Female",
    "age": ">50",
    "note": "Osteoporosis risk",
    "symptoms": [
      "Osteoporosis",
      "Back Pain",
      "Poor Posture",
      "Menopause Symptoms",
      "Joint Stiffness",
      "Hip Pain",
      "Slouching"
    ],
    "exclusions": [
      "Currently pregnant"
    ],
    "clinical_tier": 1,
    "sample_type": "Imaging (Low-dose X-ray)",
    "prep": "Stop calcium supplements 24 hours before",
    "extended_info": "A super-fast, low-dose X-ray that checks how dense and strong your bones are. It is the absolute best way to catch osteoporosis early and protect your skeleton."
  },
  {
    "test": "FSH/LH",
    "profile": "Female Specific",
    "gender": "Female",
    "age": "All",
    "note": "Hormone balance",
    "symptoms": [
      "Menstrual Pain",
      "Menopause Symptoms",
      "Hot Flashes",
      "Night Sweats",
      "Infertility",
      "PCOS",
      "Sweaty Hands"
    ],
    "exclusions": [
      "Currently pregnant",
      "Post-menopausal"
    ],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "Timing depends on your menstrual cycle",
    "extended_info": "These are the messenger hormones your brain sends to your ovaries. Checking them helps us understand how your cycle is communicating, which is great for investigating irregular periods or fertility."
  },
  {
    "test": "Estradiol",
    "profile": "Female Specific",
    "gender": "Female",
    "age": "All",
    "note": "Estrogen levels",
    "symptoms": [
      "Mood Swings",
      "Menstrual Pain",
      "Menopause Symptoms",
      "Hot Flashes",
      "Night Sweats",
      "Infertility",
      "Sweaty Hands"
    ],
    "exclusions": [
      "Currently pregnant",
      "Post-menopausal"
    ],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "Timing depends on your menstrual cycle",
    "extended_info": "Measures your primary form of estrogen. It's a key player in female health, and checking it helps uncover the 'why' behind mood shifts, cycle changes, or hot flashes."
  },
  {
    "test": "Progesterone",
    "profile": "Female Specific",
    "gender": "Female",
    "age": "All",
    "note": "Reproductive health",
    "symptoms": [
      "Menstrual Pain",
      "Mood Swings",
      "Infertility"
    ],
    "exclusions": [
      "Currently pregnant",
      "Post-menopausal"
    ],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "Usually drawn mid-luteal phase (days 19-21)",
    "extended_info": "The 'calming' hormone that balances out estrogen and prepares the body for pregnancy. We test this at very specific times in your cycle to make sure you are ovulating properly."
  },
  {
    "test": "BRCA Genetic Test",
    "profile": "Female Specific",
    "gender": "Female",
    "age": ">30",
    "note": "Breast/ovarian cancer risk",
    "symptoms": [],
    "exclusions": [],
    "clinical_tier": 3,
    "sample_type": "Blood draw or Saliva",
    "prep": "None",
    "extended_info": "A specialized DNA test that looks for inherited gene mutations. It is usually only recommended if you have a strong family history of breast or ovarian cancer."
  },
  {
    "test": "Colonoscopy",
    "profile": "Age Specific",
    "gender": "All",
    "age": ">45",
    "note": "Colorectal cancer screening",
    "symptoms": [
      "Constipation",
      "Diarrhea",
      "Irritable Bowel Syndrome",
      "Hemorrhoids",
      "Gut Health",
      "Blood in Stool"
    ],
    "exclusions": [
      "Currently pregnant"
    ],
    "clinical_tier": 1,
    "sample_type": "Procedure (Endoscopy)",
    "prep": "Liquid diet and bowel prep the day prior",
    "extended_info": "A doctor uses a small camera to look inside the colon. It is the most powerful tool we have to catch and prevent colon cancer, usually acting as a 10-year 'all clear' once it's done."
  },
  {
    "test": "FIT Test",
    "profile": "Age Specific",
    "gender": "All",
    "age": ">45",
    "note": "Fecal occult blood test",
    "symptoms": [
      "Hemorrhoids",
      "Irritable Bowel Syndrome",
      "Ulcer",
      "Blood in Stool"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Stool sample",
    "prep": "None",
    "extended_info": "A super simple, at-home test that looks for tiny, hidden traces of blood in your stool. It is a fantastic, non-invasive first step for colon cancer screening."
  },
  {
    "test": "Sigmoidoscopy",
    "profile": "Age Specific",
    "gender": "All",
    "age": ">45",
    "note": "Lower colon screening",
    "symptoms": [
      "Constipation",
      "Diarrhea",
      "Hemorrhoids",
      "Blood in Stool"
    ],
    "exclusions": [
      "Currently pregnant"
    ],
    "clinical_tier": 2,
    "sample_type": "Procedure (Endoscopy)",
    "prep": "Liquid diet and bowel prep the day prior",
    "extended_info": "Like a mini-colonoscopy. It uses a small camera to check just the lower part of your colon. It's quicker and requires less prep, but still gives doctors a great look at your gut health."
  },
  {
    "test": "Eye Exam",
    "profile": "Age Specific",
    "gender": "All",
    "age": ">40",
    "note": "Detects glaucoma",
    "symptoms": [
      "Eye Strain",
      "Eye Dryness",
      "Blurry Vision",
      "Watery Eyes"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Physical exam",
    "prep": "None",
    "extended_info": "A standard checkup for your vision and eye health. Beyond just seeing if you need glasses, it helps catch quiet issues like glaucoma or early signs of diabetes in your eyes."
  },
  {
    "test": "Hearing Test",
    "profile": "Age Specific",
    "gender": "All",
    "age": ">50",
    "note": "Detects hearing loss",
    "symptoms": [
      "Hearing Loss",
      "Ringing in Ears"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Physical exam",
    "prep": "None",
    "extended_info": "A quick, painless check with some headphones to see exactly which pitches and volumes you might be missing. Great for keeping your ears sharp as you age."
  },
  {
    "test": "Cognitive Screening",
    "profile": "Age Specific",
    "gender": "All",
    "age": ">60",
    "note": "Detects dementia risk",
    "symptoms": [
      "Memory Loss",
      "Poor Concentration",
      "Brain Fog",
      "Cognitive Decline"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Questionnaire/Exam",
    "prep": "None",
    "extended_info": "A friendly, conversational checkup for your memory and thinking skills. It's like a wellness check for your brain to catch any early signs of mental fog."
  },
  {
    "test": "Skin Cancer Screening",
    "profile": "Age Specific",
    "gender": "All",
    "age": ">40",
    "note": "Detects melanoma",
    "symptoms": [
      "Skin Rash"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Physical exam",
    "prep": "None",
    "extended_info": "A head-to-toe look at your freckles and moles. A dermatologist simply checks your skin to make sure nothing is changing shape or acting suspicious."
  },
  {
    "test": "Dental Exam",
    "profile": "Age Specific",
    "gender": "All",
    "age": "All",
    "note": "Oral health",
    "symptoms": [
      "Dental Pain",
      "Jaw Pain",
      "Mouth Ulcers"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Physical exam",
    "prep": "None",
    "extended_info": "Your regular dentist visit! Beyond keeping your teeth clean, looking in your mouth actually gives doctors huge clues about your heart health and hidden inflammation."
  },
  {
    "test": "Sleep Study",
    "profile": "Age Specific;Cardiometabolic",
    "gender": "All",
    "age": "All",
    "note": "Detects sleep apnea",
    "symptoms": [
      "Insomnia",
      "Snoring",
      "Fatigue"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Overnight monitoring",
    "prep": "None",
    "extended_info": "We monitor your breathing and heart rate while you snooze. It is the absolute best way to figure out why you're still exhausted after 8 hours or if you have sleep apnea."
  },
  {
    "test": "Allergy Panel",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Detects common allergies",
    "symptoms": [
      "Allergies",
      "Skin Rash",
      "Sinus Congestion",
      "Itching",
      "Eczema",
      "Chronic Cough"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw or Skin prick",
    "prep": "Stop antihistamines a few days prior",
    "extended_info": "Tired of sneezing? This test checks your blood or skin against common triggers like pollen, pet dander, or foods so you finally know exactly what to avoid."
  },
  {
    "test": "HIV Test",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Screens for HIV infection",
    "symptoms": [],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Blood draw or Swab",
    "prep": "None",
    "extended_info": "A standard, confidential blood or saliva check to screen for the virus. Knowing your status is just a routine part of staying on top of your long-term health."
  },
  {
    "test": "Hepatitis B Surface Antigen",
    "profile": "Low Risk;Metabolic",
    "gender": "All",
    "age": "All",
    "note": "Screens for hepatitis B",
    "symptoms": [
      "Fatigue",
      "Loss of Appetite"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Blood draw",
    "prep": "None",
    "extended_info": "Checks if the Hepatitis B virus is currently hanging out in your liver. It's a key routine screen to protect your liver's long-term health."
  },
  {
    "test": "Hepatitis C Antibody",
    "profile": "Low Risk;Metabolic",
    "gender": "All",
    "age": "All",
    "note": "Screens for hepatitis C",
    "symptoms": [
      "Fatigue",
      "Loss of Appetite"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Blood draw",
    "prep": "None",
    "extended_info": "Looks to see if your immune system has ever had to fight off Hepatitis C. Since it often has no symptoms, a quick check keeps your liver safe."
  },
  {
    "test": "Tuberculosis Test",
    "profile": "Low Risk;Cardiovascular",
    "gender": "All",
    "age": "All",
    "note": "Screens for TB infection",
    "symptoms": [
      "Fever",
      "Fatigue"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Skin prick or Blood draw",
    "prep": "None",
    "extended_info": "A tiny skin prick or blood draw to check if you've been exposed to TB bacteria, even if you aren't actively coughing or feeling sick."
  },
  {
    "test": "Syphilis Test",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Screens for syphilis",
    "symptoms": [],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Blood draw",
    "prep": "None",
    "extended_info": "A simple blood test to check for this common bacterial infection. Catching it early means it can be easily cleared up with standard antibiotics."
  },
  {
    "test": "Chlamydia Test",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Screens for chlamydia",
    "symptoms": [
      "Urinary Tract Infection"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Urine sample or Swab",
    "prep": "None",
    "extended_info": "A completely painless urine test or quick swab. It's a super standard check for one of the most common, sneaky infections out there."
  },
  {
    "test": "Gonorrhea Test",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Screens for gonorrhea",
    "symptoms": [
      "Urinary Tract Infection"
    ],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Urine sample or Swab",
    "prep": "None",
    "extended_info": "Usually done right alongside a Chlamydia check using a simple urine sample. Quick, painless, and keeps your reproductive health on track."
  },
  {
    "test": "HPV Test",
    "profile": "Female Specific",
    "gender": "Female",
    "age": ">30",
    "note": "Detects HPV infection",
    "symptoms": [],
    "exclusions": [],
    "clinical_tier": 1,
    "sample_type": "Physical exam (Swab)",
    "prep": "Avoid scheduling during your period",
    "extended_info": "A simple swab, usually done during a Pap smear. It looks for the specific strains of a common virus that can eventually cause cervical changes."
  },
  {
    "test": "Vitamin A",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Checks vision and immune health",
    "symptoms": [
      "Eye Dryness",
      "Dry Skin"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours) recommended",
    "extended_info": "Checks your levels of this key nutrient. You need it for sharp vision, glowing skin, and a happy, healthy immune system."
  },
  {
    "test": "Vitamin E",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Antioxidant status",
    "symptoms": [],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours) recommended",
    "extended_info": "Measures a powerful antioxidant in your blood that acts like a bodyguard for your cells, protecting them from damage and keeping your nerves healthy."
  },
  {
    "test": "Vitamin K",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Blood clotting health",
    "symptoms": [
      "Bruising Easily"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours) recommended",
    "extended_info": "This vitamin is the unsung hero of healthy blood clotting and bone strength. We check this if you're bruising easily or having trouble healing."
  },
  {
    "test": "Magnesium",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Electrolyte balance",
    "symptoms": [
      "Muscle Weakness",
      "Leg Cramps",
      "Restlessness",
      "Insomnia"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours) recommended",
    "extended_info": "Checking your magnesium levels is great if your muscles are cramping or you can't sleep. It is the ultimate 'relaxation mineral' that helps your nerves and muscles chill out."
  },
  {
    "test": "Zinc",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Immune and metabolic health",
    "symptoms": [
      "Hair Loss",
      "Immune Weakness",
      "Frequent Infections",
      "Dandruff"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours) recommended",
    "extended_info": "Zinc is your immune system's best friend. This checks if you have enough of it to keep your skin clear, your hair healthy, and to help ward off those pesky seasonal colds."
  },
  {
    "test": "Selenium",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Antioxidant mineral",
    "symptoms": [],
    "exclusions": [],
    "clinical_tier": 3,
    "sample_type": "Blood draw",
    "prep": "None",
    "extended_info": "An essential trace mineral that acts like an antioxidant. It helps protect your cells from daily damage and keeps your thyroid running smoothly."
  },
  {
    "test": "Copper",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Trace mineral balance",
    "symptoms": [],
    "exclusions": [],
    "clinical_tier": 3,
    "sample_type": "Blood draw",
    "prep": "None",
    "extended_info": "Copper helps your body make energy and keeps your blood vessels and nerves healthy. We usually check this only if you have unusual nerve or blood issues."
  },
  {
    "test": "Iodine",
    "profile": "Low Risk",
    "gender": "All",
    "age": "All",
    "note": "Thyroid health",
    "symptoms": [
      "Thyroid Disorder",
      "Fatigue"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw or Urine sample",
    "prep": "None",
    "extended_info": "Iodine is the key ingredient your thyroid needs to make hormones. This checks if you're getting enough from your diet to keep your metabolism humming happily."
  },
  {
    "test": "Cortisol",
    "profile": "Metabolic;Cardiometabolic",
    "gender": "All",
    "age": "All",
    "note": "Stress hormone marker",
    "symptoms": [
      "Stress",
      "Burnout",
      "Overweight",
      "Fatigue",
      "Insomnia",
      "Anxiety",
      "Sweaty Hands"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw or Saliva",
    "prep": "Morning draw (Usually 8 AM)",
    "extended_info": "The famous 'stress hormone'. Checking this first thing in the morning tells us if your body's stress-response system is functioning normally or if it is stuck in overdrive."
  },
  {
    "test": "DHEA-S",
    "profile": "Metabolic;Cardiometabolic",
    "gender": "All",
    "age": "All",
    "note": "Adrenal function",
    "symptoms": [
      "Low Energy",
      "Burnout",
      "Skin Acne"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "None",
    "extended_info": "A hormone made by your adrenal glands. It's a great marker to see how well your body is managing long-term stress and keeping your other hormones balanced."
  },
  {
    "test": "Leptin",
    "profile": "Metabolic",
    "gender": "All",
    "age": ">30",
    "note": "Hormone linked to obesity",
    "symptoms": [
      "Emotional Eating",
      "Overweight",
      "Obesity"
    ],
    "exclusions": [],
    "clinical_tier": 3,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours)",
    "extended_info": "The 'fullness' hormone. If this is out of balance, your brain might not get the signal that you've eaten enough, which explains why you might always feel hungry."
  },
  {
    "test": "Adiponectin",
    "profile": "Metabolic",
    "gender": "All",
    "age": ">30",
    "note": "Metabolic health marker",
    "symptoms": [
      "Overweight",
      "Obesity"
    ],
    "exclusions": [],
    "clinical_tier": 3,
    "sample_type": "Blood draw",
    "prep": "Fasting (8-12 hours)",
    "extended_info": "A hormone produced by your fat cells that actually helps burn fat and lower blood sugar. High levels are a fantastic sign of a healthy, efficient metabolism!"
  },
  {
    "test": "CK (Creatine Kinase)",
    "profile": "Cardiovascular",
    "gender": "All",
    "age": ">40",
    "note": "Muscle and heart enzyme",
    "symptoms": [
      "Muscle Weakness",
      "Sports Injury",
      "Sprain",
      "Strain",
      "Recovery Fatigue",
      "Overtraining",
      "Weak Core"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Blood draw",
    "prep": "Avoid heavy exercise 24 hours prior",
    "extended_info": "An enzyme found in your muscles. If you've been working out way too hard or have a sneaky muscle injury, CK levels will spike to let us know your muscles are stressed."
  },
  {
    "test": "Myoglobin",
    "profile": "Cardiovascular",
    "gender": "All",
    "age": ">40",
    "note": "Early heart attack marker",
    "symptoms": [
      "Muscle Weakness",
      "Sports Injury",
      "Recovery Fatigue"
    ],
    "exclusions": [],
    "clinical_tier": 3,
    "sample_type": "Blood draw",
    "prep": "None",
    "extended_info": "A protein in your heart and skeletal muscles that catches oxygen. If it shows up in your blood, it usually means some muscle tissue has recently been injured or overworked."
  },
  {
    "test": "Pulmonary Function Test",
    "profile": "Cardiovascular;Cardiometabolic",
    "gender": "All",
    "age": "All",
    "note": "Lung health",
    "symptoms": [
      "Shortness of Breath",
      "Asthma",
      "Bronchitis"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Physical exam (Breathing)",
    "prep": "Don't smoke or eat a heavy meal before the test",
    "extended_info": "A complete workout for your lungs! You breathe into a special machine that measures exactly how well your lungs take in and release air."
  },
  {
    "test": "Arterial Blood Gas",
    "profile": "Cardiovascular",
    "gender": "All",
    "age": ">40",
    "note": "Checks oxygen and CO2 balance",
    "symptoms": [
      "Shortness of Breath"
    ],
    "exclusions": [],
    "clinical_tier": 3,
    "sample_type": "Blood draw (Artery)",
    "prep": "None",
    "extended_info": "Instead of taking blood from a vein, we take it directly from an artery to see exactly how much oxygen and carbon dioxide are currently circulating in your system."
  },
  {
    "test": "Carotid Ultrasound",
    "profile": "Cardiovascular",
    "gender": "All",
    "age": ">50",
    "note": "Detects carotid plaque",
    "symptoms": [
      "Vertigo",
      "Poor Circulation",
      "Numbness or Tingling"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Imaging (Ultrasound)",
    "prep": "None",
    "extended_info": "A simple sound-wave picture of the main arteries in your neck. It’s an incredibly easy, painless way to check for plaque and protect yourself against stroke risk."
  },
  {
    "test": "Abdominal Ultrasound",
    "profile": "Metabolic;Cardiometabolic",
    "gender": "All",
    "age": ">40",
    "note": "Detects fatty liver",
    "symptoms": [
      "Bloating",
      "Indigestion",
      "Gallstones",
      "Fatty Liver",
      "Gastritis",
      "Pancreatitis",
      "Ulcer",
      "Acid Reflux",
      "Chronic Cough"
    ],
    "exclusions": [],
    "clinical_tier": 2,
    "sample_type": "Imaging (Ultrasound)",
    "prep": "Fasting (8-12 hours)",
    "extended_info": "A painless ultrasound of your belly. It gives us a beautiful look at your liver, gallbladder, and kidneys to catch hidden issues like fatty liver or gallstones."
  },
  {
    "test": "CT Scan Abdomen",
    "profile": "Metabolic;Cardiometabolic",
    "gender": "All",
    "age": ">50",
    "note": "Advanced liver/kidney imaging",
    "symptoms": [
      "Weight Loss",
      "Loss of Appetite",
      "Bloating"
    ],
    "exclusions": [
      "Currently pregnant"
    ],
    "clinical_tier": 3,
    "sample_type": "Imaging (CT Scan)",
    "prep": "Fasting (a few hours), you may need to drink a contrast fluid",
    "extended_info": "A highly detailed 3D picture of your internal organs. It's usually ordered to solve deeper belly mysteries that a regular ultrasound can't quite see clearly."
  },
  {
    "test": "MRI Brain",
    "profile": "Age Specific",
    "gender": "All",
    "age": ">50",
    "note": "Detects neurological issues",
    "symptoms": [
      "Headache",
      "Migraine",
      "Memory Loss",
      "Balance Issues",
      "Vertigo"
    ],
    "exclusions": [
      "Currently pregnant"
    ],
    "clinical_tier": 3,
    "sample_type": "Imaging (MRI)",
    "prep": "Remove all jewelry and metal objects",
    "extended_info": "A powerful magnet takes incredibly detailed pictures of your brain. We use it to investigate everything from severe headaches to memory changes without using any X-ray radiation."
  },
  {
    "test": "PET Scan",
    "profile": "Age Specific",
    "gender": "All",
    "age": ">50",
    "note": "Cancer detection",
    "symptoms": [
      "Weight Loss",
      "Loss of Appetite"
    ],
    "exclusions": [
      "Currently pregnant"
    ],
    "clinical_tier": 3,
    "sample_type": "Imaging (PET Scan)",
    "prep": "Fasting (several hours), IV injection required",
    "extended_info": "A highly advanced scan that looks at your body at the cellular level. It’s typically reserved for tracking very specific conditions or looking for areas with unusually hyperactive cells."
  },
  {
    "test": "Bone Marrow Biopsy",
    "profile": "Age Specific",
    "gender": "All",
    "age": ">50",
    "note": "Hematological disorders",
    "symptoms": [
      "Fatigue",
      "Bruising Easily",
      "Frequent Infections"
    ],
    "exclusions": [],
    "clinical_tier": 3,
    "sample_type": "Procedure (Biopsy)",
    "prep": "Local anesthesia will be used",
    "extended_info": "A specialized procedure where a tiny sample of bone marrow is collected. It's only used when we need to figure out exactly why your body isn't producing healthy blood cells."
  }
]


```

---

## File: `shared\data.diet.js`

```js
// shared/data.diet.js
// KYH Dietary Engine
// -------------------------------------------------------
// Contains:
// 3. window.NUTRIENTS            (new ranked priorities)
// 4. window.FOOD_QUALITY         (new)
// 5. window.PREF_FOOD_EXAMPLES   (new)
// 6. window.CUISINE_EXTRAS       (new)
// -------------------------------------------------------

/* ============================================================
   3. NEW � Food Quality Markers
   ============================================================ */
window.FOOD_QUALITY = [
  { id: "fruits",               label: "Fruits",                        type: "protective", nutrientsBoosted: ["Fibre","Potassium","Vitamin C"] },
  { id: "leafy_greens",         label: "Green / leafy vegetables",      type: "protective", nutrientsBoosted: ["Magnesium","Calcium","Fibre","Iron","Folate"] },
  { id: "legumes",              label: "Legumes, lentils & pulses",     type: "protective", nutrientsBoosted: ["Protein","Fibre","Iron","Magnesium","Zinc"] },
  { id: "nuts_seeds",           label: "Nuts & seeds",                  type: "protective", nutrientsBoosted: ["Fats","Magnesium","Zinc","Protein","Fibre"] },
  { id: "fried_ultraprocessed", label: "Fried / Ultra-processed",       type: "harmful",    nutrientsBoosted: ["Added Sugars / Refined Carbohydrates"] },
  { id: "sugary_drinks",        label: "Sugary drinks / sodas",         type: "harmful",    nutrientsBoosted: ["Added Sugars / Refined Carbohydrates"] }
];

window.FOOD_QUALITY_OPTIONS = ["Daily", "3-5x/Wk", "1-2x/Wk", "Rarely"];

/* ============================================================
   4. NEW � Nutrient Priorities (used for ranking on diet.html)
   ============================================================ */
window.NUTRIENTS = [
  {
    nutrient: "Protein",
    profile: "Low Risk;Metabolic;Cardiometabolic",
    note: "Essential amino acids for muscle repair, enzymes, immune function and satiety",
    symptoms: ["Fatigue", "Low Energy", "Muscle Weakness", "Hair Loss", "Underweight", "Recovery Fatigue", "Immune Weakness"],
    direction: "optimize"
  },
  {
    nutrient: "Carbohydrates",
    profile: "Low Risk;Metabolic",
    note: "Primary fuel source; fibre quality matters more than total grams",
    symptoms: ["Fatigue", "Low Energy", "Bloating", "Sugar Cravings", "Brain Fog", "Poor Concentration"],
    direction: "optimize"
  },
  {
    nutrient: "Fats",
    profile: "Low Risk;Metabolic;Cardiovascular",
    note: "Hormone production, cell membranes and fat-soluble vitamin absorption",
    symptoms: ["Dry Skin", "Fatigue", "Inflammation", "Brain Fog", "Hair Loss", "Mood Swings"],
    direction: "optimize"
  },
  {
    nutrient: "Fibre",
    profile: "Low Risk;Metabolic",
    note: "Gut motility, microbiome diversity and blood-sugar buffering",
    symptoms: ["Bloating", "Constipation", "Sugar Cravings", "High Cholesterol", "Gut Health"],
    direction: "optimize"
  },
  {
    nutrient: "Added Sugars / Refined Carbohydrates",
    profile: "Metabolic;Cardiometabolic",
    note: "Limit for blood-sugar stability, inflammation control and gut health",
    symptoms: ["Diabetes", "Sugar Cravings", "Emotional Eating", "Fatigue", "Bloating", "Brain Fog", "Overweight", "Obesity"],
    direction: "limit"
  },
  {
    nutrient: "Vitamin D",
    profile: "Low Risk;Metabolic;Cardiometabolic",
    note: "Bone health, immune modulation, mood and muscle function",
    symptoms: ["Vitamin D Deficiency","Fatigue", "Low Energy", "Muscle Weakness", "Depression", "Brain Fog", "Back Pain", "Joint Stiffness"],
    direction: "optimize"
  },
  {
    nutrient: "Magnesium",
    profile: "Low Risk;Metabolic;Cardiometabolic",
    note: "Sleep, stress response, muscle relaxation and glucose metabolism",
    symptoms: ["Fatigue", "Low Energy", "Insomnia", "Anxiety", "Constipation", "Brain Fog", "Muscle Weakness", "Leg Cramps"],
    direction: "optimize"
  },
  {
    nutrient: "Iron",
    profile: "Low Risk;Cardiometabolic",
    note: "Oxygen transport and energy production",
    symptoms: ["Iron Deficiency","Fatigue", "Low Energy", "Hair Loss", "Brain Fog", "Cold Intolerance"],
    direction: "optimize"
  },
  {
    nutrient: "Vitamin B12",
    profile: "Low Risk;Cardiometabolic",
    note: "Nerve health, red blood cell formation and energy metabolism",
    symptoms: ["B12 Deficiency","Fatigue", "Low Energy", "Brain Fog", "Poor Concentration", "Numbness or Tingling", "Memory Loss"],
    direction: "optimize"
  },
  {
    nutrient: "Omega-3 (EPA/DHA)",
    profile: "Low Risk;Cardiovascular;Metabolic",
    note: "Anti-inflammatory support for brain, eyes and cardiovascular health",
    symptoms: ["Inflammation", "Brain Fog", "Mood Swings", "Dry Skin", "Joint Stiffness", "High Cholesterol"],
    direction: "optimize"
  },
  {
    nutrient: "Zinc",
    profile: "Low Risk;Cardiometabolic",
    note: "Immune function, skin, hair and hormone support",
    symptoms: ["Hair Loss", "Immune Weakness", "Frequent Infections", "Skin Acne", "Low Energy"],
    direction: "optimize"
  },
  {
    nutrient: "Calcium",
    profile: "Low Risk;Metabolic",
    note: "Bone density, muscle contraction and nerve signalling",
    symptoms: ["Calcium Deficiency","Muscle Weakness", "Back Pain", "Osteoporosis", "Leg Cramps", "Joint Stiffness"],
    direction: "optimize"
  },
  {
    nutrient: "Potassium",
    profile: "Low Risk;Cardiovascular;Metabolic",
    note: "Blood pressure regulation and muscle function",
    symptoms: ["Muscle Weakness", "Fatigue", "High Blood Pressure", "Leg Cramps"],
    direction: "optimize"
  },
  {
    nutrient: "Chromium",
    profile: "Metabolic",
    note: "Insulin sensitivity and glucose handling",
    symptoms: ["Sugar Cravings", "Fatigue", "Emotional Eating"],
    direction: "optimize"
  }
];

/* ============================================================
   5. NEW � Food examples by dietary preference
   ============================================================ */
window.PREF_FOOD_EXAMPLES = {
  "Vegan": {
    "Protein": "tofu, tempeh, lentils, chickpeas, edamame, seitan",
    "Carbohydrates": "oats, quinoa, brown rice, millets, sweet potato",
    "Fats": "walnuts, flaxseed, chia seeds, olive oil, avocado",
    "Fibre": "lentils, chickpeas, oats, chia, vegetables, berries",
    "Added Sugars / Refined Carbohydrates": "limit sugary drinks, desserts, white bread, packaged snacks",
    "Vitamin D": "fortified plant milks, UV-exposed mushrooms, sunlight",
    "Magnesium": "pumpkin seeds, almonds, spinach, black beans",
    "Iron": "lentils, tofu, pumpkin seeds, spinach + vitamin C source",
    "Vitamin B12": "fortified plant milk, nutritional yeast, fortified cereals",
    "Omega-3 (EPA/DHA)": "flaxseed, chia seeds, walnuts, algae oil",
    "Zinc": "pumpkin seeds, lentils, chickpeas, cashews",
    "Calcium": "fortified plant milk, calcium-set tofu, sesame seeds, tahini",
    "Potassium": "banana, sweet potato, spinach, avocado, coconut water",
    "Chromium": "broccoli, green beans, whole grains"
  },
  "Vegetarian": {
    "Protein": "paneer, curd/yogurt, lentils, chickpeas, beans, milk",
    "Carbohydrates": "oats, brown rice, millets, whole wheat, quinoa",
    "Fats": "nuts, seeds, ghee (moderation), olive oil, avocado",
    "Fibre": "lentils, oats, vegetables, fruit, whole grains",
    "Added Sugars / Refined Carbohydrates": "sweets, sugary drinks, refined flour items",
    "Vitamin D": "milk, curd, fortified cereals, sunlight",
    "Magnesium": "pumpkin seeds, almonds, spinach, yogurt",
    "Iron": "lentils, beans, paneer, spinach + vitamin C",
    "Vitamin B12": "milk, curd, paneer, fortified cereals",
    "Omega-3 (EPA/DHA)": "flaxseed, chia, walnuts (consider algae oil)",
    "Zinc": "pumpkin seeds, lentils, cashews, dairy",
    "Calcium": "milk, curd, paneer, sesame seeds",
    "Potassium": "banana, yogurt, spinach, coconut water, potato",
    "Chromium": "broccoli, whole grains"
  },
  "Eggetarian": {
    "Protein": "eggs, paneer, curd, lentils, chickpeas",
    "Carbohydrates": "oats, brown rice, millets, whole wheat, quinoa",
    "Fats": "egg yolk, nuts, seeds, olive oil, ghee (moderation)",
    "Fibre": "lentils, oats, vegetables, fruit",
    "Added Sugars / Refined Carbohydrates": "sweets, sugary drinks, refined snacks",
    "Vitamin D": "egg yolk, milk, curd, fortified cereals, sunlight",
    "Magnesium": "pumpkin seeds, almonds, spinach, yogurt",
    "Iron": "eggs, lentils, spinach + vitamin C",
    "Vitamin B12": "eggs, milk, curd, paneer",
    "Omega-3 (EPA/DHA)": "eggs (omega-3 enriched if available), flax, chia, walnuts",
    "Zinc": "eggs, pumpkin seeds, lentils, dairy",
    "Calcium": "milk, curd, paneer, sesame seeds",
    "Potassium": "banana, yogurt, spinach, potato",
    "Chromium": "broccoli, whole grains, egg yolk"
  },
  "Jain": {
    "Protein": "milk, curd, paneer, split lentils (dhals), beans (no root vegetables)",
    "Carbohydrates": "rice, whole wheat, millets, oats, quinoa",
    "Fats": "nuts, seeds, ghee, olive oil",
    "Fibre": "split lentils, oats, allowable vegetables and fruit",
    "Added Sugars / Refined Carbohydrates": "sweets, sugary drinks, refined flour",
    "Vitamin D": "milk, curd, paneer, sunlight",
    "Magnesium": "pumpkin seeds, almonds, allowable greens, dairy",
    "Iron": "lentils, sesame seeds + vitamin C",
    "Vitamin B12": "milk, curd, paneer",
    "Omega-3 (EPA/DHA)": "flaxseed, chia seeds, walnuts",
    "Zinc": "pumpkin seeds, lentils, dairy, cashews",
    "Calcium": "milk, curd, paneer, sesame seeds",
    "Potassium": "banana, yogurt, allowable fruits & vegetables",
    "Chromium": "whole grains, allowable vegetables"
  },
  "Pescatarian": {
    "Protein": "fish, seafood, eggs, lentils, paneer, yogurt",
    "Carbohydrates": "brown rice, oats, millets, quinoa, whole wheat",
    "Fats": "fatty fish, nuts, seeds, olive oil",
    "Fibre": "lentils, oats, vegetables, fruit",
    "Added Sugars / Refined Carbohydrates": "limit sugary drinks, desserts, refined snacks",
    "Vitamin D": "fatty fish, egg yolk, fortified milk, sunlight",
    "Magnesium": "pumpkin seeds, almonds, spinach, fish",
    "Iron": "fish, lentils, spinach + vitamin C",
    "Vitamin B12": "fish, seafood, eggs, dairy",
    "Omega-3 (EPA/DHA)": "salmon, sardines, mackerel, anchovies",
    "Zinc": "fish, pumpkin seeds, lentils, dairy",
    "Calcium": "milk, curd, yogurt, fish with soft bones (sardines)",
    "Potassium": "banana, yogurt, spinach, fish, potato",
    "Chromium": "broccoli, whole grains"
  },
  "Non-Vegetarian": {
    "Protein": "chicken, fish, eggs, lean meat, lentils, paneer",
    "Carbohydrates": "brown rice, whole wheat, oats, millets, quinoa",
    "Fats": "fatty fish, nuts, seeds, olive oil, egg yolk",
    "Fibre": "lentils, oats, vegetables, fruit, whole grains",
    "Added Sugars / Refined Carbohydrates": "limit sugary drinks, desserts, processed snacks",
    "Vitamin D": "fatty fish, egg yolk, fortified milk, sunlight",
    "Magnesium": "pumpkin seeds, almonds, spinach, fish, yogurt",
    "Iron": "red meat (moderation), chicken, fish, lentils + vitamin C",
    "Vitamin B12": "meat, fish, eggs, dairy",
    "Omega-3 (EPA/DHA)": "salmon, sardines, mackerel, walnuts, flax",
    "Zinc": "meat, pumpkin seeds, lentils, dairy",
    "Calcium": "milk, curd, yogurt, fish with bones, sesame",
    "Potassium": "banana, yogurt, spinach, potato, meat",
    "Chromium": "broccoli, whole grains"
  }
};

/* ============================================================
   6. NEW � Cuisine extras (Fully Mapped by Cuisine -> Diet -> Nutrient)
   ============================================================ */
window.CUISINE_EXTRAS = {
  "Indian": {
    "Vegan": {
      "Protein": "dal, sambar, idli, dosa (with sambar/chutney), sprouts",
      "Carbohydrates": "rice, idli, dosa, poori (occasional), whole-wheat roti, millets",
      "Fats": "groundnut oil, sesame, coconut (regional)",
      "Fibre": "sabji, sambar, dal, salads, millets",
      "Added Sugars / Refined Carbohydrates": "Tea coffee with sugar, mithai, sugary drinks, maida snacks",
      "Magnesium": "dal, leafy sabji, seeds, nuts, millets",
      "Iron": "dal, sambar, dark leafy sabji + lemon/amla",
      "Calcium": "sesame (til), fortified plant milks",
      "Omega-3 (EPA/DHA)": "flaxseed (alsi), walnuts",
      "Zinc": "dal, seeds, nuts, whole grains",
      "Potassium": "coconut water, banana, sabji, sweet potato",
      "Chromium": "whole grains, broccoli"
    },
    "Vegetarian": {
      "Protein": "dal, sambar, idli, dosa, paneer, curd, sprouts",
      "Fats": "ghee (moderation), groundnut oil, sesame, coconut",
      "Calcium": "curd, buttermilk, raita, sesame (til), paneer",
      "Potassium": "coconut water, banana, sabji, curd, potato",
      "Vitamin D": "sunlight + fortified milk / curd",
      "Vitamin B12": "milk, curd, paneer"
    },
    "Jain": {
      "Protein": "dal, paneer, curd, sprouts",
      "Fats": "ghee (moderation), groundnut oil, sesame, coconut",
      "Calcium": "curd, buttermilk, raita, sesame (til), paneer",
      "Potassium": "coconut water, banana, allowable sabji, curd" 
    },
    "Eggetarian": {
      "Protein": "egg bhurji, boiled eggs, dal, paneer, curd",
      "Vitamin B12": "eggs, milk, curd, paneer",
      "Iron": "eggs, dal, dark leafy sabji"
    },
    "Pescatarian": {
      "Protein": "fish curry, fish tikka, eggs, dal, paneer",
      "Omega-3 (EPA/DHA)": "fatty fish (rohu, surmai), flaxseed, walnuts",
      "Vitamin B12": "fish, eggs, milk, curd"
    },
    "Non-Vegetarian": {
      "Protein": "chicken tikka, fish curry, eggs, dal, paneer",
      "Iron": "chicken, fish, dal, sambar, dark leafy sabji + lemon",
      "Omega-3 (EPA/DHA)": "fatty fish (rohu, surmai), flaxseed, walnuts",
      "Vitamin B12": "chicken, fish, eggs, milk, curd"
    }
  },
  "Western / Continental": {
    "Vegan": {
      "Protein": "tofu scramble, edamame, lentil soup",
      "Fats": "olive oil, avocado, walnuts"
    },
    "Vegetarian": {
      "Protein": "Greek yogurt, cottage cheese, lentil soup",
      "Fats": "olive oil, avocado, nuts"
    },
    "Jain": {
      "Protein": "cottage cheese, Greek yogurt (no root veg/alliums)",
      "Fats": "olive oil, avocado, nuts"
    },
    "Eggetarian": {
      "Protein": "eggs, Greek yogurt, cottage cheese",
      "Fats": "olive oil, avocado, nuts, egg yolks"
    },
    "Pescatarian": {
      "Protein": "baked salmon, eggs, Greek yogurt",
      "Omega-3 (EPA/DHA)": "salmon, walnuts",
      "Fats": "olive oil, avocado, fatty fish"
    },
    "Non-Vegetarian": {
      "Protein": "grilled chicken, baked fish, eggs, Greek yogurt",
      "Fats": "olive oil, avocado, nuts, fatty fish"
    }
  },
  "Mediterranean": {
    "Vegan": {
      "Protein": "lentils, chickpeas, falafel, hummus",
      "Fats": "extra-virgin olive oil, olives, tahini"
    },
    "Vegetarian": {
      "Protein": "Greek yogurt, feta cheese, lentils, chickpeas, falafel",
      "Fats": "extra-virgin olive oil, olives, tahini"
    },
    "Jain": {
      "Protein": "Greek yogurt, feta cheese, chickpeas (hummus without garlic)",
      "Fats": "extra-virgin olive oil, olives"
    },
    "Eggetarian": {
      "Protein": "shakshuka (eggs), Greek yogurt, feta, chickpeas",
      "Fats": "extra-virgin olive oil, olives, tahini"
    },
    "Pescatarian": {
      "Protein": "grilled fish, Greek yogurt, lentils, chickpeas",
      "Omega-3 (EPA/DHA)": "sardines, mackerel, anchovies",
      "Fats": "extra-virgin olive oil, olives, tahini"
    },
    "Non-Vegetarian": {
      "Protein": "chicken souvlaki, grilled fish, Greek yogurt, chickpeas",
      "Fats": "extra-virgin olive oil, olives, tahini",
      "Omega-3 (EPA/DHA)": "sardines, mackerel, anchovies"
    }
  },
  "East Asian": {
    "Vegan": {
      "Protein": "tofu, edamame",
      "Fats": "sesame oil, sesame seeds",
      "Calcium": "calcium-set tofu, fortified soy milk"
    },
    "Vegetarian": {
      "Protein": "tofu, edamame",
      "Fats": "sesame oil, sesame seeds",
      "Calcium": "calcium-set tofu, fortified soy milk"
    },
    "Jain": {
      "Protein": "tofu, edamame (stir-fried without garlic/onions)",
      "Fats": "sesame oil, sesame seeds"
    },
    "Eggetarian": {
      "Protein": "egg drop soup, egg fried rice, tofu, edamame",
      "Fats": "sesame oil, sesame seeds"
    },
    "Pescatarian": {
      "Protein": "steamed fish, eggs, tofu, edamame",
      "Fats": "sesame oil, sesame seeds",
      "Omega-3 (EPA/DHA)": "fish, seaweed"
    },
    "Non-Vegetarian": {
      "Protein": "chicken stir-fry, steamed fish, eggs, tofu",
      "Fats": "sesame oil, sesame seeds"
    }
  },
  "Middle Eastern": {
    "Vegan": {
      "Protein": "lentils, chickpeas, fava beans",
      "Fats": "tahini, olive oil"
    },
    "Vegetarian": {
      "Protein": "labneh, lentils, chickpeas, fava beans",
      "Fats": "tahini, olive oil"
    },
    "Jain": {
      "Protein": "labneh, chickpeas (prepared without alliums)",
      "Fats": "tahini, olive oil"
    },
    "Eggetarian": {
      "Protein": "eggs, labneh, lentils, chickpeas",
      "Fats": "tahini, olive oil"
    },
    "Pescatarian": {
      "Protein": "grilled fish, labneh, chickpeas",
      "Fats": "tahini, olive oil"
    },
    "Non-Vegetarian": {
      "Protein": "chicken shawarma, kebabs, labneh, lentils",
      "Fats": "tahini, olive oil"
    }
  }
};


```

---

## File: `shared\data.exercises.js`

```js
// shared/data.exercises.js

// Symptom tag sources (P2-1): Fatty Liver -> moderate aerobic + resistance only (ACSM 2023 guidance: >=150 min/week moderate aerobic, 2 resistance days;
// low-intensity activity is not expected to reduce liver fat). Memory Loss / Cognitive Decline -> WHO 2019 'Risk reduction of cognitive decline and dementia':
// physical activity recommended for adults with normal cognition (strong, moderate evidence); wording must say risk reduction, not treatment.
// Symptoms with no tagged exercise (chest pain, fever, etc.) are intentional: the page fills the top 10 with a balanced general panel.
// Clinician review pending for these mappings.
// "Senior Citizen" in a contraindications list is a derived flag (derivedFlags in shared/utils.js, age >= SENIOR_AGE), not a picker symptom: the item is hidden for seniors and the label is not printed on the card.
// Currently set on the three Moderate-to-High items (Farmer's Walk, Shadow Boxing, Static Lunge). Age cut-off needs clinician review.
window.EXERCISES = [
  // --- MUSCULOSKELETAL & POSTURE ---
  // 1
  {
    "exercise": "Cat-Cow Stretch",
    "aka": "Marjaryasana-Bitilasana",
    "profile": "Low Risk",
    "movement_type": "Mobility & Rehab",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Gently mobilises the spine, relieves desk tension, and improves posture.",
    "extended_info": "Think of this as a gentle massage for your spine. By slowly arching and rounding your back in rhythm with your breath, you pump fluid into the spinal discs and release the 'hunched' tension that builds up from staring at screens all day.",
    "video_url": "https://www.youtube.com/watch?v=YCJ498mYxWs", // Source: Siddhi Yoga
    "symptoms": ["Back Pain", "Neck Pain", "Poor Posture", "Slouching", "Joint Stiffness"],
    "contraindications": ["Carpal Tunnel", "Sports Injury", "Recent Surgery / Injury"]
  },
  // 2
  {
    "exercise": "Wall Push-Ups",
    "aka": "",
    "profile": "Metabolic;Age Specific",
    "movement_type": "Foundational Strength",
    "gender": "All",
    "age": "All", 
    "intensity": "Moderate",
    "equipment": "Wall",
    "note": "Builds upper body strength with very low stress on joints.",
    "extended_info": "A perfect starting point if floor push-ups feel too heavy on your wrists or shoulders. It builds the chest and core strength you need for everyday pushing movements, like opening heavy doors, without joint strain.",
    "video_url": "https://www.youtube.com/watch?v=w-yZiHFt6SA", // Source: Saurabh Bothra
    "symptoms": ["Muscle Weakness", "Fatigue", "Poor Posture", "Weak Core"],
    "contraindications": ["Frozen Shoulder", "Shoulder Pain", "Carpal Tunnel"]
  },
  // 3
  {
    "exercise": "Glute Bridges",
    "aka": "Setubandhasana",
    "profile": "Low Risk",
    "movement_type": "Core & Lower Body",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "None",
    "note": "Activates the posterior chain to counteract prolonged sitting and support the knees.",
    "extended_info": "When we sit all day, our glute (butt) muscles essentially 'go to sleep.' This move wakes them up. Strong glutes act like powerful shock absorbers for your knees and lower back every time you take a step.",
    "video_url": "https://www.youtube.com/watch?v=nRwkgZZ55_A", // Source: Ayush CYP
    "symptoms": ["Back Pain", "Knee Pain", "Hip Pain", "Weak Core", "Sciatica"],
    "contraindications": ["Pregnancy Discomfort", "Recent Surgery / Injury"]
  },
  // 4
  {
    "exercise": "Towel Scrunches / Calf Stretches",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Foot & Ankle Rehab",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Towel",
    "note": "Strengthens the arch of the foot and stretches the Achilles tendon.",
    "extended_info": "Our feet contain dozens of tiny muscles that rarely get a workout in modern shoes. Stretching the calves and using your toes to pull a towel rebuilds the foot arch, which is foundational for relieving calf tightness and plantar fasciitis.",
    "video_url": "https://www.youtube.com/watch?v=CPF1nTrrQSg", // Source: Saurabh Bothra
    "symptoms": ["Plantar Fasciitis", "Leg Pain", "Leg Cramps", "Balance Issues", "Foot Pain", "Toe Pain"],
    "contraindications": ["Sprain", "Strain", "Recent Surgery / Injury"]
  },
  
  // --- ENERGY, SLEEP, HEAD & NEUROLOGICAL ---
  
  // 5
  {
    "exercise": "Box Breathing",
    "aka": "Sama Vritti Pranayama",
    "profile": "Cardiometabolic;Cardiovascular;Low Risk",
    "movement_type": "Breathwork & Nervous System",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "A 4-4-4-4 breathing technique to down-regulate the nervous system and lower cortisol.",
    "extended_info": "Inhale for 4 seconds, hold for 4, exhale for 4, hold empty for 4. This specific rhythm acts like a manual override switch for your nervous system, instantly lowering your heart rate and cutting through mental fog.",
    "video_url": "https://www.youtube.com/watch?v=8TTABLdGCKI", // Source: Saurabh Bothra
    "symptoms": ["Insomnia", "Stress", "Anxiety", "Brain Fog", "High Blood Pressure", "Heart Palpitations"],
    "contraindications": ["Shortness of Breath", "Asthma"]
  },
  // 6
  {
    "exercise": "Legs Up the Wall",
    "aka": "Viparita Karani",
    "profile": "Cardiovascular;Low Risk",
    "movement_type": "Restorative Yoga",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Wall",
    "note": "Improves venous return, calms the nervous system, and relieves swollen ankles.",
    "extended_info": "Gravity pulls blood and lymphatic fluid down into our legs all day. Elevating them against a wall passively drains this fluid back toward the heart, instantly reducing ankle swelling and deeply resting the cardiovascular system.",
    "video_url": "https://www.youtube.com/watch?v=TzahhHZvOks", // Source: Siddhi Yoga
    "symptoms": ["Insomnia", "Poor Circulation", "Edema", "Swelling", "Varicose Veins", "Fatigue", "Burnout"],
    "contraindications": ["Vertigo", "High Blood Pressure", "Glaucoma"]
  },
  // 7
  {
    "exercise": "Chin Tucks (Neck Retractions)",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Postural Rehab",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Corrects forward-head posture that leads to tension headaches.",
    "extended_info": "For every inch your head tilts forward to look at a screen, it adds 10 pounds of pressure to your neck. A chin tuck (pulling your head straight back, making a 'double chin') resets this alignment and immediately relieves neck tension.",
    "video_url": "https://www.youtube.com/watch?v=3ctIwvT823s", // Source: Bob & Brad (PT)
    "symptoms": ["Neck Pain", "Migraine", "Headache", "Poor Posture", "Brain Fog"],
    "contraindications": ["Vertigo", "Recent Surgery / Injury"]
  },

  // --- DIGESTIVE & CORE ---
  // 8
  {
    "exercise": "Supine Spinal Twist",
    "aka": "Supta Matsyendrasana",
    "profile": "Low Risk",
    "movement_type": "Mobility & Gut Health",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Gently massages abdominal organs to stimulate digestion and relieve lower back tightness.",
    "extended_info": "Lying on your back and dropping your knees to one side acts like wringing out a wet towel. It relieves tightness in the lower back muscles while the gentle compression helps move trapped gas through the digestive tract.",
    "video_url": "https://www.youtube.com/watch?v=3qUuzZUck7I", // Source: Siddhi Yoga
    "symptoms": ["Constipation", "Bloating", "Irritable Bowel Syndrome", "Indigestion", "Back Pain"],
    "contraindications": ["Pregnancy Discomfort", "Recent Surgery / Injury", "Hernia"]
  },
  
  // --- HORMONAL, METABOLIC & REPRODUCTIVE ---
  // 9
  {
    "exercise": "Transverse Abdominis (TvA) Breathing",
    "aka": "",
    "profile": "Female Specific;Low Risk",
    "movement_type": "Core & Pelvic Floor",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Safely rebuilds deep core strength without causing intra-abdominal pressure.",
    "extended_info": "Unlike sit-ups, which only work the outer muscles, TvA breathing engages the deepest layer of your core. By exhaling and drawing your belly button toward your spine, you build a natural 'corset' that protects your lower back and pelvic floor.",
    "video_url": "https://www.youtube.com/watch?v=Ielt7Mj-F_I", // Source: CCGI (Clinical PT)
    "symptoms": ["Postpartum Recovery", "Weak Core", "Back Pain", "Frequent Urination"],
    "contraindications": ["Recent Surgery / Injury"]
  },
  // 10
  {
    "exercise": "Child's Pose",
    "aka": "Shashakasana",
    "profile": "Female Specific;Low Risk",
    "movement_type": "Restorative Yoga",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Releases tension in the lower back and pelvic region; excellent for menstrual cramping.",
    "extended_info": "This resting posture gently stretches the hips, thighs, and ankles while calming the brain. Because it compresses the abdomen and stretches the lower back, it is highly effective at relieving the deep aches associated with menstrual cramping.",
    "video_url": "https://www.youtube.com/watch?v=zLro1VTkEnI",  // Source: Ayush CYP
    "symptoms": ["Menstrual Pain", "PCOS", "Back Pain", "Stress", "Anxiety"],
    "contraindications": ["Knee Pain", "Arthritis"]
  },
  
  // 11
  {
    "exercise": "Low-Intensity Steady State Walk",
    "aka": "LISS Cardio",
    "profile": "Cardiometabolic;Metabolic",
    "movement_type": "Cardio & Metabolic",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "None",
    "note": "A 20-minute brisk walk to improve insulin sensitivity and safely manage cortisol.",
    "extended_info": "A continuous, gentle walk where you can comfortably hold a conversation. It builds your aerobic endurance and helps your muscles absorb blood sugar without spiking your body's stress hormones (cortisol).",
    "video_url": "https://www.youtube.com/watch?v=Fds75EgxR_Y", 
    "video_search_term": "",
    "symptoms": ["PCOS", "Diabetes", "Obesity", "Overweight", "Low Energy", "Depression", "High Blood Pressure", "Fatty Liver", "Memory Loss", "Cognitive Decline"],
    "contraindications": ["Plantar Fasciitis", "Knee Pain", "Recovery Fatigue"]
  },
  
  // --- RESPIRATORY & AGE-SPECIFIC ---
  // 12
  {
    "exercise": "Pursed-Lip Breathing",
    "aka": "",
    "profile": "Cardiovascular;Low Risk",
    "movement_type": "Respiratory Health",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Helps control breathing rate and keeps airways open longer to improve oxygen exchange.",
    "extended_info": "Inhaling through the nose and exhaling slowly through pursed lips (as if blowing out a candle). This creates a slight back-pressure in your lungs, keeping your airways open longer and making each breath much more efficient.",
    "video_url": "https://www.youtube.com/watch?v=7kpJ0QlRss4", 
    "video_search_term": "",
    "symptoms": ["Shortness of Breath", "Asthma", "Bronchitis", "Anxiety"],
    "contraindications": []
  },

  // 13
  {
    "exercise": "Chair Squats",
    "aka": "Utkatasana Variation",
    "profile": "Age Specific;Metabolic",
    "movement_type": "Foundational Strength",
    "gender": "All",
    "age": "All", 
    "intensity": "Moderate",
    "equipment": "Chair",
    "note": "Builds leg strength and balance safely using a chair for support.",
    "extended_info": "Simply practicing sitting down and standing back up from a chair. It builds the essential thigh and glute strength needed for daily independence, protecting your knees from taking unnecessary strain.",
    "video_url": "https://www.youtube.com/watch?v=UFNw116cpfk",  // Source: Saurabh Bothra
    "video_search_term": "",
    "symptoms": ["Muscle Weakness", "Balance Issues", "Osteoporosis", "Obesity", "Fatty Liver"],
    "contraindications": ["Severe Knee Pain", "Arthritis"]
  },
  
  // --- POSTURE & DESK WORKER REHAB ---
  // 14
  {
    "exercise": "Wall Angels",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Postural Rehab",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Wall",
    "note": "Counters the 'hunched' desk posture by activating upper back muscles and opening the chest.",
    "extended_info": "Standing with your back flat against a wall and sliding your arms up and down. It forces your upper back muscles to work against the 'slumped' posture we develop from looking at phones and computers all day.",
    "video_url": "https://www.youtube.com/watch?v=1UU4VvklQ44", 
    "video_search_term": "",
    "symptoms": ["Shoulder Pain", "Neck Pain", "Poor Posture", "Slouching"],
    "contraindications": ["Frozen Shoulder", "Sports Injury", "Sprain", "Strain"]
  },
  // 15
  {
    "exercise": "Doorway Pectoral Stretch",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Mobility & Posture",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Doorway",
    "note": "Releases tight chest muscles that pull the shoulders forward during prolonged sitting.",
    "extended_info": "Using a doorway to gently stretch your chest. When we sit for hours, our chest muscles shorten and pull our shoulders forward, which causes upper back pain. This stretch directly reverses that tightness.",
    "video_url": "https://www.youtube.com/watch?v=B9uY01NoqBg", 
    "video_search_term": "",
    "symptoms": ["Poor Posture", "Slouching", "Neck Pain", "Stress"],
    "contraindications": ["Frozen Shoulder", "Rotator Cuff Tear"]
  },
  // 16
  {
    "exercise": "Wrist Flexor & Extensor Stretches",
    "aka": "Manibandha Naman",
    "profile": "Low Risk",
    "movement_type": "Joint Care",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Relieves tension in the forearms and wrists from heavy typing and mouse usage.",
    "extended_info": "Gently pulling your fingers back, and then pointing them down. It releases the tight forearm tendons caused by endless typing and texting, which helps prevent carpal tunnel and repetitive strain injuries.",
    "video_url": "https://www.youtube.com/watch?v=qRvBbzvxfd4", // Source: Saurabh Bothra
    "video_search_term": "",
    "symptoms": ["Carpal Tunnel", "Joint Stiffness", "Numbness or Tingling"],
    "contraindications": ["Arthritis", "Sprain"]
  },
  
  // --- CORE STABILITY & BACK PAIN ---
  // 17
  {
    "exercise": "Bird-Dog",
    "aka": "Dandayamana Bharmanasana",
    "profile": "Low Risk",
    "movement_type": "Core Stability",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Mat",
    "note": "Builds deep core and spinal stability without putting pressure on the lower back.",
    "extended_info": "On all fours, extending your opposite arm and leg. It trains your core to keep your spine perfectly stable while your limbs move—this is the exact core function needed to prevent lower back injuries in daily life.",
    "video_url": "https://www.youtube.com/watch?v=GPovf3hFEEk", // Source: Saurabh Bothra
    "video_search_term": "",
    "symptoms": ["Back Pain", "Weak Core", "Balance Issues", "Sciatica"],
    "contraindications": ["Knee Pain", "Sprain"]
  },
  // 18
  {
    "exercise": "Knee Hugs to Chest",
    "aka": "Pavanamuktasana",
    "profile": "Low Risk",
    "movement_type": "Lower Back Rehab",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Mat",
    "note": "Gently decompresses the lower spine and relieves tension in the lower back and glutes.",
    "extended_info": "Lying on your back and pulling your knees into your chest. The pressure of your thighs against your belly physically massages your digestive tract, helping push trapped gas and bloating out of your system while stretching the lower back.",
    "video_url": "https://www.youtube.com/watch?v=9ZpfX9aipgI", // Source: Ayush C
    "video_search_term": "",
    "symptoms": ["Sciatica", "Back Pain", "Leg Pain", "Joint Stiffness", "Bloating", "Constipation"],
    "contraindications": ["Hip Pain", "Recent Surgery / Injury", "Pregnancy Discomfort"]
  },
  
  // --- CIRCULATION & BONE DENSITY ---
  // 19
  {
    "exercise": "Ankle Pumps",
    "aka": "Goolf Naman",
    "profile": "Cardiovascular;Age Specific",
    "movement_type": "Circulation",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Promotes blood flow from the lower legs back to the heart; can be done seated or lying down.",
    "extended_info": "Moving your foot up and down at the ankle. This simple movement acts like a manual pump for your 'second heart' (your calf muscles), physically pushing pooled blood and fluid from your lower legs back up to your heart.",
    "video_url": "https://www.youtube.com/watch?v=CPF1nTrrQSg", // Source: Saurabh Bothra
    "video_search_term": "",
    "symptoms": ["Poor Circulation", "Edema", "Swelling", "Leg Cramps", "Diabetes"],
    "contraindications": ["Sprain", "Strain"]
  },
  // 20
  {
    "exercise": "Single Leg Stand",
    "aka": "Eka Padasana Prep",
    "profile": "Age Specific;Low Risk",
    "movement_type": "Balance & Bone Density",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Chair",
    "note": "Crucial for preventing falls and maintaining neural pathways for balance as we age.",
    "extended_info": "Practicing standing on one leg while lightly holding a chair. Physical balance degrades quickly as we age if we don't use it. This simple drill reinforces the brain-body connection required to prevent falls.",
    "video_url": "https://www.youtube.com/watch?v=obP26s-h4Bc", // Source: Saurabh Bothra
    "video_search_term": "",
    "symptoms": ["Balance Issues", "Osteoporosis", "Muscle Weakness"],
    "contraindications": ["Vertigo", "Fainting / Passing Out"]
  },
  // 21
  {
    "exercise": "Wall Sits",
    "aka": "",
    "profile": "Metabolic;Age Specific",
    "movement_type": "Isometric Strength",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Wall",
    "note": "Builds isometric leg strength and bone density with minimal joint movement.",
    "extended_info": "Sitting against a wall as if in an invisible chair. Because you aren't moving up and down, it safely builds dense thigh muscle and bone strength without grinding or stressing the knee joints.",
    "video_url": "https://www.youtube.com/watch?v=cWTZ8Am1Ee0", 
    "video_search_term": "",
    "symptoms": ["Osteoporosis", "Muscle Weakness", "Obesity"],
    "contraindications": ["Knee Pain", "Arthritis"]
  },

  // --- NERVOUS SYSTEM, HEAD & MENTAL HEALTH ---
  // 22
  {
    "exercise": "Upper Trapezius Stretch",
    "aka": "Greeva Sanchalana Variation",
    "profile": "Low Risk",
    "movement_type": "Tension Relief",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Targets the thick muscles connecting the neck and shoulders where stress is commonly held.",
    "extended_info": "Gently tilting your ear toward your shoulder. The 'traps' are the muscles where we physically hold our emotional stress. Stretching them releases tension headaches and prevents your shoulders from creeping up to your ears.",
    "video_url": "https://www.youtube.com/watch?v=0P0khjYKNlQ", // Source: Saurabh Bothra (Neck Mobility)
    "video_search_term": "",
    "symptoms": ["Headache", "Migraine", "Neck Pain", "Stress", "Anxiety"],
    "contraindications": ["Recent Surgery / Injury", "Sports Injury"]
  },
  // 23
  {
    "exercise": "Deep Diaphragmatic Breathing",
    "aka": "Adham Pranayama",
    "profile": "Cardiometabolic;Cardiovascular;Low Risk",
    "movement_type": "Nervous System",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Shifts the body from 'fight or flight' into 'rest and digest' mode by stimulating the vagus nerve.",
    "extended_info": "Breathing deep into your belly rather than shallowly into your chest. This physically pushes on the vagus nerve, sending a biological signal to your brain to immediately lower your blood pressure and stop producing stress hormones.",
    "video_url": "https://www.youtube.com/watch?v=OtHPzU0-t2Y", // Source: Saurabh Bothra (12-Min Breathing)
    "video_search_term": "",
    "symptoms": ["Stress", "Anxiety", "Acid Reflux", "High Blood Pressure", "Indigestion", "Heart Palpitations"],
    "contraindications": []
  },
  // 24
  {
    "exercise": "Yoga Nidra",
    "aka": "Yoga Nidra (Body Scan)",
    "profile": "Cardiometabolic;Low Risk",
    "movement_type": "Deep Rest",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "A guided physiological relaxation technique proven to lower cortisol and improve sleep architecture.",
    "extended_info": "Often called 'yogic sleep.' You lie perfectly still while mentally scanning different parts of your body. It deeply rests the brain, and 30 minutes of Yoga Nidra is often equated to a 2-hour nap in terms of physical recovery.",
    "video_url": "https://www.youtube.com/watch?v=GX8TPloZLRQ",  // Source: Saurabh Bothra (10 Min Yog Nidra)
    "video_search_term": "",
    "symptoms": ["Insomnia", "Restlessness", "Depression", "Burnout", "Brain Fog", "Fatigue", "Mood Swings"],
    "contraindications": []
  },

  // --- REPRODUCTIVE & DIGESTIVE ---
  // 25
  {
    "exercise": "Kegel Exercises",
    "aka": "Mula Bandha / Ashwini Mudra",
    "profile": "Female Specific;Low Risk",
    "movement_type": "Pelvic Health",
    "gender": "All",
    "age": "All", 
    "intensity": "Low",
    "equipment": "None",
    "note": "Strengthens the pelvic floor muscles to support bladder control and core stability.",
    "extended_info": "Squeezing the muscles you would use to stop the flow of urine. It acts like a hammock holding up your pelvic organs. Strengthening it prevents leaks when you sneeze or laugh, and speeds up postpartum recovery.",
    "video_url": "https://www.youtube.com/watch?v=7z3dIupRStI", // Source: Saurabh Bothra (Kegel Exercises)
    "video_search_term": "",
    "symptoms": ["Frequent Urination", "Postpartum Recovery", "Pregnancy Discomfort", "Weak Core"],
    "contraindications": ["Recent Surgery / Injury"]
  },
  // 26
  {
    "exercise": "Seated Figure-Four Stretch",
    "aka": "Eka Pada Utkatasana Prep",
    "profile": "Low Risk",
    "movement_type": "Hip Mobility",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Chair",
    "note": "Opens tight hips and relieves compression on the sciatic nerve without needing to get on the floor.",
    "extended_info": "Crossing one ankle over the opposite knee while seated. It targets the piriformis muscle deep in your hip. When this gets tight from sitting, it pinches the sciatic nerve, causing that sharp, shooting pain down your leg.",
    "video_url": "https://www.youtube.com/watch?v=KFzXh11pdCc", // Source: Saurabh Bothra (Chair Yoga)
    "video_search_term": "",
    "symptoms": ["Hip Pain", "Sciatica", "Back Pain", "Joint Stiffness", "Menstrual Pain"],
    "contraindications": ["Knee Pain", "Recent Surgery / Injury"]
  },
  // 27
  {
    "exercise": "Seated Spinal Twist",
    "aka": "Vakrasana",
    "profile": "Low Risk",
    "movement_type": "Mobility & Gut Health",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Chair",
    "note": "Gently massages abdominal organs to stimulate digestion and relieve lower back tightness.",
    "extended_info": "Sitting tall and twisting to look over your shoulder. It relieves tightness in the lower back muscles while the gentle compression helps move trapped gas through the digestive tract without needing to get on the floor.",
    "video_url": "https://www.youtube.com/watch?v=Tpgi4Y3hgYo", // Source: Ayush CYP (Vakrasana)
    "video_search_term": "",
    "symptoms": ["Constipation", "Bloating", "Irritable Bowel Syndrome", "Indigestion", "Back Pain"],
    "contraindications": ["Pregnancy Discomfort", "Recent Surgery / Injury", "Hernia"]
  },
  // 28
  {
    "exercise": "Seated Stationary Pedaling",
    "aka": "",
    "profile": "Cardiometabolic;Metabolic",
    "movement_type": "Metabolic Cardio",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Under-Desk Elliptical / Bike",
    "note": "Provides joint-friendly cardiovascular training to improve insulin sensitivity.",
    "extended_info": "Using a small pedal machine while sitting in a chair. It allows people with bad knees or balance issues to get their heart rate up, burn calories, and manage their blood sugar safely.",
    "video_url": "https://www.youtube.com/watch?v=UkXW1tKJyqc", // Source: Saurabh Bothra (Seated Stationary Pedaling)
    "video_search_term": "",
    "symptoms": ["Obesity", "Overweight", "High Cholesterol", "Diabetes", "Low Energy", "Fatty Liver"],
    "contraindications": ["Heart Palpitations", "Chest Pain", "Shortness of Breath"]
  },
 
  // --- WOMEN'S HEALTH & PELVIC FLOOR ---
  // 29
  {
    "exercise": "Pelvic Tilts",
    "aka": "Supta Kati Chakrasana Prep",
    "profile": "Female Specific;Low Risk",
    "movement_type": "Core & Pelvic Health",
    "gender": "All", 
    "age": "All",
    "intensity": "Low",
    "equipment": "Mat",
    "note": "A safe, foundational movement to restore deep core function and relieve lower back pressure.",
    "extended_info": "Lying on your back with knees bent, you gently flatten your lower back against the floor and release. It creates tiny, safe movements in the lower spine that relieve the aching pressure of standing or carrying extra weight.",
    "video_url": "https://www.youtube.com/watch?v=GPovf3hFEEk", // Source: Saurabh Bothra (Core & Back)
    "video_search_term": "",
    "symptoms": ["Back Pain", "Postpartum Recovery", "Pregnancy Discomfort", "Menstrual Pain", "Weak Core"],
    "contraindications": ["Sprain", "Strain"]
  },
  // 30
  {
    "exercise": "Clamshells",
    "aka": "",
    "profile": "Female Specific;Age Specific",
    "movement_type": "Hip & Knee Stability",
    "gender": "All",
    "age": "All",
    "intensity": "Low to Moderate",
    "equipment": "Mat",
    "note": "Strengthens the gluteus medius, which is critical for stabilizing the pelvis and preventing knee cave.",
    "extended_info": "Lying on your side and opening your knees like a clamshell. It strengthens the muscle on the outside of your hip. If this muscle is weak, your knee will cave inward every time you walk or use stairs, leading to severe knee pain.",
    "video_url": "https://www.youtube.com/watch?v=vsQugiJgZZE",
    "video_search_term": "",
    "symptoms": ["Knee Pain", "Hip Pain", "Sciatica", "Muscle Weakness", "Balance Issues", "Menopause Symptoms"],
    "contraindications": ["Sports Injury", "Sprain"]
  },
  
  // --- SENIOR MOBILITY & BONE HEALTH ---
  // 31
  {
    "exercise": "Tai Chi / Qigong Weight Shifting",
    "aka": "",
    "profile": "Age Specific;Cardiovascular",
    "movement_type": "Balance & Fall Prevention",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Slow, mindful weight transfers that build joint resilience, balance, and lower blood pressure.",
    "extended_info": "This focuses on slow, gentle, flowing movements that safely train the nervous system to handle weight shifts. It is highly effective for building joint resilience and is a clinically proven method for preventing falls in seniors.",
    "video_url": "",
    "video_search_term": "Tai chi weight shifting for seniors Bob and Brad",
    "symptoms": ["Balance Issues", "Arthritis", "Joint Stiffness", "Stress", "High Blood Pressure", "Memory Loss", "Cognitive Decline"],
    "contraindications": ["Vertigo", "Fainting / Passing Out"]
  },
  // 32
  {
    "exercise": "Water Aerobics / Swimming",
    "aka": "",
    "profile": "Cardiometabolic;Age Specific",
    "movement_type": "Low-Impact Cardio",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Pool",
    "note": "Provides excellent cardiovascular and metabolic benefits while entirely offloading the joints.",
    "extended_info": "The buoyancy of the water supports your body weight, making it the perfect environment to move vigorously and get your heart rate up without causing impact stress to painful knees, hips, or the lower back.",
    "video_url": "",
    "video_search_term": "Water aerobics exercises for bad knees",
    "symptoms": ["Arthritis", "Knee Pain", "Hip Pain", "Obesity", "Overweight", "High Cholesterol", "Joint Stiffness", "Fatty Liver", "Memory Loss", "Cognitive Decline"],
    "contraindications": ["Skin Rash", "Eczema"]
  },
  // 33
  {
    "exercise": "Standing Calf Raises",
    "aka": "",
    "profile": "Cardiovascular;Age Specific",
    "movement_type": "Lower Leg Strength",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Chair or Wall",
    "note": "Acts as a 'second heart' to pump blood back up the legs, reducing swelling and strengthening the ankles.",
    "extended_info": "Pushing up onto your toes forces the calf muscles to vigorously contract. Because the calves act as a 'second heart,' this squeezing motion actively pushes pooled blood and fluid out of your lower legs and back up toward your chest.",
    "video_url": "https://www.youtube.com/watch?v=CPF1nTrrQSg", 
    "symptoms": ["Poor Circulation", "Edema", "Swelling", "Balance Issues", "Plantar Fasciitis"],
    "contraindications": ["Leg Cramps", "Sprain", "Strain"]
  },
  
  // --- CORE STABILITY (Back Pain Prevention) ---
  // 34
  {
    "exercise": "Modified Plank",
    "aka": "Kumbhakasana Variation",
    "profile": "Metabolic;Low Risk",
    "movement_type": "Foundational Core",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Mat or Sturdy Chair",
    "note": "Builds anti-extension core strength to protect the spine, modified to protect the lower back.",
    "extended_info": "By holding your body in a straight line on an incline or resting on your knees, you teach your core muscles to brace like a natural corset. This builds deep stability to protect your spine without risking lower back strain.",
    "video_url": "https://www.youtube.com/watch?v=k1eqBkQQP3g",
    "video_search_term": "",
    "symptoms": ["Weak Core", "Poor Posture", "Muscle Weakness", "Obesity", "Slouching"],
    "contraindications": ["Carpal Tunnel", "Shoulder Pain", "Pregnancy Discomfort"]
  },
  // 35
  {
    "exercise": "Dead Bug",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Core Stability",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Mat",
    "note": "Trains the core to remain stable while the limbs move, highly recommended by physical therapists for back pain.",
    "extended_info": "Lying on your back and lowering opposite arms and legs toward the floor without letting your lower back arch. It trains your core to act as an anchor while your limbs are in motion, which is exactly how you prevent throwing out your back in daily life.",
    "video_url": "https://www.youtube.com/watch?v=GbSC02oU3To",
    "video_search_term": "",
    "symptoms": ["Weak Core", "Back Pain", "Slouching", "Balance Issues", "Sciatica"],
    "contraindications": ["Pregnancy Discomfort", "Postpartum Recovery"]
  },

  // --- POSTURE & DESK REHAB (Upper Body) ---
  // 36
  {
    "exercise": "Thoracic Extension",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Spinal Mobility",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Chair",
    "note": "Reverses the forward-hunch of desk work by gently mobilizing the mid-back.",
    "extended_info": "Sitting in a chair and gently leaning your upper back over the top edge. This directly counters the chronic forward-flexion of looking at computers and phones all day, opening the chest and restoring mobility to the mid-spine.",
    "video_url": "https://www.youtube.com/watch?v=uf5DPcn5QfM", 
    "symptoms": ["Poor Posture", "Slouching", "Back Pain", "Neck Pain", "Shoulder Pain"],
    "contraindications": ["Osteoporosis", "Frozen Shoulder"]
  },
  // 37
  {
    "exercise": "Resistance Band Pull-Aparts",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Postural Strength",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Resistance Band",
    "note": "Strengthens the rhomboids and rear deltoids to naturally pull the shoulders back into alignment.",
    "extended_info": "Holding a resistance band in front of you and pulling it apart across your chest. It wakes up and strengthens the upper back muscles that get weak and stretched out from slouching, naturally pulling your posture upright.",
    "video_url": "https://www.youtube.com/watch?v=bYsgk9SrJ48",
    "video_search_term": "",
    "symptoms": ["Poor Posture", "Slouching", "Shoulder Pain", "Muscle Weakness", "Neck Pain"],
    "contraindications": ["Frozen Shoulder", "Carpal Tunnel"]
  },
  // 38
  {
    "exercise": "Seated Neck Stretches",
    "aka": "Greeva Sanchalana",
    "profile": "Low Risk",
    "movement_type": "Tension Relief",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Relieves tension headaches and stiffness caused by staring at screens.",
    "extended_info": "Gently tilting and turning the head stretches the thick muscles that run from your neck to your shoulders (the upper traps and levator scapulae). This releases the physical tension that directly triggers stress headaches.",
    "video_url": "https://www.youtube.com/watch?v=AxrsL4_obz0", 
    "symptoms": ["Neck Pain", "Headache", "Migraine", "Joint Stiffness", "Eye Strain"],
    "contraindications": ["Vertigo", "Fainting / Passing Out"]
  },
   
  // --- DIGESTIVE & RECOVERY ---
  // 39
  {
    "exercise": "Seated Spinal Twist",
    "aka": "Ardha Matsyendrasana",
    "profile": "Low Risk",
    "movement_type": "Mobility & Digestion",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Wrings out tension in the spine while gently compressing the abdomen to stimulate digestion.",
    "extended_info": "Sitting tall and twisting to look over your shoulder. This ringing motion helps hydrate the spinal discs and physically massages the digestive organs, which is highly effective for relieving trapped gas and constipation.",
    "video_url": "https://www.youtube.com/watch?v=51EqCa6ZGCw", 
    "video_search_term": "",
    "symptoms": ["Back Pain", "Joint Stiffness", "Constipation", "Indigestion", "Bloating"],
    "contraindications": ["Pregnancy Discomfort", "Hip Pain", "Sciatica"]
  },
  // 40
  {
    "exercise": "Foam Rolling (Legs & Back)",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Myofascial Release",
    "gender": "All",
    "age": "All",
    "intensity": "Low to Moderate",
    "equipment": "Foam Roller",
    "note": "Self-massage technique that improves tissue elasticity and flushes out metabolic waste post-workout.",
    "extended_info": "Rolling your muscles over a dense foam cylinder applies direct pressure to tight fascia. It acts like a deep tissue massage, smoothing out painful muscle knots and accelerating recovery by flushing out metabolic waste.",
    "video_url": "https://www.youtube.com/watch?v=DzSU2FiFKTM",
    "video_search_term": "",
    "symptoms": ["Recovery Fatigue", "Overtraining", "Muscle Weakness", "Leg Pain", "Back Pain"],
    "contraindications": ["Bruising Easily", "Varicose Veins", "Osteoporosis"]
  },

  // --- RESPIRATORY & NEUROLOGICAL ---
  // 41
  {
    "exercise": "Alternate Nostril Breathing",
    "aka": "Nadi Shodhana Pranayama",
    "profile": "Cardiovascular;Low Risk",
    "movement_type": "Breathwork & Nervous System",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Balances the left and right hemispheres of the brain, rapidly lowering heart rate and clearing mental fog.",
    "extended_info": "Gently closing one nostril, inhaling, and exhaling through the other in a rhythmic pattern. This technique forces you to slow your breath and has been clinically proven to lower blood pressure and stop panic attacks in their tracks.",
    "video_url": "https://www.youtube.com/watch?v=vlMaBtm_UCA", 
    "symptoms": ["Stress", "Anxiety", "Brain Fog", "Poor Concentration", "Headache", "High Blood Pressure", "Heart Palpitations"],
    "contraindications": ["Sinus Congestion", "Cold"]
  },
  // 42
  {
    "exercise": "Chair Pose",
    "aka": "Utkatasana",
    "profile": "Metabolic;Age Specific",
    "movement_type": "Isometric Strength",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "None",
    "note": "A powerful standing posture that builds heat, core stability, and deep leg strength.",
    "extended_info": "A powerful standing posture that builds heat, core stability, and deep leg strength. Bending the knees and sitting back as if into an invisible chair builds foundational power in the lower body without requiring high-impact movement.",
    "video_url": "https://www.youtube.com/watch?v=SWXIx5Sy4Qw",
    "video_search_term": "",
    "symptoms": ["Muscle Weakness", "Balance Issues", "Low Energy", "Overweight", "Poor Posture"],
    "contraindications": ["Knee Pain", "Arthritis", "Hip Pain"]
  },
  // 43
  {
    "exercise": "Gentle Walking (Nature / Green Space)",
    "aka": "",
    "profile": "Cardiometabolic;Low Risk",
    "movement_type": "Mental & Physical Baseline",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Unstructured outdoor walking without tracking metrics; proven to lower cortisol and improve mood.",
    "extended_info": "Unstructured outdoor walking without tracking metrics. Being in green spaces and moving at a relaxed pace has been proven to significantly lower cortisol, reduce anxiety, and improve overall mood and circadian rhythm.",
    "video_url": "",
    "video_search_term": "Benefits of walking outside Bob and Brad",
    "symptoms": ["Depression", "Burnout", "Stress", "Anxiety", "Insomnia", "Low Energy", "Emotional Eating", "Memory Loss", "Cognitive Decline"],
    "contraindications": ["Plantar Fasciitis", "Severe Knee Pain", "Fever"]
  },
  
  // --- DESK WORKER: OCULAR & WRIST REHAB ---
  // 44
  {
    "exercise": "Palming (Eye Yoga)",
    "aka": "Bhramari Eye Relief",
    "profile": "Low Risk",
    "movement_type": "Ocular Relief",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Rests the optic nerve and relieves ciliary muscle tension from prolonged screen time.",
    "extended_info": "Rubbing your hands together to create heat and gently cupping them over your closed eyes. This rests the optic nerve, blocks out all light stimulus, and relieves the tiny ciliary muscles strained by screen time.",
    "video_url": "https://www.youtube.com/watch?v=pqpoN1D4ahc", 
    "symptoms": ["Eye Strain", "Eye Dryness", "Headache", "Migraine", "Blurry Vision", "Brain Fog"],
    "contraindications": ["Skin Rash", "Skin Acne"]
  },
  // 45
  {
    "exercise": "Wrist Rolls & Finger Extensions",
    "aka": "Manibandha Chakra",
    "profile": "Low Risk",
    "movement_type": "Joint Care",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Flushes synovial fluid into the wrist joints and stretches contracted finger tendons.",
    "extended_info": "Slowly rolling the wrists in circles and stretching the fingers wide. This flushes synovial fluid into the wrist joints and stretches contracted finger tendons, highly effective for preventing carpal tunnel.",
    "video_url": "https://www.youtube.com/watch?v=qRvBbzvxfd4", 
    "symptoms": ["Carpal Tunnel", "Joint Stiffness", "Numbness or Tingling", "Sweaty Hands"],
    "contraindications": ["Arthritis", "Sprain", "Strain"]
  },

  // --- METABOLIC & FOUNDATIONAL STRENGTH ---
  // 46
  {
    "exercise": "Farmer's Walk (Loaded Carries)",
    "aka": "",
    "profile": "Cardiometabolic;Metabolic",
    "movement_type": "Full Body Strength & Core",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate to High",
    "equipment": "Dumbbells or Heavy Bags",
    "note": "A highly functional movement that builds grip, core stability, and cardiovascular endurance.",
    "extended_info": "Picking up heavy dumbbells or bags in each hand and walking with perfect posture. It is a highly functional movement that builds incredible grip strength, core stability, and cardiovascular endurance simultaneously.",
    "video_url": "https://www.youtube.com/watch?v=p5MNNosenJc",
    "video_search_term": "",
    "symptoms": ["Muscle Weakness", "Weak Core", "Osteoporosis", "Poor Posture", "Obesity", "Diabetes", "PCOS", "Fatty Liver"],
    "contraindications": ["Sciatica", "Recent Surgery / Injury", "Hernia", "High Blood Pressure", "Senior Citizen"]
  },
  // 47
  {
    "exercise": "Incline Push-Ups",
    "aka": "",
    "profile": "Metabolic;Age Specific",
    "movement_type": "Foundational Strength",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Sturdy Table/Counter",
    "note": "Builds chest and core strength safely without the heavy joint load of floor push-ups.",
    "extended_info": "Performing a push-up with your hands elevated on a sturdy counter or table. This builds chest, shoulder, and core strength safely without placing the heavy joint load on the wrists and shoulders that floor push-ups do.",
    "video_url": "https://www.youtube.com/watch?v=w-yZiHFt6SA", 
    "symptoms": ["Muscle Weakness", "Osteoporosis", "Weak Core", "Slouching", "Low Energy"],
    "contraindications": ["Shoulder Pain", "Frozen Shoulder", "Carpal Tunnel", "Sprain"]
  },
  // 48
  {
    "exercise": "Step-Ups",
    "aka": "",
    "profile": "Metabolic;Age Specific",
    "movement_type": "Lower Body Strength",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Stairs or Low Stool",
    "note": "Builds unilateral leg strength and improves daily functional mobility.",
    "extended_info": "Stepping up onto a low stool or the first stair of a staircase, one leg at a time. It builds unilateral (single-leg) strength and improves the daily functional mobility required for climbing stairs safely.",
    "video_url": "https://www.youtube.com/watch?v=dQqApCGd5Ss",
    "video_search_term": "",
    "symptoms": ["Muscle Weakness", "Balance Issues", "Poor Circulation", "Diabetes", "Leg Pain"],
    "contraindications": ["Plantar Fasciitis", "Knee Pain", "Vertigo", "Balance Issues"]
  },

  // --- PELVIC, LOWER BACK & SPINAL RELIEF ---
  // 49
  {
    "exercise": "Deep Squat",
    "aka": "Malasana",
    "profile": "Female Specific;Low Risk",
    "movement_type": "Pelvic Health & Mobility",
    "gender": "All",
    "age": "All",
    "intensity": "Low to Moderate",
    "equipment": "None",
    "note": "Relaxes the pelvic floor, opens the hips, and naturally assists with bowel movements.",
    "extended_info": "Dropping the hips down low between the heels. This primal resting position relaxes the pelvic floor, aggressively opens tight hips, and physically aligns the digestive tract to naturally assist with bowel movements.",
    "video_url": "https://www.youtube.com/watch?v=J-66jqJcJ2g", 
    "symptoms": ["Constipation", "Hemorrhoids", "Menstrual Pain", "Pregnancy Discomfort", "Hip Pain"],
    "contraindications": ["Knee Pain", "Sciatica", "Recent Surgery / Injury"]
  },
  // 50
  {
    "exercise": "Supine 90/90 Leg Rest",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Lower Back Relief",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Chair or Couch",
    "note": "Lying on the back with calves resting on a chair places the spine in a truly neutral, zero-gravity position.",
    "extended_info": "Lying flat on your back with your calves resting on a chair or couch, so your knees and hips form 90-degree angles. This places the spine in a truly neutral, zero-gravity position, instantly relieving lower back pain.",
    "video_url": "https://www.youtube.com/watch?v=t4Zz6-aG8Iw",
    "video_search_term": "",
    "symptoms": ["Back Pain", "Sciatica", "Leg Pain", "Fatigue", "Recovery Fatigue", "Muscle Weakness"],
    "contraindications": ["Acid Reflux"]
  },
  // 51
  {
    "exercise": "Supported Downward Dog (Hands on Wall/Chair)",
    "aka": "Adho Mukha Svanasana Variation",
    "profile": "Low Risk",
    "movement_type": "Gentle Decompression",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Wall or Chair",
    "note": "Lengthens the spine and hamstrings without the shoulder strain or blood pressure spikes of a full inversion.",
    "extended_info": "Placing your hands on a wall or the back of a sturdy chair, walk your feet back until your body forms an L-shape. This safely decompresses your spine and deeply stretches tight hamstrings without placing heavy weight on your shoulders or spiking your blood pressure.",
    "video_url": "https://www.youtube.com/watch?v=rto2xsfqWx8",
    "video_search_term": "",
    "symptoms": ["Back Pain", "Stress", "Fatigue", "Shoulder Pain", "Leg Cramps", "Joint Stiffness"],
    "contraindications": ["Vertigo", "Fainting / Passing Out", "Glaucoma"]
  },

  // --- DIGESTIVE & VAGAL TONE (Nervous System) ---
  // 52
  {
    "exercise": "Crocodile Breathing (Prone Belly Breathing)",
    "aka": "Makarasana",
    "profile": "Low Risk",
    "movement_type": "Core & Nervous System",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Mat",
    "note": "Lying face down while breathing deeply provides tactile feedback to properly engage the diaphragm.",
    "extended_info": "Lying face down with your forehead resting on your stacked hands, focus on breathing so deeply that your belly pushes against the floor. The floor provides physical feedback, teaching you how to use your diaphragm properly instead of taking shallow chest breaths.",
    "video_url": "https://www.youtube.com/watch?v=hpPHP-y89Ok", 
    "video_search_term": "",
    "symptoms": ["Weak Core", "Stress", "Anxiety", "Insomnia", "Back Pain"],
    "contraindications": ["Pregnancy Discomfort", "Acid Reflux", "Recent Surgery / Injury"]
  },
  // 53
  {
    "exercise": "Voo Breathing (Vocal Toning)",
    "aka": "Bhramari Variation",
    "profile": "Cardiovascular;Low Risk",
    "movement_type": "Vagal Tone Stimulation",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Using deep vocal vibrations (humming or chanting 'Voo') physically stimulates the vagus nerve to calm the gut-brain axis.",
    "extended_info": "Taking a deep breath and exhaling while making a deep, low 'Voo' sound from your belly. The physical vibration resonates through your chest and abdomen, stimulating the vagus nerve to instantly calm a highly anxious or panicked nervous system.",
    "video_url": "https://www.youtube.com/watch?v=0bBOgmc45Cs",
    "video_search_term": "",
    "symptoms": ["Irritable Bowel Syndrome", "Stress", "Anxiety", "Acid Reflux", "Nausea", "Heart Palpitations"],
    "contraindications": ["Shortness of Breath", "Chronic Cough", "Bronchitis"]
  },
  // 54
  {
    "exercise": "Gentle Seated Forward Fold",
    "aka": "Paschimottanasana",
    "profile": "Cardiovascular;Low Risk",
    "movement_type": "Nervous System & Hamstrings",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Mat",
    "note": "A highly restorative pose that stretches the entire posterior chain and signals the brain to cool down.",
    "extended_info": "Sitting on the floor with your legs extended, gently hinging at your hips to fold forward. It stretches the entire back of your body (the posterior chain) and physically signals the brain to 'cool down,' making it excellent for lowering blood pressure and preparing for sleep.",
    "video_url": "https://www.youtube.com/watch?v=T8sgVyF4Ux4",
    "video_search_term": "",
    "symptoms": ["Stress", "Anxiety", "High Blood Pressure", "Back Pain", "Insomnia"],
    "contraindications": ["Sciatica", "Recent Surgery / Injury"]
  },

  // --- CARDIOVASCULAR, COGNITIVE & CIRCADIAN ---
  // 55
  {
    "exercise": "Morning Sunlight Walk (10-15 mins)",
    "aka": "",
    "profile": "Cardiometabolic;Metabolic",
    "movement_type": "Circadian Rhythm",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Combines light movement with early photon exposure to reset the biological clock and boost serotonin.",
    "extended_info": "A brief walk outside within the first hour of waking up. Getting natural photons of sunlight directly into your eyes sets your circadian rhythm, signaling your brain to produce serotonin now, which it will convert into melatonin later for deep sleep.",
    "video_url": "https://www.youtube.com/watch?v=ZpbVGVl-5Co", 
    "video_search_term": "",
    "symptoms": ["Insomnia", "Depression", "Fatigue", "Low Energy", "Mood Swings", "Brain Fog", "Osteoporosis"],
    "contraindications": ["Heat Intolerance", "Fever", "Severe Allergies"]
  },
  // 56
  {
    "exercise": "Shadow Boxing / Light Sparring (Seated or Standing)",
    "aka": "",
    "profile": "Cardiometabolic;Metabolic",
    "movement_type": "Cognitive Cardio",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate to High",
    "equipment": "None",
    "note": "Cross-body movements elevate heart rate while forcing the left and right brain hemispheres to communicate.",
    "extended_info": "Throwing light punches in the air while seated or standing. Crossing your arms over your body's centerline forces the left and right hemispheres of your brain to communicate, elevating your heart rate while sharpening cognitive focus and clearing brain fog.",
    "video_url": "https://www.youtube.com/watch?v=SdjLqIKLaII",
    "video_search_term": "",
    "symptoms": ["Brain Fog", "Low Energy", "Overweight", "High Cholesterol", "Poor Concentration", "Memory Loss", "Cognitive Decline"],
    "contraindications": ["High Blood Pressure", "Fainting / Passing Out", "Joint Stiffness", "Shoulder Pain", "Senior Citizen"]
  },
  // 57
  {
    "exercise": "Standing Side Bends",
    "aka": "Tiryaka Tadasana",
    "profile": "Low Risk",
    "movement_type": "Lateral Mobility",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Stretches the intercostal muscles between the ribs, opening up the ribcage for deeper, more efficient breathing.",
    "extended_info": "Standing tall and gently reaching one arm overhead while bending to the opposite side. This opens up the spaces between your ribs (intercostal muscles), allowing your lungs to expand fully and increasing your breathing capacity.",
    "video_url": "https://www.youtube.com/watch?v=J-66jqJcJ2g", 
    "video_search_term": "",
    "symptoms": ["Slouching", "Poor Posture", "Shortness of Breath", "Back Pain"],
    "contraindications": ["Vertigo", "Balance Issues", "Recent Surgery / Injury"]
  },
  // 58
  {
    "exercise": "Resistance Band Rows",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Postural Strength",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Resistance Band",
    "note": "Strengthens the latissimus dorsi and rhomboids to combat the 'rounded shoulder' posture.",
    "extended_info": "Looping a resistance band around a sturdy object and pulling the handles toward your ribs, squeezing your shoulder blades together. This specifically strengthens the back muscles that combat the forward 'desk hunch,' pulling your posture back into alignment.",
    "video_url": "https://www.youtube.com/watch?v=LSkyinhmA8k",
    "video_search_term": "",
    "symptoms": ["Slouching", "Poor Posture", "Neck Pain", "Shoulder Pain", "Muscle Weakness"],
    "contraindications": ["Frozen Shoulder", "Sprain", "Strain"]
  },

  // --- SHOULDER & CERVICAL REHAB ---
  // 59
  {
    "exercise": "Pendulum Swings",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Shoulder Rehab",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Chair or Table (for support)",
    "note": "Uses gravity to gently separate the joint surfaces and relieve pain in a stiff shoulder.",
    "extended_info": "Leaning over a table and letting one arm hang straight down, gently swinging it in small circles. Gravity pulls the arm down, creating a tiny amount of space in the shoulder joint to safely relieve the grinding pain of a stiff or frozen shoulder.",
    "video_url": "https://www.youtube.com/watch?v=wD3jQJ-dGnY",
    "video_search_term": "",
    "symptoms": ["Frozen Shoulder", "Shoulder Pain", "Joint Stiffness", "Recovery Fatigue"],
    "contraindications": ["Recent Surgery / Injury"]
  },
  // 60
  {
    "exercise": "Scapular Wall Slides",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Postural Mobility",
    "gender": "All",
    "age": "All",
    "intensity": "Low to Moderate",
    "equipment": "Wall",
    "note": "Retrains the shoulder blades to move correctly, reducing neck strain and correcting the 'slouch'.",
    "extended_info": "Standing with your back flat against a wall, raising your arms to 90 degrees, and slowly sliding them up and down the wall. It forces your shoulder blades to glide correctly, reversing the rounded shoulders that cause upper back and neck pain.",
    "video_url": "https://www.youtube.com/watch?v=XwN3hXN4ZZE",
    "video_search_term": "",
    "symptoms": ["Poor Posture", "Slouching", "Shoulder Pain", "Neck Pain", "Muscle Weakness"],
    "contraindications": ["Frozen Shoulder", "Sprain"]
  },
    
  // 61
  {
    "exercise": "Slow Neck Circles & Isometrics",
    "aka": "Greeva Sanchalana",
    "profile": "Low Risk",
    "movement_type": "Cervical Mobility",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Restores range of motion to the cervical spine and relieves tension headaches.",
    "extended_info": "Slowly rolling the neck in gentle circles and gently pressing your head against your hand (isometrics). This safely restores range of motion to the cervical spine, strengthening the neck muscles while relieving the tension that causes stress headaches.",
    "video_url": "https://www.youtube.com/watch?v=0P0khjYKNlQ", 
    "video_search_term": "",
    "symptoms": ["Neck Pain", "Joint Stiffness", "Poor Posture", "Headache", "Migraine", "Jaw Pain"],
    "contraindications": ["Vertigo", "Fainting / Passing Out", "Numbness or Tingling"]
  },

  // --- LYMPHATIC, IMMUNE & CIRCULATION ---
  // 62
  {
    "exercise": "Lymphatic Dry Brushing (Limbs toward Heart)",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Circulation & Immune Support",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Dry Brush or Towel",
    "note": "A physical therapy technique that stimulates the lymphatic system to clear metabolic waste and reduce fluid retention.",
    "extended_info": "Using a dry brush or towel to gently stroke the skin of your limbs upward toward your heart. This physical therapy technique manually stimulates your lymphatic system just beneath the skin, helping clear metabolic waste and significantly reducing fluid retention.",
    "video_url": "https://www.youtube.com/watch?v=PXW1kOXWrxg", 
    "video_search_term": "",
    "symptoms": ["Edema", "Swelling", "Poor Circulation", "Immune Weakness", "Frequent Infections", "Recovery Fatigue"],
    "contraindications": ["Eczema", "Psoriasis", "Skin Rash", "Skin Acne", "Bruising Easily"]
  },
  // 63
  {
    "exercise": "Ankle Alphabets",
    "aka": "Goolf Chakra Variation",
    "profile": "Cardiovascular;Age Specific",
    "movement_type": "Lower Leg Rehab",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Tracing the alphabet with your big toe flushes swelling out of the foot and strengthens the stabilizing ligaments.",
    "extended_info": "Sitting or lying down and 'writing' the alphabet in the air with your big toe. This forces your ankle through its complete, natural range of motion, which flushes stubborn swelling out of the foot and strengthens the tiny stabilizing ligaments.",
    "video_url": "https://www.youtube.com/watch?v=YTVZUMuEKPA",
    "video_search_term": "",
    "symptoms": ["Poor Circulation", "Swelling", "Edema", "Plantar Fasciitis", "Leg Cramps", "Joint Stiffness", "Foot Pain", "Toe Pain"],
    "contraindications": ["Sprain", "Strain", "Recent Surgery / Injury"]
  },

  // --- SLEEP ARCHITECTURE & OROPHARYNGEAL ---
  // 64
  {
    "exercise": "Myofascial Jaw Release (Masseter Massage)",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Tension Relief",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Releases the powerful jaw muscles that hold stress, reducing teeth grinding and tension headaches.",
    "extended_info": "Using your fingertips to gently massage the thick masseter muscles at the hinges of your jaw. We unknowingly clench these powerful muscles when stressed; releasing them reduces nighttime teeth grinding and relieves stubborn tension headaches.",
    "video_url": "",
    "video_search_term": "Masseter massage jaw release Bob and Brad",
    "symptoms": ["Jaw Pain", "Headache", "Migraine", "Stress", "Anxiety", "Dental Pain", "Insomnia"],
    "contraindications": ["Recent Surgery / Injury"]
  },
  // 65
  {
    "exercise": "Oropharyngeal (Throat & Tongue) Exercises",
    "aka": "Jihva Bandha (Tongue Lock)",
    "profile": "Cardiometabolic;Low Risk",
    "movement_type": "Sleep Apnea & Airway Support",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Clinically proven to tone the muscles of the airway, significantly reducing snoring and mild sleep apnea.",
    "extended_info": "Performing specific movements with your tongue and throat, like pressing the tongue flat to the roof of your mouth. These exercises act like weightlifting for your airway, physically toning the tissues to prevent them from collapsing at night, which significantly reduces snoring.",
    "video_url": "https://www.youtube.com/watch?v=j1rTo9ml6tw", 
    "video_search_term": "",
    "symptoms": ["Snoring", "Fatigue", "Insomnia", "Low Energy", "Brain Fog", "Overweight"],
    "contraindications": ["Cold", "Fever", "Bronchitis"]
  },
  // 66
  {
    "exercise": "Progressive Muscle Relaxation (PMR)",
    "aka": "Shavasana Variation",
    "profile": "Cardiovascular;Low Risk",
    "movement_type": "Deep Rest",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "A systematic tensing and releasing of muscle groups that overrides the physical symptoms of anxiety.",
    "extended_info": "Lying still and intentionally squeezing, then completely relaxing, one muscle group at a time from your toes to your head. This technique physically exhausts the muscles, forcing the body to override the physiological symptoms of anxiety and prepare for deep sleep.",
    "video_url": "https://www.youtube.com/watch?v=e353-KuHhKc",
    "video_search_term": "",
    "symptoms": ["Insomnia", "Restlessness", "Stress", "Anxiety", "Muscle Weakness", "Recovery Fatigue", "Heart Palpitations"],
    "contraindications": ["High Blood Pressure"]
  },

  // --- METABOLIC CARDIO & JOINT-SAFE STRENGTH ---
  // 67
  {
    "exercise": "Seated Marching",
    "aka": "",
    "profile": "Cardiometabolic;Age Specific",
    "movement_type": "Senior / Accessible Cardio",
    "gender": "All",
    "age": "All",
    "intensity": "Low to Moderate",
    "equipment": "Chair",
    "note": "Elevates heart rate and improves hip flexor strength without carrying body weight or risking a fall.",
    "extended_info": "Sitting tall in a chair and marching your knees up and down. This elevates your heart rate for a solid cardiovascular workout and builds hip strength, all while completely removing your body weight from the equation and eliminating any risk of a fall.",
    "video_url": "https://www.youtube.com/watch?v=nj_vpVTii28",
    "video_search_term": "",
    "symptoms": ["Muscle Weakness", "Balance Issues", "Obesity", "Poor Circulation", "Diabetes", "Osteoporosis", "Knee Pain"],
    "contraindications": ["Chest Pain", "Shortness of Breath", "Fainting / Passing Out"]
  },
  // 68
  {
    "exercise": "Low-Impact Step Jacks",
    "aka": "",
    "profile": "Cardiometabolic;Metabolic",
    "movement_type": "Metabolic Cardio",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "None",
    "note": "Provides the cardiovascular and metabolic benefits of a jumping jack without the jarring impact on joints.",
    "extended_info": "Tapping one foot out to the side while raising your arms, alternating sides instead of jumping. It provides the exact same cardiovascular and metabolic benefits of a traditional jumping jack without the jarring, painful impact on your knees and ankles.",
    "video_url": "",
    "video_search_term": "Low impact step jacks cardio Bob and Brad",
    "symptoms": ["Obesity", "Overweight", "High Cholesterol", "Low Energy", "Depression", "Diabetes", "PCOS", "Fatty Liver"],
    "contraindications": ["Knee Pain", "Plantar Fasciitis", "Arthritis", "Chest Pain"]
  },
  // 69
  {
    "exercise": "Static Lunge (Split Squat Hold)",
    "aka": "Ashta Chandrasana Variation",
    "profile": "Metabolic;Age Specific",
    "movement_type": "Isometric Leg Strength",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate to High",
    "equipment": "Chair/Wall (for balance)",
    "note": "Builds dense muscle tissue in the legs and glutes to improve insulin sensitivity and stabilize the knee.",
    "extended_info": "Standing in a staggered stance and lowering your hips, holding the position or pulsing slightly. This isometric hold builds dense muscle tissue in the thighs and glutes, which acts as a massive sink to absorb blood sugar and improve insulin sensitivity.",
    "video_url": "https://www.youtube.com/watch?v=OrMzeb1IGXw",
    "video_search_term": "",
    "symptoms": ["Muscle Weakness", "Balance Issues", "Osteoporosis", "Overweight", "Low Energy"],
    "contraindications": ["Knee Pain", "Hip Pain", "Arthritis", "Recent Surgery / Injury", "Senior Citizen"]
  },

  // --- PELVIC FLOOR & DIGESTIVE ---
  // 70
  {
    "exercise": "Happy Baby Pose",
    "aka": "Ananda Balasana",
    "profile": "Female Specific;Low Risk",
    "movement_type": "Pelvic Floor Relaxation",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Mat",
    "note": "Stretches the inner groins and actively relaxes a hypertonic (over-tight) pelvic floor and lower back.",
    "extended_info": "Lying on your back, bringing your knees toward your armpits, and gently holding your feet. This position provides a deep, passive stretch to the inner groins and naturally cues a hypertonic (over-tight) pelvic floor to completely relax, providing immense lower back relief.",
    "video_url": "https://www.youtube.com/watch?v=DsuQQMzFU-4",
    "video_search_term": "",
    "symptoms": ["Constipation", "Back Pain", "Irritable Bowel Syndrome", "Sciatica", "Stress", "Pregnancy Discomfort"],
    "contraindications": ["Recent Surgery / Injury", "Knee Pain"]
  },
  // 71
  {
    "exercise": "Diaphragmatic Belly Massage",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Gut Health",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Using the hands to gently massage the abdomen in a clockwise direction to encourage bowel motility.",
    "extended_info": "Using your hands to gently massage the abdomen in a clockwise direction. Following the natural path of your colon, this physical stimulation encourages bowel motility and helps relieve painful gas, bloating, and constipation.",
    "video_url": "https://www.youtube.com/watch?v=TsGgGJAhY9Y",
    "video_search_term": "",
    "symptoms": ["Constipation", "Bloating", "Irritable Bowel Syndrome", "Indigestion", "Gut Health"],
    "contraindications": ["Pregnancy Discomfort", "Postpartum Recovery", "Ulcer", "Hernia"]
  },

  // --- HORMONAL & NERVOUS SYSTEM ---
  // 72
  {
    "exercise": "Legs on a Chair (Constructive Rest)",
    "aka": "",
    "profile": "Cardiometabolic;Female Specific;Low Risk",
    "movement_type": "Nervous System Reset",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Chair",
    "note": "Offloads the psoas muscle entirely, instantly signaling safety to the nervous system to lower cortisol.",
    "extended_info": "Lying on your back with your calves resting on the seat of a chair. This specific 90/90 angle completely offloads the psoas muscle (a deep hip flexor that holds stress), instantly signaling physical safety to your nervous system and lowering cortisol.",
    "video_url": "",
    "video_search_term": "Constructive rest position psoas release Bob and Brad",
    "symptoms": ["Burnout", "Stress", "Fatigue", "Back Pain", "PCOS", "Menstrual Pain", "Hot Flashes"],
    "contraindications": ["Acid Reflux"]
  },
  // 73
  {
    "exercise": "Lion's Breath",
    "aka": "Simhasana",
    "profile": "Low Risk",
    "movement_type": "Tension & Emotional Release",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "A forceful exhalation that relieves tension in the chest and face while acting as a healthy emotional release valve.",
    "extended_info": "Inhaling deeply and exhaling forcefully through the mouth while sticking the tongue out and opening the eyes wide. It looks silly, but it is a powerful physical release valve that relieves intense facial and chest tension associated with chronic stress and anxiety.",
    "video_url": "",
    "video_search_term": "Lion's breath Simhasana yoga",
    "symptoms": ["Stress", "Anxiety", "Irritability", "Mood Swings", "Jaw Pain", "Asthma"],
    "contraindications": ["Chronic Cough", "Bronchitis", "Cold"]
  },

  // --- ENDOCRINE & HORMONAL ---
  // 74
  {
    "exercise": "Supported Bridge Pose (with Block)",
    "aka": "Setu Bandhasana Variation",
    "profile": "Female Specific;Low Risk",
    "movement_type": "Endocrine & Restorative",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Yoga Block or Thick Book",
    "note": "A gentle inversion that stimulates blood flow to the thyroid gland and rests the heart.",
    "extended_info": "Lying on your back with your hips elevated and resting passively on a yoga block or thick book. This gentle inversion stimulates blood flow to the thyroid gland in your neck while giving your heart a much-needed rest from pumping against gravity.",
    "video_url": "https://www.youtube.com/watch?v=2GkoI6VOxZM",
    "video_search_term": "",
    "symptoms": ["Thyroid Disorder", "Menopause Symptoms", "Fatigue", "Stress", "Back Pain", "Burnout"],
    "contraindications": ["Neck Pain", "Recent Surgery / Injury", "Glaucoma"]
  },

  // --- RESPIRATORY, IMMUNE & ALLERGY ---
  // 75
  {
    "exercise": "Bhramari Pranayama",
    "aka": "Humming Bee Breath",
    "profile": "Cardiovascular;Low Risk",
    "movement_type": "Sinus & Nervous System",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "The humming vibration acts as a sonic cleanser for the sinuses and instantly soothes the vagus nerve.",
    "extended_info": "Closing your ears and eyes while humming loudly on the exhale. The physical vibration resonates through the facial bones, acting as a sonic cleanser for the sinuses, while the sound instantly soothes the vagus nerve to calm the mind.",
    "video_url": "https://www.youtube.com/watch?v=hR2ewXJIZSo", 
    "video_search_term": "",
    "symptoms": ["Sinus Congestion", "Allergies", "Stress", "Anxiety", "High Blood Pressure", "Insomnia", "Brain Fog"],
    "contraindications": ["Ringing in Ears", "Cold"]
  },
  // 76
  {
    "exercise": "Gentle Heel Drops",
    "aka": "",
    "profile": "Age Specific;Low Risk",
    "movement_type": "Bone Density & Lymphatic Flush",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Lifting the heels and dropping them to the floor creates a micro-impact that builds bone density and pumps lymphatic fluid.",
    "extended_info": "Lifting your heels slightly and letting them drop back to the floor with a gentle thud. This creates a safe micro-impact that signals your body to build denser bones, while the pumping action flushes stagnant lymphatic fluid out of the legs.",
    "video_url": "https://www.youtube.com/watch?v=o4J7V_qRuPI",
    "video_search_term": "",
    "symptoms": ["Osteoporosis", "Immune Weakness", "Frequent Infections", "Low Energy", "Cold Intolerance", "Edema"],
    "contraindications": ["Knee Pain", "Plantar Fasciitis", "Sprain", "Strain", "Vertigo"]
  },

  // --- METABOLIC & DIGESTIVE ---
  // 77
  {
    "exercise": "10-Minute Post-Meal Stroll",
    "aka": "",
    "profile": "Cardiometabolic;Metabolic",
    "movement_type": "Metabolic & Digestion",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "A slow, relaxed walk immediately after eating. Uses glucose in the bloodstream, blunting insulin spikes and aiding digestion.",
    "extended_info": "A slow, relaxed walk taken immediately after finishing a meal. Contracting your leg muscles immediately draws the glucose from your food out of your bloodstream and into your muscles, severely blunting the insulin spike that causes weight gain and fatigue.",
    "video_url": "https://www.youtube.com/watch?v=ykYAgrJ__-o",
    "video_search_term": "",
    "symptoms": ["Diabetes", "Sugar Cravings", "Indigestion", "Acid Reflux", "Weight Loss", "Obesity"],
    "contraindications": ["Plantar Fasciitis", "Fatigue"]
  },
  // 78
  {
    "exercise": "Sufi Grinds",
    "aka": "Seated Torso Circles",
    "profile": "Low Risk",
    "movement_type": "Core & Gut Health",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Rotating the torso in wide circles massages the internal organs and loosens up a stiff lower back.",
    "extended_info": "Sitting cross-legged and rotating your torso in wide, churning circles. This rhythmically massages the internal digestive organs and physically loosens up the tight fascia of the lower back and hips.",
    "video_url": "https://www.youtube.com/watch?v=9vecqcKGucU",
    "video_search_term": "",
    "symptoms": ["Constipation", "Bloating", "Irritable Bowel Syndrome", "Joint Stiffness", "Back Pain", "Loss of Appetite"],
    "contraindications": ["Sciatica", "Recent Surgery / Injury"]
  },

  // --- NEURO-VISUAL & VESTIBULAR ---
  // 79
  {
    "exercise": "Ocular Tracking & Convergence Drills",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Neuro-Visual Rehab",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "A Pen or Pencil",
    "note": "Trains the eyes to focus near and far, reducing digital eye strain and assisting vestibular (balance) habituation.",
    "extended_info": "Holding a pen in front of your face and slowly moving it closer to your nose, then tracking it side to side. It trains the eye muscles to focus near and far, reducing the blurry vision and headaches associated with chronic screen staring.",
    "video_url": "https://www.youtube.com/watch?v=Xpy1Ge847eI",
    "video_search_term": "",
    "symptoms": ["Eye Strain", "Blurry Vision", "Brain Fog", "Vertigo", "Poor Concentration", "Balance Issues"],
    "contraindications": ["Migraine", "Headache"]
  },

  // --- POSTURE & SPINAL MOBILITY ---
  // 80
  {
    "exercise": "Sphinx Pose",
    "aka": "Salamba Bhujangasana",
    "profile": "Low Risk",
    "movement_type": "Postural & Respiratory",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Mat",
    "note": "A supported backbend that counteracts the 'desk hunch', opening the chest for deeper lung expansion.",
    "extended_info": "Lying on your stomach and propping your upper body up on your forearms. This is a highly supported backbend that counteracts the 'desk hunch,' passively opening the chest to allow for much deeper, more efficient lung expansion.",
    "video_url": "https://www.youtube.com/watch?v=1Nmazl2nGe8",
    "video_search_term": "",
    "symptoms": ["Slouching", "Poor Posture", "Asthma", "Shortness of Breath", "Low Energy", "Depression"],
    "contraindications": ["Back Pain", "Pregnancy Discomfort", "Recent Surgery / Injury"]
  },
  // 81
  {
    "exercise": "Standing Qigong Torso Twist",
    "aka": "Knocking on the Door of Life",
    "profile": "Low Risk",
    "movement_type": "Spinal Mobility & Energy",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Allowing the arms to gently tap the lower back and abdomen while twisting stimulates the kidneys and wakes up the spine.",
    "extended_info": "Standing and loosely twisting your torso side to side, letting your relaxed arms naturally swing and gently tap your lower back and abdomen. This wakes up the spine, stimulates the kidneys, and boosts sluggish energy levels.",
    "video_url": "https://www.youtube.com/watch?v=8wddPSIEpvE",
    "video_search_term": "",
    "symptoms": ["Joint Stiffness", "Low Energy", "Constipation", "Stress", "Fatigue", "Poor Circulation"],
    "contraindications": ["Sciatica", "Vertigo", "Balance Issues"]
  },

  // --- FULL BODY INTEGRATION & WARM-UP ---
  // 82
  {
    "exercise": "Dynamic Leg Swings (Forward & Lateral)",
    "aka": "",
    "profile": "Age Specific;Low Risk",
    "movement_type": "Hip Mobility & Circulation",
    "gender": "All",
    "age": "All",
    "intensity": "Low to Moderate",
    "equipment": "Wall or Chair (for balance)",
    "note": "Actively lubricates the hip joint capsule and pumps blood into the legs, perfect for waking up or pre-workout.",
    "extended_info": "Holding a wall for balance and swinging one leg forward and back, then side to side. It actively lubricates the hip joint capsule with synovial fluid and aggressively pumps blood into the legs, making it the perfect movement to wake up a stiff body.",
    "video_url": "https://www.youtube.com/watch?v=3l31E2cMGMk",
    "video_search_term": "",
    "symptoms": ["Hip Pain", "Leg Pain", "Cold Intolerance", "Poor Circulation", "Recovery Fatigue", "Muscle Weakness"],
    "contraindications": ["Balance Issues", "Sprain", "Strain", "Sciatica"]
  },
  // 83
  {
    "exercise": "Modified Chair Sun Salutation",
    "aka": "Chair Surya Namaskar",
    "profile": "Cardiometabolic;Age Specific",
    "movement_type": "Full Body Awakening",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Chair",
    "note": "A highly accessible version of the classic yoga flow that links breath with movement to oxygenate the entire body.",
    "extended_info": "A highly accessible version of the classic yoga flow performed entirely while sitting in a chair. It links deep breathing with expansive arm and torso movements to oxygenate the entire body without requiring you to get down on the floor.",
    "video_url": "https://www.youtube.com/watch?v=Z9MYzZRs_38",
    "video_search_term": "",
    "symptoms": ["Joint Stiffness", "Depression", "Low Energy", "Overweight", "Poor Circulation", "Muscle Weakness", "Burnout"],
    "contraindications": ["Fainting / Passing Out", "Vertigo", "High Blood Pressure"]
  }
];
```

---

## File: `shared\data.facts.js`

```js
/* Shareable facts and myth-busters. NOT loaded by any page yet.
   Rules: one claim per fact, one source; `quote` is verbatim from the source page and is what the weekly checker looks for;
   the card wording never goes beyond the quote. The source organisation is the authority; we only quote faithfully.
   status 'ready' = quote checked against the live page on `checked`; 'verify' = needs a look before use.
   `area`: tests | routine | diet | avoid.  `when`: optional audience filter (sex, minAge, smoker).
   Approved sources: see FACT_APPROVED_SOURCES below; tools/check_facts.py fails any fact whose source org is not on it. */
window.FACT_APPROVED_SOURCES = ['American Cancer Society', 'American Heart Association', 'American Diabetes Association', 'NIH Office of Dietary Supplements', 'NIH NCCIH', 'NIH NIDDK', 'NIH NHLBI', 'NIH NEI', 'NIH NIAMS', 'NIH NIA', 'Arthritis Foundation', 'ICMR-NIN', 'Cleveland Clinic', 'Mayo Clinic'];
window.FACTS_SHARE_BASE = 'https://vividnova.com/kyh/';

(function () {
  var ACS_SCREEN = { org: 'American Cancer Society', title: 'Screening Guidelines by Age', url: 'https://www.cancer.org/cancer/screening/screening-recommendations-by-age.html', pageDate: 'Last revised Nov 12, 2026' };
  var AHA_SCREEN = { org: 'American Heart Association', title: 'Heart-Health Screenings', url: 'https://www.heart.org/en/health-topics/consumer-healthcare/what-is-cardiovascular-disease/heart-health-screenings', pageDate: 'Last reviewed Jan 16, 2024' };
  var AHA_YOGA = { org: 'American Heart Association', title: 'Exercise Mind and Body with Yoga and Mindful Movement', url: 'https://www.heart.org/en/healthy-living/healthy-lifestyle/mental-health-and-wellbeing/exercise-mind-and-body-with-yoga-and-mindful-movement', pageDate: 'Last reviewed Nov 8, 2023' };
  var ACS_DIET = { org: 'American Cancer Society', title: 'Guideline for Diet and Physical Activity for Cancer Prevention', url: 'https://www.cancer.org/cancer/risk-prevention/diet-physical-activity/acs-guidelines-nutrition-physical-activity-cancer-prevention.html', pageDate: 'No date on the page; record our own review date' };
  var ICMR = 'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf';
  function hook(text, cta) { return { text: text, cta: cta, target: 'profile.html' }; }
  var T = '2026-11-22', T2 = '2026-12-02';

  window.FACTS = [
    /* ---- tests ---- */
    { id: 'acs-crc-45', area: 'tests', kind: 'fact', headline: 'Bowel health check-ups start at 45',
      claim: 'The American Cancer Society says people at average risk should start colorectal cancer testing at age 45, so it is a great time to put it on your calendar.',
      quote: 'All people at average risk should start testing at age 45.', source: ACS_SCREEN,
      caveat: 'Average risk only. Family history or symptoms change the advice.', when: { minAge: 40 },
      hook: hook('See which screening tests fit your age and sex.', 'Get my starter list'), status: 'ready', checked: T },
    { id: 'acs-breast-45', area: 'tests', kind: 'fact', headline: 'Yearly mammograms from 45',
      claim: 'The American Cancer Society says women should get a mammogram every year starting at 45, and between 40 and 44 you can choose to start yearly screening.',
      quote: 'Starting at age 45, women should get mammograms every year.', quote2: 'Women ages 40 to 44 should have the choice to start annual breast cancer screening with mammograms', source: ACS_SCREEN,
      caveat: 'Average risk. The page also says women 40 to 44 should have the choice to start yearly screening.', when: { sex: 'F', minAge: 40 },
      hook: hook('See which screening tests fit your age and sex.', 'Get my starter list'), status: 'ready', checked: T },
    { id: 'acs-cervical-25', area: 'tests', kind: 'fact', headline: 'Cervical screening: a regular habit from 25',
      claim: 'The American Cancer Society says people at average risk for cervical cancer should be screened regularly starting at age 25.',
      quote: 'should be screened regularly starting at age 25.', source: ACS_SCREEN,
      caveat: 'Average risk. The 5-year HPV test is the primary test the page lists.', when: { sex: 'F', minAge: 21 },
      hook: hook('See which screening tests fit your age and sex.', 'Get my starter list'), status: 'ready', checked: T },
    { id: 'acs-lung-50', area: 'tests', kind: 'fact', headline: 'Lung screening can look after current and former smokers',
      claim: 'The American Cancer Society says people aged 50 to 80 who smoke or used to smoke, with at least a 20 pack-year history, should get a yearly lung cancer screening scan.',
      quote: 'People ages 50 to 80 should get yearly lung cancer screening', source: ACS_SCREEN,
      caveat: 'Applies to people with a 20 pack-year or more smoking history.', when: { smoker: true, minAge: 50 },
      hook: hook('Tell us if you smoke and we add the right checks.', 'Get my starter list'), status: 'ready', checked: T },
    { id: 'aha-cholesterol-20', area: 'tests', kind: 'fact', headline: 'Cholesterol: your first check is at 20',
      claim: 'The American Heart Association says cholesterol screening begins at age 20 and is repeated every 4 to 6 years for normal-risk adults, an easy way to keep your heart on track.',
      quote: 'cholesterol screening begins at age 20', quote2: 'Every 4-6 years for normal-risk adults', source: AHA_SCREEN,
      caveat: 'Normal-risk adults. More often if risk for heart disease and stroke is higher.',
      hook: hook('See whether a lipid profile is on your list.', 'Get my starter list'), status: 'ready', checked: T },
    { id: 'aha-glucose-45', area: 'tests', kind: 'fact', headline: 'A simple blood sugar check from 45',
      claim: 'The American Heart Association page, citing the American Diabetes Association, says blood glucose testing is recommended for all people beginning at age 45, at least every 3 years.',
      quote: 'for all people beginning at age 45 years', source: AHA_SCREEN,
      caveat: 'The page also mentions earlier testing for overweight adults with another cardiovascular risk factor.', when: { minAge: 40 },
      hook: hook('See whether a blood sugar check (HbA1c) is on your list.', 'Get my starter list'), status: 'ready', checked: T },

    /* ---- body and tests, added 2026-12-02 (quotes read on the live pages that day) ---- */
    { id: 'niddk-nephrons', area: 'tests', topic: 'body', kind: 'fact', headline: 'Each kidney has about a million tiny filters',
      claim: 'NIDDK says each of your kidneys is made up of about a million filtering units called nephrons, and healthy kidneys filter about a half cup of blood every minute.',
      quote: 'Each of your kidneys is made up of about a million filtering units called nephrons.',
      quote2: 'Healthy kidneys filter about a half cup of blood every minute',
      source: { org: 'NIH NIDDK', title: 'Your Kidneys & How They Work', url: 'https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work', pageDate: 'Reviewed June 2018' },
      hook: hook('See whether a kidney check is on your list.', 'Get my starter list'), status: 'ready', checked: T2 },
    { id: 'niddk-ckd-tests', area: 'tests', topic: 'body', kind: 'fact', headline: 'Kidney disease is checked with a blood and a urine test',
      claim: 'NIDDK says providers check for kidney disease with a blood test that shows how well your kidneys are filtering (GFR) and a urine test for albumin. If you have diabetes, get checked every year.',
      quote: 'If you have diabetes, get checked every year.',
      quote2: 'a urine test to check for albumin.',
      source: { org: 'NIH NIDDK', title: 'Chronic Kidney Disease Tests & Diagnosis', url: 'https://www.niddk.nih.gov/health-information/kidney-disease/chronic-kidney-disease-ckd/tests-diagnosis', pageDate: 'Reviewed October 2016' },
      caveat: 'With high blood pressure, heart disease or a family history of kidney failure, the page says to ask your provider how often.',
      hook: hook('See whether a kidney check is on your list.', 'Get my starter list'), status: 'ready', checked: T2 },
    { id: 'niddk-a1c', area: 'tests', topic: 'body', kind: 'fact', headline: 'HbA1c shows your sugar over the last 3 months, no fasting needed',
      claim: 'NIDDK says the A1C test reflects your average blood glucose levels over the past 3 months, and you do not have to fast before the blood draw.',
      quote: 'reflects your average blood glucose levels over the past 3 months',
      quote2: 'You don\u2019t have to fast before having your blood drawn for an A1C test',
      source: { org: 'NIH NIDDK', title: 'The A1C Test & Diabetes', url: 'https://www.niddk.nih.gov/health-information/diagnostic-tests/a1c-test', pageDate: 'Reviewed April 2018' },
      hook: hook('See whether a blood sugar check (HbA1c) is on your list.', 'Get my starter list'), status: 'ready', checked: T2 },
    { id: 'nei-glaucoma-silent', area: 'tests', topic: 'body', kind: 'fact', headline: 'Glaucoma is usually silent at first',
      claim: 'The National Eye Institute says glaucoma does not usually have symptoms at first, and the only way to find out if you have it is a comprehensive dilated eye exam.',
      quote: 'The only way to find out if you have glaucoma is to get a comprehensive dilated eye exam.',
      quote2: 'At first, glaucoma doesn\u2019t usually have any symptoms.',
      source: { org: 'NIH NEI', title: 'Glaucoma', url: 'https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/glaucoma', pageDate: 'Reviewed July 28, 2020' },
      hook: hook('See which checks fit your age and sex.', 'Get my starter list'), status: 'ready', checked: T2 },

    { id: 'cc-heart-5-7-litres', area: 'tests', topic: 'body', kind: 'fact', headline: 'Your heart pumps nearly 6 litres of blood every minute',
      claim: 'Cleveland Clinic says each minute your heart pumps nearly 1.5 gallons (5.7 liters) of blood.',
      quote: 'Each minute, your heart pumps nearly 1.5 gallons (5.7 liters) of blood.',
      source: { org: 'Cleveland Clinic', title: '30 Facts About Your Heart', url: 'https://health.clevelandclinic.org/facts-about-the-heart', pageDate: 'Published Aug 22, 2023' },
      hook: hook('See which checks fit your age and sex.', 'Get my starter list'), status: 'ready', checked: T2 },
    { id: 'cc-heart-100k-beats', area: 'tests', topic: 'body', kind: 'fact', headline: 'Your heart beats about 100,000 times a day',
      claim: 'Cleveland Clinic says your heart beats about 100,000 times per day.',
      quote: 'Your heart beats about 100,000 times per day.',
      source: { org: 'Cleveland Clinic', title: '30 Facts About Your Heart', url: 'https://health.clevelandclinic.org/facts-about-the-heart', pageDate: 'Published Aug 22, 2023' },
      hook: hook('See which checks fit your age and sex.', 'Get my starter list'), status: 'ready', checked: T2 },
    { id: 'cc-heart-60k-miles', area: 'tests', topic: 'body', kind: 'fact', headline: 'Your blood travels through about 60,000 miles of vessels',
      claim: 'Cleveland Clinic says your heart pumps blood through about 60,000 miles (96,000 kilometers) of blood vessels.',
      quote: 'Your heart pumps blood through about 60,000 miles (96,000 kilometers) of blood vessels.',
      source: { org: 'Cleveland Clinic', title: '30 Facts About Your Heart', url: 'https://health.clevelandclinic.org/facts-about-the-heart', pageDate: 'Published Aug 22, 2023' },
      hook: hook('See which checks fit your age and sex.', 'Get my starter list'), status: 'ready', checked: T2 },
    { id: 'mayo-liver-regrows', area: 'tests', topic: 'body', kind: 'fact', headline: 'Your liver can regrow after damage',
      claim: 'Mayo Clinic says the liver can regenerate after damage and regrow to typical size even after 90% of it has been removed.',
      quote: 'It can regenerate after damage and regrow to typical size even after 90% of it has been removed.',
      source: { org: 'Mayo Clinic', title: 'What Mayo Clinic experts wish you knew about your liver', url: 'https://www.mayoclinic.org/cpt-20530154', pageDate: 'No date on the page; our review date 2 Dec 2026' },
      caveat: 'Damage still needs care: the page notes some foods and viruses make it harder for the liver to do its job.',
      hook: hook('See which checks fit your age and sex.', 'Get my starter list'), status: 'ready', checked: T2 },

    /* ---- early detection, added 2026-12-02 ---- */
    { id: 'acs-early-catch', area: 'tests', topic: 'body', kind: 'fact', headline: 'Screening can catch things early, before they spread',
      claim: 'The American Cancer Society says screening can often help find and treat pre-cancers and cancers early, before they have a chance to spread.',
      quote: 'Screening can often help find and treat pre-cancers and cancers early, before they have a chance to spread.',
      source: { org: 'American Cancer Society', title: 'American Cancer Society Guidelines for the Early Detection of Cancer', url: 'https://www.cancer.org/cancer/screening/american-cancer-society-guidelines-for-the-early-detection-of-cancer.html', pageDate: 'Last revised Nov 12, 2026' },
      hook: hook('See which checks suit you.', 'Get my starter list'), status: 'ready', checked: T2 },
    { id: 'acs-early-survive', area: 'tests', topic: 'body', kind: 'fact', headline: 'Catching cancer early is a big part of surviving it',
      claim: 'The American Cancer Society says getting screened could help find cancer early, when it might be easier to treat, and that detecting cancer early is a big part of surviving it.',
      quote: 'Getting screened could help find cancer early, when it might be easier to treat.',
      quote2: 'Detecting cancer early is a big part of surviving it.',
      source: { org: 'American Cancer Society', title: 'Cancer Screening: Resources and FAQ', url: 'https://www.cancer.org/cancer/screening/get-screened.html', pageDate: 'No date on the page; our review date 2 Dec 2026' },
      hook: hook('See which checks suit you.', 'Get my starter list'), status: 'ready', checked: T2 },

    /* ---- routine ---- */
    { id: 'aha-yoga-heart', area: 'routine', kind: 'fact', headline: 'Yoga may help your heart',
      claim: 'The American Heart Association says research suggests yoga may help blood pressure, cholesterol, heart rate and BMI, help manage stress, depression and insomnia, improve balance and stability, and motivate you to exercise more and eat healthier.',
      quote: 'improve heart health including body mass index (BMI), blood pressure, cholesterol and heart rate', source: AHA_YOGA,
      caveat: 'Research suggests, more research is needed. Not all yoga is gentle; people with high blood pressure should modify some poses and check with a provider.',
      hook: hook('Get movements matched to your age and profile.', 'Get my plan'), status: 'ready', checked: T },
    { id: 'acs-activity-150', area: 'routine', kind: 'fact', headline: 'How much activity is enough?',
      claim: 'The American Cancer Society says adults should get 150 to 300 minutes of moderate-intensity or 75 to 150 minutes of vigorous activity each week.',
      quote: 'Adults should get 150-300 minutes of moderate intensity or 75-150 minutes of vigorous intensity activity each week', source: ACS_DIET,
      caveat: 'The page says getting to or above 300 minutes is ideal.',
      hook: hook('Find your daily energy use in two taps.', 'Start my routine'), status: 'ready', checked: T },
    { id: 'af-knee-weight', area: 'routine', kind: 'fact', headline: 'Every pound counts for arthritic knees',
      claim: 'The Arthritis Foundation says every pound of extra weight puts four times the pressure on arthritic knees.',
      quote: 'every pound puts four times the pressure on your arthritic knees',
      source: { org: 'Arthritis Foundation', title: 'Why Weight Loss Matters for Arthritis', url: 'https://www.arthritis.org/health-wellness/healthy-living/nutrition/weight-loss/oa-diagnosis-why-weight-loss-matters', pageDate: 'Published 2025-02-04' },
      caveat: 'Pounds only. About arthritic knees, not every knee.',
      hook: hook('Add height and weight to see your BMI and which checks it adds.', 'Find my BMI'), status: 'ready', checked: T },

    /* ---- diet ---- */
    { id: 'aha-added-sugar', area: 'diet', kind: 'fact', headline: 'How much added sugar is too much?',
      claim: 'The American Heart Association says most American women should have no more than about 6 teaspoons of added sugar a day, and men about 9.',
      quote: 'For most American women, that’s no more than 100 calories per day, or about 6 teaspoons of sugar.',
      source: { org: 'American Heart Association', title: 'Added Sugars', url: 'https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/sugar/added-sugars', pageDate: 'Last reviewed Aug 2, 2024' },
      caveat: 'Stated for American adults.',
      hook: hook('Check your own food pattern in two taps.', 'Start my check'), status: 'ready', checked: T },
    { id: 'acs-plate', area: 'diet', kind: 'fact', headline: 'What a cancer-smart plate looks like',
      claim: 'The American Cancer Society says a healthy eating pattern includes a variety of vegetables, whole fruits in a variety of colors and whole grains, and limits red and processed meats and sugar-sweetened beverages.',
      quote: 'Fruits, especially whole fruits in a variety of colors', source: ACS_DIET,
      caveat: 'Dietary pattern for cancer prevention. The page lists red and processed meats together.',
      hook: hook('Check your own food pattern in two taps.', 'Start my check'), status: 'ready', checked: T },
    { id: 'ods-b12-plant-based', area: 'diet', kind: 'fact', headline: 'Plant-based eaters: check your B12',
      claim: 'NIH says natural food sources of vitamin B12 are limited to animal foods, so vegans and some vegetarians are at higher risk of deficiency.',
      quote: 'natural food sources of vitamin B12 are limited to animal foods',
      source: { org: 'NIH Office of Dietary Supplements', title: 'Vitamin B12: Health Professional Fact Sheet', url: 'https://ods.od.nih.gov/factsheets/VitaminB12-HealthProfessional/', pageDate: 'Updated March 26, 2024' },
      caveat: 'Not advice to start a supplement without a doctor.', when: { diet: 'veg' },
      hook: hook('Tell us how you eat and we add the right checks.', 'Get my starter list'), status: 'ready', checked: T },
    { id: 'ada-sugary-drinks', area: 'diet', kind: 'myth', headline: 'Sugary drinks and diabetes: what is the link?',
      claim: 'The American Diabetes Association says research has shown that drinking sugary drinks is linked to type 2 diabetes. Linked, not proven to cause.',
      quote: 'Research has also shown that drinking sugary drinks is linked to type 2 diabetes.',
      source: { org: 'American Diabetes Association', title: 'Know Your Facts About Diabetes', url: 'https://diabetes.org/about-diabetes/diabetes-myths', pageDate: 'No review date on the page' },
      caveat: 'Sugary drinks specifically, not all sugar.',
      hook: hook('See whether a blood sugar check is on your list.', 'Get my starter list'), status: 'ready', checked: T },

    /* ---- vitamins and minerals, added 2026-12-02 ---- */
    { id: 'nccih-vit-min', area: 'diet', topic: 'body', kind: 'fact', headline: 'Vitamins and minerals keep your body running well',
      claim: 'NIH says vitamins and minerals are essential substances that our bodies need to function normally.',
      quote: 'Vitamins and minerals are essential substances that our bodies need to function normally.',
      source: { org: 'NIH NCCIH', title: 'Vitamins and Minerals', url: 'https://www.nccih.nih.gov/health/vitamins-and-minerals', pageDate: 'Updated July 2023' },
      hook: hook('Build a plate that covers your basics.', 'Get my starter list'), status: 'ready', checked: T2 },
    { id: 'ods-calcium', area: 'diet', topic: 'body', kind: 'fact', headline: 'Calcium: your bones\u2019 best friend',
      claim: 'NIH says calcium is a mineral your body needs to build and maintain strong bones and to carry out many important functions.',
      quote: 'Calcium is a mineral your body needs to build and maintain strong bones and to carry out many important functions.',
      source: { org: 'NIH Office of Dietary Supplements', title: 'Calcium: Consumer Fact Sheet', url: 'https://ods.od.nih.gov/factsheets/calcium-consumer/', pageDate: 'No date on the page; our review date 2 Dec 2026' },
      hook: hook('Build a plate that covers your basics.', 'Get my starter list'), status: 'ready', checked: T2 },
    { id: 'ods-vitamin-d', area: 'diet', topic: 'body', kind: 'fact', headline: 'Vitamin D helps your body use calcium',
      claim: 'NIH says vitamin D helps your body absorb calcium, one of the main building blocks for strong bones, and your immune system needs it to fight off invading bacteria and viruses.',
      quote: 'It helps your body absorb calcium, one of the main building blocks for strong bones.',
      quote2: 'Your immune system needs vitamin D to fight off invading bacteria and viruses.',
      source: { org: 'NIH Office of Dietary Supplements', title: 'Vitamin D: Consumer Fact Sheet', url: 'https://ods.od.nih.gov/factsheets/VitaminD-Consumer/', pageDate: 'Updated Nov 8, 2022' },
      hook: hook('Build a plate that covers your basics.', 'Get my starter list'), status: 'ready', checked: T2 },
    { id: 'ods-b12-blood-nerves', area: 'diet', topic: 'body', kind: 'fact', headline: 'Vitamin B12 looks after your blood and nerve cells',
      claim: 'NIH says vitamin B12 helps keep your body\u2019s blood and nerve cells healthy and helps make DNA.',
      quote: 'Vitamin B12 is a nutrient that helps keep your body\u2019s blood and nerve cells healthy and helps make DNA',
      source: { org: 'NIH Office of Dietary Supplements', title: 'Vitamin B12: Consumer Fact Sheet', url: 'https://ods.od.nih.gov/factsheets/vitaminB12-Consumer/', pageDate: 'Updated Dec 15, 2023' },
      hook: hook('Build a plate that covers your basics.', 'Get my starter list'), status: 'ready', checked: T2 },
    { id: 'ods-vitamin-c', area: 'diet', topic: 'body', kind: 'fact', headline: 'Vitamin C helps protect your cells',
      claim: 'NIH says in the body vitamin C acts as an antioxidant, helping to protect cells from the damage caused by free radicals.',
      quote: 'In the body, it acts as an antioxidant, helping to protect cells from the damage caused by free radicals.',
      source: { org: 'NIH Office of Dietary Supplements', title: 'Vitamin C: Consumer Fact Sheet', url: 'https://ods.od.nih.gov/factsheets/vitaminC-Consumer/', pageDate: 'Updated Mar 22, 2021' },
      hook: hook('Build a plate that covers your basics.', 'Get my starter list'), status: 'ready', checked: T2 },
    { id: 'ods-magnesium', area: 'diet', topic: 'body', kind: 'fact', headline: 'Magnesium keeps muscles and nerves working',
      claim: 'NIH says magnesium is important for many processes in the body, including regulating muscle and nerve function, blood sugar levels, and blood pressure.',
      quote: 'Magnesium is important for many processes in the body, including regulating muscle and nerve function',
      quote2: 'blood sugar levels, and blood pressure',
      source: { org: 'NIH Office of Dietary Supplements', title: 'Magnesium: Consumer Fact Sheet', url: 'https://ods.od.nih.gov/factsheets/Magnesium-consumer/', pageDate: 'Updated Mar 22, 2021' },
      hook: hook('Build a plate that covers your basics.', 'Get my starter list'), status: 'ready', checked: T2 },

    /* ---- avoid ---- */
    { id: 'acs-alcohol', area: 'avoid', kind: 'fact', headline: 'Alcohol and cancer',
      claim: 'The American Cancer Society says drinking even small amounts of alcohol increases the risk of some cancers, such as breast cancer, and that it is best not to drink alcohol. If you do, keep to no more than 1 drink a day for women or 2 for men.',
      quote: 'drinking even small amounts of alcohol increases your risk',
      quote2: 'it is best not to drink alcohol.',
      source: { org: 'American Cancer Society', title: 'Alcohol Use and Cancer', url: 'https://www.cancer.org/cancer/risk-prevention/diet-physical-activity/alcohol-use-and-cancer.html', pageDate: 'No revision date found in the part read' },
      caveat: 'The page links alcohol to mouth, throat, voice box, esophagus, liver, colon and rectum, breast and stomach cancers. It does not use the words "known carcinogen" or "no safe level", so the card must not either. WebMD is not an approved source; add one (e.g. the US Surgeon General advisory) if "no safe level" wording is wanted.',
      hook: hook('See how your habits shape your checks.', 'Get my starter list'), status: 'ready', checked: T },
    { id: 'acs-tobacco', area: 'avoid', kind: 'fact', headline: 'Smoking and cancer',
      claim: 'The American Cancer Society says smoking causes about 20% of all cancers and about 30% of all cancer deaths in the United States, and that quitting, especially at a younger age, can reduce tobacco-related disability.',
      quote: 'Smoking causes about 20% of all cancers and about 30% of all cancer deaths in the United States.',
      source: { org: 'American Cancer Society', title: 'Health Risks of Smoking Tobacco', url: 'https://www.cancer.org/cancer/risk-prevention/tobacco/health-risks-of-smoking-tobacco.html', pageDate: 'No revision date found in the part read' },
      caveat: 'United States figures. The page does not say "quitting helps at any age" in those words.',
      hook: hook('Tell us if you smoke and we add the right checks.', 'Get my starter list'), status: 'ready', checked: T },

    /* ---- body and anatomy, plus liked routine and diet tips: quotes relayed by a page summariser, not yet checked word for word ---- */
    { id: 'niddk-kidneys', area: 'tests', topic: 'body', kind: 'fact', headline: 'Your kidneys filter 150 quarts of blood a day',
      claim: 'NIDDK says your kidneys filter about 150 quarts of blood in a single day, and only 1 to 2 quarts of that become urine.',
      quote2: 'Only 1 to 2 quarts become urine.',
      quote: 'In a single day, your kidneys filter about 150 quarts of blood.',
      source: { org: 'NIH NIDDK', title: 'Your Kidneys & How They Work', url: 'https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work', pageDate: 'Reviewed June 2018' },
      caveat: 'Quarts as on the page; 150 quarts is about 140 litres (our conversion).',
      hook: hook('See whether a kidney check is on your list.', 'Get my starter list'), status: 'ready', checked: T2 },
    { id: 'nhlbi-resting-heart-rate', area: 'tests', topic: 'body', kind: 'fact', headline: 'Check your pulse: 60 to 100 is normal at rest',
      claim: 'NHLBI says that at rest, a heart rate of 60 to 100 beats per minute is normal. You can count it from your pulse for 30 seconds and double the number.',
      quote2: 'Double that number to find out your heart rate or pulse for 1 minute.',
      quote: 'At rest, a heart rate of 60 to 100 beats per minute is normal.',
      source: { org: 'NIH NHLBI', title: 'How the Heart Works: How the Heart Beats', url: 'https://www.nhlbi.nih.gov/health/heart/heart-beats', pageDate: 'Updated June 25, 2025' },
      caveat: 'Resting means sitting or lying quietly. A doctor can tell you what is right for you.',
      hook: hook('See which checks fit your age and sex.', 'Get my starter list'), status: 'ready', checked: T2 },
    { id: 'nei-20-20-20', area: 'routine', topic: 'body', kind: 'fact', headline: 'Rest your eyes: 20-20-20',
      claim: 'The National Eye Institute says that every 20 minutes you can look about 20 feet away for 20 seconds to rest your eyes.',
      quote: 'Every 20 minutes, look about 20 feet away for 20 seconds.',
      source: { org: 'NIH NEI', title: 'Healthy Vision Tips', url: 'https://nei.nih.gov/learn-about-eye-health/nei-for-kids/healthy-vision-tips', pageDate: 'Updated Dec 10, 2025' },
      caveat: 'About 6 metres, 20 feet. The page is on NEI\u2019s kids section.',
      hook: hook('Find your daily routine in two taps.', 'Start my routine'), status: 'verify', checked: T },
    { id: 'niams-bones-work', area: 'routine', topic: 'body', kind: 'fact', headline: 'Bones get stronger when they work',
      claim: 'NIAMS says weight-bearing exercise such as brisk walking, jogging and dancing, and resistance exercise, put stress on bones so they can become stronger.',
      quote: 'These exercises put stress on bones, so they can make bones stronger as well.',
      source: { org: 'NIH NIAMS', title: 'Exercise for Your Bone Health', url: 'https://www.niams.nih.gov/health-topics/exercise-your-bone-health', pageDate: 'No review date shown' },
      caveat: 'The quote is about resistance exercise; the weight-bearing line is the sentence before it.',
      hook: hook('Get movements matched to your age and profile.', 'Get my plan'), status: 'verify', checked: T },
    { id: 'nia-strength-twice', area: 'routine', topic: 'body', kind: 'fact', headline: 'Strength twice a week keeps you independent',
      claim: 'The National Institute on Aging says muscle-strengthening activities improve physical function, help you stay independent, slow muscle loss and help prevent falls. Aim for at least two days a week, and about three balance sessions.',
      quote: 'Try doing muscle-strengthening activities at least two days per week',
      source: { org: 'NIH NIA', title: 'Three Types of Exercise Can Improve Your Health and Physical Ability', url: 'https://www.nia.nih.gov/health/exercise-and-physical-activity/three-types-exercise-can-improve-your-health-and-physical', pageDate: 'Reviewed Jan 14, 2025' },
      caveat: 'Written for older adults; the habit helps at any age.',
      hook: hook('Get movements matched to your age and profile.', 'Get my plan'), status: 'verify', checked: T },
    { id: 'ada-move-3-min', area: 'routine', kind: 'fact', headline: 'Three minutes of movement every half hour',
      claim: 'The American Diabetes Association says three minutes of movement every half hour improved blood glucose levels, and advises breaking up sitting with brief activity every 30 minutes.',
      quote: 'break up bouts of sitting with brief activity every 30 minutes.',
      source: { org: 'American Diabetes Association', title: 'Break the Sitting Streak', url: 'https://diabetes.org/health-wellness/fitness/break-sitting-streak', pageDate: 'No review date on the page' },
      caveat: 'The glucose result is from a study in adults with type 2 diabetes.',
      hook: hook('Find your daily routine in two taps.', 'Start my routine'), status: 'verify', checked: T },
    { id: 'aha-walk-after-meals', area: 'routine', kind: 'fact', headline: 'A 10-minute walk after each meal',
      claim: 'The American Heart Association suggests 10 minutes of brisk walking after breakfast, lunch and dinner as one way to reach 150 minutes a week.',
      quote: '10 minutes of brisk walking after breakfast, lunch and dinner',
      source: { org: 'American Heart Association', title: 'Why Is Walking the Most Popular Form of Exercise?', url: 'https://www.heart.org/en/healthy-living/exercise-and-physical-activity/walking/why-is-walking-the-most-popular-form-of-exercise', pageDate: 'Last reviewed Jan 19, 2024' },
      caveat: 'Quote is a fragment; check the full sentence.',
      hook: hook('Find your daily routine in two taps.', 'Start my routine'), status: 'verify', checked: T },
    { id: 'icmr-tea-iron', area: 'diet', kind: 'fact', headline: 'Chai after lunch? Give it an hour',
      claim: 'ICMR-NIN says tea and coffee should be avoided for at least an hour before and after meals, because the tannins in them interfere with iron absorption.',
      quote: 'tea and coffee should be avoided at least for one hour before and after meals.',
      source: { org: 'ICMR-NIN', title: 'Dietary Guidelines for Indians (2024), Guideline 14', url: ICMR, pageDate: 'June 2024' },
      caveat: 'Matters most for people with low iron or anaemia. A precaution, not a ban. PDF: the weekly checker skips PDFs, so check by hand.',
      hook: hook('See whether an iron check belongs on your list.', 'Get my starter list'), status: 'verify', checked: T },

    /* ---- held back until verified ---- */
    { id: 'ods-iron-vegetarian', area: 'diet', kind: 'fact', headline: 'Vegetarians need more iron',
      claim: 'NIH says the recommended iron intake for vegetarians is 1.8 times higher than for people who eat meat.',
      quote: 'The RDAs for vegetarians are 1.8 times higher than for people who eat meat.',
      source: { org: 'NIH Office of Dietary Supplements', title: 'Iron: Health Professional Fact Sheet', url: 'https://ods.od.nih.gov/factsheets/Iron-HealthProfessional/', pageDate: 'Fetched copy showed April 2014' },
      caveat: 'Confirm the current version of the page.', when: { diet: 'veg' },
      hook: hook('See whether an iron check belongs on your list.', 'Get my starter list'), status: 'verify', checked: T },
    { id: 'icmr-sugar-5pct', area: 'diet', kind: 'fact', headline: 'Sugar: the Indian guideline',
      claim: 'ICMR-NIN says sugar should be less than 5% of an adult’s daily energy.',
      quote: 'Sugar should be less than 5% of the total energy per day for adults.',
      source: { org: 'ICMR-NIN', title: 'Dietary Guidelines for Indians (2024)', url: ICMR, pageDate: 'June 2024' },
      caveat: 'Confirm the 20-25 g wording against the printed Guideline 1.',
      hook: hook('Check your own food pattern in two taps.', 'Start my check'), status: 'verify', checked: T }
  ];
})();

```
