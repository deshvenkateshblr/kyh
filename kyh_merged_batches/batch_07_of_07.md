## File: `SITEMAP.md`

```md
# KYH — Site Map & Functionality

KYH is a browser-only, privacy-first self-assessment app. Users move through a guided path (**Fine → Diagnostics → Routine → Diet → Great**) and finish with a plan to take to their doctor. State lives in the browser (`loadState` / `persistState` / `goTo` in `shared/utils.js`); nothing is sent to a server. The page-to-page backup payload travels in the URL `#fragment` (`#d=…`, `#reason=…`), which browsers never send to servers or in Referer headers, and it is removed from the address bar once stored. Legacy `?d=` links still load.

## User flow

```
index → profile (sex + age) → diagnostics (starter list) → routine (+ exercise plan) → diet (+ diet targets) → summary → nextsteps
         └─ diagnostics offers "Refine my list" (profile.html#refine: height + weight for BMI, dietary preference, optional detail)
         └─ diagnostics also offers "add symptoms" (symptoms.html, which returns to diagnostics)
         └─ routine and diet can each be skipped as a whole
                   └──(pregnancy / special-care)──→ not-ready
```

## Pages

| # | Page | Step | What it does |
|---|------|------|--------------|
| 1 | `index.html` | Landing | Pitch, privacy badge, "Start Assessment" CTA, collapsible walkthrough video, three outcome cards (Decode / Optimize / Take Action). |
| 2 | `about.html` | Intro | Short optional read: what KYH is, what it is not, privacy and sources. No acknowledgement checkbox. The home page and profile page link past it. |
| 3 | `profile.html` | Fine | Two modes. **Quick** (first visit): sex and age only (plus menstrual / menopause status for women, the pregnancy check), then straight to the tests. **Refine** (`#refine`, optional `&next=<page>` to return to Routine or Diet): height and weight (BMI, entered as a pair), dietary preference, and under "Add more detail" waist, waist-to-height gauge, India cutoffs toggle, smoking, alcohol, PCOS, cuisine, family history. Blank optional fields are stored as null; quick mode never overwrites details saved earlier. |
| 4 | `not-ready.html` | Safety exit | Shown for pregnancy or other special-care status. Pauses the flow and points to a clinician. Link back to profile. |
| 5 | `symptoms.html` | Fine | Searchable, categorised symptom and known-condition picker, plus optional vitals (fasting glucose, resting heart rate). Shapes every later recommendation. |
| 6 | `diagnostics.html` | Diagnostics | Ranked **top 10 lab tests**. First shown from age and sex alone; BMI (via the Metabolic risk group) and dietary preference (B12 and iron checks) sharpen it through the "Refine this list" card; symptoms sharpen it further. Per-test last-done recency and optional self-reported result (within range / flagged / not sure). |
| 7 | `routine.html` | Routine | One-page guided questions about a typical day, in the app's own chips and cards: sleep, work and daytime (choose all that apply: desk, on feet, physical, looking after children or family), home and free time (cooking, chores, relaxing), getting around, walking, then mind-body, gym and sport as days a week × minutes. Activities are grouped by similar effort. Unasked time counts as light activity (1.5 METs). Also steps, daylight, dinner-to-sleep gap, post-meal walk. Estimates daily energy use (TDEE). Nothing is pre-filled. |
| – | `routine-config.html` | (redirect) | Old second step; forwards to `routine.html` so existing links still work. |
| – | `routine-plan.html` | (redirect) | Old exercises step; forwards to `routine.html#plan`. The ranked **top 10 exercises** (logic in `shared/movement-plan.js`) now open under the day builder on the Routine page. Answers are optional. |
| 10 | `diet.html` | Diet | Dietary and cuisine preference (asked here if skipped on the profile), food-quality frequency matrix and nutrient-by-nutrient questions, all optional. "Show my diet targets" opens the calorie, protein, fibre, water and nutrient-priority targets (logic in `shared/diet-targets.js`) under the questions; changing an answer clears them. The whole step can be skipped. |
| – | `diet-synthesis.html` | (redirect) | Old diet targets step; forwards to `diet.html`. |
| 12 | `summary.html` | Great | Insight cards grouped by About you / Diagnostics / Routine / Diet. Expandable details, **save findings (.txt)**, **print**. |
| 13 | `nextsteps.html` | Great | Tabbed hub: **Summary**, **Doctor Brief** (printable one-page A4 list of questions to ask), **AI Prompt** (four copy-ready prompts with the user's context), **Videos** (curated, symptom-matched expert videos). |
| 14 | `kyf_teaser.html` | Marketing | Standalone teaser ("Know Your Health — personalized path to your wellness"). Not linked from the main flow. |

## Shared modules (`shared/`)

| File | Purpose |
|------|---------|
| `styles.css` | Design system (paper/teal/amber palette, serif + mono type, masthead, cards, buttons). |
| `utils.js` | State, `goTo`, unit conversion, BMI/WHtR, risk categories, 5-step progress header, TDEE / water / protein / fibre estimators. |
| `insights.js` | Turns saved state into insight cards and the AI prompt context. |
| `doctorbrief.js` | Builds the printable Doctor Brief. |
| `summary-page.js` | Page logic for `summary.html`. |
| `statusbar.js` | One-line fixed bar on every flow page: release number from the `VERSION` file (1.0, 1.1, ...; edit that file to bump it, `tools/stamp.py` writes it in; the build id stays in the tooltip and the feedback email), Refresh (reloads; answers are kept), Feedback (mailto info@vividnova.com carrying only version and page). Hidden when printing. |
| `movement-plan.js` | `mountMovementPlan(root, state, onNext)`: the exercise shortlist, mounted inside `routine.html`. |
| `diet-targets.js` | `mountDietTargets(root, state, onFinish)`: calorie, macro, water and nutrient targets, mounted inside `diet.html`. |
| `icons.js` | Shared SVG icon set. |
| `data.symptoms.js`, `data.diagnostics.js`, `data.activities.js`, `data.exercises.js`, `data.diet.js`, `data.cuisine.js`, `data.routine.js` | Content databases. `data.routine.js` is currently empty. |
| `data.videos.sb.js`, `data.videos.nbs.js`, `drsk_video_data.js`, `ayushyp_video_data.js`, `curated_routine_video_data.js` | Curated video libraries. |
| `assets/` | Logos and hero image. |

## Observations

- `index.html` links to `profile.html`; there is no direct entry to later steps (by design). The footer disclaimer repeats only on results pages (`renderFooter({ disclaimer: true })`).
- `kyf_teaser.html` is an orphan page, and `data.routine.js` is empty.
- Every step page falls back to an "We need your profile first" state if the profile is missing.
- Height and weight are optional. When missing, energy, calorie and water figures use a typical body size (70 kg, 168 cm) and every place that shows such a figure says so (`bodySizeAssumed` / `bodySizeNoticeHtml` in `shared/utils.js`: Routine, Diet targets, insights, Doctor Brief).


**Diagnostics refine panel (v1.1):** the "Refine this list" card expands in place with three steps in order: 1 Body size (BMI, live badge), 2 Symptoms (search plus common chips), 3 Dietary preference. Every change saves, redraws the list below and says what was added or dropped; answers already given are kept. The full profile form (feet/pounds, waist, lifestyle) stays one link away.

**Tests page decisions (v1.6-1.7):** each test offers Keep it / Already done / Decide later / Not for me. Decide later means parked for another visit (kept in the saved file, one line of text on the last page, still counted as a test to ask about); Not for me sets it aside with an optional reason and keeps it out of the Doctor Brief's asks. The refine panel's body step also takes an optional waist, giving waist-to-height (0.5 or more, or waist over 90/94 cm men or 80 cm women, adds Metabolic and Cardiovascular tests). profile.html shows the detailed form only for an explicit `#refine`; its button wording follows `next=`.

**Routine quick view (v1.8):** the Routine page opens on two questions (usual day type, exercise on purpose) and shows one figure with a range: resting energy x an activity factor (`DAY_TYPES`, `EXERCISE_LEVELS`, `estimateTdeeFromDayType` in shared/utils.js; factors sit inside the FAO/WHO/UNU bands and need physician review). It saves `routine.mode='simple'`, `dayType`, `exerciseDays`, `estimatedCalories`, `estimatedRange` and an empty `activities` list (no invented hours). The old 24-hour builder is one link away (`mode='detailed'`) and reopens by itself for anyone who used it before. Steps, daylight and dinner gap sit in a collapsed Fine-tune section.

**Exercises and Diet decluttered (v2.0):** exercises show two at a time with the shared pager (pills, Next/Previous, skip link; CSS now in shared/styles.css), one tap for how often (a frequency means practising, `Not yet` means no; saved shape unchanged) and only intensity and equipment chips. Diet shows a known diet type as one line (Change reveals the dropdowns), the top 5 nutrients first (`Show the other 5`), no symptom lines on nutrient cards, and the targets page leads with calories, burn, protein and water with two folded sections (`How these were worked out`, `Portion guide and food ideas`).

**Food pattern (v2.1):** the six-food frequency matrix and per-food dropdowns are replaced by two tap questions ("Which of these do you have most days?" for Foods that help, and for Foods to go easy on), one tap per food that applies plus `None of these`. Stored values: `Most days` (ticked), `Sometimes` (not ticked once the group is touched), `Rarely` (None). Older values (Daily, 3-5x/Wk, 1-2x/Wk, Rarely) still score and display correctly in scoring, targets, insights and the Doctor Brief.

## v2.2 - Did you know cards
- shared/data.facts.js: 16 quote-checked facts (ACS, AHA, ADA, NIH ODS, Arthritis Foundation) plus 2 held back as verify.
- shared/facts.js: one card per page (tests, routine, diet, summary) with Share/Copy; share text = fact + source + link vividnova.com/kyh/?ref=fact-<id>; never personal answers.
- tools/check_facts.py + .github/workflows/check-facts.yml: weekly check that each quote is still on its source page (--fix demotes failures to verify).

## v2.3 - waist accepts inches
- Refine panel waist box takes "88", "88 cm", "34 in" (a bare number under 50 is read as inches) and shows the conversion; no trip to the full form.

## v2.4 - routine message clears
- The "please choose..." message on the Routine page clears as soon as the person answers.

## v2.5 - traditional exercise names
- The Sanskrit/Indian name (data aka) now shows under each exercise title instead of only inside the demo view.

## v2.6 - fact card restyle
- Did-you-know card now uses the test-card look (square panel, teal edge, mono labels) and the standard buttons, aligned to the page column.

## v2.7 - polish
- "Make this list better" prompt is compact; numbered circles replaced by a clickable progress bar (tests and exercises).
- Did-you-know card: no review date, no Copy; WhatsApp and X buttons on desktop, native Share on phones.

## v2.8 - body facts (verify)
- 8 more facts added as status verify (NIH kidney/heart/eye/bone/strength, ADA movement breaks, AHA walk after meals, ICMR tea gap). Approved source list is now data (FACT_APPROVED_SOURCES) and the checker enforces it.

## v2.9 - layout audit
- Tooltips fixed to the window on phones (they made the Tests page wider than the screen with large text); nextsteps sub-nav wraps; status bar and radio pairs shrink/wrap; unstyled Change button on Diet; summary grammar ("looks has").

## v3.0 - honest flow
- Home promises match the product (a minute for a starter list, about ten for the full picture; routine is a two-tap estimate with optional hour-by-hour). Steps named Profile / Tests / Routine / Diet / Summary.
- Tests: no "continue anyway" confirm step. Summary opens the Doctor Brief by default; finish = Save, Share KYH, Print doctor brief (no Done to home). Next steps ends at the Doctor Brief. AI prompt copy says three prompts plus all together.
- routine-plan, routine-config and diet-synthesis were already merged into routine.html and diet.html (redirect shells); each section already has a skip.

```

---

## File: `sitemap.xml`

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://vividnova.com/kyh/</loc><lastmod>2026-12-02</lastmod></url>
  <url><loc>https://vividnova.com/kyh/about.html</loc><lastmod>2026-12-02</lastmod></url>
  <url><loc>https://vividnova.com/kyh/profile.html</loc><lastmod>2026-12-02</lastmod></url>
</urlset>

```

---

## File: `summary.html`

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta name="description" content="Your KYH findings on one page: test, routine and diet insights from your answers, ready to save or print. Self-reported, not a diagnosis.">
          <title>Your findings — KYH</title>
          <link rel="stylesheet" href="shared/styles.css?v=20261202-143b60e">
            <style>
              .summary-hero { text-align: center; margin-bottom: 32px; padding-top: 8px; }
              .summary-hero h1 { font-family: var(--serif); font-weight: 400; font-size: clamp(28px, 5vw, 40px); line-height: 1.15; margin: 0 0 10px; letter-spacing: -0.02em; }
              .summary-hero h1 em { font-style: italic; color: var(--teal); }
              .summary-hero .sub { font-family: var(--serif); font-style: italic; font-size: clamp(16px, 2.4vw, 19px); color: var(--ink-soft); margin: 0 0 12px; }
              .summary-hero .lede { margin: 0 auto; max-width: 540px; text-align: center; }

              /* Outcome card — button reset + active */
              .action-grid .outcome-card {
              cursor: pointer; color: inherit; min-height: 160px;
              position: relative; padding-bottom: 36px;
              text-align: left; font-family: inherit;
              -webkit-appearance: none; appearance: none;
              }
              .action-grid .outcome-card.is-active { border-color: var(--teal); background: var(--teal-soft); transform: none; }
              .action-grid .outcome-card .icon-lg {
              width: 44px; height: 44px; border-radius: 50%;
              border: 1.5px solid var(--teal); background: var(--teal-soft); color: var(--teal);
              display: flex; align-items: center; justify-content: center; margin-bottom: 12px;
              }
              .action-grid .outcome-card.is-active .icon-lg { background: var(--paper); }
              .action-grid .outcome-card .verb { margin-bottom: 6px; }
              .action-grid .outcome-card h3 { font-size: 17px; }
              .card-chevron {
              position: absolute; bottom: 12px; right: 14px;
              font-family: var(--mono); font-size: 10px; letter-spacing: .06em;
              text-transform: uppercase; color: var(--muted);
              display: inline-block; transition: transform 0.22s ease, color 0.2s;
              }
              .outcome-card.is-active .card-chevron { transform: rotate(180deg); color: var(--teal); }

              /* Accordion panels */
              .outcome-panels { margin-top: -12px; margin-bottom: 28px; }
              .outcome-panel {
              display: grid; grid-template-rows: 0fr;
              transition: grid-template-rows 0.28s ease;
              overflow: hidden;
              background: var(--panel);
              border: 1px solid transparent;
              border-top: 2px solid transparent;
              }
              .outcome-panel.is-open { grid-template-rows: 1fr; border-color: var(--line); border-top-color: var(--teal); }
              .outcome-panel > .panel-inner { overflow: hidden; min-height: 0; padding: 0 24px; transition: padding 0.28s ease; }
              .outcome-panel.is-open > .panel-inner { padding: 24px 24px 20px; }

              /* Step cards */
              #insights { scroll-margin-top: 24px; }
              .step-card { border: 1px solid var(--line); border-left: 3px solid var(--teal); background: var(--panel); padding: 18px 18px 12px; margin-bottom: 18px; }
              .step-card-head { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; padding-bottom: 12px; border-bottom: 1px solid var(--line); }
              .step-card-head .step-icon { width: 40px; height: 40px; border-radius: 50%; background: var(--teal-soft); color: var(--teal); border: 1px solid color-mix(in srgb, var(--teal) 35%, transparent); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
              .step-card-head .step-icon svg { width: 20px; height: 20px; }
              .step-card-head .step-title { font-family: var(--serif); font-size: 20px; font-weight: 400; line-height: 1.2; margin: 0; }
              .step-card-head .step-meta { font-family: var(--mono); font-size: 11px; color: var(--muted); letter-spacing: .04em; margin-top: 2px; }
              .tone-group { margin-bottom: 12px; }
              .tone-group:last-child { margin-bottom: 4px; }
              .tone-label { font-family: var(--mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; margin: 0 0 8px; display: flex; align-items: center; gap: 8px; }
              .tone-label.act { color: var(--rose); }
              .tone-label.watch { color: var(--amber); }
              .tone-label.good { color: var(--teal); }
              .tone-label::after { content: ""; flex: 1; height: 1px; background: var(--line); }
              .insight-card { border: 1px solid var(--line); border-left: 3px solid var(--line); background: var(--paper); padding: 12px 14px; margin-bottom: 8px; }
              .insight-card.tone-good { border-left-color: var(--teal); }
              .insight-card.tone-watch { border-left-color: var(--amber); }
              .insight-card.tone-act { border-left-color: var(--rose); }
              .insight-card .insight-title { font-weight: 600; font-size: 14px; line-height: 1.35; margin-bottom: 4px; }
              .insight-card .insight-detail { font-size: 13px; color: var(--ink-soft); line-height: 1.5; }
              .insight-card .insight-next { margin-top: 6px; font-size: 12.5px; color: var(--ink); line-height: 1.45; }
              .insight-card .insight-next b { font-family: var(--mono); font-size: 9.5px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); font-weight: 400; display: block; margin-bottom: 2px; }
              .step-empty { font-size: 13.5px; color: var(--muted); margin: 0 0 8px; }
              .step-summary { font-size: 13.5px; line-height: 1.55; color: var(--ink-soft); margin: 0 0 2px; }
              .step-toggle { background: none; border: none; padding: 0; font-family: var(--mono); font-size: 11px; letter-spacing: .05em; text-transform: uppercase; color: var(--teal); cursor: pointer; margin-top: 8px; display: inline-block; }
              .step-toggle:hover { text-decoration: underline; }
              @media (pointer: coarse), (max-width: 640px) { .step-toggle { min-height: 44px; padding: 14px 0 !important; } }
              .db-zoom-btn { display: none; margin: 0 0 8px; background: var(--teal-soft); color: var(--teal); border: 1px solid var(--teal); font-family: var(--mono); font-size: 11px; letter-spacing: .06em; text-transform: uppercase; padding: 10px 14px; min-height: 44px; cursor: pointer; }
              .db-preview-wrap.zoomed { overflow-x: auto; -webkit-overflow-scrolling: touch; }
              .step-details[hidden] { display: none; }
              .step-details { margin-top: 14px; }
              .exec-summary { font-size: 15px; line-height: 1.7; max-width: 640px; margin: 0 auto; text-align: left; }

              /* AI prompt box */
              .prompt-box { background: var(--paper); border: 1px solid var(--line); padding: 16px 18px; font-family: var(--mono); font-size: 12.5px; line-height: 1.55; white-space: pre-wrap; max-height: 280px; overflow-y: auto; margin-bottom: 12px; }

              /* Video grid */
              .video-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 14px; margin-bottom: 16px; }
              .video-card { display: block; text-decoration: none; color: inherit; border: 1px solid var(--line); background: var(--panel); transition: border-color .15s; }
              .video-card:hover { border-color: var(--teal); }
              .video-thumb-wrap { position: relative; aspect-ratio: 16/9; background: var(--line); overflow: hidden; }
              .video-thumb-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
              .video-duration { position: absolute; bottom: 6px; right: 6px; background: rgba(0,0,0,.75); color: #fff; font-family: var(--mono); font-size: 10px; padding: 2px 5px; }
              .video-title { font-size: 13px; font-weight: 600; padding: 10px 12px 4px; line-height: 1.35; }
              .video-tags { padding: 0 12px 12px; display: flex; flex-wrap: wrap; gap: 4px; }
              .video-source-title { font-family: var(--mono); font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin: 16px 0 10px; }

              /* Running summary (Your insights) */
              .rs-intro { font-size: 14px; color: var(--ink-soft); line-height: 1.6; margin: 0 0 16px; }
              .rs-section { border: 1px solid var(--line); border-left: 3px solid var(--teal); background: var(--panel); padding: 16px 18px 8px; margin-bottom: 16px; }
              .rs-head { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; padding-bottom: 10px; border-bottom: 1px solid var(--line); }
              .rs-head .rs-ic { width: 36px; height: 36px; border-radius: 50%; background: var(--teal-soft); color: var(--teal); border: 1px solid color-mix(in srgb, var(--teal) 35%, transparent); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
              .rs-head .rs-ic svg { width: 19px; height: 19px; }
              .rs-head h3 { font-family: var(--serif); font-weight: 400; font-size: 19px; margin: 0; line-height: 1.2; }
              .rs-head .rs-sub { font-family: var(--mono); font-size: 10.5px; letter-spacing: .04em; color: var(--muted); margin-top: 2px; }
              .rs-list { list-style: none; margin: 0; padding: 0; }
              .rs-item { display: flex; gap: 12px; padding: 10px 0; border-top: 1px solid var(--line); }
              .rs-item:first-child { border-top: none; padding-top: 2px; }
              .rs-num { flex: 0 0 24px; height: 24px; border-radius: 50%; background: var(--paper); border: 1px solid var(--line); font-family: var(--mono); font-size: 11px; display: flex; align-items: center; justify-content: center; color: var(--ink-soft); margin-top: 1px; }
              .rs-title { font-weight: 600; font-size: 14px; line-height: 1.35; }
              .rs-pri { display: inline-block; font-family: var(--mono); font-size: 9.5px; letter-spacing: .08em; text-transform: uppercase; padding: 1px 6px; margin-left: 6px; vertical-align: 1px; border: 1px solid currentColor; }
              .rs-pri.high { color: var(--rose); } .rs-pri.mid { color: var(--amber); }
              .rs-detail { font-size: 13px; color: var(--ink-soft); line-height: 1.5; margin-top: 3px; }
              .rs-idea { font-size: 12.5px; line-height: 1.45; margin-top: 4px; }
              .rs-idea b { font-family: var(--mono); font-size: 9.5px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); font-weight: 400; margin-right: 6px; }
              .rs-more, .rs-empty { font-size: 12.5px; color: var(--muted); margin: 2px 0 10px; }
              .ai-guide { border: 1px solid var(--line); border-left: 3px solid var(--amber); background: var(--panel); padding: 16px 18px; margin: 4px 0 22px; }
              .ai-guide h3 { font-family: var(--serif); font-weight: 400; font-size: 19px; margin: 0 0 4px; }
              .ai-guide .lede2 { font-size: 13.5px; color: var(--ink-soft); margin: 0 0 12px; line-height: 1.55; }
              .ai-guide ol { margin: 0; padding-left: 20px; font-size: 13.5px; line-height: 1.6; }
              .ai-guide li { margin-bottom: 8px; }
              .ai-guide li b { font-weight: 600; }
              .detail-divider { font-family: var(--mono); font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); margin: 24px 0 12px; display: flex; align-items: center; gap: 10px; }
              .detail-divider::after { content: ""; flex: 1; height: 1px; background: var(--line); }

              /* Doctor brief -- one A4 page (screen preview + print) */
              .db-input { margin: 0 0 14px; }
              .db-input label { display: block; font-size: 13.5px; font-weight: 600; margin-bottom: 6px; }
              .db-input textarea { width: 100%; min-height: 128px; resize: vertical; font: inherit; font-size: 14px; line-height: 1.45; padding: 10px 12px; border: 1px solid var(--line); background: var(--panel); color: var(--ink); }
              .db-input textarea:focus { outline: 2px solid var(--teal); outline-offset: 1px; }
              .db-input .db-input-meta { font-size: 12px; color: var(--muted); margin-top: 5px; display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
              .db-preview-wrap { width: 100%; overflow: hidden; background: var(--paper); border: 1px solid var(--line); padding: 12px; margin-bottom: 14px; }
              .db-preview-scaler { transform-origin: top left; }
              .db-sheet, .db-sheet * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
              .db-sheet { width: 194mm; height: 281mm; overflow: hidden; background: #fff; color: #182620; font-family: var(--sans); font-size: 8.4pt; line-height: 1.32; padding: 5mm 6mm 4mm; display: flex; flex-direction: column; gap: 2.6mm; border: 1px solid #d7ddd2; }
              #db-print-root .db-sheet { width: 100%; border: none; }
              .db-head { display: flex; align-items: center; gap: 4mm; padding-bottom: 2.6mm; border-bottom: 0.6mm solid #1f7a6c; }
              .db-logo { height: 13mm; width: auto; display: block; }
              .db-head-mid { flex: 1; min-width: 0; }
              .db-title { font-family: var(--serif); font-size: 19pt; line-height: 1.05; color: #1f7a6c; }
              .db-tag { font-size: 7.6pt; color: #3d4a44; margin-top: 0.8mm; }
              .db-date { text-align: right; font-weight: 600; font-size: 9.5pt; white-space: nowrap; }
              .db-date span { display: block; font-family: var(--mono); font-size: 6.5pt; letter-spacing: .12em; text-transform: uppercase; color: #6d786f; font-weight: 400; }
              .db-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 3.2mm; align-items: start; }
              .db-grid-2:first-of-type { grid-template-columns: 1.45fr 1fr; }
              .db-sec { border: 0.3mm solid #d7ddd2; border-radius: 1.6mm; padding: 2mm 3mm 2.2mm; min-width: 0; }
              .db-sec-head { display: flex; align-items: center; gap: 2.6mm; margin-bottom: 1.4mm; }
              .db-icon { width: 9.5mm; height: 9.5mm; flex: 0 0 9.5mm; border-radius: 50%; background: #e3f0ec; color: #1f7a6c; display: flex; align-items: center; justify-content: center; }
              .db-icon svg { width: 6.4mm; height: 6.4mm; }
              .db-sec-title { font-family: var(--serif); font-size: 11.5pt; line-height: 1.1; }
              .db-sec-sub { font-family: var(--mono); font-size: 6.4pt; letter-spacing: .05em; text-transform: uppercase; color: #6d786f; margin-top: 0.5mm; }
              .db-facts { margin: 0; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1.2mm 3mm; }
              .db-facts dt { font-family: var(--mono); font-size: 6.2pt; letter-spacing: .08em; text-transform: uppercase; color: #6d786f; }
              .db-facts dd { margin: 0; font-weight: 600; font-size: 8.4pt; }
              .db-chips { display: flex; flex-wrap: wrap; gap: 1.2mm; }
              .db-chip { background: #e3f0ec; color: #14584d; border-radius: 10mm; padding: 0.5mm 2.4mm; font-size: 7.6pt; }
              .db-muted { color: #6d786f; margin: 0; font-size: 8pt; }
              .db-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 1.3mm; }
              .db-item { display: flex; gap: 2.2mm; }
              .db-num { flex: 0 0 5mm; height: 5mm; border-radius: 50%; background: #1f7a6c; color: #fff; font-weight: 700; font-size: 7.4pt; display: flex; align-items: center; justify-content: center; margin-top: 0.3mm; }
              .db-item-body { min-width: 0; }
              .db-item-title { font-weight: 700; font-size: 8.8pt; }
              .db-item-q { font-style: italic; color: #14584d; margin-top: 0.4mm; }
              .db-item-meta { color: #3d4a44; font-size: 7.6pt; margin-top: 0.4mm; }
              .db-prep { color: #6d786f; }
              .db-badge { display: inline-block; font-family: var(--mono); font-size: 6pt; letter-spacing: .06em; text-transform: uppercase; border-radius: 1mm; padding: 0.2mm 1.4mm; margin-left: 1mm; vertical-align: 0.4mm; font-weight: 400; }
              .db-badge.db-within { background: #e3f0ec; color: #14584d; }
              .db-badge.db-flagged { background: #f3e2dd; color: #a8503f; }
              .db-badge.db-suggested { background: #f7e9d8; color: #8a5219; }
              .db-stat { display: flex; align-items: center; gap: 2.2mm; background: #e3f0ec; border-radius: 1.4mm; padding: 1mm 2.2mm; margin-bottom: 1.6mm; }
              .db-stat-ic { width: 6mm; height: 6mm; color: #1f7a6c; flex: 0 0 6mm; } .db-stat-ic svg { width: 100%; height: 100%; }
              .db-stat-val { font-family: var(--serif); font-size: 11.5pt; line-height: 1.1; color: #14584d; }
              .db-stat-lbl { font-size: 7pt; color: #3d4a44; }
                            .db-body { flex: 1 1 auto; min-height: 0; overflow: hidden; display: flex; flex-direction: column; gap: 2.6mm; }
              .db-trim { flex: 0 0 auto; font-size: 6.8pt; color: #5a665e; font-style: italic; }
              .db-foot { flex: 0 0 auto; margin-top: auto; display: flex; justify-content: space-between; align-items: center; gap: 4mm; border-top: 0.3mm solid #d7ddd2; padding-top: 1.8mm; font-size: 6.8pt; color: #6d786f; }
              .db-url { font-family: var(--mono); font-weight: 700; color: #1f7a6c; font-size: 7.6pt; white-space: nowrap; text-decoration: underline; }
              .db-compact .db-wf { display: none; }
              .db-lean .db-wl { display: none; }
              .db-subh { font-family: var(--mono); font-size: 6.6pt; letter-spacing: .06em; text-transform: uppercase; color: #14584d; margin: 1.6mm 0 1.2mm; }
              .db-cols { display: grid; gap: 3.5mm; }
              .db-cols-2 { grid-template-columns: 1fr 1fr; }
              .db-cols .db-subh:first-child { margin-top: 0; }
              .db-res { padding: 0.8mm 0 1mm; border-bottom: 0.25mm dotted #c9d2c6; }
              .db-res:last-child { border-bottom: none; }
              .db-res-h b { font-size: 8.8pt; }
              .db-res-note { margin-top: 0.5mm; color: #182620; overflow-wrap: anywhere; }
              .db-res-plain { font-size: 7.6pt; color: #3d4a44; }
              .db-kv { font-size: 7.8pt; color: #3d4a44; margin-bottom: 0.9mm; overflow-wrap: anywhere; }
              .db-kv b { color: #182620; }
              .db-hist-text { white-space: pre-wrap; overflow-wrap: anywhere; font-size: 8.4pt; }
              .db-lines i { display: block; height: 4.8mm; border-bottom: 0.25mm solid #c9d2c6; }
              .db-badge.db-cut { background: #f7e9d8; color: #8a5219; margin-left: 0; }
              .db-limit-wrap { margin-top: 1.6mm; padding-top: 1.4mm; border-top: 0.3mm dashed #d7ddd2; }
              .db-limit { border-left: 0.8mm solid #c98a3d; background: #fbf3e8; border-radius: 1mm; padding: 1.2mm 2.2mm; }
              .db-limit + .db-limit { margin-top: 1mm; }
              .db-tight .db-opt { display: none; }
              .db-tight .db-lines i { height: 4.6mm; }
              .db-tight { font-size: 7.4pt; }
              .db-tight .db-item-title, .db-tight .db-facts dd { font-size: 7.8pt; }
              #db-print-root { display: none; }

              /* Print */
              @page { size: A4; margin: 8mm; }
              @media print {
              body > * { display: revert !important; }
              .print-only { display: block !important; }
              .no-print, .masthead, footer, .page-footer-nav, .action-grid, .outcome-panels, .summary-hero, .note-block { display: none !important; }
              #insights { display: block !important; }
              .step-details { display: block !important; }
              .step-toggle { display: none !important; }
              .step-card, .insight-card { break-inside: avoid; background: #fff; }
              body { background: #fff; }
              /* Doctor brief mode: only the one-page sheet prints */
              #db-print-root { display: none !important; }
              body[data-print="brief"] > *:not(#db-print-root) { display: none !important; }
              body[data-print="brief"] > #db-print-root { display: block !important; }
              body[data-print="brief"] .db-sheet { break-inside: avoid; page-break-after: avoid; }
              }
            </style>
          <!-- share:start -->
<meta name="robots" content="noindex, follow">
<link rel="icon" href="shared/assets/kyh_logo_final.png?v=20261202-143b60e">
<meta name="theme-color" content="#1f7a6d">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_IN">
<meta property="og:site_name" content="KYH — Know Your Health">
<meta property="og:title" content="Your findings — KYH">
<meta property="og:description" content="Your KYH findings on one page: test, routine and diet insights from your answers, ready to save or print. Self-reported, not a diagnosis.">
<meta property="og:url" content="https://vividnova.com/kyh/summary.html">
<meta property="og:image" content="https://vividnova.com/kyh/shared/assets/og-image.png?v=20261202-143b60e">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="KYH — Know Your Health">
<meta name="twitter:card" content="summary_large_image">
<!-- share:end -->
</head>
  <body>

    <header class="masthead no-print" id="app-header"></header>
    <main id="main-content">
      <div class="empty-state">Loading your summary&#8230;</div>
    </main>
    <div class="print-only" id="print-document" aria-hidden="true"></div>
    <div id="insights" style="display:none;" aria-hidden="true"></div>
    <div id="db-print-root" aria-hidden="true"></div>
    <footer id="app-footer"></footer>

    <script src="shared/data.diagnostics.js?v=20261202-143b60e"></script>
    <script src="shared/data.videos.sb.js?v=20261202-143b60e"></script>
    <script src="shared/data.videos.nbs.js?v=20261202-143b60e"></script>
    <script src="shared/drsk_video_data.js?v=20261202-143b60e"></script>
    <script src="shared/ayushyp_video_data.js?v=20261202-143b60e"></script>
    <script src="shared/curated_routine_video_data.js?v=20261202-143b60e"></script>
    <script src="shared/data.videotopics.js?v=20261202-143b60e"></script>
    <script src="shared/data.activities.js?v=20261202-143b60e"></script>
    <script src="shared/data.exercises.js?v=20261202-143b60e"></script>
    <script src="shared/data.diet.js?v=20261202-143b60e"></script>
    <script src="shared/utils.js?v=20261202-143b60e"></script>
<script src="shared/vault.js?v=20261202-143b60e"></script>
    <script src="shared/insights.js?v=20261202-143b60e"></script>
    <script src="shared/videomatch.js?v=20261202-143b60e"></script>
    <script src="shared/doctorbrief.js?v=20261202-143b60e"></script>
    <script src="shared/icons.js?v=20261202-143b60e"></script>
    <script src="shared/summary-page.js?v=20261202-143b60e"></script>
  <script src="shared/data.facts.js?v=20261202-143b60e"></script>
<script src="shared/facts.js?v=20261202-143b60e"></script>
<script src="shared/statusbar.js?v=20261202-143b60e"></script>
</body>
</html>

```

---

## File: `symptoms.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="Pick your symptoms and known conditions to match lab tests, exercises and nutrition priorities to you. Your answers stay in your browser.">
<title>Your symptoms — KYH</title>
<link rel="stylesheet" href="shared/styles.css?v=20261202-143b60e">
<!-- share:start -->
<meta name="robots" content="noindex, follow">
<link rel="icon" href="shared/assets/kyh_logo_final.png?v=20261202-143b60e">
<meta name="theme-color" content="#1f7a6d">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_IN">
<meta property="og:site_name" content="KYH — Know Your Health">
<meta property="og:title" content="Your symptoms — KYH">
<meta property="og:description" content="Pick your symptoms and known conditions to match lab tests, exercises and nutrition priorities to you. Your answers stay in your browser.">
<meta property="og:url" content="https://vividnova.com/kyh/symptoms.html">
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
  <div class="empty-state" id="loading-state">Loading your profile&hellip;</div>
</main>

<footer id="app-footer"></footer>

<script src="shared/data.diagnostics.js?v=20261202-143b60e"></script>
<script src="shared/data.symptoms.js?v=20261202-143b60e"></script> <!-- ADDED -->
<script src="shared/utils.js?v=20261202-143b60e"></script>
<script src="shared/vault.js?v=20261202-143b60e"></script>
<script>
  const state = loadState();


  renderHeader('fine', 'KYH-Profile-Symptoms');
  renderFooter();

  const profile = state.profile;
  const main = document.getElementById('main-content');

  const isMale = profile && profile.sex === 'Male';

  // 1. Deep clone the global categories so we can safely filter them for males
  const CATEGORIES = JSON.parse(JSON.stringify(window.SYMPTOM_CATEGORIES));

  // 2. Build the master list dynamically
  const SYMPTOM_LIST_RAW = [...new Set([
  ...window.DIAG.flatMap(d => d.symptoms || []),
  ...CATEGORIES.flatMap(c => c.items)
  ])].filter(s => !window.RED_FLAG_SYMPTOMS.has(s)).sort();

  // 3. Filter based on sex
  const SYMPTOM_LIST = isMale
  ? SYMPTOM_LIST_RAW.filter(s => !window.FEMALE_ONLY_SYMPTOMS.has(s))
  : SYMPTOM_LIST_RAW;

  if (isMale) {
  CATEGORIES.forEach(c => {
  c.items = c.items.filter(s => !window.FEMALE_ONLY_SYMPTOMS.has(s));
  });
  }


  let selectedSymptoms = new Set(((profile && profile.symptoms) || []).filter(s => !window.RED_FLAG_SYMPTOMS.has(s)));
const vitals = state.vitals || {};
let searchQuery = '';
const CATEGORIZED_SET = new Set(CATEGORIES.flatMap(c=>c.items));
// Anything in SYMPTOM_LIST not covered by a named category above -- a
// safety net so nothing becomes invisible if the data ever drifts out of
// sync, without duplicating every symptom into a second copy of itself.
const UNCATEGORIZED = SYMPTOM_LIST.filter(s=>!CATEGORIZED_SET.has(s));

function init(){
  main.innerHTML = `
  <div class="section-head">
    <h2>Search or browse</h2>
  </div>
  <p class="lede">Add anything you're currently experiencing. This shapes your diagnostics test list, and adds a note or two on your diet and routine pages where relevant. Nothing to add? Skip it &mdash; we'll use your risk profile instead.</p>

  <div class="symptom-search-full" style="position:sticky; top:0; background:var(--paper); padding:16px 0; z-index:10; border-bottom:1px solid var(--line);">
    <input type="text" id="symptom-input" class="field" placeholder="Search all symptoms&hellip;" autocomplete="off">
  </div>

  <div id="browse-wrapper" style="margin-bottom: 36px;"></div>

  <div class="cat-title">Selected</div>
  <div class="chips-row" id="symptom-chips"></div>
  <p class="symptom-empty-hint" id="symptom-hint"></p>

  <div class="cat-title">Known vitals (optional)</div>
  <p class="lede" style="margin-bottom:14px;">If you know these offhand, they sharpen your diagnostics and show up in your next steps. No harm in leaving them as unknown.</p>
  <div class="field-row" style="max-width:520px;">
    <div class="field">
      <label class="intake-label" for="f-fasting-sugar">Fasting blood sugar (mg/dL)</label>
      <input type="number" id="f-fasting-sugar" min="40" max="400" placeholder="e.g. 92" ${vitals.fastingSugarUnknown?'disabled':''} value="${vitals.fastingSugar!==undefined && vitals.fastingSugar!==null ? vitals.fastingSugar : ''}">
      <div class="check-field" style="margin-top:8px;">
        <input type="checkbox" id="f-fasting-sugar-unknown" ${vitals.fastingSugarUnknown?'checked':''}>
        <label for="f-fasting-sugar-unknown" style="font-size:12px;">Not tested / unknown</label>
      </div>
    </div>
    <div class="field">
      <label class="intake-label" for="f-resting-hr">Resting heart rate (bpm)</label>
      <input type="number" id="f-resting-hr" min="30" max="220" placeholder="e.g. 68" ${vitals.restingHRUnknown?'disabled':''} value="${vitals.restingHR!==undefined && vitals.restingHR!==null ? vitals.restingHR : ''}">
      <div class="check-field" style="margin-top:8px;">
        <input type="checkbox" id="f-resting-hr-unknown" ${vitals.restingHRUnknown?'checked':''}>
        <label for="f-resting-hr-unknown" style="font-size:12px;">Not tested / unknown</label>
      </div>
    </div>
  </div>

  <div class="page-footer-nav">
    <a href="profile.html" class="btn secondary">&larr; Back</a>
    <span class="validation-msg" id="validation-msg" style="margin-right:14px;"></span>
    <button type="button" class="btn" id="continue-btn">Continue to Diagnostics &rarr;</button>
  </div>
  `;

  const input = document.getElementById('symptom-input');
  const browseWrapper = document.getElementById('browse-wrapper');
  const chips = document.getElementById('symptom-chips');
  const hint = document.getElementById('symptom-hint');

  function chipsGridHtml(items){
    const q = searchQuery.trim().toLowerCase();
    const filtered = q ? items.filter(s=>s.toLowerCase().includes(q)) : items;
    if (!filtered.length) return '';
    return `<div class="browse-grid">${filtered.map(s=>
      `<button type="button" class="browse-chip${selectedSymptoms.has(s)?' selected':''}" data-s="${esc(s)}">${esc(s)}</button>`
    ).join('')}</div>`;
  }

  function renderBrowseSections(){
    let html = '';
    CATEGORIES.forEach(c=>{
      const grid = chipsGridHtml(c.items);
      if (grid) html += `<div class="cat-section" style="margin-bottom:28px;"><div class="cat-title">${esc(c.name)}</div>${grid}</div>`;
    });
    if (UNCATEGORIZED.length) {
      const grid = chipsGridHtml(UNCATEGORIZED);
      if (grid) html += `<div class="cat-section" style="margin-bottom:28px;"><div class="cat-title">All Categories</div>${grid}</div>`;
    }
    browseWrapper.innerHTML = html || `<p class="symptom-empty-hint">No matches found.</p>`;
  }

  function renderChips(){
    chips.innerHTML = [...selectedSymptoms].map(s=>`<span class="chip">${esc(s)}<button type="button" class="chip-x" data-s="${esc(s)}" aria-label="Remove">&times;</button></span>`).join('');
    hint.textContent = selectedSymptoms.size ? `${selectedSymptoms.size} symptom${selectedSymptoms.size>1?'s':''} selected.` : 'No symptoms selected yet \u2014 that\u2019s fine, we\u2019ll use your risk profile instead.';
  }

  // Handle Search Input
  input.addEventListener('input', ()=>{
    searchQuery = input.value;
    renderBrowseSections();
  });

  // Handle Selecting a Symptom (delegated across all category sections)
  browseWrapper.addEventListener('click', (e)=>{
    const btn = e.target.closest('.browse-chip');
    if(!btn) return;
    const s = btn.dataset.s;
    if(selectedSymptoms.has(s)){ selectedSymptoms.delete(s); btn.classList.remove('selected'); }
    else { selectedSymptoms.add(s); btn.classList.add('selected'); }
    renderChips();
  });

  // Handle Removing a Symptom
  chips.addEventListener('click', (e)=>{
    const btn = e.target.closest('.chip-x');
    if(!btn) return;
    selectedSymptoms.delete(btn.dataset.s);
    renderChips();
    renderBrowseSections();
  });

  renderBrowseSections();
  renderChips();

  const sugarInput = document.getElementById('f-fasting-sugar');
  const sugarUnknown = document.getElementById('f-fasting-sugar-unknown');
  const hrInput = document.getElementById('f-resting-hr');
  const hrUnknown = document.getElementById('f-resting-hr-unknown');
  
  sugarUnknown.addEventListener('change', ()=>{
    sugarInput.disabled = sugarUnknown.checked;
    if(sugarUnknown.checked) sugarInput.value = '';
  });
  hrUnknown.addEventListener('change', ()=>{
    hrInput.disabled = hrUnknown.checked;
    if(hrUnknown.checked) hrInput.value = '';
  });

  document.getElementById('continue-btn').addEventListener('click', ()=>{
    const msg = document.getElementById('validation-msg');
    msg.textContent = '';

    // Explicit bounds check (defense-in-depth) -- these inputs aren't
    // inside a <form>, so the browser's native min/max validation never
    // runs on this page; a typo like an extra digit shouldn't be able to
    // sail through and trigger a false clinical alarm on Summary.
    const SUGAR_MIN = 40, SUGAR_MAX = 400;
    const HR_MIN = 30, HR_MAX = 220;

    if (!sugarUnknown.checked && sugarInput.value !== '') {
      const v = parseFloat(sugarInput.value);
      if (isNaN(v) || v < SUGAR_MIN || v > SUGAR_MAX) {
        msg.textContent = `Fasting blood sugar looks out of range — please enter a value between ${SUGAR_MIN} and ${SUGAR_MAX} mg/dL, or mark it unknown.`;
        sugarInput.focus();
        return;
      }
    }
    if (!hrUnknown.checked && hrInput.value !== '') {
      const v = parseFloat(hrInput.value);
      if (isNaN(v) || v < HR_MIN || v > HR_MAX) {
        msg.textContent = `Resting heart rate looks out of range — please enter a value between ${HR_MIN} and ${HR_MAX} bpm, or mark it unknown.`;
        hrInput.focus();
        return;
      }
    }

    const nextProfile = Object.assign({}, profile, {symptoms: [...selectedSymptoms]});
    const fastingSugar = sugarUnknown.checked ? null : (parseFloat(sugarInput.value) || null);
    const restingHR = hrUnknown.checked ? null : (parseFloat(hrInput.value) || null);
    const nextVitals = {
      fastingSugar, fastingSugarUnknown: sugarUnknown.checked,
      restingHR, restingHRUnknown: hrUnknown.checked
    };
    const next = Object.assign({}, state, {profile: nextProfile, vitals: nextVitals});
    goTo('diagnostics.html', next);
  });
}


if(!profile){
  main.innerHTML = `<div class="empty-state">We need your profile first. <a href="profile.html">Go back and fill it in &rarr;</a></div>`;
} else {
  init();
}
</script>
<script src="shared/statusbar.js?v=20261202-143b60e"></script>
</body>
</html>

```

---

## File: `tools\build_video_topics.js`

```js
#!/usr/bin/env node
/* Builds shared/data.videotopics.js (video id -> app topics) and tools/video_topics_audit.csv
   from the video data files plus tools/video_topic_rules.js.  Usage: node tools/build_video_topics.js */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
global.window = {};
for (const f of ['data.symptoms.js', 'data.videos.sb.js', 'data.videos.nbs.js', 'drsk_video_data.js', 'ayushyp_video_data.js', 'curated_routine_video_data.js'])
  eval(fs.readFileSync(path.join(root, 'shared', f), 'utf8'));
const RULES = require('./video_topic_rules.js');
const SOURCES = { SB: window.SB_VIDEOS, NBS: window.NBS_VIDEOS, DRSK: window.DRSUMIT_VIDEOS, AYUSH: window.AYUSH_VIDEOS, CUR: window.CURATED_VIDEOS };

const re = list => list && list.length ? new RegExp('(?<![a-z0-9])(?:' + list.join('|') + ')', 'i') : null;
const compiled = {};
for (const [topic, r] of Object.entries(RULES)) compiled[topic] = { kw: re(r.kw), not: re(r.not), tr: re(r.tradition) };

// Broad topics that channels attach to many unrelated videos as search tags.
const SPAM_PRONE = new Set(['Weight Loss', 'Overweight', 'Diabetes', 'Blood Sugar', 'Insulin Resistance', 'Healthy Eating', 'Sugar',
  'Stress', 'Beginner Workout', 'Poor Circulation', 'Immune Weakness', 'Belly Fat', 'Ultra-Processed Foods', 'Gut Health']);
function analyse(v) {
  const title = v.title || '', tags = v.tags || [], desc = v.description_short || '';
  const out = {};
  for (const [topic, c] of Object.entries(compiled)) {
    const ev = [];
    if (c.kw && c.kw.test(title) && !(c.not && c.not.test(title))) ev.push(['title', title.match(c.kw)[0]]);
    const tagHits = c.kw ? tags.filter(t => c.kw.test(t) && !(c.not && c.not.test(t))) : [];
    if (tagHits.length) ev.push(['tag', tagHits.slice(0, 3).join(' / '), tagHits.length]);
    if (c.tr && c.tr.test(title)) ev.push(['tradition', title.match(c.tr)[0]]);
    if (c.kw && c.kw.test(desc) && !(c.not && c.not.test(desc))) ev.push(['desc', desc.match(c.kw)[0]]);
    if (!ev.length) continue;
    let level = 'low';
    const has = k => ev.find(e => e[0] === k);
    if (has('title')) level = 'high';
    else if (has('tradition')) level = 'medium-tradition';
    else if (has('tag')) {
    // Many channels stuff tags for search, so a lone tag is weak evidence. Accept: 3+ agreeing tags, or
    // 2+ for ordinary topics, or 1 tag that names the topic itself (e.g. "stretching exercises for back pain").
    const n = has('tag')[2], names = has('tag')[1].toLowerCase().includes(topic.toLowerCase());
    const spammy = SPAM_PRONE.has(topic);
    if (n >= 3 || (!spammy && (n >= 2 || names))) level = 'medium';
  }
    out[topic] = { level, ev };
  }
  return out;
}

const mapping = {}, rows = [['source', 'video_id', 'title', 'topic', 'confidence', 'used_in_app', 'evidence']];
const counts = { high: 0, medium: 0, 'medium-tradition': 0, low: 0 };
const perTopic = {}; let videos = 0, unmapped = 0;
for (const [src, list] of Object.entries(SOURCES)) for (const v of list) {
  videos++;
  const res = analyse(v); const used = [];
  for (const [topic, r] of Object.entries(res)) {
    counts[r.level]++;
    const use = r.level !== 'low';
    if (use) { used.push([topic, r.level === 'high' ? 3 : 2]); perTopic[topic] = (perTopic[topic] || 0) + 1; }
    rows.push([src, v.id, v.title, topic, r.level, use ? 'yes' : 'no', r.ev.map(e => e[0] + ':' + e[1]).join(' | ')]);
  }
  if (used.length) mapping[v.id] = (mapping[v.id] || []).concat(used); else unmapped++;
}
const q = s => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
fs.writeFileSync(path.join(__dirname, 'video_topics_audit.csv'), rows.map(r => r.map(q).join(',')).join('\n'));
fs.writeFileSync(path.join(root, 'shared', 'data.videotopics.js'),
  '/* GENERATED by tools/build_video_topics.js from tools/video_topic_rules.js. Do not edit by hand.\n   video id -> [[topic, strength]]  (3 = in the title, 2 = in several tags or a named practice) */\nwindow.VIDEO_TOPICS = ' + JSON.stringify(mapping) + ';\n');

const symptoms = [...new Set(window.SYMPTOM_CATEGORIES.flatMap(c => c.items))];
const ctx = ['Menopause', 'PCOS', 'Weight Loss', 'Belly Fat', 'Blood Sugar', 'Insulin Resistance', 'Sugar', 'Ultra-Processed Foods', 'Healthy Eating', 'Sleep', 'Beginner Workout'];
console.log(`videos ${videos} | mapped ${videos - unmapped} | unmapped ${unmapped}`);
console.log('assignments by confidence', JSON.stringify(counts));
const none = symptoms.filter(t => !perTopic[t]);
console.log(`symptoms with no video (${none.length}/${symptoms.length}):`, none.join(', '));
console.log('context tags with no video:', ctx.filter(t => !perTopic[t]).join(', ') || 'none');
console.log('videos per topic (top 15):', Object.entries(perTopic).sort((a, b) => b[1] - a[1]).slice(0, 15).map(x => x[0] + ':' + x[1]).join('  '));

```

---

## File: `tools\check_facts.py`

```py
#!/usr/bin/env python3
"""Check that every 'ready' fact's verbatim quote is still on its source page.
Usage: python3 tools/check_facts.py [--fix]
  --fix  rewrites status 'ready' -> 'verify' in shared/data.facts.js for facts that fail, so they lose the Share card.
Exit code 1 if any fact fails. PDFs are skipped (marked 'skip')."""
import json, re, subprocess, sys, urllib.request, html

SRC = 'shared/data.facts.js'
SCR = 'shared/data.screenings.js'
def load():
    js = "global.window=global;require('./%s');console.log(JSON.stringify(FACTS))" % SRC
    return json.loads(subprocess.check_output(['node', '-e', js]))
def norm(s):
    s = html.unescape(re.sub(r'<(script|style)[\s\S]*?</\1>', ' ', s))
    s = re.sub(r'<[^>]+>', ' ', s)
    s = s.replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"').replace(' ', ' ')
    return re.sub(r'\s+', ' ', s).lower()
def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (KYH fact checker)'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode('utf-8', 'replace')
def approved():
    js = "global.window=global;require('./%s');console.log(JSON.stringify(FACT_APPROVED_SOURCES))" % SRC
    return set(json.loads(subprocess.check_output(['node', '-e', js])))
def check_screenings(pages_cache):
    """Every row of the age table carries a verbatim quote from its source page. Returns (bad, unreachable)."""
    js = "global.window=global;require('./%s');console.log(JSON.stringify(SCREENINGS))" % SCR
    d = json.loads(subprocess.check_output(['node', '-e', js]))
    items = [(g['label'] + ': ' + it['name'], it['src'], it['q']) for g in d['groups'] for it in g['items']]
    items.append(('lead', d['leadFact']['src'], d['leadFact']['q']))
    bad, unreachable = [], []
    for label, key, q in items:
        url = d['sources'][key]['url']
        if url not in pages_cache:
            try: pages_cache[url] = norm(fetch(url))
            except Exception as e: pages_cache[url] = None; print('WARN ', 'table', url, 'cannot fetch', str(e)[:60])
        if pages_cache[url] is None: unreachable.append(label); continue
        if norm(q) not in pages_cache[url]: print('FAIL ', 'table row', label, 'quote not found:', q[:70]); bad.append(label)
    if not bad and not unreachable: print('ok   ', 'age table:', len(items), 'rows')
    return bad, unreachable
def main():
    fix = '--fix' in sys.argv
    bad = []; unreachable = []
    ok_orgs = approved()
    for f in load():
        if f['source']['org'] not in ok_orgs:
            print('FAIL ', f['id'], 'source not on the approved list:', f['source']['org']); bad.append(f['id'])
    for f in load():
        if f['status'] != 'ready': continue
        url = f['source']['url']
        if url.lower().endswith('.pdf'): print('skip ', f['id'], '(pdf)'); continue
        quotes = [f['quote']] + ([f['quote2']] if f.get('quote2') else [])
        try:
            page = norm(fetch(url))
        except Exception as e:
            print('WARN ', f['id'], 'cannot fetch (not demoted)', url, str(e)[:60]); unreachable.append(f['id']); continue
        missing = [q for q in quotes if norm(q) not in page]
        if missing: print('FAIL ', f['id'], 'quote not found:', missing[0][:70]); bad.append(f['id'])
        else: print('ok   ', f['id'])
    sb, su = check_screenings({})
    bad += sb; unreachable += su
    if bad and fix:
        s = open(SRC).read()
        for i in bad:
            s = re.sub(r"(id: '%s'[\s\S]*?status: )'ready'" % re.escape(i), r"\1'verify'", s, count=1)
        open(SRC, 'w').write(s); print('demoted to verify:', ', '.join(bad))
    sys.exit(1 if (bad or unreachable) else 0)
main()

```

---

## File: `tools\flow_test.py`

```py
#!/usr/bin/env python3
"""KYH smoke test: drives the real click path (profile -> symptoms -> diagnostics -> routine ->
exercises -> diet -> diet synthesis -> summary -> next steps) in headless Chromium, then runs
a few state-injected regression checks. It starts its own local web server, so nothing needs to
be running first.

    pip install playwright && playwright install chromium      (once)
    python3 tools/flow_test.py                                  (exit code 0 = all passed)

Add --headed to watch it. Every page is also checked for script errors and for local files that
fail to load. Keep the expectations here in step with the app: when wording or a rule changes on
purpose, change the matching check below.
"""
import contextlib
import functools
import http.server
import json
import re
import socket
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
STATE_KEY = 'chart_state_v1'
results = []          # (ok, name, detail)


def check(ok, name, detail=''):
    results.append((bool(ok), name, detail))
    print(('  ok    ' if ok else '  FAIL  ') + name + (('  -> ' + str(detail)) if (detail and not ok) else ''))
    return bool(ok)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


@contextlib.contextmanager
def serve():
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        port = s.getsockname()[1]
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    httpd = http.server.ThreadingHTTPServer(('127.0.0.1', port), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    try:
        yield f'http://127.0.0.1:{port}/'
    finally:
        httpd.shutdown()


def watch(page, problems):
    page.on('pageerror', lambda e: problems.append(('script error', page.url.split('/')[-1], str(e)[:160])))
    page.on('response', lambda r: problems.append(('http %s' % r.status, r.url.split('/')[-1], ''))
            if r.status >= 400 and r.url.startswith('http://127.0.0.1') else None)


def state_of(page):
    return page.evaluate(f"JSON.parse(sessionStorage.getItem('{STATE_KEY}') || 'null')")


def inject(page, base, state, then):
    page.goto(base + 'about.html')
    page.evaluate("([k, s]) => sessionStorage.setItem(k, JSON.stringify(s))", [STATE_KEY, state])
    page.goto(base + then)
    page.wait_for_timeout(700)


def card_names(page, scope=''):
    return page.eval_on_selector_all(f'{scope} .test-card', 'els => els.map(e => e.dataset.exercise || e.dataset.test || "")')


def answer_all_no(page, scope=''):
    n = page.locator(f'{scope} .test-card').count()
    for i in range(n):
        lab = page.locator(f'{scope} label[for$="-{i}-no"]').first
        while not lab.is_visible() and (page.locator('#tp-next').is_visible() or page.locator('#mp-next').is_visible()):      # tests and exercises are shown two at a time
            page.locator('#tp-next' if page.locator('#tp-next').is_visible() else '#mp-next').click()
        lab.click()
    return n


def full_flow(page, base, problems):
    print('\nFull flow, real clicks')
    # --- home
    page.goto(base + 'index.html')
    logo = page.evaluate("[...document.images].filter(i => /kyh_logo/.test(i.src)).map(i => [i.naturalWidth, i.complete])")
    check(logo and all(w > 0 and c for w, c in logo), 'home: logo loads', logo)
    page.locator('a[href="profile.html"], a[href^="profile.html#"]').first.click()
    page.wait_for_url(re.compile(r'profile\.html'))

    # --- profile: sex and age only (women are also asked the pregnancy question), then straight to tests
    check(not page.locator('#f-height-cm').is_visible() and not page.locator('#f-diet-type').is_visible(), 'profile: first visit asks only for sex and age')
    page.select_option('#f-sex', 'Female')
    page.fill('#f-age', '52')
    page.select_option('#f-repro-status', 'Post-menopausal')
    page.locator('#profile-form button[type=submit]').click()
    page.wait_for_url(re.compile(r'diagnostics\.html'))
    check(True, 'profile: sex and age are enough, went straight to the tests')

    # --- first list, from age and sex alone
    page.wait_for_selector('.test-card')
    check(page.locator('.test-card').count() > 0, 'tests: a starter list is shown from age and sex alone')
    check('make this list better' in page.inner_text('main').lower(), 'tests: offers to add context with BMI and dietary preference')
    starter = card_names(page)

    # --- refine in place: the panel opens on the tests page; each change redraws the list, no new screen
    check(not page.locator('#refine-body').is_visible(), 'refine: panel starts collapsed')
    page.locator('#refine-toggle').click()
    check(page.locator('#rf-height').is_visible() and not page.locator('#rf-sym-search').is_visible() and not page.locator('#rf-diet').is_visible(), 'refine: one step at a time, BMI first')
    check('step 1 of 3' in page.inner_text('#refine-count').lower(), 'refine: shows which step of three')
    order = page.evaluate("() => [...document.querySelectorAll('#refine-body .refine-step-h')].map(e => e.textContent.toLowerCase())")
    check('bmi' in order[0] and 'symptom' in order[1] and 'diet' in order[2], 'refine: steps run BMI, symptoms, dietary preference', order)
    check(all(len(t.strip()) > 20 for t in page.evaluate("() => [...document.querySelectorAll('#refine-body .refine-step > p:first-of-type')].map(e => e.textContent)")), 'refine: each step has a short description')
    check('skip' in page.inner_text('#refine-next').lower(), 'refine: an untouched step offers Skip')
    page.fill('#rf-height', '160'); page.fill('#rf-weight', '70')
    check('bmi 27.3' in page.inner_text('#rf-bmi').lower(), 'refine: BMI shown live as the numbers are typed', page.inner_text('#rf-bmi'))
    page.wait_for_function("() => (JSON.parse(sessionStorage.getItem('%s')).profile || {}).bmi > 27" % STATE_KEY, timeout=5000)
    check('diagnostics.html' in page.url and 'profile.html' not in page.url, 'refine: BMI applied without leaving the page')
    pr = state_of(page)['profile']
    check(abs(pr['bmi'] - 27.3) < 0.2, 'refine: BMI saved', pr.get('bmi'))
    before_waist = card_names(page)
    page.fill('#rf-waist', '92')
    check('waist-to-height 0.57' in page.inner_text('#rf-bmi').lower(), 'refine: waist-to-height shown live beside BMI', page.inner_text('#rf-bmi'))
    page.wait_for_function("() => (JSON.parse(sessionStorage.getItem('%s')).profile || {}).waistCm === 92" % STATE_KEY, timeout=5000)
    pw = state_of(page)['profile']
    check(abs(pw['whtr'] - 92/160) < 0.01, 'refine: waist and waist-to-height saved in place', pw.get('whtr'))
    page.fill('#rf-waist', '34 in')
    check('34 in = 86.4 cm' in page.inner_text('#rf-bmi'), 'refine: waist in inches is converted and shown', page.inner_text('#rf-bmi'))
    page.wait_for_function("() => (JSON.parse(sessionStorage.getItem('%s')).profile || {}).waistCm === 86.4" % STATE_KEY, timeout=5000)
    page.fill('#rf-waist', '34')
    page.wait_for_timeout(900)
    check(state_of(page)['profile']['waistCm'] == 86.4, 'refine: a bare number under 50 is read as inches')
    page.fill('#rf-waist', '92')
    page.wait_for_function("() => (JSON.parse(sessionStorage.getItem('%s')).profile || {}).waistCm === 92" % STATE_KEY, timeout=5000)
    after_bmi = card_names(page)
    check('bmi 27.3' in page.inner_text('#refine-summary').lower(), 'refine: summary shows what the list was refined with')
    check('next' in page.inner_text('#refine-next').lower(), 'refine: a filled step offers Next')
    page.locator('#refine-next').click()
    check(page.locator('#rf-sym-search').is_visible() and not page.locator('#rf-height').is_visible(), 'refine: Next moves to symptoms and hides BMI')
    page.locator('#rf-sym-suggest .browse-chip').first.click()
    first_sym = state_of(page)['profile']['symptoms']
    check(len(first_sym) == 1 and 'symptom' in page.inner_text('#refine-summary').lower(), 'refine: a symptom picked in place is saved', first_sym)
    check(page.locator('#rf-sym-suggest .browse-chip').count() == 10 and not page.locator('#rf-sym-prev').is_visible(), 'refine: symptoms show ten at a time, no Previous on the first page')
    first_page = page.locator('#rf-sym-suggest .browse-chip').all_inner_texts()
    page.locator('#rf-sym-next').click()
    second = page.locator('#rf-sym-suggest .browse-chip').all_inner_texts()
    check(len(second) == 10 and not set(second) & set(first_page) and page.locator('#rf-sym-prev').is_visible(), 'refine: Show next 10 brings ten different symptoms and offers Previous', second[:3])
    page.locator('#rf-sym-suggest .browse-chip').nth(5).click()
    check(len(state_of(page)['profile']['symptoms']) == 2, 'refine: a symptom picked on page two is saved')
    page.locator('#rf-sym-prev').click()
    check(page.locator('#rf-sym-suggest .browse-chip').all_inner_texts() == first_page, 'refine: Previous returns to the first ten')
    for _ in range(20):
        if not page.locator('#rf-sym-next').is_visible(): break
        page.locator('#rf-sym-next').click()
    check(not page.locator('#rf-sym-next').is_visible(), 'refine: the last page has no Show next')
    page.fill('#rf-sym-search', 'Fatigue')
    page.locator('#rf-sym-suggest .browse-chip[data-s="Fatigue"]').click()
    check('Fatigue' in state_of(page)['profile']['symptoms'], 'refine: symptom search works in place')
    page.fill('#rf-sym-search', '')
    page.locator('#refine-next').click()
    check(page.locator('#rf-diet').is_visible(), 'refine: Next moves to dietary preference')
    page.select_option('#rf-diet', 'Vegetarian')
    check(state_of(page)['profile']['dietType'] == 'Vegetarian', 'refine: dietary preference saved')
    check('updated' in page.inner_text('#refine-live').lower() or 'changed' in page.inner_text('#refine-live').lower() or 'same' in page.inner_text('#refine-live').lower(), 'refine: says what changed in the list', page.inner_text('#refine-live'))
    refined = card_names(page)
    check(refined != starter, 'refine: BMI, symptoms and diet change the list', (len(starter), len(refined)))
    # answers given before a change are kept
    page.locator('label[for="done-0-no"]').click()
    kept = page.locator('.test-card').first.get_attribute('data-test')
    page.select_option('#rf-diet', 'Vegan')
    still = page.evaluate("(t) => { const c = [...document.querySelectorAll('.test-card')].find(x => x.dataset.test === t); return !c || !!c.querySelector('input[type=radio]:checked'); }", kept)
    check(still, 'refine: an answer already given survives a list change')
    page.locator('#refine-back').click()
    check(page.locator('#rf-sym-search').is_visible(), 'refine: Back returns to the previous step')
    page.locator('#refine-next').click(); page.locator('#refine-next').click()
    check(not page.locator('#refine-body').is_visible(), 'refine: Done closes the panel')
    check('change my answers' in page.inner_text('#refine-toggle').lower(), 'refine: toggle now offers to change answers')
    page.locator('#refine-toggle').click()
    page.wait_for_function("() => !document.getElementById('rf-height').hidden || true")
    check('step 1 of 3' in page.inner_text('#refine-count').lower() or page.locator('#refine-body').is_visible(), 'refine: reopens')
    # symptom wording is not repeated on every card
    check(page.locator('.test-card .symptom').count() == 0, 'tests: no "Watch for" symptom line repeated on each card')
    # the full form is still there for waist, feet/pounds and lifestyle
    page.locator('#refine-body .refine-step[data-step="0"]').evaluate("e => { document.querySelectorAll('#refine-body .refine-step').forEach(x => x.hidden = true); e.hidden = false; }")
    page.locator('#refine a:has-text("full form")').click()
    page.wait_for_url(re.compile(r'profile\.html#refine'))
    check(page.input_value('#f-height-cm') == '160' and page.input_value('#f-age') == '52', 'refine: full form keeps what was entered in place')
    page.evaluate("() => { document.getElementById('more-detail').open = true; }")
    page.fill('#f-waist-cm', '92')
    page.select_option('#f-smoking', 'Never')
    page.select_option('#f-alcohol', 'Occasional')
    page.select_option('#f-diet-type', 'Vegetarian')
    page.select_option('#f-cuisine-type', index=1)
    page.locator('#profile-form button[type=submit]').click()
    page.wait_for_url(re.compile(r'diagnostics\.html'))
    page.wait_for_selector('.test-card')
    check(page.locator('#refine-body').is_visible() is False, 'refine: tests page opens with the panel collapsed after the full form')
    # returning user: the first screen stays simple and wording follows where they came from
    page.goto(page.url.split('diagnostics.html')[0] + 'profile.html')
    page.wait_for_selector('#btn-submit')
    check('show my tests' in page.inner_text('#btn-submit').lower() and not page.locator('#body-section').is_visible(), 'returning: profile opens as sex and age with "Show my tests", not the detailed form')
    check(page.input_value('#f-age') == '52', 'returning: sex and age are prefilled')
    page.goto(page.url.split('profile.html')[0] + 'profile.html#refine&next=routine.html')
    page.wait_for_selector('#btn-submit')
    check('back to routine' in page.inner_text('#btn-submit').lower() and 'back to my routine' in page.inner_text('#btn-back-list').lower(), 'returning: detailed form wording follows the page you came from', page.inner_text('#btn-submit'))
    check('update my list' not in page.content().lower(), 'returning: no "Update my list" wording')
    page.goto(page.url.split('profile.html')[0] + 'diagnostics.html')
    page.wait_for_selector('.test-card')

    # --- symptoms, added from the tests page
    page.locator('#refine-toggle').click(); page.locator('#refine-next').click()
    page.locator('#refine a[href="symptoms.html"]').click()
    page.wait_for_url(re.compile(r'symptoms\.html'))
    for s in ('Back Pain', 'Fatigue', 'Insomnia'):
        page.fill('#symptom-input', s)
        page.locator(f'.browse-chip[data-s="{s}"]').first.click()
    page.fill('#symptom-input', '')
    page.locator('#continue-btn').click()
    page.wait_for_url(re.compile(r'diagnostics\.html'))
    check(set(['Back Pain', 'Insomnia', 'High Blood Pressure']) <= set(state_of(page)['profile']['symptoms']), 'symptoms: new picks carried forward and the one picked in place kept (Fatigue was toggled off on purpose)', state_of(page)['profile']['symptoms'])

    # --- diagnostics
    page.wait_for_selector('.test-card')
    vis = page.locator('.test-card:visible').count()
    check(vis == 2, 'tests: two tests are shown at a time', vis)
    check('tests 1' in page.inner_text('#tp-range').lower() and page.locator('.tp-pill').count() == page.locator('.test-card').count(), 'tests: range label and one numbered pill per test')
    check(page.locator('#tp-next').is_visible() and not page.locator('#continue-btn').is_visible(), 'tests: Next 2 first, Continue only on the last page')
    page.locator('label[for="done-0-no"]').click()
    check('done' in page.locator('.tp-pill').first.get_attribute('class'), 'tests: an answered test marks its pill')
    first_two = page.locator('.test-card:visible').evaluate_all('els => els.map(e => e.dataset.test)')
    page.locator('#tp-next').click()
    next_two = page.locator('.test-card:visible').evaluate_all('els => els.map(e => e.dataset.test)')
    check(len(next_two) == 2 and not set(first_two) & set(next_two) and page.locator('#tp-prev').is_visible(), 'tests: Next 2 shows the next two and offers Previous', next_two)
    page.locator('.tp-pill').last.click()
    check(page.locator('#continue-btn').is_visible() and not page.locator('#tp-next').is_visible(), 'tests: the last page shows Continue, not Next')
    page.locator('.tp-pill').first.click()
    check(page.locator('.test-card:visible').evaluate_all('els => els.map(e => e.dataset.test)') == first_two, 'tests: a pill jumps back to its page')
    labels = [t.lower() for t in page.locator('.test-card:visible').first.locator('.decide-row label').all_inner_texts()]
    check(labels == ['keep it', 'already done', 'decide later', 'not for me'], 'tests: four choices per test', labels)
    # Decide later = parked for another visit: one line of text, no extra decisions now
    page.locator('label[for="done-1-later"]').click()
    check(page.locator('#later-row-1').is_visible() and 'parked' in page.inner_text('#later-row-1').lower(), 'parked: Decide later says it waits for a later visit')
    check('later' in page.locator('.tp-pill').nth(1).get_attribute('class'), 'parked: the pill is marked')
    check('tp-review-chip' not in page.content() and '10 of the' not in page.inner_text('main'), 'tests: no Review chip and no "10 of N tests" line')
    page.locator('.tp-pill').last.click()
    check(page.locator('#review-bucket').is_visible() and 'parked for a later visit' in page.inner_text('#review-bucket').lower() and page.locator('#review-bucket button').count() == 0, 'parked: the last page summarises parked tests in text, with no buttons')
    page.locator('.tp-pill').nth(1).click()
    page.locator('label[for="done-1-skip"]').click()
    check('skip' in page.locator('.tp-pill').nth(1).get_attribute('class'), 'tests: Not for me marks the pill as set aside')
    page.locator('.tp-pill').nth(1).click()
    check(page.locator('#skip-reason-1').is_visible(), 'review: a reason can be given for a test set aside')
    page.select_option('#skip-reason-1', 'Too much hassle')
    check(page.evaluate("() => document.getElementById('result-note-0').placeholder.toLowerCase()").find('vitamin') == -1, 'results: the example is no longer Vitamin D')
    page.locator('label[for="done-0-yes"]').click()
    check(page.locator('#result-note-0').is_visible() and 'vitamin' not in page.locator('#result-note-0').get_attribute('placeholder').lower(), 'results: optional result box with a generic prompt once a test is marked done')
    got = page.evaluate("() => readAnswers()")
    sk = [v for v in got.values() if v.get('decision') == 'skip']
    check(len(sk) == 1 and sk[0]['skipReason'] == 'Too much hassle' and sk[0]['done'] is False, 'review: a set-aside test is saved with its reason', sk)
    page.goto(page.url.split('diagnostics.html')[0] + 'summary.html')
    page.wait_for_function("() => window.KYHDoctorBrief")
    blk = page.evaluate("(a) => { const st = {diagnostics: {topTests: [{test:'Lipid Profile'},{test:'Pap Smear'},{test:'HbA1c'}], answers: a}}; const b = window.KYHDoctorBrief.diagnosticsBlock(st); return {asks: b.asks.map(r=>r.name), also: b.alsoOnList.map(r=>r.name), aside: b.setAside.map(r=>r.name)}; }",
        {'Pap Smear': {'decision': 'skip', 'done': False, 'skipReason': 'Too much hassle'}})
    check('Pap Smear' not in blk['asks'] + blk['also'] and blk['aside'] == ['Pap Smear'], 'brief: a set-aside test is not offered as a test to ask about', blk)
    page.go_back(); page.wait_for_selector('.test-card')
    page.locator('label[for="done-0-no"]').click()
    n = answer_all_no(page)
    check(0 < n <= 10, 'diagnostics: cards shown, at most 10', n)
    page.locator('#continue-btn').click()
    page.wait_for_url(re.compile(r'routine\.html'))

    # --- routine (nothing pre-selected; daily and weekly)
    page.wait_for_selector('#continue-btn')
    check(page.locator('.dt-card.selected').count() == 0 and page.locator('[name="ex-days"]:checked').count() == 0, 'routine: quick view opens with nothing pre-selected')
    check(page.locator('.dt-card').count() == 4 and page.locator('[name="ex-days"]').count() == 4, 'routine: the quick view asks two questions, four choices each')
    check('hour by hour' in page.inner_text('#rt-switch').lower(), 'routine: a link offers the hour-by-hour builder')
    page.locator('#continue-btn').click()
    check('usual day' in page.inner_text('#time-msg').lower(), 'routine: Continue asks for the day type first', page.inner_text('#time-msg'))
    page.locator('.dt-card[data-day="feet"]').click()
    check('exercise' in page.inner_text('#qk-result').lower(), 'routine: result waits for the second answer')
    page.locator('label[for="ex-3-4"]').click()
    res = page.inner_text('#qk-result')
    check(re.search(r'about [\d,]+ kcal a day', res, re.I) and re.search(r'between [\d,]+ and [\d,]+', res, re.I), 'routine: one number with a range', res)
    # detailed builder, via the link (existing behaviour)
    page.locator('#rt-switch-a').click()
    check(page.locator('#rt-detail').is_visible() and not page.locator('#rt-simple').is_visible(), 'routine: the link opens the hour-by-hour builder')
    check(page.locator('.browse-chip.selected').count() == 0, 'routine: nothing pre-selected in the detailed view')
    page.locator('.browse-chip[data-id="sleep-7"]').click()
    page.locator('.browse-chip[data-id="act_015"]').click()
    page.locator('label[for="hd-act_015-480"]').click()
    page.locator('.browse-chip[data-id="act_101"]').click()
    page.locator('label[for="hd-act_101-30"]').click()
    page.locator('.browse-chip[data-id="act_207"]').click()          # Weightlifting (Light), weekly
    page.locator('label[for="pw-act_207-3"]').click()
    page.locator('label[for="ln-act_207-60"]').click()
    strip = page.inner_text('#rt-sum')
    check(re.search(r'~[\d,]+\s*kcal / day', strip, re.I) and re.search(r'\d+\.\d\s*out of 24 hrs', strip, re.I), 'routine: energy and hours strip shown', strip)
    page.evaluate("() => window.scrollTo(0, document.body.scrollHeight)"); page.wait_for_timeout(200)
    top = page.evaluate("() => { const r = document.getElementById('rt-sum').getBoundingClientRect(); return [r.top, r.height]; }")
    check(top[0] <= 1 and top[1] < 120, 'routine: the strip stays pinned at the top while scrolling', top)
    page.evaluate("() => window.scrollTo(0, 0)")
    nudge = page.inner_text('#rt-nudge')
    check('Not in the daily total' in nudge and re.search(r'about [\d,]+ kcal each time', nudge), 'routine: weekly activity priced and kept out of the daily total', nudge[-200:])
    page.locator('#continue-btn').click()
    page.wait_for_selector('#movement-plan .test-card')
    check('routine.html' in page.url, 'routine: the exercise plan opens on the same page, no new screen')
    routine = state_of(page)['routine']
    check(routine.get('estimatedCalories', 0) > 1000, 'routine: daily burn saved', routine.get('estimatedCalories'))
    check(any(a.get('freq') == 'weekly' for a in routine['activities']) and routine.get('mode') == 'detailed', 'routine: weekly activity saved and the detailed mode remembered')

    # --- exercises (same page, under the day)
    check(page.inner_text('#movement-plan h2').strip() == 'Your matched exercises', 'exercises: heading says "matched"', page.inner_text('#movement-plan h2'))
    n = page.locator('#movement-plan .test-card').count()
    check(n == 10, 'exercises: ten cards', n)
    check(page.locator('#movement-plan .test-card:visible').count() == 2, 'exercises: two are shown at a time', page.locator('#movement-plan .test-card:visible').count())
    check(page.locator('#movement-plan .tp-pill').count() == n and 'exercises 1' in page.inner_text('#mp-range').lower(), 'exercises: numbered pills and a range label')
    check(page.locator('#movement-plan .test-card:visible .symptom').count() == 0 and 'matched your profile' not in page.inner_text('#movement-plan'), 'exercises: no "Helpful for" lines and no match-count line')
    check(page.locator('#movement-plan .test-card:visible').first.locator('.meta-chip').count() <= 2, 'exercises: only intensity and equipment chips on the card')
    labs = page.locator('#movement-plan .test-card:visible').first.locator('.decide-row label').all_inner_texts()
    check(len(labs) == 5 and 'not yet' in labs[-1].lower(), 'exercises: one tap for how often (no separate Yes/No and dropdown)', labs)
    check(page.locator('#movement-plan select').count() == 0, 'exercises: no frequency dropdown left')
    check(page.locator('#mp-continue-btn').is_visible() is False and page.locator('#mp-next').is_visible(), 'exercises: Next 2 first, Continue only on the last page')
    page.locator('#movement-plan label[for="prac-0-f2"]').click()
    check('done' in page.locator('#movement-plan .tp-pill').first.get_attribute('class'), 'exercises: an answered one marks its pill')
    page.locator('#mp-next').click()
    check(page.locator('#movement-plan .test-card:visible').first.get_attribute('data-exercise') == page.locator('#movement-plan .test-card').nth(2).get_attribute('data-exercise'), 'exercises: Next 2 shows the next two')
    page.locator('#movement-plan .tp-pill').last.click()
    check(page.locator('#mp-continue-btn').is_visible(), 'exercises: the last page shows Continue')
    page.locator('#mp-continue-btn').click()          # answers are optional: continue with one given
    page.wait_for_url(re.compile(r'diet\.html'))
    ex_ans = state_of(page).get('exercises', {}).get('answers', {})
    check(len(ex_ans) == 1 and list(ex_ans.values())[0] == {'practicing': True, 'frequency': '1\u20132\u00d7 / week'}, 'exercises: a frequency is saved as practising with that frequency', ex_ans)

    # --- diet: every answer is optional; targets open in place
    page.wait_for_selector('#nutrient-list .test-card')
    check('Continue anyway' not in page.inner_text('body'), 'diet: no "continue anyway" gate')
    page.locator('#continue-btn').click()
    page.wait_for_selector('#diet-targets .test-card', state='attached')
    check('diet.html' in page.url and page.locator('#diet-targets').is_visible(), 'diet: targets open on the same page, no new screen')
    diet = state_of(page)['diet']
    check(diet.get('target', {}).get('cal', 0) >= 1200, 'diet: calorie target at or above the intake floor', diet.get('target'))
    # food pattern: two questions, one tap per food that applies
    check(page.locator('#markers-container .fq-group').count() == 2 and page.locator('#markers-container select').count() == 0 and page.locator('#markers-container table').count() == 0, 'food: two group questions, no dropdowns and no matrix')
    check(page.locator('#markers-container .browse-chip[data-food]').count() == 6 and page.locator('#markers-container [data-none]').count() == 2, 'food: six foods plus a None of these in each group')
    chips_h = page.locator('#markers-container .browse-chip[data-food]').first.bounding_box()['height']
    check(chips_h >= 32, 'food: tap targets are large enough', chips_h)
    page.locator('#markers-container .browse-chip[data-food="leafy_greens"]').click()
    fq = state_of(page)['diet']['frequency']
    check(fq.get('leafy_greens') == 'Most days' and fq.get('fruits') == 'Sometimes' and 'sugary_drinks' not in fq, 'food: one tap records most days; the rest of that group counts as not most days; the other group is untouched', fq)
    page.locator('#markers-container [data-none="harmful"]').click()
    fq = state_of(page)['diet']['frequency']
    check(fq.get('sugary_drinks') == 'Rarely' and fq.get('fried_ultraprocessed') == 'Rarely', 'food: None of these records rarely for the group', fq)
    page.locator('#markers-container [data-none="harmful"]').click()
    check('sugary_drinks' not in state_of(page)['diet']['frequency'], 'food: tapping None again clears the group')
    page.locator('#markers-container .browse-chip[data-food="sugary_drinks"]').click()
    check(state_of(page)['diet']['frequency'].get('sugary_drinks') == 'Most days', 'food: a harmful food ticked is saved as most days')
    # changing an answer clears the targets so the screen never disagrees with what is saved
    page.locator('#markers-container .browse-chip[data-food]').first.click()
    page.wait_for_timeout(200)
    check(not page.locator('#diet-targets').is_visible(), 'diet: changing an answer clears the targets')
    page.locator('#continue-btn').click()
    page.wait_for_selector('#dt-finish')

    # --- diet synthesis -> summary
    page.locator('#dt-finish').click()
    page.wait_for_url(re.compile(r'summary\.html'))
    page.wait_for_timeout(800)
    body = page.inner_text('body')
    check('Your weekly activities' in body, 'summary: weekly activities insight shown')
    check('Your estimated daily energy use' in body, 'summary: daily energy insight shown')
    brief = page.evaluate("""() => { const d = document.createElement('div');
        KYHDoctorBrief.mountDoctorBrief(d, JSON.parse(sessionStorage.getItem('%s'))); return d.textContent; }""" % STATE_KEY)
    check('Weekly activities:' in brief and 'kcal a week' in brief, 'doctor brief: weekly activities line present')
    check('Typical day:' in brief, 'doctor brief: typical day present')

    # --- next steps
    page.goto(base + 'nextsteps.html')
    page.wait_for_timeout(900)
    ns = page.inner_text('body')
    check('prepare for your doctor consultation' in ns.lower(), 'next steps: doctor prep shown')   # headings are styled in capitals
    check(page.locator('.video-card, [data-video-id], a[href*="youtube.com/watch"]').count() > 0, 'next steps: learning videos listed')


def regressions(page, base):
    print('\nRegression checks, injected state')
    prof = {'age': 45, 'sex': 'Female', 'heightCm': 160, 'weightKg': 65, 'bmi': 25.4, 'whtr': 0.5,
            'symptoms': ['Balance Issues', 'Osteoporosis', 'Muscle Weakness', 'Memory Loss', 'Cognitive Decline']}
    seniors = ("Farmer's Walk (Loaded Carries)", 'Shadow Boxing / Light Sparring (Seated or Standing)', 'Static Lunge (Split Squat Hold)')
    shown = {}
    for age in (64, 65):
        confirmed = {'activitiesConfirmed': True, 'activities': [{'id': 'act_011', 'freq': 'daily', 'hours': 7, 'mins': 0}], 'estimatedCalories': 2000}
        inject(page, base, {'profile': dict(prof, age=age), 'vitals': {}, 'diagnostics': {}, 'routine': confirmed}, 'routine-plan.html')
        page.wait_for_selector('#movement-plan .test-card')
        names = card_names(page, '#movement-plan')
        shown[age] = [x for x in seniors if x in names]
        check(len(names) == 10, f'age {age}: exercise list still fills 10', len(names))
        check('routine.html' in page.url, f'age {age}: the old Exercises address forwards to the Routine page')
        check('Senior Citizen' not in page.inner_text('body'), f'age {age}: derived flag is never printed')
    check(len(shown[64]) >= 1, 'age 64: moderate-to-high items can still appear', shown[64])
    check(shown[65] == [], 'age 65: moderate-to-high items are hidden', shown[65])

    # incoming links are untrusted: red flags are dropped when state arrives in a #d= fragment
    page.goto(base + 'about.html')
    link = page.evaluate("p => encodeStateParam(p)", {'profile': dict(prof, symptoms=['Chest Pain', 'Back Pain', 'Fainting / Passing Out']), 'vitals': {}, 'diagnostics': {}, 'routine': {}})
    page.goto(base + 'symptoms.html#d=' + link)
    page.wait_for_timeout(700)
    st = state_of(page)
    check(st and 'Chest Pain' not in st['profile']['symptoms'] and 'Fainting / Passing Out' not in st['profile']['symptoms'] and 'Back Pain' in st['profile']['symptoms'],
          'red-flag symptoms are stripped from an incoming link', st and st['profile']['symptoms'])

    # a weekly-only routine must not change the daily burn
    base_acts = [{'id': 'act_011', 'hours': 7, 'mins': 0, 'freq': 'daily'}, {'id': 'act_015', 'hours': 8, 'mins': 0, 'freq': 'daily'}]
    weekly = base_acts + [{'id': 'act_207', 'freq': 'weekly', 'perWeek': 3, 'hours': 1, 'mins': 0}]
    burns = []
    for acts in (base_acts, weekly):
        inject(page, base, {'profile': prof, 'vitals': {}, 'diagnostics': {}, 'routine': {'activities': acts, 'activitiesConfirmed': True}}, 'summary.html')
        burns.append(page.evaluate("estimateTdeeFromActivities(JSON.parse(sessionStorage.getItem('%s')).routine.activities, 65, undefined, JSON.parse(sessionStorage.getItem('%s')).profile)" % (STATE_KEY, STATE_KEY)))
    check(burns[0] == burns[1] and burns[0] > 1000, 'weekly activities do not change the daily burn', burns)

    # pregnancy is out of scope: the profile page pauses with a care message instead of continuing
    page.goto(base + 'about.html')
    page.evaluate("k => sessionStorage.removeItem(k)", STATE_KEY)
    page.goto(base + 'profile.html')
    page.select_option('#f-sex', 'Female')
    page.select_option('#f-repro-status', 'Currently pregnant')
    page.wait_for_timeout(400)
    check('Your pregnancy deserves specialized care' in page.inner_text('body'), 'pregnancy: profile pauses with a care message')


def fact_cards(browser, base):
    print('\nDid-you-know cards')
    page = browser.new_page(viewport={'width': 390, 'height': 900})
    prof = {'age': 52, 'sex': 'Female', 'heightCm': 160, 'weightKg': 62, 'bmi': 24, 'whtr': None, 'waistCm': None, 'symptoms': [], 'smoking': 'Never', 'dietType': 'Vegetarian'}
    for pg, area in (('diagnostics.html', 'tests'), ('routine.html', 'routine'), ('diet.html', 'diet'), ('summary.html', None)):
        inject(page, base, {'profile': prof, 'vitals': {}, 'diagnostics': {}, 'routine': {}}, pg)
        page.wait_for_selector('#fact-card', state='attached', timeout=15000)
        fid = page.evaluate("() => document.querySelector('#fact-card .fact-src a').href")
        check(page.locator('#fact-card .fact-head').inner_text().strip() != '' and fid.startswith('http'), f'fact card on {pg} has headline and source link', fid)
        if area:
            ok = page.evaluate("(a) => { const t = document.querySelector('#fact-card .fact-head').textContent; return FACTS.some(f => f.area === a && f.status === 'ready' && f.headline === t); }", area)
            check(ok, f'fact card on {pg} comes from the {area} facts')
    seen = []
    for _ in range(8):
        page.goto(base + '/diagnostics.html'); page.wait_for_selector('#fact-card', state='attached', timeout=15000)
        seen.append(page.locator('#fact-card .fact-head').inner_text().strip())
    check(len(set(seen)) >= 2 and all(a != b for a, b in zip(seen, seen[1:])), 'fact card changes on every visit and never repeats the last one', str(seen))
    check('Blood pressure: at least once a year' not in seen and page.evaluate("() => !FACTS.some(f => f.id === 'aha-bp-yearly')"), 'blood-pressure fact is gone')
    check(page.locator('#fact-share').count() == 1 and page.locator('#fact-x').count() == 0 and page.locator('#fact-wa').count() == 0, 'fact card has one standard Share button')
    check(page.locator('#fact-copy').count() == 0, 'fact card has no Copy button')
    check('reviewed' not in page.locator('.fact-src').inner_text().lower(), 'fact card shows no review date')
    txt = page.evaluate("() => { const f = FACTS.find(x => x.status === 'ready'); return KYH_FACT_SHARE_TEXT(f); }")
    check('vividnova.com/kyh/?ref=fact-' in txt and 'Source' not in txt and 'caveat' not in txt.lower(), 'share text is short: the fact and a link back, no source or disclaimer clutter', txt[-120:])
    check('52' not in txt and 'Vegetarian' not in txt and 'Female' not in txt, 'share text carries no personal answers')
    check('Source:' in page.locator('.fact-src').inner_text() and 'average risk' not in page.locator('#fact-card').inner_text().lower().split('source:')[1], 'fact card shows only a small source link, no caveat text')
    page.goto(base + '/diagnostics.html'); page.wait_for_selector('#age-screenings', state='attached', timeout=15000)
    check(page.locator('#age-screenings .scr-row').count() == 5 and page.locator('#age-screenings .scr-art svg').count() == 5, 'age table: five age groups, each with an image')
    check('50 to 64' in page.locator('#age-screenings .scr-row.is-you .scr-age').inner_text(), 'age table marks the group the person is in')
    tbl = page.inner_text('#age-screenings').lower()
    check(all(w in tbl for w in ('cholesterol', 'mammogram', 'bowel', 'lung scan', 'psa', 'blood pressure', 'treat', 'early')), 'age table covers the main checks and talks about catching things early')
    check(page.evaluate("() => SCREENINGS.groups.every(g => g.items.length >= 4 && g.items.every(i => i.q && i.src && SCREENINGS.sources[i.src]))"), 'every age-table row has a source quote for the weekly check')
    page.set_viewport_size({'width': 390, 'height': 900})
    check(page.evaluate("() => document.documentElement.scrollWidth <= window.innerWidth + 1"), 'age table fits a phone screen without sideways scrolling')
    check(page.evaluate("() => FACTS.every(f => f.status !== 'ready' || (f.quote && f.source && f.source.url && f.source.org && f.hook && f.hook.text))"), 'every ready fact has quote, source and hook')
    page.close()


def exercise_aka(browser, base):
    print('\nExercises: traditional names')
    page = browser.new_page(viewport={'width': 390, 'height': 900})
    prof = {'age': 45, 'sex': 'Male', 'heightCm': 172, 'weightKg': 80, 'bmi': 27, 'whtr': None, 'waistCm': None, 'symptoms': []}
    inject(page, base, {'profile': prof, 'vitals': {}, 'diagnostics': {}, 'routine': {'mode': 'simple', 'dayType': 'sit', 'exerciseDays': 'none', 'estimatedCalories': 2200, 'activities': [], 'activitiesConfirmed': True}}, 'routine.html')
    page.wait_for_selector('.dt-card'); page.locator('#continue-btn').click()
    page.wait_for_selector('#movement-plan .test-card')
    n = page.evaluate("() => { const out = []; document.querySelectorAll('#movement-plan .test-card').forEach(c => { const name = c.dataset.exercise; const ex = EXERCISES.find(e => e.exercise === name); if (ex && ex.aka && ex.aka.trim()) out.push([name, !!c.querySelector('.ex-aka')]); }); return out; }")
    check(all(v for _, v in n), 'exercises with a traditional name show it under the title', n[:4])
    page.close()


def phone_fit(browser, base):
    print('\nPhone fit with large text')
    page = browser.new_page(viewport={'width': 390, 'height': 850})
    prof = {'age': 45, 'sex': 'Male', 'heightCm': 172, 'weightKg': 80, 'bmi': 27, 'whtr': None, 'waistCm': None, 'symptoms': ['Fatigue'], 'smoking': 'Never', 'dietType': 'Vegetarian'}
    state = {'profile': prof, 'vitals': {}, 'diagnostics': {}, 'routine': {'mode': 'simple', 'dayType': 'sit', 'exerciseDays': 'none', 'estimatedCalories': 2200, 'activities': [], 'activitiesConfirmed': True}}
    bad = []
    for pg in ('index.html', 'profile.html', 'diagnostics.html', 'symptoms.html', 'routine.html', 'diet.html', 'diet-synthesis.html', 'summary.html', 'nextsteps.html', 'routine-plan.html', 'routine-config.html'):
        inject(page, base, state, pg)
        page.wait_for_timeout(500)
        page.evaluate("""() => { const all = [...document.querySelectorAll('body *')]; const f0 = all.map(e => parseFloat(getComputedStyle(e).fontSize)); all.forEach((e, i) => { if (f0[i]) e.style.setProperty('font-size', (f0[i] * 1.5) + 'px', 'important'); }); }""")
        page.wait_for_timeout(200)
        w = page.evaluate("() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]")
        if w[0] > w[1] + 1: bad.append(f'{pg} {w[0]}>{w[1]}')
    check(not bad, 'no page is wider than a 390px phone with text at 150%', bad)
    page.close()


def honest_flow(browser, base):
    print('\nHonest promises, one-click finish')
    page = browser.new_page(viewport={'width': 1100, 'height': 900})
    prof = {'age': 45, 'sex': 'Male', 'heightCm': 172, 'weightKg': 80, 'bmi': 27, 'whtr': None, 'waistCm': None, 'symptoms': ['Fatigue'], 'smoking': 'Never', 'dietType': 'Vegetarian'}
    page.goto(base + 'index.html'); page.wait_for_timeout(500)
    home = page.inner_text('body').lower()
    check('under 10 minutes' not in home and 'under ten minutes' not in home, 'home: no "under 10 minutes" claim')
    check('24-hour activity ledger' not in home and 'hour by hour, see your energy' not in home, 'home: no hour-by-hour ledger promise on the routine card')
    check('about a minute' in home and 'around ten' in home, 'home: states the honest time (a minute for a starter list, about ten for the full picture)')
    check('five short steps' in home, 'home: steps heading is plain')
    state = {'profile': prof, 'vitals': {}, 'diagnostics': {}, 'routine': {}}
    inject(page, base, state, 'diagnostics.html')
    page.wait_for_selector('#continue-btn', state='attached')
    labels = page.eval_on_selector_all('.map-route *', 'els => els.map(e => e.textContent.trim()).filter(Boolean)')
    check('Profile' in labels and 'Tests' in labels and 'Summary' in labels and 'Fine' not in labels and 'Great' not in labels, 'header steps use plain names', labels[:8])
    for _ in range(6):
        if page.locator('#continue-btn').is_visible(): break
        page.locator('#tp-next').click()
    page.locator('#continue-btn').click()
    page.wait_for_url('**/routine.html*', timeout=8000)
    check(True, 'tests: Continue goes straight on with tests unanswered (no confirm step)')
    inject(page, base, {'profile': prof, 'vitals': {}, 'diagnostics': {}, 'routine': {'mode': 'simple', 'dayType': 'sit', 'exerciseDays': 'none', 'estimatedCalories': 2200, 'activities': [], 'activitiesConfirmed': True}}, 'summary.html')
    page.wait_for_selector('#panel-doctor', state='attached')
    check(page.evaluate("() => document.getElementById('panel-doctor').classList.contains('is-open')"), 'summary: Doctor Brief is open without a click')
    body = page.inner_text('main')
    check('Done' not in [b.strip() for b in page.eval_on_selector_all('main .btn', 'els => els.map(e => e.textContent)')], 'summary: no Done button that sends people home')
    check(page.locator('#btn-share-kyh').count() == 1 and page.locator('#btn-save-findings').count() == 1 and 'print doctor brief' in page.inner_text('.page-footer-nav').lower(), 'summary: finish offers Save, Share and Print')
    page.evaluate("() => { window.__shared = null; navigator.share = d => { window.__shared = d; return Promise.resolve(); }; }")
    page.click('#btn-share-kyh'); page.wait_for_timeout(300)
    check(page.evaluate("() => !!window.__shared && /\\?ref=finish$/.test(window.__shared.url)"), 'summary: Share KYH opens the share sheet with the app link')
    page.evaluate("() => { navigator.share = undefined; }"); page.click('#btn-share-kyh'); page.wait_for_timeout(300)
    check(page.locator('#kyh-share-menu button').count() == 3, 'summary: without a share sheet, Share KYH offers WhatsApp, Copy link and Close')
    check('Three ready-to-copy prompts' in page.inner_text('#panel-ai') or page.evaluate("() => document.getElementById('panel-ai').textContent.includes('Three ready-to-copy prompts')"), 'summary: AI prompt copy says three')
    opt = page.eval_on_selector('#ai-prompt-select option', 'e => e.textContent')
    n = page.eval_on_selector_all('#ai-prompt-select option', 'els => els.length')
    check(n == 4 and 'together' in opt, 'summary: prompt picker is three prompts plus all together', opt)
    inject(page, base, {'profile': prof, 'vitals': {}, 'diagnostics': {}, 'routine': {}}, 'nextsteps.html')
    page.wait_for_timeout(500)
    check('open my doctor brief' in page.inner_text('main').lower() and page.locator('.page-footer-nav a[href="index.html"]').count() == 0, 'next steps: finish leads to the Doctor Brief, not home')
    page.close()


def quick_day(browser, base):
    print('\nRoutine: quick day type')
    page = browser.new_page(viewport={'width': 390, 'height': 900})
    prof = {'age': 45, 'sex': 'Male', 'heightCm': 172, 'weightKg': 80, 'bmi': 27, 'whtr': None, 'waistCm': None, 'symptoms': []}
    inject(page, base, {'profile': prof, 'vitals': {}, 'diagnostics': {}, 'routine': {}}, 'routine.html')
    page.wait_for_selector('.dt-card')
    page.locator('#continue-btn').click()
    check('usual day' in page.inner_text('#time-msg').lower(), 'quick: continuing with nothing chosen explains what to pick')
    page.locator('.dt-card[data-day="sit"]').click()
    check(page.inner_text('#time-msg').strip() == '', 'quick: the message goes away once a day type is chosen')
    page.locator('#continue-btn').click()
    check('exercise' in page.inner_text('#time-msg').lower(), 'quick: exercise question explains itself')
    page.locator('label[for="ex-none"]').click()
    check(page.inner_text('#time-msg').strip() == '', 'quick: the message goes away once exercise is chosen')
    page.locator('.dt-card[data-day="sit"]').click(); page.locator('label[for="ex-none"]').click()
    resting = 10 * 80 + 6.25 * 172 - 5 * 45 + 5
    page.locator('.dt-card[data-day="hard"]').click(); page.locator('label[for="ex-5+"]').click()
    page.locator('#continue-btn').click()
    page.wait_for_selector('#movement-plan .test-card')
    r = state_of(page)['routine']
    check(r.get('mode') == 'simple' and r.get('dayType') == 'hard' and r.get('exerciseDays') == '5+', 'quick: day type, exercise and mode saved', {k: r.get(k) for k in ('mode', 'dayType', 'exerciseDays')})
    check(abs(r['estimatedCalories'] - resting * 2.20) < 3 and r['estimatedRange'][0] < r['estimatedCalories'] < r['estimatedRange'][1], 'quick: daily burn is resting energy x activity factor, with a range', (r['estimatedCalories'], r.get('estimatedRange')))
    check(r.get('activities') == [] and r.get('activitiesConfirmed') is True, 'quick: no invented hour-by-hour list')
    # reopening keeps the choices and the quick view
    page.goto(base + '/routine.html'); page.wait_for_selector('.dt-card')
    check(page.locator('.dt-card.selected').get_attribute('data-day') == 'hard' and page.locator('[name="ex-days"]:checked').get_attribute('value') == '5+' and page.locator('#rt-simple').is_visible(), 'quick: reopening restores both answers in the quick view')
    # fine-tune is optional and collapsed
    check(not page.locator('#hab-steps').is_visible(), 'quick: fine-tune fields are collapsed')
    page.locator('#rt-fine summary').click(); page.fill('#hab-steps', '7000')
    page.locator('#continue-btn').click(); page.wait_for_selector('#movement-plan .test-card')
    check(state_of(page)['routine']['habits']['steps'] == 7000, 'quick: optional steps still saved')
    # downstream: Doctor Brief and diet use the stored figure
    page.goto(base + '/summary.html'); page.wait_for_function("() => window.KYHDoctorBrief")
    blk = page.evaluate("() => { const st = JSON.parse(sessionStorage.getItem('%s')); const b = window.KYHDoctorBrief.routineBlock(st); return {burn: b.burn, quick: b.quick}; }" % STATE_KEY)
    check(blk['burn'] > 2000 and blk['quick'] and 'hard' in blk['quick']['day'].lower(), 'quick: Doctor Brief shows the day type and the burn', blk)
    # a person who built the hour-by-hour day earlier keeps that view
    inject(page, base, {'profile': prof, 'vitals': {}, 'diagnostics': {}, 'routine': {'activities': [{'id': 'act_011', 'freq': 'daily', 'hours': 7, 'mins': 0}, {'id': 'act_015', 'freq': 'daily', 'hours': 8, 'mins': 0}], 'activitiesConfirmed': True, 'estimatedCalories': 2000}}, 'routine.html')
    page.wait_for_selector('#rt-secs')
    check(page.locator('#rt-detail').is_visible() and page.locator('.browse-chip.selected').count() >= 2, 'quick: an earlier hour-by-hour day opens in the detailed view with its entries')
    page.locator('#rt-switch-a').click()
    check(page.locator('#rt-simple').is_visible(), 'quick: the detailed view links back to the quick one')
    # no height/weight: typical body size is stated
    inject(page, base, {'profile': {'age': 45, 'sex': 'Female', 'symptoms': []}, 'vitals': {}, 'diagnostics': {}, 'routine': {}}, 'routine.html')
    page.wait_for_selector('.dt-card'); page.locator('.dt-card[data-day="light"]').click(); page.locator('label[for="ex-1-2"]').click()
    check('typical body size' in page.inner_text('#qk-result').lower(), 'quick: result says when a typical body size is used')
    page.close()


def save_and_open(browser, base):
    print('\nSave and Open (.kyh file)')
    ctx = browser.new_context(viewport={'width': 390, 'height': 800}, accept_downloads=True)
    page = ctx.new_page()
    state = {'profile': {'age': 45, 'sex': 'Female', 'heightCm': 160, 'weightKg': 65, 'symptoms': ['Fatigue']}, 'vitals': {}, 'diagnostics': {}, 'routine': {}}
    # nothing to save yet: a note, no download
    page.goto(base + 'profile.html'); page.wait_for_timeout(500)
    page.locator('.kyh-vault [data-kyh=save]').click()
    check('Nothing to save yet' in page.inner_text('#kyh-vault-note'), 'save: nothing entered yet says so, no empty file')
    inject(page, base, state, 'summary.html')
    check(page.locator('.kyh-vault [data-kyh=save]').count() == 1 and page.locator('.kyh-vault [data-kyh=open]').count() == 1, 'step pages show Open and Save')
    with page.expect_download() as dl:
        page.locator('.kyh-vault [data-kyh=save]').click()
    name = dl.value.suggested_filename
    check(name.startswith('kyh-') and name.endswith('.kyh'), 'save: one tap downloads a .kyh file', name)
    check(page.locator('[role=dialog]').count() == 0 and 'Saved as' in page.inner_text('#kyh-vault-note'), 'save: no dialog, a short note says where it went')
    path = ROOT / 'tools' / '_test.kyh'; dl.value.save_as(str(path))
    import json
    doc = json.loads(path.read_text())
    check(doc['fileType'] == 'kyh-vault' and doc['data']['state']['profile']['age'] == 45, 'file: envelope holds the answers')
    # a fresh browser (tab closed, other device): open brings everything back
    page2 = ctx.new_page(); page2.goto(base + 'about.html'); page2.evaluate("() => sessionStorage.clear()")
    page2.goto(base + 'profile.html'); page2.wait_for_timeout(400)
    check(state_of(page2) is None or not (state_of(page2) or {}).get('profile', {}).get('age'), 'new session starts empty')
    page2.once('dialog', lambda d: d.accept())
    page2.set_input_files('#kyh-vault-file', str(path)) if page2.locator('#kyh-vault-file').count() else None
    if not page2.locator('#kyh-vault-file').count():
        page2.evaluate("() => window.KYHVault.pick = window.KYHVault.pick")
        with page2.expect_file_chooser() as fc:
            page2.locator('.kyh-vault [data-kyh=open]').click()
        fc.value.set_files(str(path))
    page2.wait_for_timeout(900)
    check((state_of(page2) or {}).get('profile', {}).get('age') == 45, 'open: answers are back from the file', state_of(page2))
    check('Opened' in (page2.inner_text('body')), 'open: a note confirms')
    # a wrong file is refused without changing anything
    bad = ROOT / 'tools' / '_bad.kyh'; bad.write_text('{"hello": 1}')
    with page2.expect_file_chooser() as fc:
        page2.locator('.kyh-vault [data-kyh=open]').click()
    fc.value.set_files(str(bad)); page2.wait_for_timeout(500)
    check('not a KYH file' in page2.inner_text('#kyh-vault-note') and (state_of(page2) or {}).get('profile', {}).get('age') == 45, 'open: a wrong file is refused, answers untouched')
    # home page: Open and Save in the nav, and opening there goes to Profile
    page3 = ctx.new_page(); page3.goto(base + 'index.html')
    check(page3.locator('.nav-links [data-kyh=open]').is_visible() and page3.locator('.nav-links [data-kyh=save]').is_visible(), 'home: Open and Save are in the nav, also on a phone')
    with page3.expect_file_chooser() as fc:
        page3.locator('.nav-links [data-kyh=open]').click()
    fc.value.set_files(str(path)); page3.wait_for_url(re.compile(r'profile\.html'), timeout=5000)
    check((state_of(page3) or {}).get('profile', {}).get('age') == 45, 'home: opening a file goes to Profile with the answers loaded')
    path.unlink(); bad.unlink()
    # the old "Remember my progress" option is gone, and an earlier remembered copy is carried into the tab once, then removed
    page4 = ctx.new_page(); page4.goto(base + 'about.html')
    page4.evaluate("([k, s]) => { sessionStorage.clear(); localStorage.setItem('kyh_remember_v1', '1'); localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('kyh_brief_history_v1', 'old note'); }", [STATE_KEY, state])
    page4.goto(base + 'profile.html'); page4.wait_for_timeout(500)
    check(page4.locator('#f-remember').count() == 0 and 'Remember my progress' not in page4.inner_text('body'), 'profile: no Remember my progress option')
    check((state_of(page4) or {}).get('profile', {}).get('age') == 45, 'an earlier remembered copy still loads once')
    check(page4.evaluate("() => [localStorage.getItem('kyh_remember_v1'), localStorage.getItem('chart_state_v1'), localStorage.getItem('kyh_brief_history_v1')]") == [None, None, None], 'then nothing health-related stays in localStorage')
    check(page4.evaluate("() => sessionStorage.getItem('kyh_brief_history_v1')") == 'old note', 'Doctor Brief notes carried over too')
    # Open and Save sit inside the header, not on a line of their own
    box = page.evaluate("() => { const m = document.querySelector('.masthead').getBoundingClientRect(), v = document.querySelector('.kyh-vault').getBoundingClientRect(); return [v.top >= m.top, v.bottom <= m.bottom, v.right <= m.right]; }")
    h_with = page.evaluate("() => document.querySelector('.masthead').offsetHeight")
    page.evaluate("() => document.querySelector('.kyh-vault').style.display = 'none'")
    h_without = page.evaluate("() => document.querySelector('.masthead').offsetHeight")
    check(all(box) and h_with == h_without, 'Open and Save sit inside the header and add no height', [box, h_with, h_without])
    ctx.close()


def hidden_unit_does_not_block(browser, base):
    print('\nProfile: a hidden unit box must not block Continue')
    page = browser.new_page(viewport={'width': 1000, 'height': 900})
    page.goto(base + 'profile.html#refine')
    page.evaluate("() => { document.getElementById('more-detail').open = true; }")
    for t in ('height-unit-toggle', 'weight-unit-toggle', 'waist-unit-toggle'):
        page.locator(f'#{t} [data-unit]:not(.active)').first.click()
    # old values left in the boxes that are now hidden, outside their limits
    page.evaluate("() => { document.getElementById('f-waist-cm').disabled = false; document.getElementById('f-waist-cm').value = '3'; document.getElementById('f-height-cm').value = '5'; document.getElementById('f-weight-kg').value = '1'; }")
    page.select_option('#f-sex', 'Female'); page.fill('#f-age', '40')
    page.fill('#f-height-ft', '5'); page.fill('#f-height-in', '4'); page.fill('#f-weight-lb', '150'); page.fill('#f-waist-in', '34')
    page.select_option('#f-smoking', 'Never'); page.select_option('#f-alcohol', 'Occasional')
    page.select_option('#f-repro-status', 'Regular cycle'); page.select_option('#f-diet-type', 'Vegetarian'); page.select_option('#f-cuisine-type', index=1)
    page.evaluate("() => { for (const id of ['f-waist-cm','f-height-cm','f-weight-kg']) { document.getElementById(id).value = id === 'f-waist-cm' ? '3' : (id === 'f-height-cm' ? '5' : '1'); } }")
    page.locator('#profile-form button[type=submit]').click()
    try:
        page.wait_for_url(re.compile(r'diagnostics\.html'), timeout=5000); ok = True
    except Exception:
        ok = False
    check(ok, 'profile: with inches and lb chosen, Continue goes on even if a hidden cm or kg box holds an old value', page.inner_text('#validation-msg') if not ok else '')
    page.close()


def lighter_start(browser, base):
    print('\nShorter start: fewer required fields, no About gate, one disclaimer')
    page = browser.new_page(viewport={'width': 1000, 'height': 900})
    # home goes straight to the profile (no About screen, no checkbox)
    page.goto(base + 'index.html')
    hrefs = page.eval_on_selector_all('a.btn', 'els => els.map(e => e.getAttribute("href"))')
    starts = [h for h in hrefs if h and not h.startswith('#')]
    check(starts and all(h.startswith('profile.html') for h in starts), 'home: every Start button goes to the profile', hrefs)
    page.goto(base + 'about.html')
    check(page.locator('input[type=checkbox]').count() == 0, 'about: no acknowledgement checkbox')
    check(page.locator('#btn-continue').is_visible(), 'about: Continue is available straight away')
    check(len((page.inner_text('main') or '').split()) < 260, 'about: short enough to read in under a minute')

    # profile: sex and age are all that is asked at first
    page.goto(base + 'profile.html')
    check(not page.locator('#body-section').is_visible() and not page.locator('#refine-extra').is_visible(), 'profile: height, weight and diet are not asked up front')
    page.select_option('#f-sex', 'Male'); page.fill('#f-age', '45')
    page.locator('#profile-form button[type=submit]').click()
    try:
        page.wait_for_url(re.compile(r'diagnostics\.html'), timeout=5000); ok = True
    except Exception:
        ok = False
    check(ok, 'profile: sex and age are enough to see the first tests', page.inner_text('#validation-msg') if not ok else '')
    page.wait_for_selector('.test-card', timeout=8000)
    check('starter list' in page.inner_text('main').lower(), 'tests: the first list is framed as a usable starter result')
    pr = (state_of(page) or {}).get('profile', {})
    check(not pr.get('heightCm') and pr.get('bmi') is None, 'profile: no height, weight or BMI is invented', pr)

    # a woman is still asked the pregnancy question first
    page.goto(base + 'profile.html')
    page.select_option('#f-sex', 'Female'); page.fill('#f-age', '33')
    page.locator('#profile-form button[type=submit]').click()
    page.wait_for_timeout(400)
    check('profile.html' in page.url and 'menstrual' in page.inner_text('#validation-msg').lower(), 'profile: women are still asked the pregnancy question first')

    # refine mode rules
    page.goto(base + 'profile.html#refine')
    page.wait_for_timeout(300)
    page.select_option('#f-sex', 'Male'); page.fill('#f-age', '45')
    page.fill('#f-height-cm', '172')
    page.locator('#profile-form button[type=submit]').click(); page.wait_for_timeout(300)
    check('both height and weight' in page.inner_text('#validation-msg').lower(), 'refine: height without weight is explained')
    page.fill('#f-weight-kg', '82')
    page.evaluate("() => { document.getElementById('f-waist-cm').value = '3'; }")
    page.locator('#profile-form button[type=submit]').click(); page.wait_for_timeout(300)
    check(page.locator('#more-detail').evaluate('e => e.open') and 'waist' in page.inner_text('#validation-msg').lower(), 'refine: a bad waist opens the detail section and explains')
    page.evaluate("() => { document.getElementById('f-waist-cm').value = ''; }")
    page.locator('#profile-form button[type=submit]').click()
    page.wait_for_url(re.compile(r'diagnostics\.html'), timeout=5000)
    pr = (state_of(page) or {}).get('profile', {})
    check(abs(pr.get('bmi', 0) - 27.7) < 0.2 and pr.get('waistCm') is None and pr.get('whtr') is None, 'refine: BMI saved, blank waist stays empty', pr.get('bmi'))

    # quick mode never wipes details entered earlier
    inject(page, base, {'profile': {'sex': 'Male', 'age': 45, 'dietType': 'Vegan', 'symptoms': ['Fatigue'], 'medicalStatus': 'stable'}, 'vitals': {}, 'diagnostics': {}}, 'profile.html')
    page.select_option('#f-sex', 'Male'); page.fill('#f-age', '46')
    page.locator('#profile-form button[type=submit]').click()
    page.wait_for_url(re.compile(r'diagnostics\.html'), timeout=5000)
    pr = (state_of(page) or {}).get('profile', {})
    check(pr.get('age') == 46 and pr.get('dietType') == 'Vegan' and pr.get('symptoms') == ['Fatigue'], 'profile: changing age keeps diet and symptoms already saved', pr)

    # a refine started from Routine returns to Routine
    inject(page, base, {'profile': {'sex': 'Male', 'age': 45, 'symptoms': [], 'medicalStatus': 'stable'}, 'vitals': {}, 'diagnostics': {}}, 'routine.html')
    page.wait_for_selector('#continue-btn')
    check('typical body size' in page.inner_text('main').lower(), 'routine: says a typical body size is used when height and weight are missing')
    page.locator('main a:has-text("Add them")').first.click()
    page.wait_for_url(re.compile(r'profile\.html#refine'))
    page.fill('#f-height-cm', '172'); page.fill('#f-weight-kg', '82')
    page.locator('#profile-form button[type=submit]').click()
    try:
        page.wait_for_url(re.compile(r'routine\.html'), timeout=5000); ok = True
    except Exception:
        ok = False
    check(ok, 'refine from Routine: returns to Routine afterwards')
    page.wait_for_selector('#continue-btn')
    check('typical body size' not in page.inner_text('main').lower(), 'routine: the notice is gone once height and weight are added')

    # the diet page and its targets are honest about it too
    inject(page, base, {'profile': {'sex': 'Male', 'age': 45, 'dietType': 'Vegetarian', 'symptoms': [], 'medicalStatus': 'stable'}, 'vitals': {}, 'diagnostics': {}}, 'diet.html')
    page.wait_for_selector('#continue-btn')
    check('typical body size' in page.inner_text('main').lower(), 'diet: says a typical body size is used when height and weight are missing')
    page.locator('#continue-btn').click()
    page.wait_for_selector('#diet-targets .stat-card')
    check('typical body size' in (page.text_content('#diet-targets') or '').lower(), 'diet targets: explain that a typical body size was used')

    # diet page asks for its own preference instead of sending people back
    page.goto(base + 'diet.html')
    page.wait_for_timeout(700)
    check(page.locator('#d-type').count() == 1 and 'Go back to Profile' not in page.inner_text('main'), 'diet: asks for dietary preference in place, no bounce to Profile')
    if page.locator('#pref-change').count():
        page.locator('#pref-change').click()
    page.select_option('#d-type', 'Vegan')
    page.wait_for_timeout(300)
    check((state_of(page) or {}).get('profile', {}).get('dietType') == 'Vegan', 'diet: the choice is saved to the profile')

    # one disclaimer: step pages do not repeat it, results pages do
    for pg in ('profile.html', 'symptoms.html', 'diagnostics.html'):
        page.goto(base + pg); page.wait_for_timeout(500)
        foot = page.inner_text('footer').lower()
        check('substitute for professional' not in foot, f'{pg}: footer does not repeat the disclaimer')
    page.close()


def merged_steps(browser, base):
    print('\nMerged steps and skipping')
    page = browser.new_page(viewport={'width': 1000, 'height': 900})
    prof = {'age': 45, 'sex': 'Male', 'heightCm': 172, 'weightKg': 80, 'bmi': 27, 'whtr': None, 'waistCm': None, 'symptoms': []}
    # skip routine and exercises -> diet
    inject(page, base, {'profile': prof, 'vitals': {}, 'diagnostics': {}}, 'routine.html')
    page.wait_for_selector('#skip-btn')
    page.locator('#skip-btn').click()
    page.wait_for_url(re.compile(r'diet\.html'))
    check(True, 'routine: the whole section can be skipped')
    # diet without a dietary preference: asked in place, not sent back
    page.wait_for_selector('#d-type')
    page.locator('#continue-btn').click()
    check('dietary preference' in page.inner_text('#answer-counter').lower() and not page.locator('#diet-targets').is_visible(), 'diet: targets wait for a dietary preference')
    page.select_option('#d-type', 'Non-Vegetarian')
    page.locator('#continue-btn').click()
    page.wait_for_selector('#diet-targets .test-card', state='attached')
    check(page.locator('#diet-targets .test-card').count() > 3, 'diet: targets work with no routine and no answers (assumed burn)')
    # lighter targets page: headline numbers first, the rest folded
    hero = page.inner_text('#diet-targets .stat-strip').lower()
    check('kcal' in hero and 'protein' in hero and 'water' in hero, 'diet targets: calories, protein and water lead the page', hero[:120])
    folds = page.locator('#diet-targets details.more-detail')
    check(folds.count() == 2 and all(not folds.nth(i).evaluate('e => e.open') for i in range(2)), 'diet targets: explanations and portion guide are folded by default')
    # known diet type: the block is a single line; nutrients show five first
    inject(page, base, {'profile': dict(prof, dietType='Vegetarian', cuisine='Indian'), 'vitals': {}, 'diagnostics': {}}, 'diet.html')
    page.wait_for_selector('#nutrient-list .test-card')
    check(page.locator('#pref-summary').is_visible() and not page.locator('#d-type').is_visible(), 'diet: a known diet type shows as one line, not two dropdowns')
    check('vegetarian' in page.inner_text('#pref-summary').lower(), 'diet: the line names the diet and cuisine', page.inner_text('#pref-summary'))
    page.locator('#pref-change').click()
    check(page.locator('#d-type').is_visible(), 'diet: Change opens the dropdowns')
    check(page.locator('#nutrient-list .test-card').count() == 5 and page.locator('#nutrient-more-btn').is_visible(), 'diet: top five nutrients first, with a link to the rest')
    check('watch for' not in page.inner_text('#nutrient-list').lower(), 'diet: no "Watch for" symptom line on nutrient cards')
    page.locator('#nutrient-more-btn').click()
    check(page.locator('#nutrient-list .test-card').count() == 10, 'diet: the link shows the other five')
    # skip diet -> findings, with nothing from routine or diet
    inject(page, base, {'profile': dict(prof, dietType='Vegetarian'), 'vitals': {}, 'diagnostics': {}}, 'diet.html')
    page.wait_for_selector('#skip-btn')
    page.locator('#skip-btn').click()
    page.wait_for_url(re.compile(r'summary\.html'))
    page.wait_for_timeout(900)
    body = page.inner_text('body')
    check(len(body) > 400 and 'undefined' not in body and 'NaN' not in body, 'summary: opens cleanly with routine, exercises and diet all skipped')
    # old diet address forwards
    inject(page, base, {'profile': dict(prof, dietType='Vegetarian'), 'vitals': {}, 'diagnostics': {}}, 'diet-synthesis.html')
    page.wait_for_selector('#d-type', state='attached')
    check('diet.html' in page.url, 'old Diet synthesis address forwards to the Diet page')
    page.close()


def status_bar(browser, base):
    print('\nFixed bottom bar: version, Refresh, Feedback')
    prof = {'age': 45, 'sex': 'Male', 'heightCm': 172, 'weightKg': 80, 'bmi': 27, 'whtr': None, 'waistCm': None,
            'symptoms': ['Back Pain'], 'dietType': 'Vegetarian', 'cuisine': 'Indian', 'medicalStatus': 'stable'}
    ctx = browser.new_context(viewport={'width': 390, 'height': 800})      # a phone is the tightest case
    page = ctx.new_page()
    page.goto(base + 'about.html')
    page.evaluate("([k, s]) => sessionStorage.setItem(k, JSON.stringify(s))", [STATE_KEY, {'profile': prof, 'vitals': {}, 'diagnostics': {}, 'routine': {}}])
    bad = []
    for pg in ('index', 'about', 'profile', 'symptoms', 'diagnostics', 'routine', 'diet', 'summary', 'nextsteps', 'not-ready'):
        page.goto(base + pg + '.html'); page.wait_for_timeout(500)
        info = page.evaluate("""() => { const b = document.getElementById('kyh-statusbar'); if (!b) return null;
            const r = b.getBoundingClientRect(), cs = getComputedStyle(b);
            return { pos: cs.position, h: Math.round(r.height), bottom: Math.round(innerHeight - r.bottom), wrap: b.scrollWidth <= b.clientWidth + 1,
                     txt: b.innerText.replace(/\\s+/g, ' '), n: document.querySelectorAll('#kyh-statusbar').length,
                     src: (document.querySelector('script[src*="statusbar.js"]') || {}).getAttribute && document.querySelector('script[src*="statusbar.js"]').getAttribute('src') }; }""")
        ver = open('VERSION').read().strip()
        if not info or info['pos'] != 'fixed' or info['h'] > 36 or info['bottom'] != 0 or not info['wrap'] or info['n'] != 1 or ('v' + ver) not in info['txt'] \
           or 'refresh' not in info['txt'].lower() or 'feedback' not in info['txt'].lower():
            bad.append((pg, info))
    check(not bad, 'bar on all 10 pages: fixed, one line, at the bottom, shows the release number (VERSION file), Refresh and Feedback', bad[:2])

    # Feedback: opens an email to info@vividnova.com carrying only version and page, never answers
    page.goto(base + 'profile.html'); page.wait_for_timeout(400)
    href = page.get_attribute('#kyh-sb-feedback', 'href')
    from urllib.parse import urlparse, parse_qs, unquote
    u = urlparse(href); q = parse_qs(u.query)
    check(u.scheme == 'mailto' and unquote(u.path) == 'info@vividnova.com', 'feedback: goes to info@vividnova.com', href[:60])
    msg = (q.get('subject', [''])[0] + ' ' + q.get('body', [''])[0])
    check('Version: ' + open('VERSION').read().strip() in msg and 'build ' in msg and 'Page: profile' in msg, 'feedback: email carries the version and page', msg[-80:])
    check(not any(w in msg for w in ('Back Pain', '172', 'Vegetarian', 'Male')), 'feedback: no health answers are put in the email')

    # Refresh reloads and keeps the answers
    page.evaluate("() => { window.__marker = 1; }")
    page.locator('#kyh-sb-refresh').click()
    page.wait_for_load_state('load'); page.wait_for_timeout(500)
    check(page.evaluate("() => window.__marker") is None, 'refresh: the page reloads')
    check((state_of(page) or {}).get('profile', {}).get('age') == 45, 'refresh: answers are still there afterwards')

    # the bar never hides the Continue button, and does not print
    page.goto(base + 'profile.html'); page.wait_for_timeout(400)
    page.evaluate("() => window.scrollTo(0, document.body.scrollHeight)"); page.wait_for_timeout(200)
    gap = page.evaluate("() => { const c = document.querySelector('#profile-form button[type=submit]').getBoundingClientRect(), b = document.getElementById('kyh-statusbar').getBoundingClientRect(); return b.top - c.bottom; }")
    check(gap >= 0, 'bar does not cover the Continue button at the end of the page', gap)
    page.emulate_media(media='print')
    check(page.evaluate("() => getComputedStyle(document.getElementById('kyh-statusbar')).display") == 'none', 'bar is hidden when printing')
    ctx.close()


def main():
    headed = '--headed' in sys.argv
    problems = []
    with serve() as base, sync_playwright() as p:
        browser = p.chromium.launch(headless=not headed)
        page = browser.new_page(viewport={'width': 1280, 'height': 900})
        watch(page, problems)
        try:
            full_flow(page, base, problems)
        except Exception as e:                       # the flow stops at its first failure; later steps depend on it
            check(False, 'full flow stopped', f'{type(e).__name__}: {str(e).splitlines()[0][:200]}  (at {page.url.split("/")[-1][:60]})')
        try:
            regressions(page, base)
        except Exception as e:
            check(False, 'regression checks stopped', f'{type(e).__name__}: {str(e).splitlines()[0][:200]}')
        try:
            save_and_open(browser, base)
        except Exception as e:
            check(False, 'save and open stopped', f'{type(e).__name__}: {str(e).splitlines()[0][:200]}')
        try:
            status_bar(browser, base)
        except Exception as e:
            check(False, 'status bar checks stopped', f'{type(e).__name__}: {str(e).splitlines()[0][:200]}')
        try:
            merged_steps(browser, base)
        except Exception as e:
            check(False, 'merged steps checks stopped', f'{type(e).__name__}: {str(e).splitlines()[0][:200]}')
        try:
            lighter_start(browser, base)
        except Exception as e:
            check(False, 'shorter start checks stopped', f'{type(e).__name__}: {str(e).splitlines()[0][:200]}')
        try:
            exercise_aka(browser, base)
        except Exception as e:
            check(False, 'exercise name checks stopped', f'{type(e).__name__}: {str(e).splitlines()[0][:200]}')
        try:
            phone_fit(browser, base)
        except Exception as e:
            check(False, 'phone fit checks stopped', f'{type(e).__name__}: {str(e).splitlines()[0][:200]}')
        try:
            honest_flow(browser, base)
        except Exception as e:
            check(False, 'honest flow checks stopped', f'{type(e).__name__}: {str(e).splitlines()[0][:200]}')
        try:
            quick_day(browser, base)
        except Exception as e:
            check(False, 'quick day checks stopped', f'{type(e).__name__}: {str(e).splitlines()[0][:200]}')
        try:
            fact_cards(browser, base)
        except Exception as e:
            check(False, 'fact card checks stopped', f'{type(e).__name__}: {str(e).splitlines()[0][:200]}')
        try:
            hidden_unit_does_not_block(browser, base)
        except Exception as e:
            check(False, 'hidden unit check stopped', f'{type(e).__name__}: {str(e).splitlines()[0][:200]}')
        browser.close()
    print('\nPage health')
    check(not problems, 'no script errors or failed local files on any page', problems[:6])
    failed = [r for r in results if not r[0]]
    print(f'\n{len(results) - len(failed)} passed, {len(failed)} failed')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()

```

---

## File: `tools\stamp.py`

```py
#!/usr/bin/env python3
"""Stamp a build id on every local asset URL and keep share/SEO tags in every page head.

Run before each deploy:  python3 tools/stamp.py [BUILD_ID]
BUILD_ID defaults to today's date plus the short git hash.
Idempotent: safe to run repeatedly.

Per page this sets the <title>, meta description, robots rule, canonical link (indexable pages),
share tags and, on the home page, structured data. It also writes sitemap.xml. The text for each
page lives in PAGES below; edit it there, not in the HTML.
When the site address changes: update BASE here, KYH_SITE_URL in shared/doctorbrief.js and the
link in kyf_teaser.html, then re-run this script.
"""
import re, sys, glob, json, subprocess, datetime, html

BASE = 'https://vividnova.com/kyh/'
OG_IMAGE = 'shared/assets/og-image.png'
DEFAULT_DESC = ("KYH (Know Your Health) helps you understand your health across Diagnostics, "
                "Daily Routine and Diet, then walk into your doctor's visit prepared.")

# Per-page search and share text. indexable=True: search engines may list it (canonical + sitemap).
# Everything else is a step in the personal flow or a redirect: followed, but not listed.
# Title up to 60 characters, description 70 to 160 (longer text is cut off in search results).
PAGES = {
    'index.html': dict(indexable=True,
        title="KYH \u2014 Know Your Health: prepare for your doctor's visit",
        desc="KYH (Know Your Health) turns your symptoms, daily routine and diet into ranked tests, exercises and questions for your doctor. Private and free."),
    'about.html': dict(indexable=True,
        title="About KYH \u2014 what it is and what it is not",
        desc="What KYH is and is not: a private self-check that helps you prepare for a doctor's visit. It gives no diagnosis and is not for special-care situations."),
    'profile.html': dict(indexable=True,
        title="Start your KYH health self-check \u2014 About you",
        desc="Start your KYH self-check: enter your age, sex, height, weight and lifestyle to get tests, exercises and diet priorities matched to you. Stays in your browser."),
    'symptoms.html': dict(indexable=False,
        title="Your symptoms \u2014 KYH",
        desc="Pick your symptoms and known conditions to match lab tests, exercises and nutrition priorities to you. Your answers stay in your browser."),
    'diagnostics.html': dict(indexable=False,
        title="Tests matched to you \u2014 KYH",
        desc="See the lab tests most relevant to your age, sex and symptoms, note when you last had each one, and take the list to your doctor."),
    'routine.html': dict(indexable=False,
        title="Your daily routine \u2014 KYH",
        desc="Describe a typical day: sleep, work and movement. KYH estimates your daily energy use, then shortlists exercises matched to you. Stays in your browser."),
    'routine-config.html': dict(indexable=False,
        title="Set up your routine \u2014 KYH",
        desc="This step has moved. Describe a typical day in KYH: sleep, work, movement and exercise, with your daily energy use estimated as you go."),
    'routine-plan.html': dict(indexable=False,
        title="Exercises matched to you \u2014 KYH",
        desc="This step has moved: your exercise shortlist now sits under your daily routine in KYH."),
    'diet.html': dict(indexable=False,
        title="Your diet: food and nutrient check \u2014 KYH",
        desc="Say how often you eat key food groups, then see your calorie, protein, fibre and water targets and the diet gaps worth raising with your doctor."),
    'diet-synthesis.html': dict(indexable=False,
        title="Your diet priorities \u2014 KYH",
        desc="This step has moved: your diet targets now appear under the diet questions in KYH."),
    'summary.html': dict(indexable=False,
        title="Your findings \u2014 KYH",
        desc="Your KYH findings on one page: test, routine and diet insights from your answers, ready to save or print. Self-reported, not a diagnosis."),
    'nextsteps.html': dict(indexable=False,
        title="Doctor Brief, AI prompts and videos \u2014 KYH",
        desc="Turn your KYH findings into a one-page Doctor Brief, ready-to-copy AI prompts and learning videos matched to your context."),
    'not-ready.html': dict(indexable=False,
        title="Not ready yet \u2014 KYH",
        desc="KYH pauses for pregnancy and other special-care situations. Your doctor is the right guide; here is what to ask and why."),
    'kyf_teaser.html': dict(indexable=False,
        title="KYH \u2014 Know Your Health: a short walkthrough",
        desc="Watch a short walkthrough of KYH, the private self-check that helps you prepare for your doctor's visit, then start your own."),
}

def build_id():
    if len(sys.argv) > 1:
        return sys.argv[1]
    try:
        h = subprocess.check_output(['git', 'rev-parse', '--short', 'HEAD'], text=True).strip()
    except Exception:
        h = 'local'
    return datetime.date.today().strftime('%Y%m%d') + '-' + h

BUILD = build_id()
# Release number people see (1.0, 1.1, ...): edit the VERSION file when you ship something worth a new number.
RELEASE = open('VERSION', encoding='utf-8').read().strip()
_sb = open('shared/statusbar.js', encoding='utf-8').read()
_sb2 = re.sub(r"var APP_VERSION = '[^']*';", "var APP_VERSION = '%s';" % RELEASE, _sb, count=1)
if _sb2 != _sb:
    open('shared/statusbar.js', 'w', encoding='utf-8').write(_sb2)
    print('release', RELEASE)
ASSET = re.compile(r'''((?:src|href)=["'])((?:shared/)[^"'#?]+\.(?:js|css|png|jpg|jpeg|svg|webp))(\?[^"'#]*)?(["'])''')

def stamp_assets(s):
    return ASSET.sub(lambda m: f'{m.group(1)}{m.group(2)}?v={BUILD}{m.group(4)}', s)

def norm_title(t, page=''):
    t = html.unescape(t).strip()
    if page == 'index.html':
        return 'KYH — Know Your Health'
    t = re.sub(r'\s*[—–-]\s*Know Your Health.*$', '', t)
    t = re.sub(r'\s*[—–-]\s*KYH.*$', '', t)      # drop existing "- KYH" suffix
    t = re.sub(r'\s+KYH$', '', t).strip()                   # "About You KYH"
    if not t or t.upper() == 'KYH':
        return 'KYH — Know Your Health'
    return f'{t} — KYH'

def page_url(page):
    return BASE + ('' if page == 'index.html' else page)

def share_block(page, title, desc):
    url = page_url(page)
    indexable = PAGES.get(page, {}).get('indexable', False)
    e = lambda x: html.escape(x, quote=True)
    robots = 'index, follow, max-image-preview:large' if indexable else 'noindex, follow'
    ld = ''
    if page == 'index.html':
        data = {"@context": "https://schema.org", "@type": "WebApplication", "name": "KYH \u2014 Know Your Health",
                "url": BASE, "description": desc, "applicationCategory": "HealthApplication",
                "operatingSystem": "Any", "inLanguage": "en", "browserRequirements": "Requires JavaScript"}
        ld = '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False).replace('</', '<\\/') + '</script>\n'
    return (
        '<!-- share:start -->\n'
        f'<meta name="robots" content="{robots}">\n'
        + (f'<link rel="canonical" href="{e(url)}">\n' if indexable else '') +
        f'<link rel="icon" href="shared/assets/kyh_logo_final.png?v={BUILD}">\n'
        '<meta name="theme-color" content="#1f7a6d">\n'
        '<meta property="og:type" content="website">\n'
        '<meta property="og:locale" content="en_IN">\n'
        '<meta property="og:site_name" content="KYH — Know Your Health">\n'
        f'<meta property="og:title" content="{e(title)}">\n'
        f'<meta property="og:description" content="{e(desc)}">\n'
        f'<meta property="og:url" content="{e(url)}">\n'
        f'<meta property="og:image" content="{BASE}{OG_IMAGE}?v={BUILD}">\n'
        '<meta property="og:image:width" content="1200">\n'
        '<meta property="og:image:height" content="630">\n'
        '<meta property="og:image:alt" content="KYH \u2014 Know Your Health">\n'
        '<meta name="twitter:card" content="summary_large_image">\n'
        + ld +
        '<!-- share:end -->'
    )

def check_text(page, title, desc):
    """Fail loudly on text that search engines would cut off or that two pages share."""
    problems = []
    if len(title) > 60: problems.append(f'title is {len(title)} characters (max 60)')
    if not 70 <= len(desc) <= 160: problems.append(f'description is {len(desc)} characters (70 to 160)')
    return [f'{page}: {x}' for x in problems]

problems, seen_titles, seen_descs = [], {}, {}
for path in sorted(glob.glob('*.html')):
    s = open(path, encoding='utf-8').read()
    orig = s
    s = re.sub(r'<!-- share:start -->.*?<!-- share:end -->\n?', '', s, flags=re.S)
    s = re.sub(r'<link rel="icon"[^>]*>\n?', '', s)
    s = re.sub(r'<meta name="robots"[^>]*>\n?', '', s)
    s = re.sub(r'<link rel="canonical"[^>]*>\n?', '', s)
    spec = PAGES.get(path)
    m = re.search(r'<title>(.*?)</title>', s, re.S)
    title = spec['title'] if spec else (norm_title(m.group(1), path) if m else 'KYH \u2014 Know Your Health')
    if m:
        s = s.replace(m.group(0), '<title>' + html.escape(title, quote=False) + '</title>', 1)
    d = re.search(r'<meta name="description" content="[^"]*">', s)
    desc = spec['desc'] if spec else (html.unescape(re.search(r'content="([^"]*)"', d.group(0)).group(1)) if d else DEFAULT_DESC)
    tag = '<meta name="description" content="' + html.escape(desc) + '">'
    s = s.replace(d.group(0), tag, 1) if d else s.replace('</title>', '</title>\n' + tag, 1)
    s = s.replace('</head>', share_block(path, title, desc) + '\n</head>', 1)
    s = stamp_assets(s)
    problems += check_text(path, title, desc)
    if title in seen_titles: problems.append(f'{path}: same title as {seen_titles[title]}')
    if desc in seen_descs: problems.append(f'{path}: same description as {seen_descs[desc]}')
    seen_titles.setdefault(title, path); seen_descs.setdefault(desc, path)
    if not spec: problems.append(f'{path}: not listed in PAGES')
    if s != orig:
        open(path, 'w', encoding='utf-8').write(s)
        print('stamped', path)

# sitemap.xml: indexable pages only, dated by the last commit that touched each page
def last_changed(page):
    try:
        d = subprocess.check_output(['git', 'log', '-1', '--format=%cs', '--', page], text=True).strip()
        return d or datetime.date.today().isoformat()
    except Exception:
        return datetime.date.today().isoformat()
urls = [p for p, v in PAGES.items() if v['indexable']]
urls.sort(key=lambda p: (p != 'index.html', p))
sitemap = ('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
           + ''.join(f'  <url><loc>{html.escape(page_url(p))}</loc><lastmod>{last_changed(p)}</lastmod></url>\n' for p in urls)
           + '</urlset>\n')
old = open('sitemap.xml', encoding='utf-8').read() if glob.glob('sitemap.xml') else ''
if sitemap != old:
    open('sitemap.xml', 'w', encoding='utf-8').write(sitemap)
    print('wrote sitemap.xml')

print('build', BUILD)
if problems:
    print('\nSEO problems:'); [print('  ' + x) for x in problems]
    sys.exit(1)

```

---

## File: `tools\video_topic_rules.js`

```js
/* Rules that map a video's title / tags to the app's own topics (the 130 symptoms in
   shared/data.symptoms.js plus the profile-derived context tags). Reviewed and edited by hand;
   `node tools/build_video_topics.js` turns them into shared/data.videotopics.js and an audit CSV.

   kw  : regex sources. A match must START at a word boundary (so stems like "diabet" work);
         add \\b at the end where a whole word is needed (e.g. "ibs\\b").
   not : if any of these match the same text, the keyword match is ignored (disambiguation).
   basis: 'text' (the words say so) or 'tradition' (yoga-pose-name knowledge; needs an expert's check).
*/
const R = {};
const add = (topic, kw, opts) => { R[topic] = Object.assign({ kw }, opts || {}); };
const alias = (topic, other) => { R[topic] = R[other]; };

/* ---- Known conditions ---- */
add('High Blood Pressure', ['high bp\\b', 'high blood pressure', 'hypertension', 'blood pressure', 'lower bp\\b', 'bp control']);
add('Low Blood Pressure', ['low blood pressure', 'hypotension', 'low bp\\b']);
add('Diabetes', ['diabet', 'prediabet', 'hba1c', 'beta-cell', 'type 2']);
add('High Cholesterol', ['cholesterol', '\\bldl\\b', 'blood lipid', 'triglycerid', '\\bstatin']);
add('Thyroid Disorder', ['thyroid', 'hashimoto', '\\btsh\\b']);
add('Vitamin D Deficiency', ['vitamin d\\b', 'vitamin-d']);
add('Iron Deficiency', ['iron deficien', 'anemi', 'anaemi', 'low iron', 'iron-rich', 'iron rich', 'haemoglobin', 'hemoglobin']);
add('B12 Deficiency', ['\\bb12\\b', 'vitamin b12']);
add('Calcium Deficiency', ['calcium']);

/* ---- Energy, sleep & mood ---- */
add('Insomnia', ['insomnia', 'sleepless', "can'?t sleep", 'trouble sleeping', '(better|good|deep|restful|quality|healthy) sleep', 'sleep (better|quality|routine|hygiene|tips|aid)', 'fall asleep', 'bedtime (routine|yoga|stretch|ritual)', 'bed ?time yoga', 'yoga nidra', 'sleep cycle', 'sleep schedule'], { not: ['sleep position', 'sleep apnea'] });
alias('Sleep', 'Insomnia');
add('Fatigue', ['fatigue', '\\btired', 'low energy', 'energy level', 'boost (your )?energy', 'energy boost', 'exhaust', 'sluggish', 'wake up fresh', 'vitality'], { not: ['recovery fatigue'] });
alias('Low Energy', 'Fatigue');
add('Restlessness', ['restless']);
add('Stress', ['stress relief', 'stress\\b', '\\bcalm\\b', 'relaxation', '\\brelax', 'cortisol', 'wind down', 'tension relief'], { not: ['stress test', 'stress fracture', 'stress incontinence'] });
add('Anxiety', ['anxiety', 'anxious', 'panic', 'vagus', 'vagal', 'nervous system', 'trauma recovery', 'voo breath']);
add('Depression', ['depress', 'low mood', 'mental health']);
add('Mood Swings', ['mood swing', 'emotional regulation', 'mood\\b']);
add('Irritability', ['irritab', 'anger']);
add('Burnout', ['burnout', 'burn out']);
add('Snoring', ['snor', 'sleep apnea', 'oropharyngeal']);

/* ---- Musculoskeletal & joints ---- */
add('Back Pain', ['back pain', 'backache', 'lower back', 'upper back', 'spine', 'spinal', 'lumbar', 'sphinx pose']);
add('Neck Pain', ['neck pain', 'neck stiff', 'stiff neck', 'neck stretch', 'cervical', 'neck movement', 'neck exercise', '\\bneck\\b']);
add('Shoulder Pain', ['shoulder pain', 'shoulder movement', 'shoulder mobility', 'rotator', 'pendulum', 'shoulder stretch', 'shoulder exercise']);
add('Knee Pain', ['knee pain', 'knee strength', 'knee movement', 'knee exercise', '\\bknees?\\b']);
add('Hip Pain', ['hip pain', 'hip mobility', 'hip stretch', 'hip exercise', 'clam ?shell', '90 ?/? ?90']);
add('Leg Pain', ['leg pain', 'calf pain', 'pair mein dard', 'pain in (the )?legs?', 'leg pain gets worse'], { not: ['leg ulcer'] });
add('Foot Pain', ['foot pain', 'heel pain', 'plantar', 'foot (stretch|exercise)', 'towel scrunch']);
add('Toe Pain', ['toe pain', 'bunion']);
add('Leg Cramps', ['leg cramp', 'night cramp', 'muscle cramp', 'charley horse']);
add('Sciatica', ['sciatic']);
add('Arthritis', ['arthritis', 'rheumat', 'osteoarth']);
add('Osteoporosis', ['osteopor', 'bone density', 'bone strength', 'strengthen bone', 'strong bones', 'bone health', 'heel drop']);
add('Carpal Tunnel', ['carpal', 'wrist']);
add('Frozen Shoulder', ['frozen shoulder', 'adhesive capsulitis']);
add('Joint Stiffness', ['joint pain', 'joint stiff', 'stiff joint', 'joint mobility', 'stiff body', 'stiffness', 'joint relief', 'body pain relief', 'trunk movement', 'knee movement', 'shoulder movement', 'neck movement'], { basis: 'text' });
add('Poor Posture', ['posture', 'postural', 'wall angel', 'chin tuck', 'scapular', 'rounded shoulder', 'tadasana'], { basis: 'text' });
add('Slouching', ['slouch', 'rounded shoulder', 'hunch']);
add('Weak Core', ['core strength', 'core stability', 'core workout', 'dead bug', '\\bplank', 'bird.?dog', 'transverse abdominis']);
add('Muscle Weakness', ['muscle weakness', 'weak muscle', 'sarcopeni', 'build muscle', 'muscle mass', 'legs? get weak', 'weak legs', 'strength training', 'strength routine', 'farmers? carry', 'resistance band', 'step-?ups?', 'wall sit']);
add('Balance Issues', ['balance', 'fall prevention', 'single leg', 'tai chi', 'one leg', 'vrikshasana', 'vrikshaasan', 'weight shift']);
add('Sports Injury', ['sports injur', 'injury prevention', 'injury rehab', '\\brehab']);
add('Sprain', ['sprain', 'ankle alphabet']);
add('Strain', ['muscle strain', 'pulled muscle', 'hamstring strain']);
add('Recovery Fatigue', ['workout recovery', 'recovery day', 'active recovery', 'foam roll']);
add('Overtraining', ['overtrain', 'over-train']);
add('Plantar Fasciitis', ['plantar fasci', 'heel pain']);

/* ---- Digestive ---- */
add('Indigestion', ['indigestion', 'digestion', 'digestive', 'dyspepsia', 'vajrasana', 'pavanamukt', 'pawanmukt']);
add('Acid Reflux', ['acid reflux', '\\bgerd\\b', 'heartburn', 'acidity']);
add('Constipation', ['constipation', 'bowel movement', 'regular bowel', 'pavanamukt', 'pawanmukt']);
add('Diarrhea', ['diarrh', 'loose motion']);
add('Bloating', ['bloat', 'flatulence', 'abdominal pain', 'pavanamukt', 'pawanmukt', 'gas relief']);
add('Irritable Bowel Syndrome', ['\\bibs\\b', 'irritable bowel']);
add('Gastritis', ['gastritis', 'stomach lining']);
add('Ulcer', ['peptic ulcer', 'stomach ulcer', 'gastric ulcer', 'duodenal ulcer', 'stomach (sore|lining)'], { not: ['leg ulcer', 'venous ulcer', 'foot ulcer', 'diabetic ulcer', 'wound'] });
add('Nausea', ['nausea', 'nauseous']);
add('Vomiting', ['vomit']);
add('Gut Health', ['gut health', '\\bgut\\b', 'microbiome', 'probiotic', 'fermented', 'digestive health']);
add('Hemorrhoids', ['hemorrhoid', 'haemorrhoid', '\\bpiles\\b']);
add('Loss of Appetite', ['appetite']);
add('Blood in Stool', ['blood in (the )?stool', 'rectal bleeding']);

/* ---- Heart & circulation ---- */
add('Heart Palpitations', ['palpitation', 'irregular heart', '\\bafib', 'arrhythmia', 'heart rate']);
add('Chest Pain', ['chest pain', 'angina', 'heart attack']);
add('Poor Circulation', ['circulation', 'blood flow', 'blocked arter', 'blocked leg', 'peripheral arter', 'peripheral vascular', '\\barteries\\b', '\\bartery\\b', '\\bdvt\\b', 'blood clot', 'vascular (health|disease|problem)', 'blood vessel', 'wound hasn']);
add('Varicose Veins', ['varicose', 'spider vein', 'venous insufficiency', 'vein (laser|treatment|doctor)', 'compression stocking']);
add('Edema', ['edema', 'oedema', 'swollen', 'swelling', 'legs? swell', 'heavy legs']);
alias('Swelling', 'Edema');
add('Fainting / Passing Out', ['faint', 'syncope', 'passing out']);

/* ---- Weight & metabolic ---- */
add('Obesity', ['obesity', 'obese']);
add('Overweight', ['overweight', 'weight gain', 'belly fat', 'fat loss', 'lose weight', 'weight loss', 'fat burn', 'flat belly', 'burn fat']);
add('Weight Loss', ['weight loss', 'lose weight', 'fat loss', 'fat burn', 'burn fat', 'belly fat', 'flat belly', 'weight management', 'healthy weight', 'body weight', 'liss', 'cardio']);
add('Underweight', ['underweight', 'gain weight', 'healthy weight gain']);
add('Sugar Cravings', ['sugar craving', 'cravings', 'sweet tooth', 'sugar addiction']);
add('Sugar', ['sugar\\b', 'sugary', 'sweetener', 'sugar alternative']);
add('Emotional Eating', ['emotional eating', 'overeating', 'binge', 'stress eating']);
add('Excessive Thirst', ['excessive thirst', '\\bthirst']);
add('Belly Fat', ['belly fat', 'flat belly', 'visceral fat', 'abdominal fat', 'tummy', '\\bwaist']);
add('Blood Sugar', ['blood sugar', 'glucose', 'glycemic', '\\bcgm\\b', 'sugar spike', 'blood-sugar']);
add('Insulin Resistance', ['insulin resist', 'insulin sensitiv', 'insulin\\b', 'beta-cell']);
add('Ultra-Processed Foods', ['ultra-?processed', '\\bupf\\b', 'processed food', 'junk food', 'packaged food']);
add('Healthy Eating', ['healthy eating', 'healthy diet', 'balanced diet', 'nutrition', 'diet plan', 'what to eat', 'superfood', 'in your diet', 'daily diet', 'recipes?', 'eating habits']);

/* ---- Hormonal & reproductive ---- */
add('PCOS', ['pcos', 'pcod', 'polycystic']);
add('Menstrual Pain', ['period pain', 'menstrual', 'period cramp', 'dysmenorr']);
add('Menopause Symptoms', ['menopaus']);
alias('Menopause', 'Menopause Symptoms');
add('Hot Flashes', ['hot flash', 'hot flush']);
add('Night Sweats', ['night sweat']);
add('Infertility', ['infertil', 'fertility', 'conceive', 'conception', 'trying to get pregnant']);
add('Pregnancy Discomfort', ['pregnan', 'prenatal', 'expecting mother']);
add('Postpartum Recovery', ['postpartum', 'post-partum', 'postnatal', 'post-natal', 'after delivery']);

/* ---- Head & neurological ---- */
add('Migraine', ['migraine']);
add('Headache', ['headache', 'head ache']);
add('Vertigo', ['vertigo', 'dizz']);
add('Memory Loss', ['memory', 'forgetful']);
add('Poor Concentration', ['concentration', 'focus\\b', 'mental clarity', 'brain exercise']);
add('Brain Fog', ['brain fog', 'mental clarity', 'brain exercise']);
add('Cognitive Decline', ['cognitive', 'dementia', 'alzheimer', 'brain health', 'brain exercise']);
add('Numbness or Tingling', ['numb', 'tingling', 'neuropath', 'nerve pain', 'pins and needles', 'nerve, artery']);

/* ---- Respiratory & allergy ---- */
add('Asthma', ['asthma']);
add('Bronchitis', ['bronchitis']);
add('Shortness of Breath', ['shortness of breath', 'breathless', 'lung capacity', 'lung health', 'pulmonary (rehab|function)', 'pursed.?lip', 'breathing (exercise|workshop)', 'better breathing', 'diaphragmatic', 'belly breathing']);
add('Allergies', ['allerg', 'hay fever']);
add('Cold', ['cold and cough', 'common cold', 'cold remed', 'cold relief', 'cough and cold', '\\bflu\\b', 'seasonal flu']);
add('Sinus Congestion', ['sinus', 'nasal congestion', 'blocked nose', 'stuffy nose']);
add('Chronic Cough', ['chronic cough', '\\bcough']);

/* ---- Skin & hair ---- */
add('Skin Acne', ['acne', 'pimple']);
add('Eczema', ['eczema']);
add('Psoriasis', ['psoria']);
add('Dry Skin', ['dry skin', 'skin glow', 'glowing skin', 'skincare', 'skin care']);
add('Hair Loss', ['hair fall', 'hair loss', 'hair growth', 'haircare', 'hair care', 'hair health']);
add('Dandruff', ['dandruff']);
add('Itching', ['\\bitch']);
add('Skin Rash', ['\\brash']);
add('Bruising Easily', ['bruis']);
add('Sweaty Hands', ['sweaty hands', 'hyperhidrosis']);

/* ---- Urinary, liver & kidney ---- */
add('Urinary Tract Infection', ['urinary tract', '\\buti\\b']);
add('Kidney Stones', ['kidney stone']);
add('Frequent Urination', ['frequent urination', 'urinary frequency', 'bladder']);
add('Liver Disorder', ['liver', 'hepat']);
add('Fatty Liver', ['fatty liver', 'nafld', 'liver fat']);
add('Gallstones', ['gallstone', 'gall bladder', 'gallbladder']);
add('Pancreatitis', ['pancrea']);

/* ---- Eyes, ears & mouth ---- */
add('Eye Strain', ['eye strain', 'eye yoga', 'eye exercise', 'screen time', 'palming', 'convergence']);
add('Eye Dryness', ['dry eye']);
add('Watery Eyes', ['watery eye']);
add('Hearing Loss', ['hearing']);
add('Dental Pain', ['dental', 'tooth', 'teeth', '\\bgum']);
add('Mouth Ulcers', ['mouth ulcer', 'canker']);
add('Jaw Pain', ['jaw', '\\btmj\\b', 'masseter']);
add('Blurry Vision', ['blurry vision', 'eyesight', 'vision problem']);
add('Ringing in Ears', ['tinnitus', 'ringing in']);

/* ---- Immune & general ---- */
add('Immune Weakness', ['immun']);
add('Frequent Infections', ['infection', 'get(ting)? sick', 'avoid getting sick']);
add('Fever', ['fever', 'dengue', 'typhoid']);
add('Inflammation', ['inflammat']);
add('Cold Intolerance', ['cold intolerance']);
add('Heat Intolerance', ['heat intolerance']);
add('Palpable Lump', ['\\blump\\b', 'nodule', '\\bcyst\\b']);

/* ---- Context-only tags the app derives from the profile ---- */
add('Beginner Workout', ['beginner', 'no equipment', 'easy workout', 'chair yoga', 'gentle', 'low impact', 'low-impact', 'zero-minute']);

/* ---- Yoga-tradition associations (pose / practice name -> usual teaching). Need an expert's check. ---- */
const T = (topic, kw) => { if (!R[topic]) add(topic, []); R[topic].tradition = (R[topic].tradition || []).concat(kw); };
T('Stress',         ['bhramari', 'nadi ?sho', 'nadisho', 'anuloma', 'sheetali', 'shav?asana', 'shawasana', 'makarasana', 'dhyan', 'meditation']);
T('Anxiety',        ['bhramari', 'nadi ?sho', 'nadisho', 'anuloma']);
T('Insomnia',       ['shav?asana', 'shawasana', 'makarasana', 'yoga nidra']);
T('Back Pain',      ['bhujang', 'shalabhasana', 'setubandh', 'ardha chakrasana', 'ustrasana', 'ushtrasana', 'trunk movement', 'uttana padasana', 'ardhahalasana']);
T('Poor Posture',   ['tadasana', 'trikon', 'ardha chakrasana']);
T('Balance Issues', ['vriksh']);
T('Indigestion',    ['vajrasana', 'vakrasana', 'ardha matsyendrasana', 'pavanamukt', 'pawanmukt']);
T('Bloating',       ['pavanamukt', 'pawanmukt']);
T('Constipation',   ['pavanamukt', 'pawanmukt', 'vakrasana', 'ardha matsyendrasana', 'padahastasana', 'padhastasana']);
T('Neck Pain',      ['neck movement']);
T('Shoulder Pain',  ['shoulder movement', 'sholder movement']);
T('Knee Pain',      ['knee movement']);
T('Joint Stiffness',['trunk movement', 'sholder movement', 'neck movement', 'knee movement']);

module.exports = R;

```

---

## File: `tools\video_topics_audit.csv`

```csv
"source","video_id","title","topic","confidence","used_in_app","evidence"
"SB","N--bMzD5czg","7 Monsoon Health Tips | Avoid Getting Sick | Saurabh Bothra","Gut Health","low","no","tag:gut health"
"SB","N--bMzD5czg","7 Monsoon Health Tips | Avoid Getting Sick | Saurabh Bothra","Healthy Eating","low","no","tag:nutrition tips"
"SB","N--bMzD5czg","7 Monsoon Health Tips | Avoid Getting Sick | Saurabh Bothra","Cold","medium","yes","tag:cold and cough / seasonal flu"
"SB","N--bMzD5czg","7 Monsoon Health Tips | Avoid Getting Sick | Saurabh Bothra","Chronic Cough","low","no","tag:cold and cough"
"SB","N--bMzD5czg","7 Monsoon Health Tips | Avoid Getting Sick | Saurabh Bothra","Hair Loss","low","no","desc:haircare"
"SB","N--bMzD5czg","7 Monsoon Health Tips | Avoid Getting Sick | Saurabh Bothra","Immune Weakness","medium","yes","tag:boost immunity / how to boost immunity / immunity booster"
"SB","N--bMzD5czg","7 Monsoon Health Tips | Avoid Getting Sick | Saurabh Bothra","Frequent Infections","high","yes","title:Avoid Getting Sick | tag:infection prevention"
"SB","1BWPer1CvEs","Best Exercises for High BP | 20-Min Daily Routine | Saurabh Bothra Yoga","High Blood Pressure","high","yes","title:High BP | tag:high blood pressure exercises / exercises for high BP / BP control | desc:high blood pressure"
"SB","1BWPer1CvEs","Best Exercises for High BP | 20-Min Daily Routine | Saurabh Bothra Yoga","Stress","low","no","tag:stress relief"
"SB","1BWPer1CvEs","Best Exercises for High BP | 20-Min Daily Routine | Saurabh Bothra Yoga","Poor Circulation","low","no","tag:blood circulation"
"SB","1BWPer1CvEs","Best Exercises for High BP | 20-Min Daily Routine | Saurabh Bothra Yoga","Shortness of Breath","low","no","tag:breathing exercises"
"SB","BkvS32T3Cd8","Hair Fall : Solutions That ACTUALLY Work | Saurabh Bothra Yoga","Healthy Eating","low","no","tag:nutrition for hair"
"SB","BkvS32T3Cd8","Hair Fall : Solutions That ACTUALLY Work | Saurabh Bothra Yoga","Hair Loss","high","yes","title:Hair Fall | tag:hair growth / hair care / hair growth tips"
"SB","7PDXAqUM8b0","Yoga Daily Workout for Flat Belly | 20-Min Routine | Saurabh Bothra Yoga","Weak Core","low","no","tag:core workout"
"SB","7PDXAqUM8b0","Yoga Daily Workout for Flat Belly | 20-Min Routine | Saurabh Bothra Yoga","Overweight","high","yes","title:Flat Belly | tag:flat belly workout / belly fat workout / lose belly fat | desc:belly fat"
"SB","7PDXAqUM8b0","Yoga Daily Workout for Flat Belly | 20-Min Routine | Saurabh Bothra Yoga","Weight Loss","high","yes","title:Flat Belly | tag:flat belly workout / belly fat workout / lose belly fat | desc:belly fat"
"SB","7PDXAqUM8b0","Yoga Daily Workout for Flat Belly | 20-Min Routine | Saurabh Bothra Yoga","Belly Fat","high","yes","title:Flat Belly | tag:flat belly workout / belly fat workout / lose belly fat | desc:belly fat"
"SB","7PDXAqUM8b0","Yoga Daily Workout for Flat Belly | 20-Min Routine | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:no equipment workout / beginner workout"
"SB","qwXzVqTQ13A","Why Do Indians Have Belly Fat? | How to Reduce It? | Saurabh Bothra","Gut Health","low","no","tag:gut health"
"SB","qwXzVqTQ13A","Why Do Indians Have Belly Fat? | How to Reduce It? | Saurabh Bothra","Obesity","medium","yes","tag:obesity"
"SB","qwXzVqTQ13A","Why Do Indians Have Belly Fat? | How to Reduce It? | Saurabh Bothra","Overweight","high","yes","title:Belly Fat | tag:belly fat / how to lose belly fat / reduce belly fat"
"SB","qwXzVqTQ13A","Why Do Indians Have Belly Fat? | How to Reduce It? | Saurabh Bothra","Weight Loss","high","yes","title:Belly Fat | tag:belly fat / how to lose belly fat / reduce belly fat"
"SB","qwXzVqTQ13A","Why Do Indians Have Belly Fat? | How to Reduce It? | Saurabh Bothra","Belly Fat","high","yes","title:Belly Fat | tag:belly fat / how to lose belly fat / reduce belly fat | desc:abdominal fat"
"SB","qwXzVqTQ13A","Why Do Indians Have Belly Fat? | How to Reduce It? | Saurabh Bothra","Insulin Resistance","low","no","tag:insulin resistance"
"SB","qwXzVqTQ13A","Why Do Indians Have Belly Fat? | How to Reduce It? | Saurabh Bothra","Healthy Eating","low","no","tag:nutrition tips"
"SB","FifcmPnXrLQ","No Time to Exercise? Try 'Zero-Minute' Fitness Routine | Saurabh Bothra Yoga","Beginner Workout","high","yes","title:Zero-Minute | tag:beginner fitness"
"SB","esEG_ih-LhE","Special Session with Dr. Kiran Bedi | Yoga, Swimming & Startup at Age 77","Poor Concentration","low","no","desc:Brain Exercise"
"SB","esEG_ih-LhE","Special Session with Dr. Kiran Bedi | Yoga, Swimming & Startup at Age 77","Brain Fog","low","no","desc:Brain Exercise"
"SB","esEG_ih-LhE","Special Session with Dr. Kiran Bedi | Yoga, Swimming & Startup at Age 77","Cognitive Decline","low","no","desc:Brain Exercise"
"SB","Lrira66QUoI","Can You Do This? | 15-Min Brain Exercises | Saurabh Bothra Yoga","Memory Loss","medium","yes","tag:memory improvement / improve memory / memory games"
"SB","Lrira66QUoI","Can You Do This? | 15-Min Brain Exercises | Saurabh Bothra Yoga","Poor Concentration","high","yes","title:Brain Exercise | tag:brain exercises / concentration exercises / focus improvement"
"SB","Lrira66QUoI","Can You Do This? | 15-Min Brain Exercises | Saurabh Bothra Yoga","Brain Fog","high","yes","title:Brain Exercise | tag:brain exercises"
"SB","Lrira66QUoI","Can You Do This? | 15-Min Brain Exercises | Saurabh Bothra Yoga","Cognitive Decline","high","yes","title:Brain Exercise | tag:brain exercises / cognitive health / brain health"
"SB","uu3qJ5OdLlA","What Happens When You Eat Dinner at 7 PM for 21 Days? | Saurabh Bothra Yoga","Insomnia","medium","yes","tag:better sleep / sleep quality"
"SB","uu3qJ5OdLlA","What Happens When You Eat Dinner at 7 PM for 21 Days? | Saurabh Bothra Yoga","Sleep","medium","yes","tag:better sleep / sleep quality"
"SB","uu3qJ5OdLlA","What Happens When You Eat Dinner at 7 PM for 21 Days? | Saurabh Bothra Yoga","Indigestion","medium","yes","tag:better digestion / digestive health"
"SB","uu3qJ5OdLlA","What Happens When You Eat Dinner at 7 PM for 21 Days? | Saurabh Bothra Yoga","Gut Health","low","no","tag:gut health / digestive health"
"SB","uu3qJ5OdLlA","What Happens When You Eat Dinner at 7 PM for 21 Days? | Saurabh Bothra Yoga","Overweight","medium","yes","tag:weight loss / fat loss / sustainable weight loss"
"SB","uu3qJ5OdLlA","What Happens When You Eat Dinner at 7 PM for 21 Days? | Saurabh Bothra Yoga","Weight Loss","medium","yes","tag:weight loss / fat loss / sustainable weight loss"
"SB","uu3qJ5OdLlA","What Happens When You Eat Dinner at 7 PM for 21 Days? | Saurabh Bothra Yoga","Healthy Eating","low","no","tag:nutrition tips"
"SB","ReNrWy7gq-Q","Before You Go to Char Dham Yatra, Try This | 10-min Trek Exercises | Saurabh Bothra Yoga","Weight Loss","low","no","tag:cardio workout"
"SB","ReNrWy7gq-Q","Before You Go to Char Dham Yatra, Try This | 10-min Trek Exercises | Saurabh Bothra Yoga","Shortness of Breath","low","no","tag:breathing exercises"
"SB","eOaac6A7RiQ","Water Bottle Workout for Beginners | Full Body Fat Burn at Home | No Equipment | Saurabh Bothra Yoga","Muscle Weakness","low","no","tag:beginner strength training"
"SB","eOaac6A7RiQ","Water Bottle Workout for Beginners | Full Body Fat Burn at Home | No Equipment | Saurabh Bothra Yoga","Overweight","high","yes","title:Fat Burn | tag:weight loss workout / full body fat burn"
"SB","eOaac6A7RiQ","Water Bottle Workout for Beginners | Full Body Fat Burn at Home | No Equipment | Saurabh Bothra Yoga","Weight Loss","high","yes","title:Fat Burn | tag:weight loss workout / full body fat burn"
"SB","eOaac6A7RiQ","Water Bottle Workout for Beginners | Full Body Fat Burn at Home | No Equipment | Saurabh Bothra Yoga","Healthy Eating","low","no","desc:recipes"
"SB","eOaac6A7RiQ","Water Bottle Workout for Beginners | Full Body Fat Burn at Home | No Equipment | Saurabh Bothra Yoga","Beginner Workout","high","yes","title:Beginner | tag:no equipment workout / beginner workout / fitness for beginners | desc:easy workout"
"SB","3LSkIo_kXtM","4 Desi Drinks You Need to Try This Summer | Quick & Easy Recipes | Saurabh Bothra Yoga","Indigestion","low","no","tag:digestive summer drink"
"SB","3LSkIo_kXtM","4 Desi Drinks You Need to Try This Summer | Quick & Easy Recipes | Saurabh Bothra Yoga","Gut Health","low","no","tag:probiotic summer drink"
"SB","3LSkIo_kXtM","4 Desi Drinks You Need to Try This Summer | Quick & Easy Recipes | Saurabh Bothra Yoga","Healthy Eating","high","yes","title:Recipes | tag:chaas recipe / nimbu pani recipe / shikanji recipe"
"SB","jzyd0hfSs40","Yoga for MOTHERS with Shubhangi Gokhale | Joint Pain Relief | Saurabh Bothra Yoga","Joint Stiffness","high","yes","title:Joint Pain"
"SB","c-CW45ulPvg","Body Pain Relief Yoga | 15 Min Daily Routine for Full Body | Saurabh Bothra Yoga","Stress","low","no","tag:stress relief"
"SB","c-CW45ulPvg","Body Pain Relief Yoga | 15 Min Daily Routine for Full Body | Saurabh Bothra Yoga","Back Pain","medium","yes","tag:back pain relief"
"SB","c-CW45ulPvg","Body Pain Relief Yoga | 15 Min Daily Routine for Full Body | Saurabh Bothra Yoga","Neck Pain","medium","yes","tag:neck pain relief"
"SB","c-CW45ulPvg","Body Pain Relief Yoga | 15 Min Daily Routine for Full Body | Saurabh Bothra Yoga","Shoulder Pain","medium","yes","tag:shoulder pain"
"SB","c-CW45ulPvg","Body Pain Relief Yoga | 15 Min Daily Routine for Full Body | Saurabh Bothra Yoga","Knee Pain","low","no","desc:knee strength"
"SB","c-CW45ulPvg","Body Pain Relief Yoga | 15 Min Daily Routine for Full Body | Saurabh Bothra Yoga","Hip Pain","medium","yes","tag:hip pain relief"
"SB","c-CW45ulPvg","Body Pain Relief Yoga | 15 Min Daily Routine for Full Body | Saurabh Bothra Yoga","Joint Stiffness","high","yes","title:Body Pain Relief | tag:body pain relief / joint pain relief | desc:Body Pain Relief"
"SB","c-CW45ulPvg","Body Pain Relief Yoga | 15 Min Daily Routine for Full Body | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:beginner yoga"
"SB","YDjQxCDbF78","15-Minute Yoga for KNEE PAIN Relief & Strengthening | Follow Along | Saurabh Bothra Yoga","Fatigue","low","no","desc:tired"
"SB","YDjQxCDbF78","15-Minute Yoga for KNEE PAIN Relief & Strengthening | Follow Along | Saurabh Bothra Yoga","Low Energy","low","no","desc:tired"
"SB","YDjQxCDbF78","15-Minute Yoga for KNEE PAIN Relief & Strengthening | Follow Along | Saurabh Bothra Yoga","Knee Pain","high","yes","title:KNEE PAIN | tag:knee pain relief / knee strengthening exercises / yoga for knee pain | desc:knees"
"SB","YDjQxCDbF78","15-Minute Yoga for KNEE PAIN Relief & Strengthening | Follow Along | Saurabh Bothra Yoga","Joint Stiffness","low","no","tag:yoga for joint pain"
"SB","YDjQxCDbF78","15-Minute Yoga for KNEE PAIN Relief & Strengthening | Follow Along | Saurabh Bothra Yoga","Sugar","low","no","desc:Sugar"
"SB","YDjQxCDbF78","15-Minute Yoga for KNEE PAIN Relief & Strengthening | Follow Along | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:beginner yoga"
"SB","TZx-MlXx_HQ","Healthy SUGAR ALTERNATIVE for DAILY Life | Saurabh Bothra Yoga","Diabetes","low","no","tag:diabetes diet tips"
"SB","TZx-MlXx_HQ","Healthy SUGAR ALTERNATIVE for DAILY Life | Saurabh Bothra Yoga","Sugar Cravings","medium","yes","tag:sugar cravings"
"SB","TZx-MlXx_HQ","Healthy SUGAR ALTERNATIVE for DAILY Life | Saurabh Bothra Yoga","Sugar","high","yes","title:SUGAR | tag:sugar alternatives / sugar / natural sweetener | desc:Sugar"
"SB","TZx-MlXx_HQ","Healthy SUGAR ALTERNATIVE for DAILY Life | Saurabh Bothra Yoga","Healthy Eating","low","no","tag:healthy eating habits"
"SB","TZx-MlXx_HQ","Healthy SUGAR ALTERNATIVE for DAILY Life | Saurabh Bothra Yoga","Hair Loss","low","no","desc:hair fall"
"SB","tNAh3HukDR8","Do THIS to Stop HAIR FALL Naturally | Saurabh Bothra Yoga","Hair Loss","high","yes","title:HAIR FALL | tag:hair fall / hair loss / hair care | desc:Hair fall"
"SB","_PkZLNKXTCk","BENEFITS of using RAGI in Your DAILY Diet (Easy Recipes) | Saurabh Bothra Yoga","Diabetes","low","no","tag:ragi for diabetes"
"SB","_PkZLNKXTCk","BENEFITS of using RAGI in Your DAILY Diet (Easy Recipes) | Saurabh Bothra Yoga","Calcium Deficiency","low","no","tag:calcium rich foods"
"SB","_PkZLNKXTCk","BENEFITS of using RAGI in Your DAILY Diet (Easy Recipes) | Saurabh Bothra Yoga","Overweight","low","no","tag:ragi for weight loss"
"SB","_PkZLNKXTCk","BENEFITS of using RAGI in Your DAILY Diet (Easy Recipes) | Saurabh Bothra Yoga","Weight Loss","low","no","tag:ragi for weight loss"
"SB","_PkZLNKXTCk","BENEFITS of using RAGI in Your DAILY Diet (Easy Recipes) | Saurabh Bothra Yoga","Healthy Eating","high","yes","title:DAILY Diet | tag:superfood / ragi recipes / millet recipes | desc:superfood"
"SB","_HF4pRjQNEE","How to REVERSE FATTY LIVER Naturally | Saurabh Bothra Yoga","Liver Disorder","high","yes","title:LIVER | tag:fatty liver / fatty liver symptoms / liver health | desc:liver"
"SB","_HF4pRjQNEE","How to REVERSE FATTY LIVER Naturally | Saurabh Bothra Yoga","Fatty Liver","high","yes","title:FATTY LIVER | tag:fatty liver / fatty liver symptoms / fatty liver treatment | desc:Fatty liver"
"SB","1LW0a3oTn3w","15-Min Travel Yoga for Stiff Body After Long Sitting | Saurabh Bothra Yoga","Fatigue","medium","yes","tag:travel fatigue workout"
"SB","1LW0a3oTn3w","15-Min Travel Yoga for Stiff Body After Long Sitting | Saurabh Bothra Yoga","Low Energy","low","no","tag:travel fatigue workout"
"SB","1LW0a3oTn3w","15-Min Travel Yoga for Stiff Body After Long Sitting | Saurabh Bothra Yoga","Stress","low","no","desc:stress relief"
"SB","1LW0a3oTn3w","15-Min Travel Yoga for Stiff Body After Long Sitting | Saurabh Bothra Yoga","Joint Stiffness","high","yes","title:Stiff Body | tag:yoga for stiffness"
"SB","1LW0a3oTn3w","15-Min Travel Yoga for Stiff Body After Long Sitting | Saurabh Bothra Yoga","Poor Circulation","low","no","tag:blood circulation exercises"
"SB","1LW0a3oTn3w","15-Min Travel Yoga for Stiff Body After Long Sitting | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:beginner yoga routine"
"SB","9nX8zLREu1c","DAILY 15-Minute Chair Yoga for STRESS RELIEF | Saurabh Bothra Yoga","Stress","high","yes","title:STRESS RELIEF | tag:stress relief yoga / stress relief exercises / relaxation yoga | desc:stress"
"SB","9nX8zLREu1c","DAILY 15-Minute Chair Yoga for STRESS RELIEF | Saurabh Bothra Yoga","Beginner Workout","high","yes","title:Chair Yoga | tag:chair yoga / yoga for beginners / gentle yoga | desc:chair yoga"
"SB","3WVQ3Hsb4Ho","10 Min YOGA ROUTINE to Feel Light & Fresh | Saurabh Bothra Yoga","Back Pain","low","no","desc:back pain"
"SB","3WVQ3Hsb4Ho","10 Min YOGA ROUTINE to Feel Light & Fresh | Saurabh Bothra Yoga","Joint Stiffness","medium","yes","tag:stiffness relief / body stiffness / back stiffness"
"SB","3WVQ3Hsb4Ho","10 Min YOGA ROUTINE to Feel Light & Fresh | Saurabh Bothra Yoga","Beginner Workout","medium","yes","tag:chair yoga / chair yoga for beginners / yoga for beginners | desc:chair yoga"
"SB","rdYEpnSXUYU","END your BACK PAIN with this 10-Minute CHAIR YOGA Routine  | Saurabh Bothra Yoga","Back Pain","high","yes","title:BACK PAIN | tag:back pain / upper back pain / back pain relief | desc:Back pain"
"SB","rdYEpnSXUYU","END your BACK PAIN with this 10-Minute CHAIR YOGA Routine  | Saurabh Bothra Yoga","Neck Pain","low","no","desc:Neck Pain"
"SB","rdYEpnSXUYU","END your BACK PAIN with this 10-Minute CHAIR YOGA Routine  | Saurabh Bothra Yoga","Poor Posture","medium","yes","tag:posture correction / posture correction exercises | desc:posture"
"SB","rdYEpnSXUYU","END your BACK PAIN with this 10-Minute CHAIR YOGA Routine  | Saurabh Bothra Yoga","Beginner Workout","high","yes","title:CHAIR YOGA | tag:chair yoga | desc:Chair yoga"
"SB","AxrsL4_obz0","Daily 10-Minute CHAIR YOGA to Ease NECK Stiffness at HOME | Saurabh Bothra Yoga","Back Pain","low","no","tag:upper back and neck pain"
"SB","AxrsL4_obz0","Daily 10-Minute CHAIR YOGA to Ease NECK Stiffness at HOME | Saurabh Bothra Yoga","Neck Pain","high","yes","title:NECK Stiff | tag:neck pain / neck exercises / stiff neck | desc:Neck pain"
"SB","AxrsL4_obz0","Daily 10-Minute CHAIR YOGA to Ease NECK Stiffness at HOME | Saurabh Bothra Yoga","Knee Pain","low","no","desc:knee strength"
"SB","AxrsL4_obz0","Daily 10-Minute CHAIR YOGA to Ease NECK Stiffness at HOME | Saurabh Bothra Yoga","Joint Stiffness","high","yes","title:Stiffness | tag:neck stiffness exercises | desc:stiffness"
"SB","AxrsL4_obz0","Daily 10-Minute CHAIR YOGA to Ease NECK Stiffness at HOME | Saurabh Bothra Yoga","Poor Posture","low","no","tag:posture correction exercises"
"SB","AxrsL4_obz0","Daily 10-Minute CHAIR YOGA to Ease NECK Stiffness at HOME | Saurabh Bothra Yoga","Beginner Workout","high","yes","title:CHAIR YOGA | tag:chair yoga"
"SB","Pg0wdRpDUqU","10 Minute GENTLE KNEE Strengthening Routine | Saurabh Bothra Yoga","Knee Pain","high","yes","title:KNEE Strength | tag:knee pain / knee exercises / knee strengthening | desc:Knee pain"
"SB","Pg0wdRpDUqU","10 Minute GENTLE KNEE Strengthening Routine | Saurabh Bothra Yoga","Beginner Workout","high","yes","title:GENTLE | tag:gentle knee workout / beginner knee exercises | desc:Chair Yoga"
"SB","dR5xDZ69HBY","Eat THIS Fruit Daily for Strong IMMUNITY | Saurabh Bothra Yoga","Knee Pain","low","no","desc:knee strength"
"SB","dR5xDZ69HBY","Eat THIS Fruit Daily for Strong IMMUNITY | Saurabh Bothra Yoga","Indigestion","low","no","tag:amla for digestion"
"SB","dR5xDZ69HBY","Eat THIS Fruit Daily for Strong IMMUNITY | Saurabh Bothra Yoga","Healthy Eating","medium","yes","tag:amla superfood / amla recipe / ayurvedic superfoods"
"SB","dR5xDZ69HBY","Eat THIS Fruit Daily for Strong IMMUNITY | Saurabh Bothra Yoga","Immune Weakness","high","yes","title:IMMUN | tag:amla for immunity / immunity boosting foods / natural immunity booster"
"SB","uQj-BdC2wWE","20 MIN KNEE Strengthening Exercises for PAIN Relief | Saurabh Bothra Yoga","Knee Pain","high","yes","title:KNEE Strength | tag:knee pain / knee pain exercises / knee strengthening exercises | desc:Knee pain"
"SB","uQj-BdC2wWE","20 MIN KNEE Strengthening Exercises for PAIN Relief | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:chair yoga / gentle knee exercises"
"SB","zybCN_7kKLI","Easy TABATA Workout for FAT BURN with No Equipment | Saurabh Bothra Yoga","Knee Pain","low","no","desc:knee"
"SB","zybCN_7kKLI","Easy TABATA Workout for FAT BURN with No Equipment | Saurabh Bothra Yoga","Overweight","high","yes","title:FAT BURN | tag:fat burn / fat burn workout at home / home workout for fat burn"
"SB","zybCN_7kKLI","Easy TABATA Workout for FAT BURN with No Equipment | Saurabh Bothra Yoga","Weight Loss","high","yes","title:FAT BURN | tag:fat burn / fat burn workout at home / home workout for fat burn"
"SB","zybCN_7kKLI","Easy TABATA Workout for FAT BURN with No Equipment | Saurabh Bothra Yoga","Dry Skin","low","no","desc:Skincare"
"SB","zybCN_7kKLI","Easy TABATA Workout for FAT BURN with No Equipment | Saurabh Bothra Yoga","Beginner Workout","high","yes","title:No Equipment | tag:beginner tabata workout / low impact tabata / tabata for beginners"
"SB","LkIt0erSZSI","Reduce KNEE PAIN with These Simple Daily Exercises | Saurabh Bothra Yoga","Knee Pain","high","yes","title:KNEE PAIN | tag:knee pain / knee pain exercises / knee strengthening exercises | desc:knee pain"
"SB","LkIt0erSZSI","Reduce KNEE PAIN with These Simple Daily Exercises | Saurabh Bothra Yoga","Joint Stiffness","low","no","desc:stiffness"
"SB","LkIt0erSZSI","Reduce KNEE PAIN with These Simple Daily Exercises | Saurabh Bothra Yoga","Dry Skin","low","no","desc:skincare"
"SB","LkIt0erSZSI","Reduce KNEE PAIN with These Simple Daily Exercises | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:chair yoga / gentle knee exercises"
"SB","UyzNPDni_CM","How to Get Natural SKIN GLOW | Saurabh Bothra Yoga","Overweight","low","no","desc:fat loss"
"SB","UyzNPDni_CM","How to Get Natural SKIN GLOW | Saurabh Bothra Yoga","Weight Loss","low","no","desc:fat loss"
"SB","UyzNPDni_CM","How to Get Natural SKIN GLOW | Saurabh Bothra Yoga","Dry Skin","high","yes","title:SKIN GLOW | tag:skincare / winter skin care / dry skin | desc:dry skin"
"SB","OkzRM_esTTI","Full Body TABATA Workout for FAT LOSS | Saurabh Bothra Yoga","Back Pain","low","no","desc:Back Pain"
"SB","OkzRM_esTTI","Full Body TABATA Workout for FAT LOSS | Saurabh Bothra Yoga","Overweight","high","yes","title:FAT LOSS | tag:fat burning workout / fat loss home workout / fat loss workout at home"
"SB","OkzRM_esTTI","Full Body TABATA Workout for FAT LOSS | Saurabh Bothra Yoga","Weight Loss","high","yes","title:FAT LOSS | tag:fat burning workout / fat loss home workout / fat loss workout at home"
"SB","OkzRM_esTTI","Full Body TABATA Workout for FAT LOSS | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:beginner tabata workout / no equipment workout"
"SB","ew3YHoN1Igg","10 Minute YOGA for BACK PAIN Relief | Saurabh Bothra Yoga","Back Pain","high","yes","title:BACK PAIN | tag:back pain / back pain relief / yoga for back pain | desc:back pain"
"SB","ew3YHoN1Igg","10 Minute YOGA for BACK PAIN Relief | Saurabh Bothra Yoga","Joint Stiffness","low","no","desc:stiffness"
"SB","ew3YHoN1Igg","10 Minute YOGA for BACK PAIN Relief | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:beginner yoga back pain / gentle yoga for back pain"
"SB","PVF5huR9lQg","Day 5 | Better Breathing in 5 Days - A Guided Breathing Workshop | Saurabh Bothra Yoga","Stress","medium","yes","tag:stress management breathing / pranayama for stress / breathing exercises for calm"
"SB","PVF5huR9lQg","Day 5 | Better Breathing in 5 Days - A Guided Breathing Workshop | Saurabh Bothra Yoga","Anxiety","medium","yes","tag:anxiety relief breathing"
"SB","PVF5huR9lQg","Day 5 | Better Breathing in 5 Days - A Guided Breathing Workshop | Saurabh Bothra Yoga","Depression","low","no","tag:breathing for mental health"
"SB","PVF5huR9lQg","Day 5 | Better Breathing in 5 Days - A Guided Breathing Workshop | Saurabh Bothra Yoga","Shortness of Breath","high","yes","title:Better Breathing | tag:better breathing routine / deep breathing exercises / breathing exercises for calm | desc:Better Breathing"
"SB","A-F1p9qLGoU","Day 4 | 5-Day Breathing Workshop for Stress Relief & Calm | Saurabh Bothra Yoga","Stress","high","yes","title:Stress Relief | tag:stress relief breathing"
"SB","A-F1p9qLGoU","Day 4 | 5-Day Breathing Workshop for Stress Relief & Calm | Saurabh Bothra Yoga","Anxiety","medium","yes","tag:breathing for anxiety"
"SB","A-F1p9qLGoU","Day 4 | 5-Day Breathing Workshop for Stress Relief & Calm | Saurabh Bothra Yoga","Shortness of Breath","high","yes","title:Breathing Workshop | tag:breathing exercises / lung capacity breathing | desc:Better Breathing"
"SB","EDakVwOUS0Q","Day 3 | Better Breathing in 5 Days - A Guided Breathing Workshop | Saurabh Bothra Yoga","Shortness of Breath","high","yes","title:Better Breathing | desc:Better Breathing"
"SB","Qw7xMUTwQOg","Day 2 | Better Breathing in 5 Days - A Guided Breathing Workshop | Saurabh Bothra Yoga","Stress","low","no","tag:stress relief breathing | desc:calm"
"SB","Qw7xMUTwQOg","Day 2 | Better Breathing in 5 Days - A Guided Breathing Workshop | Saurabh Bothra Yoga","Anxiety","medium","yes","tag:breathing techniques for anxiety / nervous system regulation"
"SB","Qw7xMUTwQOg","Day 2 | Better Breathing in 5 Days - A Guided Breathing Workshop | Saurabh Bothra Yoga","Depression","low","no","tag:yoga for mental health"
"SB","Qw7xMUTwQOg","Day 2 | Better Breathing in 5 Days - A Guided Breathing Workshop | Saurabh Bothra Yoga","Balance Issues","low","no","tag:breathing for balance | desc:balance"
"SB","Qw7xMUTwQOg","Day 2 | Better Breathing in 5 Days - A Guided Breathing Workshop | Saurabh Bothra Yoga","Shortness of Breath","high","yes","title:Better Breathing | tag:breathing exercises / deep breathing exercises / yoga breathing exercises | desc:Better Breathing"
"SB","Qw7xMUTwQOg","Day 2 | Better Breathing in 5 Days - A Guided Breathing Workshop | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:pranayama for beginners / beginner pranayama"
"SB","0dj4IsZih6s","Day 1 | 5-Day Breathing Workshop for Stress Relief & Calm | Saurabh Bothra Yoga","Stress","high","yes","title:Stress Relief"
"SB","0dj4IsZih6s","Day 1 | 5-Day Breathing Workshop for Stress Relief & Calm | Saurabh Bothra Yoga","Shortness of Breath","high","yes","title:Breathing Workshop"
"SB","CPF1nTrrQSg","Activate Your Second Heart: Daily Calf Stretch & Strength Routine | Saurabh Bothra Yoga","Knee Pain","medium","yes","tag:knee mobility / knee pain relief workout | desc:knees"
"SB","CPF1nTrrQSg","Activate Your Second Heart: Daily Calf Stretch & Strength Routine | Saurabh Bothra Yoga","Leg Pain","low","no","tag:calf pain relief"
"SB","CPF1nTrrQSg","Activate Your Second Heart: Daily Calf Stretch & Strength Routine | Saurabh Bothra Yoga","Muscle Weakness","high","yes","title:Strength Routine"
"SB","F_hwH4js9ak","5 Tips to Stop Damaging Your Knees | Saurabh Bothra Yoga","Knee Pain","high","yes","title:Knees | tag:knee pain / knee pain exercises / knee stiffness | desc:knee pain"
"SB","F_hwH4js9ak","5 Tips to Stop Damaging Your Knees | Saurabh Bothra Yoga","Arthritis","medium","yes","tag:arthritis knee pain"
"SB","F_hwH4js9ak","5 Tips to Stop Damaging Your Knees | Saurabh Bothra Yoga","Joint Stiffness","medium","yes","tag:joint pain / knee stiffness | desc:joint pain"
"SB","F_hwH4js9ak","5 Tips to Stop Damaging Your Knees | Saurabh Bothra Yoga","Poor Posture","low","no","tag:bad posture knee pain"
"SB","t-cRHq7wfdM","10 Minute STRETCH Routine You NEED To Do DAILY! | Saurabh Bothra Yoga","Joint Stiffness","low","no","tag:yoga for stiff body"
"SB","t-cRHq7wfdM","10 Minute STRETCH Routine You NEED To Do DAILY! | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:yoga for beginners / gentle stretching"
"SB","RWlso2ZBIog","Heal Knee Pain Naturally with These Foods | Saurabh Bothra Yoga","Stress","low","no","desc:Stress"
"SB","RWlso2ZBIog","Heal Knee Pain Naturally with These Foods | Saurabh Bothra Yoga","Anxiety","low","no","desc:Anxiety"
"SB","RWlso2ZBIog","Heal Knee Pain Naturally with These Foods | Saurabh Bothra Yoga","Knee Pain","high","yes","title:Knee Pain | tag:knee pain / knee pain cure / foods for knee pain | desc:knee pain"
"SB","RWlso2ZBIog","Heal Knee Pain Naturally with These Foods | Saurabh Bothra Yoga","Joint Stiffness","medium","yes","tag:joint mobility / natural joint pain relief / joint stiffness relief"
"SB","RWlso2ZBIog","Heal Knee Pain Naturally with These Foods | Saurabh Bothra Yoga","Inflammation","medium","yes","tag:anti inflammatory foods / anti inflammatory diet"
"SB","AzfLp4G1KU4","Daily Pranayama for Stress & Anxiety Relief | Saurabh Bothra Yoga","Stress","high","yes","title:Stress | tag:stress relief / relaxation techniques / how to calm your mind"
"SB","AzfLp4G1KU4","Daily Pranayama for Stress & Anxiety Relief | Saurabh Bothra Yoga","Anxiety","high","yes","title:Anxiety | tag:anxiety relief / yoga for anxiety"
"SB","AzfLp4G1KU4","Daily Pranayama for Stress & Anxiety Relief | Saurabh Bothra Yoga","Depression","low","no","tag:mental health"
"SB","AzfLp4G1KU4","Daily Pranayama for Stress & Anxiety Relief | Saurabh Bothra Yoga","Knee Pain","low","no","desc:knees"
"SB","AzfLp4G1KU4","Daily Pranayama for Stress & Anxiety Relief | Saurabh Bothra Yoga","Poor Concentration","low","no","tag:breathing for focus"
"SB","AzfLp4G1KU4","Daily Pranayama for Stress & Anxiety Relief | Saurabh Bothra Yoga","Shortness of Breath","low","no","tag:breathing exercises"
"SB","AzfLp4G1KU4","Daily Pranayama for Stress & Anxiety Relief | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:simple pranayama for beginners"
"SB","LaTigHPFvvc","Best Bed Exercises for Strong, Pain-Free Knees | Saurabh Bothra Yoga","Knee Pain","high","yes","title:Knees | tag:knee strengthening workout / knee exercises / pain free knees | desc:knee"
"SB","LaTigHPFvvc","Best Bed Exercises for Strong, Pain-Free Knees | Saurabh Bothra Yoga","Gut Health","low","no","desc:fermented"
"SB","LaTigHPFvvc","Best Bed Exercises for Strong, Pain-Free Knees | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:exercises for beginners"
"SB","fK3SY9swMvE","EAT these 8 Fermented Foods for BETTER Digestion | Saurabh Bothra Yoga","Indigestion","high","yes","title:Digestion | tag:foods for digestion / indian superfoods for digestion / best probiotics for digestion | desc:digestion"
"SB","fK3SY9swMvE","EAT these 8 Fermented Foods for BETTER Digestion | Saurabh Bothra Yoga","Gut Health","high","yes","title:Fermented | tag:fermented foods / gut health / probiotics"
"SB","fK3SY9swMvE","EAT these 8 Fermented Foods for BETTER Digestion | Saurabh Bothra Yoga","Healthy Eating","low","no","tag:indian superfoods for digestion / fermented recipes"
"SB","fK3SY9swMvE","EAT these 8 Fermented Foods for BETTER Digestion | Saurabh Bothra Yoga","Beginner Workout","low","no","desc:beginner"
"SB","O2EY79Ys_qg","Full Body Yoga in 15 Minutes for Busy Mornings | Saurabh Bothra Yoga","Beginner Workout","medium","yes","tag:beginner yoga / morning yoga for beginners / surya namaskar for beginners"
"SB","EDx-1IjT1_0","3 Powerful Home Remedies for Acidity, Gas & Gut Problems | Saurabh Bothra Yoga","Indigestion","medium","yes","tag:digestion / home remedies for digestion / digestion ka ilaj"
"SB","EDx-1IjT1_0","3 Powerful Home Remedies for Acidity, Gas & Gut Problems | Saurabh Bothra Yoga","Acid Reflux","high","yes","title:Acidity | tag:acid reflux / acidity / acidity solution at home"
"SB","EDx-1IjT1_0","3 Powerful Home Remedies for Acidity, Gas & Gut Problems | Saurabh Bothra Yoga","Constipation","medium","yes","tag:constipation / natural remedies for constipation"
"SB","EDx-1IjT1_0","3 Powerful Home Remedies for Acidity, Gas & Gut Problems | Saurabh Bothra Yoga","Bloating","medium","yes","tag:bloating / gas and bloating relief / gas relief tips"
"SB","EDx-1IjT1_0","3 Powerful Home Remedies for Acidity, Gas & Gut Problems | Saurabh Bothra Yoga","Gastritis","medium","yes","tag:gastritis"
"SB","EDx-1IjT1_0","3 Powerful Home Remedies for Acidity, Gas & Gut Problems | Saurabh Bothra Yoga","Gut Health","high","yes","title:Gut | tag:gut health / how to fix gut health"
"SB","EDx-1IjT1_0","3 Powerful Home Remedies for Acidity, Gas & Gut Problems | Saurabh Bothra Yoga","Immune Weakness","low","no","desc:Immun"
"SB","YQn2pkj9v3I","15 Min Daily Pranayama for Better Immunity | Saurabh Bothra Yoga","Stress","medium","yes","tag:stress relief / calm your mind / relax in 5 minutes"
"SB","YQn2pkj9v3I","15 Min Daily Pranayama for Better Immunity | Saurabh Bothra Yoga","Anxiety","medium","yes","tag:reduce anxiety naturally"
"SB","YQn2pkj9v3I","15 Min Daily Pranayama for Better Immunity | Saurabh Bothra Yoga","Back Pain","low","no","desc:Back pain"
"SB","YQn2pkj9v3I","15 Min Daily Pranayama for Better Immunity | Saurabh Bothra Yoga","Poor Posture","low","no","desc:posture"
"SB","YQn2pkj9v3I","15 Min Daily Pranayama for Better Immunity | Saurabh Bothra Yoga","Shortness of Breath","low","no","tag:breathing exercises"
"SB","YQn2pkj9v3I","15 Min Daily Pranayama for Better Immunity | Saurabh Bothra Yoga","Immune Weakness","high","yes","title:Immun"
"SB","YQn2pkj9v3I","15 Min Daily Pranayama for Better Immunity | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:pranayama for beginners"
"SB","E7bC9Sxj2nw","15-Minute Yoga for Posture Correction & Back Pain Relief | Saurabh Bothra Yoga","Back Pain","high","yes","title:Back Pain | tag:improve spine alignment"
"SB","E7bC9Sxj2nw","15-Minute Yoga for Posture Correction & Back Pain Relief | Saurabh Bothra Yoga","Poor Posture","high","yes","title:Posture | tag:posture correction / fix your posture / better posture | desc:posture"
"SB","E7bC9Sxj2nw","15-Minute Yoga for Posture Correction & Back Pain Relief | Saurabh Bothra Yoga","Healthy Eating","low","no","desc:superfood"
"SB","aogoflM_F14","9 Superfoods That EVERY Woman NEEDS in Her Diet | Saurabh Bothra Yoga","Osteoporosis","medium","yes","tag:bone strength / bone density / what to eat for strong bones"
"SB","aogoflM_F14","9 Superfoods That EVERY Woman NEEDS in Her Diet | Saurabh Bothra Yoga","Balance Issues","medium","yes","tag:seeds for hormonal balance / natural ways to balance hormones"
"SB","aogoflM_F14","9 Superfoods That EVERY Woman NEEDS in Her Diet | Saurabh Bothra Yoga","Gut Health","low","no","tag:curd for gut health"
"SB","aogoflM_F14","9 Superfoods That EVERY Woman NEEDS in Her Diet | Saurabh Bothra Yoga","Healthy Eating","high","yes","title:Superfood | tag:superfoods for women / what to eat for strong bones / Indian superfoods"
"SB","aogoflM_F14","9 Superfoods That EVERY Woman NEEDS in Her Diet | Saurabh Bothra Yoga","Menopause Symptoms","low","no","tag:menopause diet"
"SB","aogoflM_F14","9 Superfoods That EVERY Woman NEEDS in Her Diet | Saurabh Bothra Yoga","Menopause","medium","yes","tag:menopause diet"
"SB","aogoflM_F14","9 Superfoods That EVERY Woman NEEDS in Her Diet | Saurabh Bothra Yoga","Inflammation","low","no","tag:anti-inflammatory foods"
"SB","WKobQhq6lFk","Easy 15-min workout to Reduce Belly Fat | Saurabh Bothra Yoga","Weak Core","medium","yes","tag:core workout / daily core workout | desc:core workout"
"SB","WKobQhq6lFk","Easy 15-min workout to Reduce Belly Fat | Saurabh Bothra Yoga","Overweight","high","yes","title:Belly Fat | tag:belly fat / weight loss / how to lose belly fat"
"SB","WKobQhq6lFk","Easy 15-min workout to Reduce Belly Fat | Saurabh Bothra Yoga","Weight Loss","high","yes","title:Belly Fat | tag:belly fat / weight loss / how to lose belly fat"
"SB","WKobQhq6lFk","Easy 15-min workout to Reduce Belly Fat | Saurabh Bothra Yoga","Belly Fat","high","yes","title:Belly Fat | tag:belly fat / how to lose belly fat / best exercises to reduce belly fat"
"SB","WKobQhq6lFk","Easy 15-min workout to Reduce Belly Fat | Saurabh Bothra Yoga","Beginner Workout","medium","yes","tag:beginner home workout / no equipment workout / fitness for beginners"
"SB","UFNw116cpfk","Simple Exercises for Parents to Stay Active | Beginner Workout for Seniors | Saurabh Bothra Yoga","Knee Pain","low","no","desc:Knee Pain"
"SB","UFNw116cpfk","Simple Exercises for Parents to Stay Active | Beginner Workout for Seniors | Saurabh Bothra Yoga","Beginner Workout","high","yes","title:Beginner | tag:easy workouts for seniors"
"SB","QFFvEPVesv0","Daily 15-Min Chair Exercise for Knee Pain Relief | Workout at Home | Saurabh Bothra Yoga","Knee Pain","high","yes","title:Knee Pain | tag:Knee pain / Knee pain relief / Knee pain relief exercise | desc:knee pain"
"SB","QFFvEPVesv0","Daily 15-Min Chair Exercise for Knee Pain Relief | Workout at Home | Saurabh Bothra Yoga","Healthy Eating","low","no","desc:Recipes"
"SB","zOebkCHMGRc","Tulsi Tea is better than Regular Tea | 5 Healthy Tea Recipes & Benefits | Saurabh Bothra Yoga","Indigestion","low","no","tag:Peppermint Tea for Digestion"
"SB","zOebkCHMGRc","Tulsi Tea is better than Regular Tea | 5 Healthy Tea Recipes & Benefits | Saurabh Bothra Yoga","Healthy Eating","high","yes","title:Recipes | tag:Herbal Tea Recipes"
"SB","zOebkCHMGRc","Tulsi Tea is better than Regular Tea | 5 Healthy Tea Recipes & Benefits | Saurabh Bothra Yoga","PCOS","low","no","desc:PCOS"
"SB","zOebkCHMGRc","Tulsi Tea is better than Regular Tea | 5 Healthy Tea Recipes & Benefits | Saurabh Bothra Yoga","Immune Weakness","low","no","tag:herbal tea for immunity"
"SB","9K8SZpdMkOQ","25-Minute Yoga for PCOS and PCOD | Exercise to Balance Hormones | Saurabh Bothra Yoga","Balance Issues","high","yes","title:Balance | tag:Yoga to Balance Hormones / how to balance hormones / exercise to balance hormones"
"SB","9K8SZpdMkOQ","25-Minute Yoga for PCOS and PCOD | Exercise to Balance Hormones | Saurabh Bothra Yoga","Overweight","low","no","tag:PCOS Weight Loss Yoga"
"SB","9K8SZpdMkOQ","25-Minute Yoga for PCOS and PCOD | Exercise to Balance Hormones | Saurabh Bothra Yoga","Weight Loss","low","no","tag:PCOS Weight Loss Yoga"
"SB","9K8SZpdMkOQ","25-Minute Yoga for PCOS and PCOD | Exercise to Balance Hormones | Saurabh Bothra Yoga","PCOS","high","yes","title:PCOS | tag:Yoga for PCOD / yoga for pcod and pcos / pcos exercise at home | desc:PCOD"
"SB","9K8SZpdMkOQ","25-Minute Yoga for PCOS and PCOD | Exercise to Balance Hormones | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:pcos yoga for beginners"
"SB","glONapH5flo","20-Minute Yoga Workout for Women at Home | Boost Energy and Relieve Pain | Saurabh Bothra Yoga","Fatigue","high","yes","title:Boost Energy | tag:Yoga to Boost Energy"
"SB","glONapH5flo","20-Minute Yoga Workout for Women at Home | Boost Energy and Relieve Pain | Saurabh Bothra Yoga","Low Energy","high","yes","title:Boost Energy | tag:Yoga to Boost Energy"
"SB","glONapH5flo","20-Minute Yoga Workout for Women at Home | Boost Energy and Relieve Pain | Saurabh Bothra Yoga","Stress","low","no","tag:Yoga for Relaxation"
"SB","glONapH5flo","20-Minute Yoga Workout for Women at Home | Boost Energy and Relieve Pain | Saurabh Bothra Yoga","Back Pain","medium","yes","tag:Yoga for Lower Back Pain"
"SB","glONapH5flo","20-Minute Yoga Workout for Women at Home | Boost Energy and Relieve Pain | Saurabh Bothra Yoga","Osteoporosis","low","no","tag:Yoga for Bone Health"
"SB","glONapH5flo","20-Minute Yoga Workout for Women at Home | Boost Energy and Relieve Pain | Saurabh Bothra Yoga","Joint Stiffness","low","no","tag:Yoga for Joint Pain Relief"
"SB","glONapH5flo","20-Minute Yoga Workout for Women at Home | Boost Energy and Relieve Pain | Saurabh Bothra Yoga","Poor Posture","low","no","tag:Yoga for Posture Improvement"
"SB","glONapH5flo","20-Minute Yoga Workout for Women at Home | Boost Energy and Relieve Pain | Saurabh Bothra Yoga","Healthy Eating","low","no","desc:Recipes"
"SB","glONapH5flo","20-Minute Yoga Workout for Women at Home | Boost Energy and Relieve Pain | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:yoga for beginners"
"SB","dmQJ-LALrqw","5 Healthy Breakfast Ideas & Recipes for Busy Mornings | Quick Breakfast Recipes | Saurabh Bothra","Iron Deficiency","low","no","desc:Iron Deficien"
"SB","dmQJ-LALrqw","5 Healthy Breakfast Ideas & Recipes for Busy Mornings | Quick Breakfast Recipes | Saurabh Bothra","Balance Issues","low","no","tag:Balanced Breakfast"
"SB","dmQJ-LALrqw","5 Healthy Breakfast Ideas & Recipes for Busy Mornings | Quick Breakfast Recipes | Saurabh Bothra","Overweight","low","no","tag:Breakfast Ideas for Weight Loss"
"SB","dmQJ-LALrqw","5 Healthy Breakfast Ideas & Recipes for Busy Mornings | Quick Breakfast Recipes | Saurabh Bothra","Weight Loss","low","no","tag:Breakfast Ideas for Weight Loss"
"SB","dmQJ-LALrqw","5 Healthy Breakfast Ideas & Recipes for Busy Mornings | Quick Breakfast Recipes | Saurabh Bothra","Healthy Eating","high","yes","title:Recipes | tag:Healthy Breakfast Recipes / breakfast recipes / instant breakfast recipes indian"
"SB","dmQJ-LALrqw","5 Healthy Breakfast Ideas & Recipes for Busy Mornings | Quick Breakfast Recipes | Saurabh Bothra","Poor Concentration","low","no","tag:Breakfast for Mental Clarity"
"SB","dmQJ-LALrqw","5 Healthy Breakfast Ideas & Recipes for Busy Mornings | Quick Breakfast Recipes | Saurabh Bothra","Brain Fog","low","no","tag:Breakfast for Mental Clarity"
"SB","nvHtAv-Z4MY","8 Signs of Iron Deficiency on our Body | Best Sources of Iron | Saurabh Bothra","Iron Deficiency","high","yes","title:Iron Deficien | tag:iron deficiency / iron deficiency symptoms / Low Iron Levels"
"SB","nvHtAv-Z4MY","8 Signs of Iron Deficiency on our Body | Best Sources of Iron | Saurabh Bothra","Fatigue","low","no","desc:fatigue"
"SB","nvHtAv-Z4MY","8 Signs of Iron Deficiency on our Body | Best Sources of Iron | Saurabh Bothra","Low Energy","low","no","desc:fatigue"
"SB","nvHtAv-Z4MY","8 Signs of Iron Deficiency on our Body | Best Sources of Iron | Saurabh Bothra","Sugar","low","no","desc:Sugar"
"SB","nvHtAv-Z4MY","8 Signs of Iron Deficiency on our Body | Best Sources of Iron | Saurabh Bothra","Pregnancy Discomfort","low","no","tag:Iron Deficiency in Pregnancy"
"SB","QACfY-oSYGw","JAGGERY(Gurd) is NOT HEALTHIER than Sugar! | 8 Indian Food Myths Debunked | Saurabh Bothra","Muscle Weakness","low","no","desc:Strength Training"
"SB","QACfY-oSYGw","JAGGERY(Gurd) is NOT HEALTHIER than Sugar! | 8 Indian Food Myths Debunked | Saurabh Bothra","Sugar","high","yes","title:Sugar | tag:Sugar Myths / Jaggery vs Sugar"
"SB","QACfY-oSYGw","JAGGERY(Gurd) is NOT HEALTHIER than Sugar! | 8 Indian Food Myths Debunked | Saurabh Bothra","Healthy Eating","low","no","tag:Nutritional Value of Potatoes"
"SB","QYkipeHveeU","13-Min Full Body Strength Training for Women | Home Workout without equipment | Saurabh Bothra Yoga","Muscle Weakness","high","yes","title:Strength Training | tag:Strength Training for Women / senior strength training / Bodyweight Strength Training"
"SB","QYkipeHveeU","13-Min Full Body Strength Training for Women | Home Workout without equipment | Saurabh Bothra Yoga","Overweight","low","no","tag:Strength Training for Weight Loss"
"SB","QYkipeHveeU","13-Min Full Body Strength Training for Women | Home Workout without equipment | Saurabh Bothra Yoga","Weight Loss","low","no","tag:Strength Training for Weight Loss"
"SB","QYkipeHveeU","13-Min Full Body Strength Training for Women | Home Workout without equipment | Saurabh Bothra Yoga","Beginner Workout","medium","yes","tag:women beginner workout / no equipment workout / Strength Training for Beginners"
"SB","lagJ8jV92no","Top Health Check-Ups Women Should Never Skip | Saurabh Bothra Yoga","Neck Pain","low","no","tag:Cervical Cancer Screening"
"SB","lagJ8jV92no","Top Health Check-Ups Women Should Never Skip | Saurabh Bothra Yoga","Osteoporosis","low","no","tag:Bone Health for Women"
"SB","lagJ8jV92no","Top Health Check-Ups Women Should Never Skip | Saurabh Bothra Yoga","Indigestion","low","no","desc:Digestion"
"SB","lagJ8jV92no","Top Health Check-Ups Women Should Never Skip | Saurabh Bothra Yoga","Menopause Symptoms","low","no","tag:menopause"
"SB","lagJ8jV92no","Top Health Check-Ups Women Should Never Skip | Saurabh Bothra Yoga","Menopause","medium","yes","tag:menopause"
"SB","bMRZCr00NDY","Rice Water Benefits for Skin, Hair, and Digestion | Natural Health Remedy | Saurabh Bothra Yoga","Indigestion","high","yes","title:Digestion"
"SB","5-owxIM6bjY","15 Signs of UNHEALTHINESS in Human Body(Don’t miss 10th!) | Saurabh Bothra Yoga","Fatigue","medium","yes","tag:fatigue"
"SB","5-owxIM6bjY","15 Signs of UNHEALTHINESS in Human Body(Don’t miss 10th!) | Saurabh Bothra Yoga","Low Energy","low","no","tag:fatigue"
"SB","5-owxIM6bjY","15 Signs of UNHEALTHINESS in Human Body(Don’t miss 10th!) | Saurabh Bothra Yoga","Snoring","low","no","desc:Snor"
"SB","5-owxIM6bjY","15 Signs of UNHEALTHINESS in Human Body(Don’t miss 10th!) | Saurabh Bothra Yoga","Bloating","medium","yes","tag:bloating"
"SB","5-owxIM6bjY","15 Signs of UNHEALTHINESS in Human Body(Don’t miss 10th!) | Saurabh Bothra Yoga","Hair Loss","low","no","tag:hair fall"
"SB","9k9C58Q6veI","Daily 10-Minute Tapping Exercise Routine for Energy & Anxiety Relief | Saurabh Bothra Yoga","Fatigue","low","no","tag:Body Tapping to Boost Energy"
"SB","9k9C58Q6veI","Daily 10-Minute Tapping Exercise Routine for Energy & Anxiety Relief | Saurabh Bothra Yoga","Low Energy","low","no","tag:Body Tapping to Boost Energy"
"SB","9k9C58Q6veI","Daily 10-Minute Tapping Exercise Routine for Energy & Anxiety Relief | Saurabh Bothra Yoga","Stress","low","no","tag:Tapping for Relaxation and Healing"
"SB","9k9C58Q6veI","Daily 10-Minute Tapping Exercise Routine for Energy & Anxiety Relief | Saurabh Bothra Yoga","Anxiety","high","yes","title:Anxiety"
"SB","9k9C58Q6veI","Daily 10-Minute Tapping Exercise Routine for Energy & Anxiety Relief | Saurabh Bothra Yoga","Joint Stiffness","low","no","desc:Stiffness"
"SB","9k9C58Q6veI","Daily 10-Minute Tapping Exercise Routine for Energy & Anxiety Relief | Saurabh Bothra Yoga","Poor Concentration","low","no","tag:Body Tapping for Mental Clarity"
"SB","9k9C58Q6veI","Daily 10-Minute Tapping Exercise Routine for Energy & Anxiety Relief | Saurabh Bothra Yoga","Brain Fog","low","no","tag:Body Tapping for Mental Clarity"
"SB","qRvBbzvxfd4","Quick 8-Minute Hand Stiffness Exercise for Pain Relief | Yoga for Wrist Pain | Saurabh Bothra Yoga","Arthritis","medium","yes","tag:Arthritis Hand Exercises"
"SB","qRvBbzvxfd4","Quick 8-Minute Hand Stiffness Exercise for Pain Relief | Yoga for Wrist Pain | Saurabh Bothra Yoga","Carpal Tunnel","high","yes","title:Wrist | tag:wrist exercises / wrist pain relief exercises"
"SB","qRvBbzvxfd4","Quick 8-Minute Hand Stiffness Exercise for Pain Relief | Yoga for Wrist Pain | Saurabh Bothra Yoga","Joint Stiffness","high","yes","title:Stiffness | tag:Finger Stiffness Exercises / hand stiffness"
"SB","PXW1kOXWrxg","Daily 10-Minute LYMPHATIC DRAINAGE Exercise Routine | Saurabh Bothra Yoga","Fatigue","low","no","desc:sluggish"
"SB","PXW1kOXWrxg","Daily 10-Minute LYMPHATIC DRAINAGE Exercise Routine | Saurabh Bothra Yoga","Low Energy","low","no","desc:sluggish"
"SB","PXW1kOXWrxg","Daily 10-Minute LYMPHATIC DRAINAGE Exercise Routine | Saurabh Bothra Yoga","Balance Issues","low","no","desc:Balance"
"SB","e8B0m_gAFTk","5 Ways to Naturally Balance Hormones for Womens | Yoga, Diet and Lifestyle | Saurabh Bothra Yoga","Stress","low","no","tag:how to lower cortisol levels"
"SB","e8B0m_gAFTk","5 Ways to Naturally Balance Hormones for Womens | Yoga, Diet and Lifestyle | Saurabh Bothra Yoga","Balance Issues","high","yes","title:Balance | tag:hormone balance / hormone balance diet / Estrogen balance"
"SB","e8B0m_gAFTk","5 Ways to Naturally Balance Hormones for Womens | Yoga, Diet and Lifestyle | Saurabh Bothra Yoga","Insulin Resistance","low","no","tag:Insulin resistance"
"SB","e8B0m_gAFTk","5 Ways to Naturally Balance Hormones for Womens | Yoga, Diet and Lifestyle | Saurabh Bothra Yoga","Liver Disorder","low","no","tag:Liver support for hormones"
"SB","kwxfMCuI-HM","10 Refreshing Summer Foods to Keep You Cool | Healthy Desserts & Recipes |  Saurabh Bothra Yoga","Osteoporosis","low","no","desc:Osteopor"
"SB","kwxfMCuI-HM","10 Refreshing Summer Foods to Keep You Cool | Healthy Desserts & Recipes |  Saurabh Bothra Yoga","Healthy Eating","high","yes","title:Recipes | tag:Healthy Summer Recipes / Family-Friendly Summer Recipes / Summer Salad Recipes"
"SB","tdiLrRG0BHM","5 Best Ways to Prevent Osteoporosis NOW! | Bone Health Tips and Exercises | Saurabh Bothra Yoga","Vitamin D Deficiency","low","no","tag:Vitamin D for Bone Health"
"SB","tdiLrRG0BHM","5 Best Ways to Prevent Osteoporosis NOW! | Bone Health Tips and Exercises | Saurabh Bothra Yoga","Calcium Deficiency","low","no","desc:Calcium"
"SB","tdiLrRG0BHM","5 Best Ways to Prevent Osteoporosis NOW! | Bone Health Tips and Exercises | Saurabh Bothra Yoga","Osteoporosis","high","yes","title:Osteopor | tag:Osteoporosis Prevention / Osteoporosis Management / Bone Health"
"SB","tdiLrRG0BHM","5 Best Ways to Prevent Osteoporosis NOW! | Bone Health Tips and Exercises | Saurabh Bothra Yoga","Headache","low","no","desc:Headache"
"SB","G1TMVGh7BI4","Yoga for Headache Relief | Natural Remedy for Tension & Migraine | Saurabh Bothra Yoga","Healthy Eating","low","no","desc:Recipes"
"SB","G1TMVGh7BI4","Yoga for Headache Relief | Natural Remedy for Tension & Migraine | Saurabh Bothra Yoga","Migraine","high","yes","title:Migraine"
"SB","G1TMVGh7BI4","Yoga for Headache Relief | Natural Remedy for Tension & Migraine | Saurabh Bothra Yoga","Headache","high","yes","title:Headache"
"SB","G1TMVGh7BI4","Yoga for Headache Relief | Natural Remedy for Tension & Migraine | Saurabh Bothra Yoga","Immune Weakness","low","no","desc:Immun"
"SB","JFMbe7fUCf8","10 Healthy Summer Drinks for Energy & Immunity | Refreshing Recipes | Saurabh Bothra Yoga","Muscle Weakness","low","no","desc:Strength Training"
"SB","JFMbe7fUCf8","10 Healthy Summer Drinks for Energy & Immunity | Refreshing Recipes | Saurabh Bothra Yoga","Gut Health","low","no","tag:gut health"
"SB","JFMbe7fUCf8","10 Healthy Summer Drinks for Energy & Immunity | Refreshing Recipes | Saurabh Bothra Yoga","Healthy Eating","high","yes","title:Recipes | tag:sattu drink recipe / kokum sharbat recipe / healthy recipes"
"SB","JFMbe7fUCf8","10 Healthy Summer Drinks for Energy & Immunity | Refreshing Recipes | Saurabh Bothra Yoga","Menopause Symptoms","low","no","desc:Menopaus"
"SB","JFMbe7fUCf8","10 Healthy Summer Drinks for Energy & Immunity | Refreshing Recipes | Saurabh Bothra Yoga","Menopause","low","no","desc:Menopaus"
"SB","JFMbe7fUCf8","10 Healthy Summer Drinks for Energy & Immunity | Refreshing Recipes | Saurabh Bothra Yoga","Immune Weakness","high","yes","title:Immun | tag:immunity booster drink / immune system"
"SB","RiG7Q1Nek8E","Daily 12-Minute Strength Training for Women | Exercises for Menopause Phase | Saurabh Bothra Yoga","Osteoporosis","low","no","tag:bone health"
"SB","RiG7Q1Nek8E","Daily 12-Minute Strength Training for Women | Exercises for Menopause Phase | Saurabh Bothra Yoga","Muscle Weakness","high","yes","title:Strength Training | tag:strength training / strength training at home / Strength Training for Menopause Relief"
"SB","RiG7Q1Nek8E","Daily 12-Minute Strength Training for Women | Exercises for Menopause Phase | Saurabh Bothra Yoga","Balance Issues","medium","yes","tag:Hormonal Balance / balance your hormones"
"SB","RiG7Q1Nek8E","Daily 12-Minute Strength Training for Women | Exercises for Menopause Phase | Saurabh Bothra Yoga","Menopause Symptoms","high","yes","title:Menopaus | tag:menopause / menopause workout / Strength Training for Menopause Relief"
"SB","RiG7Q1Nek8E","Daily 12-Minute Strength Training for Women | Exercises for Menopause Phase | Saurabh Bothra Yoga","Menopause","high","yes","title:Menopaus | tag:menopause / menopause workout / Strength Training for Menopause Relief"
"SB","i5I07naYUqI","10-Minute Guided Meditation for a Peaceful Mind | Saurabh Bothra Yoga","Stress","medium-tradition","yes","tag:Guided Meditation for Stress Relief / Relaxation Techniques / Guided Relaxation Session | tradition:Meditation"
"SB","i5I07naYUqI","10-Minute Guided Meditation for a Peaceful Mind | Saurabh Bothra Yoga","Headache","low","no","desc:Headache"
"SB","i5I07naYUqI","10-Minute Guided Meditation for a Peaceful Mind | Saurabh Bothra Yoga","Poor Concentration","medium","yes","tag:Meditation for Mental Clarity / Meditation for Focus"
"SB","i5I07naYUqI","10-Minute Guided Meditation for a Peaceful Mind | Saurabh Bothra Yoga","Brain Fog","low","no","tag:Meditation for Mental Clarity"
"SB","Bk6NAFk7GCM","Simple Headache Relief Solutions without Painkillers | Migraine vs Normal Headaches | Saurabh Bothra","Fatigue","medium","yes","tag:Screen fatigue"
"SB","Bk6NAFk7GCM","Simple Headache Relief Solutions without Painkillers | Migraine vs Normal Headaches | Saurabh Bothra","Low Energy","low","no","tag:Screen fatigue"
"SB","Bk6NAFk7GCM","Simple Headache Relief Solutions without Painkillers | Migraine vs Normal Headaches | Saurabh Bothra","Migraine","high","yes","title:Migraine | tag:migraine vs normal headache / migraine"
"SB","Bk6NAFk7GCM","Simple Headache Relief Solutions without Painkillers | Migraine vs Normal Headaches | Saurabh Bothra","Headache","high","yes","title:Headache | tag:headache relief / tension headache / migraine vs normal headache"
"SB","XkUtsR47-9Q","5 Proven Benefits of Meditation for Young & Active Brain | Saurabh Bothra Yoga","Stress","medium-tradition","yes","tradition:Meditation"
"SB","XkUtsR47-9Q","5 Proven Benefits of Meditation for Young & Active Brain | Saurabh Bothra Yoga","Constipation","low","no","desc:Constipation"
"SB","J-66jqJcJ2g","10-Minute YOGA for Better DIGESTIVE HEALTH | Fix CONSTIPATION Naturally | Saurabh Bothra Yoga","Calcium Deficiency","low","no","desc:Calcium"
"SB","J-66jqJcJ2g","10-Minute YOGA for Better DIGESTIVE HEALTH | Fix CONSTIPATION Naturally | Saurabh Bothra Yoga","Poor Posture","medium","yes","tag:Tadasana benefits / Tiryaka Tadasana"
"SB","J-66jqJcJ2g","10-Minute YOGA for Better DIGESTIVE HEALTH | Fix CONSTIPATION Naturally | Saurabh Bothra Yoga","Indigestion","high","yes","title:DIGESTIVE | tag:Digestive health / Digestion improvement / Healthy digestion"
"SB","J-66jqJcJ2g","10-Minute YOGA for Better DIGESTIVE HEALTH | Fix CONSTIPATION Naturally | Saurabh Bothra Yoga","Constipation","high","yes","title:CONSTIPATION | tag:Constipation relief / Natural constipation cure / How to cure constipation"
"SB","J-66jqJcJ2g","10-Minute YOGA for Better DIGESTIVE HEALTH | Fix CONSTIPATION Naturally | Saurabh Bothra Yoga","Gut Health","high","yes","title:DIGESTIVE HEALTH | tag:Digestive health / Gut health / Improve gut health"
"SB","-_UhK8naeDM","5 Ways to Improve your BRAIN POWER | Better Focus & Concentration | Saurabh Bothra","Calcium Deficiency","low","no","desc:Calcium"
"SB","-_UhK8naeDM","5 Ways to Improve your BRAIN POWER | Better Focus & Concentration | Saurabh Bothra","Depression","low","no","tag:Mental health and gut"
"SB","-_UhK8naeDM","5 Ways to Improve your BRAIN POWER | Better Focus & Concentration | Saurabh Bothra","Gut Health","low","no","tag:Gut health and brain / Mental health and gut"
"SB","-_UhK8naeDM","5 Ways to Improve your BRAIN POWER | Better Focus & Concentration | Saurabh Bothra","Poor Concentration","high","yes","title:Focus | tag:Deep breathing for focus / How to improve brain focus / Improve concentration"
"SB","-_UhK8naeDM","5 Ways to Improve your BRAIN POWER | Better Focus & Concentration | Saurabh Bothra","Cognitive Decline","medium","yes","tag:Brain health tips / Body movement and brain health / Cognitive health"
"SB","-_UhK8naeDM","5 Ways to Improve your BRAIN POWER | Better Focus & Concentration | Saurabh Bothra","Shortness of Breath","low","no","tag:Deep breathing exercises"
"SB","AMIbaVf3Ge0","Top 10 Calcium-Rich Foods to defeat CALCIUM DEFICIENCY | Improve BONE HEALTH | Saurabh Bothra","Calcium Deficiency","high","yes","title:Calcium | tag:Calcium absorption / calcium deficiency / signs of calcium deficiency"
"SB","AMIbaVf3Ge0","Top 10 Calcium-Rich Foods to defeat CALCIUM DEFICIENCY | Improve BONE HEALTH | Saurabh Bothra","Osteoporosis","high","yes","title:BONE HEALTH | tag:Bone health / Osteoporosis prevention"
"SB","GPovf3hFEEk","7 Core & Back Strengthening Exercises | Relieve Back Pain & Strengthen Abs | Saurabh Bothra Yoga","Back Pain","high","yes","title:Back Pain | tag:lower back exercises / back pain / Back pain relief exercises"
"SB","GPovf3hFEEk","7 Core & Back Strengthening Exercises | Relieve Back Pain & Strengthen Abs | Saurabh Bothra Yoga","Poor Posture","low","no","tag:posture correction exercises"
"SB","GPovf3hFEEk","7 Core & Back Strengthening Exercises | Relieve Back Pain & Strengthen Abs | Saurabh Bothra Yoga","Weak Core","medium","yes","tag:Core workout / core strength exercises"
"SB","GPovf3hFEEk","7 Core & Back Strengthening Exercises | Relieve Back Pain & Strengthen Abs | Saurabh Bothra Yoga","Balance Issues","low","no","desc:Balance"
"SB","obP26s-h4Bc","11 Balance Exercises for Seniors | Coordination, Stability & Injury Prevention | Saurabh Bothra Yoga","Balance Issues","high","yes","title:Balance | tag:balance exercises / balance exercises for seniors / balance and coordination"
"SB","obP26s-h4Bc","11 Balance Exercises for Seniors | Coordination, Stability & Injury Prevention | Saurabh Bothra Yoga","Sports Injury","high","yes","title:Injury Prevention | tag:injury prevention"
"SB","obP26s-h4Bc","11 Balance Exercises for Seniors | Coordination, Stability & Injury Prevention | Saurabh Bothra Yoga","Bloating","low","no","desc:Bloat"
"SB","obP26s-h4Bc","11 Balance Exercises for Seniors | Coordination, Stability & Injury Prevention | Saurabh Bothra Yoga","Gut Health","low","no","desc:Gut Health"
"SB","obP26s-h4Bc","11 Balance Exercises for Seniors | Coordination, Stability & Injury Prevention | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:balance exercises for beginners"
"SB","PKxoIMSey5c","Fix Bloating & Gut Health Issue under 10-minutes | Real Causes & Solutions | Saurabh Bothra Yoga","Stress","low","no","tag:stress"
"SB","PKxoIMSey5c","Fix Bloating & Gut Health Issue under 10-minutes | Real Causes & Solutions | Saurabh Bothra Yoga","Bloating","high","yes","title:Bloat | tag:Bloating"
"SB","PKxoIMSey5c","Fix Bloating & Gut Health Issue under 10-minutes | Real Causes & Solutions | Saurabh Bothra Yoga","Gut Health","high","yes","title:Gut Health"
"SB","pqpoN1D4ahc","Do this for EYE STRAIN RELIEF! | 10 Best Exercise & Diet for EYE HEALTH | Saurabh Bothra Yoga","Fatigue","medium","yes","tag:Reduce eye fatigue"
"SB","pqpoN1D4ahc","Do this for EYE STRAIN RELIEF! | 10 Best Exercise & Diet for EYE HEALTH | Saurabh Bothra Yoga","Low Energy","low","no","tag:Reduce eye fatigue"
"SB","pqpoN1D4ahc","Do this for EYE STRAIN RELIEF! | 10 Best Exercise & Diet for EYE HEALTH | Saurabh Bothra Yoga","Overweight","low","no","desc:Fat Loss"
"SB","pqpoN1D4ahc","Do this for EYE STRAIN RELIEF! | 10 Best Exercise & Diet for EYE HEALTH | Saurabh Bothra Yoga","Weight Loss","low","no","desc:Fat Loss"
"SB","pqpoN1D4ahc","Do this for EYE STRAIN RELIEF! | 10 Best Exercise & Diet for EYE HEALTH | Saurabh Bothra Yoga","Healthy Eating","low","no","tag:Eye health nutrition"
"SB","pqpoN1D4ahc","Do this for EYE STRAIN RELIEF! | 10 Best Exercise & Diet for EYE HEALTH | Saurabh Bothra Yoga","Eye Strain","high","yes","title:EYE STRAIN | tag:Eye exercises / Eye strain relief / how to relief from eye strain"
"SB","pqpoN1D4ahc","Do this for EYE STRAIN RELIEF! | 10 Best Exercise & Diet for EYE HEALTH | Saurabh Bothra Yoga","Eye Dryness","medium","yes","tag:Dry eyes solution / dry eye"
"SB","RmCS7RRdkZA","10 Magic Rules for Guaranteed Fat Loss | WEEK 2 of WEIGHT LOSS Routine | Saurabh Bothra Yoga","Stress","low","no","tag:Stress and fat gain"
"SB","RmCS7RRdkZA","10 Magic Rules for Guaranteed Fat Loss | WEEK 2 of WEIGHT LOSS Routine | Saurabh Bothra Yoga","Overweight","high","yes","title:Fat Loss | tag:how to lose weight / Fat loss diet / how to lose weight fast"
"SB","RmCS7RRdkZA","10 Magic Rules for Guaranteed Fat Loss | WEEK 2 of WEIGHT LOSS Routine | Saurabh Bothra Yoga","Weight Loss","high","yes","title:Fat Loss | tag:how to lose weight / Fat loss diet / how to lose weight fast"
"SB","JWxRSekcm0g","8 Easy & Effective Habits for a Successful HEALTHY LIFESTYLE | Saurabh Bothra Yoga","Memory Loss","low","no","desc:memory"
"SB","JWxRSekcm0g","8 Easy & Effective Habits for a Successful HEALTHY LIFESTYLE | Saurabh Bothra Yoga","Shortness of Breath","low","no","desc:Breathing Exercise"
"SB","JSHgCao01dU","20-Minutes Daily WORKOUT ROUTINE (2)- Exercises, Stretching & Pranayama | Saurabh Bothra Yoga","Overweight","low","no","tag:morning yoga for weight loss / morning workout for weight loss | desc:WEIGHT LOSS"
"SB","JSHgCao01dU","20-Minutes Daily WORKOUT ROUTINE (2)- Exercises, Stretching & Pranayama | Saurabh Bothra Yoga","Weight Loss","low","no","tag:morning yoga for weight loss / morning workout for weight loss | desc:WEIGHT LOSS"
"SB","JSHgCao01dU","20-Minutes Daily WORKOUT ROUTINE (2)- Exercises, Stretching & Pranayama | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:morning yoga for beginners / morning workout for beginners"
"SB","eTILc0IOjA0","Week 1 of WEIGHT LOSS Routine | Easy & Practical ways to reduce Belly Fat | Saurabh Bothra Yoga","Overweight","high","yes","title:WEIGHT LOSS | tag:Weight loss journey / how to lose weight / Calorie deficit for fat loss"
"SB","eTILc0IOjA0","Week 1 of WEIGHT LOSS Routine | Easy & Practical ways to reduce Belly Fat | Saurabh Bothra Yoga","Weight Loss","high","yes","title:WEIGHT LOSS | tag:Weight loss journey / how to lose weight / Calorie deficit for fat loss"
"SB","eTILc0IOjA0","Week 1 of WEIGHT LOSS Routine | Easy & Practical ways to reduce Belly Fat | Saurabh Bothra Yoga","Belly Fat","high","yes","title:Belly Fat | tag:how to lose belly fat / How to lose belly fat"
"SB","eTILc0IOjA0","Week 1 of WEIGHT LOSS Routine | Easy & Practical ways to reduce Belly Fat | Saurabh Bothra Yoga","Healthy Eating","low","no","tag:weightloss recipe"
"SB","kyede_HkpaE","Daily Full-Body Stretching Workout | Sun Salutation Variations for Beginners | Saurabh Bothra Yoga","Beginner Workout","high","yes","title:Beginner | tag:Yoga for beginners"
"SB","fvRnk9uw-LY","20-Minute Pranayama for Breathing Problems | Daily Yoga for Asthma Relief | Saurabh Bothra Yoga","Asthma","high","yes","title:Asthma | tag:yoga for asthma / asthma / breathing techniques for asthma relief"
"SB","fvRnk9uw-LY","20-Minute Pranayama for Breathing Problems | Daily Yoga for Asthma Relief | Saurabh Bothra Yoga","Bronchitis","medium","yes","tag:pranayama for bronchitis"
"SB","fvRnk9uw-LY","20-Minute Pranayama for Breathing Problems | Daily Yoga for Asthma Relief | Saurabh Bothra Yoga","Shortness of Breath","medium","yes","tag:breathing exercises for lung health / breathing exercise"
"SB","fvRnk9uw-LY","20-Minute Pranayama for Breathing Problems | Daily Yoga for Asthma Relief | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:Yoga for beginners"
"SB","KuYW51EK52w","5 Summer Self-Care Habits to Stay Healthy | Beat the Heat Naturally | Saurabh Bothra Yoga","Healthy Eating","low","no","tag:recipes"
"SB","HCzv84mpNAQ","Daily 15-Minute SHOULDER WORKOUT ROUTINE | 10 Shoulder mobility exercises | Saurabh Bothra Yoga","Neck Pain","low","no","tag:neck exercises"
"SB","HCzv84mpNAQ","Daily 15-Minute SHOULDER WORKOUT ROUTINE | 10 Shoulder mobility exercises | Saurabh Bothra Yoga","Shoulder Pain","high","yes","title:Shoulder mobility | tag:Shoulder exercises / Shoulder mobility exercises / shoulder pain relief exercises | desc:shoulder pain"
"SB","HCzv84mpNAQ","Daily 15-Minute SHOULDER WORKOUT ROUTINE | 10 Shoulder mobility exercises | Saurabh Bothra Yoga","Joint Stiffness","low","no","desc:stiffness"
"SB","HCzv84mpNAQ","Daily 15-Minute SHOULDER WORKOUT ROUTINE | 10 Shoulder mobility exercises | Saurabh Bothra Yoga","Sports Injury","low","no","tag:Shoulder injury prevention"
"SB","cGH034azneE","Morning Guided Meditation to Build SELF ESTEEM | 15-Minute Self Love Meditation | Saurabh Bothra","Stress","medium-tradition","yes","tradition:Meditation"
"SB","cGH034azneE","Morning Guided Meditation to Build SELF ESTEEM | 15-Minute Self Love Meditation | Saurabh Bothra","Anxiety","medium","yes","tag:social anxiety"
"SB","cGH034azneE","Morning Guided Meditation to Build SELF ESTEEM | 15-Minute Self Love Meditation | Saurabh Bothra","Depression","low","no","tag:mental health"
"SB","cGH034azneE","Morning Guided Meditation to Build SELF ESTEEM | 15-Minute Self Love Meditation | Saurabh Bothra","Poor Concentration","low","no","desc:Focus"
"SB","9tcTVkx1mh0","Daily Exercises for Better Focus and Concentration | Mindful Coordination Exercises | SaurabhBothra","Depression","low","no","tag:mental health"
"SB","9tcTVkx1mh0","Daily Exercises for Better Focus and Concentration | Mindful Coordination Exercises | SaurabhBothra","Memory Loss","medium","yes","tag:how to improve memory / Improve memory and concentration naturally / mindfulness for memory"
"SB","9tcTVkx1mh0","Daily Exercises for Better Focus and Concentration | Mindful Coordination Exercises | SaurabhBothra","Poor Concentration","high","yes","title:Focus | tag:Improve memory and concentration naturally / improve focus / improve concentration"
"SB","9tcTVkx1mh0","Daily Exercises for Better Focus and Concentration | Mindful Coordination Exercises | SaurabhBothra","Brain Fog","medium","yes","tag:brain exercise / daily brain exercises"
"SB","9tcTVkx1mh0","Daily Exercises for Better Focus and Concentration | Mindful Coordination Exercises | SaurabhBothra","Cognitive Decline","medium","yes","tag:cognitive yoga / cognitive exercise / brain exercise"
"SB","ZpbVGVl-5Co","Why Sun is Important for Our Health? | Top 5 Benefits of Sun Exposure | Saurabh Bothra","Vitamin D Deficiency","low","no","tag:vitamin D"
"SB","ZpbVGVl-5Co","Why Sun is Important for Our Health? | Top 5 Benefits of Sun Exposure | Saurabh Bothra","Depression","low","no","tag:mental health and sunlight"
"SB","ZpbVGVl-5Co","Why Sun is Important for Our Health? | Top 5 Benefits of Sun Exposure | Saurabh Bothra","Neck Pain","low","no","desc:Cervical"
"SB","ZpbVGVl-5Co","Why Sun is Important for Our Health? | Top 5 Benefits of Sun Exposure | Saurabh Bothra","Osteoporosis","low","no","tag:bone health"
"SB","ZpbVGVl-5Co","Why Sun is Important for Our Health? | Top 5 Benefits of Sun Exposure | Saurabh Bothra","Balance Issues","low","no","tag:hormonal balance"
"SB","ZpbVGVl-5Co","Why Sun is Important for Our Health? | Top 5 Benefits of Sun Exposure | Saurabh Bothra","Immune Weakness","low","no","tag:immunity boost"
"SB","65VhrgHnUQk","Cervical Problems Explained with Causes, Solutions & Exercises | Neck Pain Relief | Saurabh Bothra","Back Pain","low","no","tag:Cervical spine health"
"SB","65VhrgHnUQk","Cervical Problems Explained with Causes, Solutions & Exercises | Neck Pain Relief | Saurabh Bothra","Neck Pain","high","yes","title:Cervical | tag:cervical pain exercises / cervical pain symptoms / cervical pain treatment"
"SB","CpXXUFrjvRM","15-Min Stretching Exercises for Full-Body Flexibility | Daily Morning Stretch | Saurabh Bothra Yoga","Back Pain","medium","yes","tag:stretching exercises for back pain"
"SB","CpXXUFrjvRM","15-Min Stretching Exercises for Full-Body Flexibility | Daily Morning Stretch | Saurabh Bothra Yoga","Overweight","low","no","tag:stretching exercises for weight loss"
"SB","CpXXUFrjvRM","15-Min Stretching Exercises for Full-Body Flexibility | Daily Morning Stretch | Saurabh Bothra Yoga","Weight Loss","low","no","tag:stretching exercises for weight loss"
"SB","CpXXUFrjvRM","15-Min Stretching Exercises for Full-Body Flexibility | Daily Morning Stretch | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:stretching exercises for beginners"
"SB","uf5DPcn5QfM","15-Minute Desk Stretching Exercises | Chair Exercises & Desk Workout | Saurabh Bothra Yoga","Gut Health","low","no","desc:GUT HEALTH"
"SB","uf5DPcn5QfM","15-Minute Desk Stretching Exercises | Chair Exercises & Desk Workout | Saurabh Bothra Yoga","Overweight","low","no","tag:chair yoga for weight loss"
"SB","uf5DPcn5QfM","15-Minute Desk Stretching Exercises | Chair Exercises & Desk Workout | Saurabh Bothra Yoga","Weight Loss","low","no","tag:chair yoga for weight loss"
"SB","uf5DPcn5QfM","15-Minute Desk Stretching Exercises | Chair Exercises & Desk Workout | Saurabh Bothra Yoga","Beginner Workout","medium","yes","tag:chair yoga / chair yoga for beginners / chair yoga for seniors over 60"
"SB","N-oouZVuAHQ","10 Ways to Improve your GUT HEALTH! | Achieve Digestive Wellness | Saurabh Bothra Yoga","Insomnia","low","no","desc:DEEP SLEEP"
"SB","N-oouZVuAHQ","10 Ways to Improve your GUT HEALTH! | Achieve Digestive Wellness | Saurabh Bothra Yoga","Sleep","low","no","desc:DEEP SLEEP"
"SB","N-oouZVuAHQ","10 Ways to Improve your GUT HEALTH! | Achieve Digestive Wellness | Saurabh Bothra Yoga","Indigestion","high","yes","title:Digestive | tag:digestive enzymes / natural indigestion relief / digestive wellness"
"SB","N-oouZVuAHQ","10 Ways to Improve your GUT HEALTH! | Achieve Digestive Wellness | Saurabh Bothra Yoga","Bloating","medium","yes","tag:bloating"
"SB","N-oouZVuAHQ","10 Ways to Improve your GUT HEALTH! | Achieve Digestive Wellness | Saurabh Bothra Yoga","Irritable Bowel Syndrome","low","no","tag:natural IBS relief"
"SB","N-oouZVuAHQ","10 Ways to Improve your GUT HEALTH! | Achieve Digestive Wellness | Saurabh Bothra Yoga","Gut Health","high","yes","title:GUT HEALTH | tag:gut microbiome / probiotic foods / organic digestive health"
"SB","N-oouZVuAHQ","10 Ways to Improve your GUT HEALTH! | Achieve Digestive Wellness | Saurabh Bothra Yoga","Shortness of Breath","low","no","desc:Breathing Exercise"
"SB","N-oouZVuAHQ","10 Ways to Improve your GUT HEALTH! | Achieve Digestive Wellness | Saurabh Bothra Yoga","Inflammation","low","no","tag:anti-inflammatory diet"
"SB","7C2RqyKdn7k","10-Minute Breathing Exercises for DEEP SLEEP | Pranayama Yoga | Saurabh Bothra Yoga","Insomnia","high","yes","title:DEEP SLEEP | tag:pranayama for good sleep / bedtime yoga / how to sleep better | desc:fall asleep"
"SB","7C2RqyKdn7k","10-Minute Breathing Exercises for DEEP SLEEP | Pranayama Yoga | Saurabh Bothra Yoga","Sleep","high","yes","title:DEEP SLEEP | tag:pranayama for good sleep / bedtime yoga / how to sleep better | desc:fall asleep"
"SB","7C2RqyKdn7k","10-Minute Breathing Exercises for DEEP SLEEP | Pranayama Yoga | Saurabh Bothra Yoga","Stress","low","no","desc:Stress Relief"
"SB","7C2RqyKdn7k","10-Minute Breathing Exercises for DEEP SLEEP | Pranayama Yoga | Saurabh Bothra Yoga","Anxiety","low","no","desc:Anxiety"
"SB","7C2RqyKdn7k","10-Minute Breathing Exercises for DEEP SLEEP | Pranayama Yoga | Saurabh Bothra Yoga","Shortness of Breath","high","yes","title:Breathing Exercise | tag:breathing exercise / breathing exercises for lungs / breathing exercises yoga | desc:Breathing Exercise"
"SB","7C2RqyKdn7k","10-Minute Breathing Exercises for DEEP SLEEP | Pranayama Yoga | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:pranayama for beginners"
"SB","f1LvJUt9fIg","Yoga for Stress Relief: Calm Mind & Body | Saurabh Bothra Yoga","Fatigue","low","no","desc:ENERGY LEVEL"
"SB","f1LvJUt9fIg","Yoga for Stress Relief: Calm Mind & Body | Saurabh Bothra Yoga","Low Energy","low","no","desc:ENERGY LEVEL"
"SB","f1LvJUt9fIg","Yoga for Stress Relief: Calm Mind & Body | Saurabh Bothra Yoga","Stress","high","yes","title:Stress Relief | tag:yoga for stress relief / yoga for stress relief and anxiety / yoga for anxiety and stress"
"SB","f1LvJUt9fIg","Yoga for Stress Relief: Calm Mind & Body | Saurabh Bothra Yoga","Anxiety","medium","yes","tag:Breathing exercises for anxiety / yoga for stress relief and anxiety / yoga for anxiety"
"SB","f1LvJUt9fIg","Yoga for Stress Relief: Calm Mind & Body | Saurabh Bothra Yoga","Depression","low","no","tag:mental health"
"SB","f1LvJUt9fIg","Yoga for Stress Relief: Calm Mind & Body | Saurabh Bothra Yoga","Shortness of Breath","medium","yes","tag:Breathing exercises for anxiety / anxiety relief breathing exercises / breathing exercises for anxiety"
"SB","f1LvJUt9fIg","Yoga for Stress Relief: Calm Mind & Body | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:yoga for beginners"
"SB","bEayUDI3wb8","Top 5 Foods to Increase ENERGY LEVELS | Natural Ways to Feel Energetic | Saurabh Bothra","Iron Deficiency","medium","yes","tag:iron deficiency"
"SB","bEayUDI3wb8","Top 5 Foods to Increase ENERGY LEVELS | Natural Ways to Feel Energetic | Saurabh Bothra","Fatigue","high","yes","title:ENERGY LEVEL | tag:energy levels / Increase energy levels / Anti-fatigue tips"
"SB","bEayUDI3wb8","Top 5 Foods to Increase ENERGY LEVELS | Natural Ways to Feel Energetic | Saurabh Bothra","Low Energy","high","yes","title:ENERGY LEVEL | tag:energy levels / Increase energy levels / Anti-fatigue tips"
"SB","bEayUDI3wb8","Top 5 Foods to Increase ENERGY LEVELS | Natural Ways to Feel Energetic | Saurabh Bothra","Healthy Eating","low","no","tag:superfood"
"SB","s1oQNdWSlRo","Daily 15-Minute GUIDED MORNING MEDITATION | Saurabh Bothra Yoga","Stress","medium-tradition","yes","tradition:MEDITATION"
"SB","s1oQNdWSlRo","Daily 15-Minute GUIDED MORNING MEDITATION | Saurabh Bothra Yoga","Anxiety","medium","yes","tag:guided meditation for anxiety"
"SB","s1oQNdWSlRo","Daily 15-Minute GUIDED MORNING MEDITATION | Saurabh Bothra Yoga","Poor Concentration","medium","yes","tag:guided meditation for focus / guided meditation for focus and concentration"
"SB","s1oQNdWSlRo","Daily 15-Minute GUIDED MORNING MEDITATION | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:guided meditation for beginners / meditation for beginners"
"SB","FP4Z8yRWe6A","Daily Exercise for PARENTS under 20-Minutes | Parents Fitness Routine | Saurabh Bothra Yoga","Fatigue","low","no","tag:Boost energy"
"SB","FP4Z8yRWe6A","Daily Exercise for PARENTS under 20-Minutes | Parents Fitness Routine | Saurabh Bothra Yoga","Low Energy","low","no","tag:Boost energy"
"SB","FP4Z8yRWe6A","Daily Exercise for PARENTS under 20-Minutes | Parents Fitness Routine | Saurabh Bothra Yoga","Joint Stiffness","low","no","desc:JOINT PAIN"
"SB","90DKrNwwnzA","Daily Exercise Routine for JOINT PAIN RELIEF | Full Body Workout | Saurabh Bothra Yoga","Knee Pain","medium","yes","tag:knee pain"
"SB","90DKrNwwnzA","Daily Exercise Routine for JOINT PAIN RELIEF | Full Body Workout | Saurabh Bothra Yoga","Arthritis","medium","yes","tag:arthritis / rheumatoid arthritis / Osteoarthritis and rheumatoid arthritis"
"SB","90DKrNwwnzA","Daily Exercise Routine for JOINT PAIN RELIEF | Full Body Workout | Saurabh Bothra Yoga","Joint Stiffness","high","yes","title:JOINT PAIN | tag:joint pain / joint pain relief / joint pain in whole body"
"SB","90DKrNwwnzA","Daily Exercise Routine for JOINT PAIN RELIEF | Full Body Workout | Saurabh Bothra Yoga","Weight Loss","low","no","tag:weight management"
"SB","90DKrNwwnzA","Daily Exercise Routine for JOINT PAIN RELIEF | Full Body Workout | Saurabh Bothra Yoga","Fever","medium","yes","tag:joint pain after viral fever"
"SB","MzvCA4veQa8","All about JOINT PAIN Relief | TOP 5 Tips for HEALTHY JOINTS | Saurabh Bothra","Knee Pain","medium","yes","tag:knee pain"
"SB","MzvCA4veQa8","All about JOINT PAIN Relief | TOP 5 Tips for HEALTHY JOINTS | Saurabh Bothra","Arthritis","medium","yes","tag:arthritis / rheumatoid arthritis / Osteoarthritis and rheumatoid arthritis"
"SB","MzvCA4veQa8","All about JOINT PAIN Relief | TOP 5 Tips for HEALTHY JOINTS | Saurabh Bothra","Joint Stiffness","high","yes","title:JOINT PAIN | tag:joint pain / joint pain relief / joint pain in whole body"
"SB","MzvCA4veQa8","All about JOINT PAIN Relief | TOP 5 Tips for HEALTHY JOINTS | Saurabh Bothra","Weight Loss","low","no","tag:weight management"
"SB","MzvCA4veQa8","All about JOINT PAIN Relief | TOP 5 Tips for HEALTHY JOINTS | Saurabh Bothra","Fever","medium","yes","tag:joint pain after viral fever"
"SB","MzvCA4veQa8","All about JOINT PAIN Relief | TOP 5 Tips for HEALTHY JOINTS | Saurabh Bothra","Inflammation","medium","yes","tag:Anti-inflammatory / anti-inflammatory diet"
"SB","kQ89ttuCNlI","Daily YOG NIDRA for Emotional Wellness | 15-Min Meditation for Anxiety | Saurabh Bothra Yoga","Insomnia","medium","yes","tag:yoga nidra 15 minutes / Yoga Nidra for self-acceptance / yoga nidra benefits"
"SB","kQ89ttuCNlI","Daily YOG NIDRA for Emotional Wellness | 15-Min Meditation for Anxiety | Saurabh Bothra Yoga","Sleep","medium","yes","tag:yoga nidra 15 minutes / Yoga Nidra for self-acceptance / yoga nidra benefits"
"SB","kQ89ttuCNlI","Daily YOG NIDRA for Emotional Wellness | 15-Min Meditation for Anxiety | Saurabh Bothra Yoga","Stress","medium-tradition","yes","tag:relaxation techniques | tradition:Meditation"
"SB","kQ89ttuCNlI","Daily YOG NIDRA for Emotional Wellness | 15-Min Meditation for Anxiety | Saurabh Bothra Yoga","Anxiety","high","yes","title:Anxiety | tag:meditation for anxiety / anxiety"
"SB","kQ89ttuCNlI","Daily YOG NIDRA for Emotional Wellness | 15-Min Meditation for Anxiety | Saurabh Bothra Yoga","Depression","low","no","tag:mental health"
"SB","1DdLqiqvH0w","5 Secrets to HEALTHY SKIN | Unlock the Real Glow | Saurabh Bothra","Overweight","low","no","desc:WEIGHT LOSS"
"SB","1DdLqiqvH0w","5 Secrets to HEALTHY SKIN | Unlock the Real Glow | Saurabh Bothra","Weight Loss","low","no","desc:WEIGHT LOSS"
"SB","Fnt7AJDLHkw","Daily Yoga for WEIGHT LOSS: 15-Minute Workout Routine | Saurabh Bothra Yoga","Overweight","high","yes","title:WEIGHT LOSS | tag:weight loss / yoga for weight loss / workout for weight loss"
"SB","Fnt7AJDLHkw","Daily Yoga for WEIGHT LOSS: 15-Minute Workout Routine | Saurabh Bothra Yoga","Weight Loss","high","yes","title:WEIGHT LOSS | tag:weight loss / yoga for weight loss / workout for weight loss"
"SB","Fnt7AJDLHkw","Daily Yoga for WEIGHT LOSS: 15-Minute Workout Routine | Saurabh Bothra Yoga","Belly Fat","medium","yes","tag:belly fat / workout for belly fat / fast ways to lose belly fat"
"SB","Fnt7AJDLHkw","Daily Yoga for WEIGHT LOSS: 15-Minute Workout Routine | Saurabh Bothra Yoga","Beginner Workout","medium","yes","tag:yoga for beginners / workout at home for beginners / workout for beginners"
"SB","rLm4BZkFALg","Unhealthy Fat vs Healthy Fats | Top Sources of GOOD FATS in India | Saurabh Bothra Yoga","Healthy Eating","low","no","tag:indian food recipe"
"SB","-qtqzeBAYj0","Daily WORKOUT ROUTINE - Exercises, Yoga & Meditation | Quick Morning Fitness | Saurabh Bothra Yoga","Stress","medium-tradition","yes","tradition:Meditation"
"SB","-qtqzeBAYj0","Daily WORKOUT ROUTINE - Exercises, Yoga & Meditation | Quick Morning Fitness | Saurabh Bothra Yoga","Overweight","low","no","tag:morning yoga for weight loss / morning workout for weight loss"
"SB","-qtqzeBAYj0","Daily WORKOUT ROUTINE - Exercises, Yoga & Meditation | Quick Morning Fitness | Saurabh Bothra Yoga","Weight Loss","low","no","tag:morning yoga for weight loss / morning workout for weight loss"
"SB","-qtqzeBAYj0","Daily WORKOUT ROUTINE - Exercises, Yoga & Meditation | Quick Morning Fitness | Saurabh Bothra Yoga","Underweight","low","no","desc:GAIN WEIGHT"
"SB","-qtqzeBAYj0","Daily WORKOUT ROUTINE - Exercises, Yoga & Meditation | Quick Morning Fitness | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:morning yoga for beginners / morning workout for beginners"
"SB","NSPK8b9I4ho","The Best Way to GAIN WEIGHT! | Mistakes, Solutions and Reasons | Saurabh Bothra","Overweight","medium","yes","tag:weight gain / weight gain exercise / weight gain exercise at home for female"
"SB","NSPK8b9I4ho","The Best Way to GAIN WEIGHT! | Mistakes, Solutions and Reasons | Saurabh Bothra","Weight Loss","low","no","tag:healthy weight gain"
"SB","NSPK8b9I4ho","The Best Way to GAIN WEIGHT! | Mistakes, Solutions and Reasons | Saurabh Bothra","Underweight","high","yes","title:GAIN WEIGHT | tag:how to gain weight / healthy weight gain"
"SB","NSPK8b9I4ho","The Best Way to GAIN WEIGHT! | Mistakes, Solutions and Reasons | Saurabh Bothra","Healthy Eating","low","no","tag:weight gain diet plan for men / weight gain diet plan for women"
"SB","NSPK8b9I4ho","The Best Way to GAIN WEIGHT! | Mistakes, Solutions and Reasons | Saurabh Bothra","Poor Concentration","low","no","desc:FOCUS"
"SB","QArcemYQsV0","Daily MEDITATION for Better FOCUS | Guided Meditation | Saurabh Bothra Yoga","Stress","medium-tradition","yes","tag:meditation music relax mind body | tradition:MEDITATION"
"SB","QArcemYQsV0","Daily MEDITATION for Better FOCUS | Guided Meditation | Saurabh Bothra Yoga","Poor Concentration","high","yes","title:FOCUS | tag:focus / concentration / better focus"
"SB","QArcemYQsV0","Daily MEDITATION for Better FOCUS | Guided Meditation | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:meditation for beginners"
"SB","L5xtEBtUveI","10 Natural ways to live a Healthy Lifestyle | Saurabh Bothra","Stress","low","no","tag:boost immunity and reduce stress naturally"
"SB","L5xtEBtUveI","10 Natural ways to live a Healthy Lifestyle | Saurabh Bothra","Immune Weakness","low","no","tag:boost immunity and reduce stress naturally"
"SB","L5xtEBtUveI","10 Natural ways to live a Healthy Lifestyle | Saurabh Bothra","Beginner Workout","low","no","desc:BEGINNER"
"SB","w-yZiHFt6SA","UPPER BODY Exercises for BEGINNERS | Push-up workout at home | Saurabh Bothra","Beginner Workout","high","yes","title:BEGINNER | tag:push ups for beginners / upper body workout no equipment"
"SB","yp072Ag2xEw","9 Balancing Exercises to Improve Coordination and Stability | Saurabh Bothra Yoga","Balance Issues","medium","yes","tag:exercise for balance and stability / exercise for balance problems / exercise for balance seniors"
"SB","yp072Ag2xEw","9 Balancing Exercises to Improve Coordination and Stability | Saurabh Bothra Yoga","Overweight","low","no","desc:WEIGHT LOSS"
"SB","yp072Ag2xEw","9 Balancing Exercises to Improve Coordination and Stability | Saurabh Bothra Yoga","Weight Loss","low","no","desc:WEIGHT LOSS"
"SB","yp072Ag2xEw","9 Balancing Exercises to Improve Coordination and Stability | Saurabh Bothra Yoga","Vertigo","low","no","tag:exercises for balance and dizziness"
"SB","yp072Ag2xEw","9 Balancing Exercises to Improve Coordination and Stability | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:balancing exercises for beginners"
"SB","_EgnbiSZkWM","5 Healthy Snacks for WEIGHT LOSS | Unhealthy Snacks & Alternatives | Saurabh Bothra","Insomnia","low","no","desc:Bedtime Stretch"
"SB","_EgnbiSZkWM","5 Healthy Snacks for WEIGHT LOSS | Unhealthy Snacks & Alternatives | Saurabh Bothra","Sleep","low","no","desc:Bedtime Stretch"
"SB","_EgnbiSZkWM","5 Healthy Snacks for WEIGHT LOSS | Unhealthy Snacks & Alternatives | Saurabh Bothra","Overweight","high","yes","title:WEIGHT LOSS | tag:snacks for weight loss / Snacks for weight loss / Weight loss snack options"
"SB","_EgnbiSZkWM","5 Healthy Snacks for WEIGHT LOSS | Unhealthy Snacks & Alternatives | Saurabh Bothra","Weight Loss","high","yes","title:WEIGHT LOSS | tag:snacks for weight loss / Snacks for weight loss / Weight loss snack options"
"SB","_EgnbiSZkWM","5 Healthy Snacks for WEIGHT LOSS | Unhealthy Snacks & Alternatives | Saurabh Bothra","Ultra-Processed Foods","medium","yes","tag:Junk food alternatives / junk food / Avoid junk food"
"SB","_EgnbiSZkWM","5 Healthy Snacks for WEIGHT LOSS | Unhealthy Snacks & Alternatives | Saurabh Bothra","Healthy Eating","low","no","tag:Nutrition tips / Healthy eating tips"
"SB","whb09T8UBC8","10-Min Bedtime Stretches for Restful Sleep | Saurabh Bothra Yoga","Insomnia","high","yes","title:Bedtime Stretch | tag:sleep exercises for insomnia / sleeping exercises fall asleep / exercise for good sleep"
"SB","whb09T8UBC8","10-Min Bedtime Stretches for Restful Sleep | Saurabh Bothra Yoga","Sleep","high","yes","title:Bedtime Stretch | tag:sleep exercises for insomnia / sleeping exercises fall asleep / exercise for good sleep"
"SB","whb09T8UBC8","10-Min Bedtime Stretches for Restful Sleep | Saurabh Bothra Yoga","Stress","low","no","tag:sleep exercise relaxation"
"SB","whb09T8UBC8","10-Min Bedtime Stretches for Restful Sleep | Saurabh Bothra Yoga","Overweight","medium","yes","tag:sleeping exercise to reduce belly fat / sleeping exercise for belly fat / sleeping exercise for weight loss"
"SB","whb09T8UBC8","10-Min Bedtime Stretches for Restful Sleep | Saurabh Bothra Yoga","Weight Loss","medium","yes","tag:sleeping exercise to reduce belly fat / sleeping exercise for belly fat / sleeping exercise for weight loss"
"SB","whb09T8UBC8","10-Min Bedtime Stretches for Restful Sleep | Saurabh Bothra Yoga","Belly Fat","low","no","tag:sleeping exercise to reduce belly fat / sleeping exercise for belly fat"
"SB","whb09T8UBC8","10-Min Bedtime Stretches for Restful Sleep | Saurabh Bothra Yoga","Fever","low","no","desc:DENGUE"
"SB","umxSz27cKaE","3 Ways to Prevent DENGUE & CHIKUNGUNYA | Solutions for Mosquito-Borne Disease | Saurabh Bothra","Joint Stiffness","medium","yes","tag:joint pain in chikungunya / Joint pain in chikungunya / Fever and joint pain causes"
"SB","umxSz27cKaE","3 Ways to Prevent DENGUE & CHIKUNGUNYA | Solutions for Mosquito-Borne Disease | Saurabh Bothra","Gut Health","low","no","desc:GUT HEALTH"
"SB","umxSz27cKaE","3 Ways to Prevent DENGUE & CHIKUNGUNYA | Solutions for Mosquito-Borne Disease | Saurabh Bothra","Shortness of Breath","low","no","desc:Breathing Exercise"
"SB","umxSz27cKaE","3 Ways to Prevent DENGUE & CHIKUNGUNYA | Solutions for Mosquito-Borne Disease | Saurabh Bothra","Skin Rash","low","no","tag:Dengue rash symptoms"
"SB","umxSz27cKaE","3 Ways to Prevent DENGUE & CHIKUNGUNYA | Solutions for Mosquito-Borne Disease | Saurabh Bothra","Immune Weakness","low","no","tag:Immunity boosting tips"
"SB","umxSz27cKaE","3 Ways to Prevent DENGUE & CHIKUNGUNYA | Solutions for Mosquito-Borne Disease | Saurabh Bothra","Fever","high","yes","title:DENGUE | tag:dengue fever / dengue / dengue symptoms"
"SB","dPfqMXjXImc","Morning Breathing Exercises under 10 Minutes | Daily Pranayama Yoga | Saurabh Bothra Yoga","Stress","low","no","tag:breathing exercises for stress"
"SB","dPfqMXjXImc","Morning Breathing Exercises under 10 Minutes | Daily Pranayama Yoga | Saurabh Bothra Yoga","Anxiety","medium","yes","tag:breathing exercises for anxiety"
"SB","dPfqMXjXImc","Morning Breathing Exercises under 10 Minutes | Daily Pranayama Yoga | Saurabh Bothra Yoga","Overweight","low","no","tag:breathing exercises for weight loss"
"SB","dPfqMXjXImc","Morning Breathing Exercises under 10 Minutes | Daily Pranayama Yoga | Saurabh Bothra Yoga","Weight Loss","low","no","tag:breathing exercises for weight loss"
"SB","dPfqMXjXImc","Morning Breathing Exercises under 10 Minutes | Daily Pranayama Yoga | Saurabh Bothra Yoga","Healthy Eating","low","no","desc:Recipes"
"SB","dPfqMXjXImc","Morning Breathing Exercises under 10 Minutes | Daily Pranayama Yoga | Saurabh Bothra Yoga","Pregnancy Discomfort","low","no","tag:breathing exercises for pregnant women"
"SB","dPfqMXjXImc","Morning Breathing Exercises under 10 Minutes | Daily Pranayama Yoga | Saurabh Bothra Yoga","Shortness of Breath","high","yes","title:Breathing Exercise | tag:breathing exercises / breathing exercises yoga / breathing exercise for morning"
"SB","jZLc_7TTkOw","OATS Explained: Benefits & Recipes | Busting Myths about OATS | Saurabh Bothra Yoga","Indigestion","low","no","tag:oats digestion problem"
"SB","jZLc_7TTkOw","OATS Explained: Benefits & Recipes | Busting Myths about OATS | Saurabh Bothra Yoga","Overweight","medium","yes","tag:oats recipe for weight loss / oats smoothie for weight loss / oats recipe for weight gain"
"SB","jZLc_7TTkOw","OATS Explained: Benefits & Recipes | Busting Myths about OATS | Saurabh Bothra Yoga","Weight Loss","low","no","tag:oats recipe for weight loss / oats smoothie for weight loss"
"SB","jZLc_7TTkOw","OATS Explained: Benefits & Recipes | Busting Myths about OATS | Saurabh Bothra Yoga","Healthy Eating","high","yes","title:Recipes | tag:oats recipe / oats recipe for weight loss / oats breakfast recipe"
"SB","jZLc_7TTkOw","OATS Explained: Benefits & Recipes | Busting Myths about OATS | Saurabh Bothra Yoga","Beginner Workout","low","no","desc:Beginner"
"SB","LCyP3F7gRC4","Daily Stretching Exercises for Beginners | 15-Min Full Body Flexibility | Saurabh Bothra Yoga","Back Pain","medium","yes","tag:stretching exercises for back pain"
"SB","LCyP3F7gRC4","Daily Stretching Exercises for Beginners | 15-Min Full Body Flexibility | Saurabh Bothra Yoga","Overweight","low","no","tag:stretching exercises for weight loss"
"SB","LCyP3F7gRC4","Daily Stretching Exercises for Beginners | 15-Min Full Body Flexibility | Saurabh Bothra Yoga","Weight Loss","low","no","tag:stretching exercises for weight loss"
"SB","LCyP3F7gRC4","Daily Stretching Exercises for Beginners | 15-Min Full Body Flexibility | Saurabh Bothra Yoga","Beginner Workout","high","yes","title:Beginner | tag:stretching exercises for beginners"
"SB","1SS1kp3HtYo","Top 10 Veg Protein Sources in India | Saurabh Bothra Yoga","Overweight","low","no","tag:veg protein diet for weight loss"
"SB","1SS1kp3HtYo","Top 10 Veg Protein Sources in India | Saurabh Bothra Yoga","Weight Loss","low","no","tag:veg protein diet for weight loss"
"SB","1SS1kp3HtYo","Top 10 Veg Protein Sources in India | Saurabh Bothra Yoga","Healthy Eating","low","no","tag:protein breakfast recipes / veg protein recipes"
"SB","EkyHh4eUTHI","11 Easy Stretching Exercises on Chair | Stretch & Relax | Saurabh Bothra","Stress","high","yes","title:Relax"
"SB","EkyHh4eUTHI","11 Easy Stretching Exercises on Chair | Stretch & Relax | Saurabh Bothra","Back Pain","medium","yes","tag:chair exercise for back pain relief"
"SB","EkyHh4eUTHI","11 Easy Stretching Exercises on Chair | Stretch & Relax | Saurabh Bothra","Knee Pain","medium","yes","tag:chair exercise for knee pain"
"SB","EkyHh4eUTHI","11 Easy Stretching Exercises on Chair | Stretch & Relax | Saurabh Bothra","Overweight","medium","yes","tag:sitting exercise for belly fat / sitting exercise for weight loss / sitting exercise to reduce belly fat"
"SB","EkyHh4eUTHI","11 Easy Stretching Exercises on Chair | Stretch & Relax | Saurabh Bothra","Weight Loss","medium","yes","tag:sitting exercise for belly fat / sitting exercise for weight loss / sitting exercise to reduce belly fat"
"SB","EkyHh4eUTHI","11 Easy Stretching Exercises on Chair | Stretch & Relax | Saurabh Bothra","Belly Fat","medium","yes","tag:sitting exercise for belly fat / sitting exercise to reduce belly fat / chair exercises for belly fat"
"SB","EkyHh4eUTHI","11 Easy Stretching Exercises on Chair | Stretch & Relax | Saurabh Bothra","Beginner Workout","low","no","tag:chair yoga"
"SB","YLSYphv_zqw","How to Keep Your PARENTS HEALTHY?","Leg Pain","low","no","desc:LEG PAIN"
"SB","FwvQraHSyE4","LEG PAIN Relief Exercise at Home | Daily 12-Minute Routine | Saurabh Bothra","Leg Pain","high","yes","title:LEG PAIN | tag:leg pain relief exercises / leg pain / leg pain home remedies"
"SB","HOfqMa2MxRk","Rice vs Roti: Which is Healthier for Weight Loss? | Nutrition Facts & More | Saurabh Bothra","Diabetes","low","no","tag:rice vs roti for diabetics"
"SB","HOfqMa2MxRk","Rice vs Roti: Which is Healthier for Weight Loss? | Nutrition Facts & More | Saurabh Bothra","Overweight","high","yes","title:Weight Loss | tag:rice vs roti for weight loss / rice vs roti for weight gain / rice vs roti for fat loss"
"SB","HOfqMa2MxRk","Rice vs Roti: Which is Healthier for Weight Loss? | Nutrition Facts & More | Saurabh Bothra","Weight Loss","high","yes","title:Weight Loss | tag:rice vs roti for weight loss / rice vs roti for fat loss"
"SB","HOfqMa2MxRk","Rice vs Roti: Which is Healthier for Weight Loss? | Nutrition Facts & More | Saurabh Bothra","Healthy Eating","high","yes","title:Nutrition | tag:rice vs roti nutrition"
"SB","-nUS6E7pwNk","Question & Answer with Saurabh Bothra: 100th Video Special","Diabetes","low","no","desc:DIABET"
"SB","-nUS6E7pwNk","Question & Answer with Saurabh Bothra: 100th Video Special","Stress","low","no","tag:Stress management"
"SB","-nUS6E7pwNk","Question & Answer with Saurabh Bothra: 100th Video Special","Joint Stiffness","low","no","tag:joint pain"
"SB","-nUS6E7pwNk","Question & Answer with Saurabh Bothra: 100th Video Special","Beginner Workout","low","no","tag:Yoga for beginners"
"SB","5TnGSRzGrFY","Best Way to Prevent DIABETES! | Insulin Resistance Explained | Saurabh Bothra","Diabetes","high","yes","title:DIABET | tag:diabetes / type 2 diabetes"
"SB","5TnGSRzGrFY","Best Way to Prevent DIABETES! | Insulin Resistance Explained | Saurabh Bothra","Insulin Resistance","high","yes","title:Insulin Resist | tag:insulin resistance / insulin resistance diet / insulin resistance kya hota hai"
"SB","5TnGSRzGrFY","Best Way to Prevent DIABETES! | Insulin Resistance Explained | Saurabh Bothra","Beginner Workout","low","no","desc:Beginner"
"SB","1HegMTiTIDQ","Daily Core-Strengthening Exercises for Beginners | Core Workout | Saurabh Bothra","High Blood Pressure","low","no","desc:HIGH BP"
"SB","1HegMTiTIDQ","Daily Core-Strengthening Exercises for Beginners | Core Workout | Saurabh Bothra","Weak Core","high","yes","title:Core Workout"
"SB","1HegMTiTIDQ","Daily Core-Strengthening Exercises for Beginners | Core Workout | Saurabh Bothra","Beginner Workout","high","yes","title:Beginner"
"SB","dOCC2yhA-Ec","Best way to Control HIGH BP! | 5 Food & Habits to Maintain Blood Pressure | Saurabh Bothra","High Blood Pressure","high","yes","title:HIGH BP | tag:blood pressure control karne ka tarika / blood pressure / blood pressure control"
"SB","dOCC2yhA-Ec","Best way to Control HIGH BP! | 5 Food & Habits to Maintain Blood Pressure | Saurabh Bothra","Chest Pain","low","no","desc:HEART ATTACK"
"SB","GO2pWBpOpCM","HEART ATTACK! - Causes & Preventions | Saurabh Bothra","Chest Pain","high","yes","title:HEART ATTACK | tag:heart attack / heart attack symptoms / heart attack symptoms in hindi"
"SB","GO2pWBpOpCM","HEART ATTACK! - Causes & Preventions | Saurabh Bothra","Shortness of Breath","low","no","desc:Breathing Exercise"
"SB","OtHPzU0-t2Y","Daily Breathing Exercises in 12 Minutes | Better Health & Wellness | Saurabh Bothra","Stress","low","no","tag:breathing exercises for stress"
"SB","OtHPzU0-t2Y","Daily Breathing Exercises in 12 Minutes | Better Health & Wellness | Saurabh Bothra","Anxiety","medium","yes","tag:breathing exercises for anxiety"
"SB","OtHPzU0-t2Y","Daily Breathing Exercises in 12 Minutes | Better Health & Wellness | Saurabh Bothra","Poor Circulation","low","no","desc:Circulation"
"SB","OtHPzU0-t2Y","Daily Breathing Exercises in 12 Minutes | Better Health & Wellness | Saurabh Bothra","Overweight","low","no","tag:breathing exercises for weight loss"
"SB","OtHPzU0-t2Y","Daily Breathing Exercises in 12 Minutes | Better Health & Wellness | Saurabh Bothra","Weight Loss","low","no","tag:breathing exercises for weight loss"
"SB","OtHPzU0-t2Y","Daily Breathing Exercises in 12 Minutes | Better Health & Wellness | Saurabh Bothra","Pregnancy Discomfort","low","no","tag:breathing exercises for pregnant women"
"SB","OtHPzU0-t2Y","Daily Breathing Exercises in 12 Minutes | Better Health & Wellness | Saurabh Bothra","Shortness of Breath","high","yes","title:Breathing Exercise | tag:breathing exercises / breathing exercises for anxiety / breathing exercises for pregnant women"
"SB","JcZo9OSCS_Q","7-Minute Daily Workout to Control Blood Circulation | Control Diabetes | Saurabh Bothra","Diabetes","high","yes","title:Diabet | tag:diabetes exercise / diabetes exercise level 1 / diabetes exercise level 2"
"SB","JcZo9OSCS_Q","7-Minute Daily Workout to Control Blood Circulation | Control Diabetes | Saurabh Bothra","Poor Circulation","high","yes","title:Circulation | tag:blood circulation / blood circulation exercise / blood circulation exercise for full body"
"SB","LoIE2kI3T7g","5 Secrets to HEALTHY DINNER | Stop These Mistakes Today! | Saurabh Bothra","Back Pain","low","no","desc:BACK PAIN"
"SB","LoIE2kI3T7g","5 Secrets to HEALTHY DINNER | Stop These Mistakes Today! | Saurabh Bothra","Balance Issues","low","no","tag:balanced diet"
"SB","LoIE2kI3T7g","5 Secrets to HEALTHY DINNER | Stop These Mistakes Today! | Saurabh Bothra","Overweight","low","no","tag:dinner recipes for weight loss"
"SB","LoIE2kI3T7g","5 Secrets to HEALTHY DINNER | Stop These Mistakes Today! | Saurabh Bothra","Weight Loss","low","no","tag:dinner recipes for weight loss"
"SB","LoIE2kI3T7g","5 Secrets to HEALTHY DINNER | Stop These Mistakes Today! | Saurabh Bothra","Healthy Eating","medium","yes","tag:balanced diet / dinner recipes / dinner recipes indian vegetarian"
"SB","vxHu1VUSC4k","Daily Exercise for BACK PAIN | 15-Min Workout at home | Saurabh Bothra","Back Pain","high","yes","title:BACK PAIN | tag:back pain relief exercises / back pain / back pain relief"
"SB","vxHu1VUSC4k","Daily Exercise for BACK PAIN | 15-Min Workout at home | Saurabh Bothra","Poor Posture","low","no","tag:back posture exercises"
"SB","vxHu1VUSC4k","Daily Exercise for BACK PAIN | 15-Min Workout at home | Saurabh Bothra","Liver Disorder","low","no","desc:Liver"
"SB","FXpQ3JtNAMU","STOP Fatty Liver Disease Naturally! | 5 Daily Habits for Liver Health | Saurabh Bothra","Liver Disorder","high","yes","title:Liver | tag:fatty liver treatment / fatty liver symptoms / fatty liver"
"SB","FXpQ3JtNAMU","STOP Fatty Liver Disease Naturally! | 5 Daily Habits for Liver Health | Saurabh Bothra","Fatty Liver","high","yes","title:Fatty Liver | tag:fatty liver treatment / fatty liver symptoms / fatty liver"
"SB","tXJCuFxaDZk","Daily 5-Minute Gratitude MEDITATION | Saurabh Bothra","Stress","medium-tradition","yes","tradition:MEDITATION"
"SB","tXJCuFxaDZk","Daily 5-Minute Gratitude MEDITATION | Saurabh Bothra","Skin Acne","low","no","desc:Pimple"
"SB","DzcBheg_4Oo","Get rid of PIMPLE & ACNE Naturally | Real Causes & Effective Solutions | Saurabh Bothra","Stress","low","no","desc:STRESS"
"SB","DzcBheg_4Oo","Get rid of PIMPLE & ACNE Naturally | Real Causes & Effective Solutions | Saurabh Bothra","Skin Acne","high","yes","title:PIMPLE | tag:pimples / pimples removal on face at home / pimples removal"
"SB","DzcBheg_4Oo","Get rid of PIMPLE & ACNE Naturally | Real Causes & Effective Solutions | Saurabh Bothra","Dry Skin","medium","yes","tag:acne prone skin care / skincare"
"SB","x2wBS6sjpjM","Daily MEDITATION under 10-Minutes | Meditation music | Saurabh Bothra","Stress","medium-tradition","yes","tag:meditation music relax mind body | tradition:MEDITATION"
"SB","x2wBS6sjpjM","Daily MEDITATION under 10-Minutes | Meditation music | Saurabh Bothra","Anxiety","medium","yes","tag:meditation for anxiety"
"SB","x2wBS6sjpjM","Daily MEDITATION under 10-Minutes | Meditation music | Saurabh Bothra","Beginner Workout","low","no","tag:daily meditation for beginners / meditation for beginners"
"SB","QXImUFPtnpY","5 Everyday BAD HABITS & Their ALTERNATIVES | Saurabh Bothra","Acid Reflux","low","no","desc:Acidity"
"SB","QXImUFPtnpY","5 Everyday BAD HABITS & Their ALTERNATIVES | Saurabh Bothra","Beginner Workout","low","no","desc:Chair Yoga"
"SB","DRo2XM8TEA0","7-Min Daily SHOULDER PAIN Exercises | Saurabh Bothra","Shoulder Pain","high","yes","title:SHOULDER PAIN | tag:shoulder pain relief exercises / shoulder pain / shoulder exercises | desc:shoulder pain"
"SB","DRo2XM8TEA0","7-Min Daily SHOULDER PAIN Exercises | Saurabh Bothra","Joint Stiffness","low","no","desc:stiffness"
"SB","dHUBobOfEe4","All about MICROGREENS in one Video! | Benefits & Easy Process | Saurabh Bothra","Knee Pain","low","no","desc:KNEE"
"SB","dHUBobOfEe4","All about MICROGREENS in one Video! | Benefits & Easy Process | Saurabh Bothra","Healthy Eating","medium","yes","tag:microgreens recipe / microgreens recipe hindi / quick micro greens recipe"
"SB","yXfCJD79wqE","Daily KNEE-PAIN Exercises | 15-Min Knee-Strengthening | Saurabh Bothra","Knee Pain","high","yes","title:KNEE | tag:knee pain / knee exercise / knee exercises | desc:knees"
"SB","recSIcikE54","5 Seeds for Daily Health & Wellbeing | Must-Include Superfoods | Saurabh Bothra","Overweight","medium","yes","tag:chia seeds for weight loss / chia seeds for weight gain / flax seeds weight loss"
"SB","recSIcikE54","5 Seeds for Daily Health & Wellbeing | Must-Include Superfoods | Saurabh Bothra","Weight Loss","medium","yes","tag:chia seeds for weight loss / flax seeds weight loss / seeds for weight loss"
"SB","recSIcikE54","5 Seeds for Daily Health & Wellbeing | Must-Include Superfoods | Saurabh Bothra","Healthy Eating","high","yes","title:Superfood | tag:chia seeds recipe / flax seed recipes"
"SB","recSIcikE54","5 Seeds for Daily Health & Wellbeing | Must-Include Superfoods | Saurabh Bothra","Hair Loss","medium","yes","tag:flax seeds for hair growth / seeds for hair growth"
"SB","yJctzFcoFQQ","10 Dangerous Items for WOMEN with Safer Alternatives | Saurabh Bothra","Stress","low","no","desc:STRESS"
"SB","yJctzFcoFQQ","10 Dangerous Items for WOMEN with Safer Alternatives | Saurabh Bothra","Balance Issues","low","no","tag:hormonal balance"
"SB","yJctzFcoFQQ","10 Dangerous Items for WOMEN with Safer Alternatives | Saurabh Bothra","Poor Circulation","low","no","desc:Blood Flow"
"SB","yJctzFcoFQQ","10 Dangerous Items for WOMEN with Safer Alternatives | Saurabh Bothra","Allergies","medium","yes","tag:aggravate allergies"
"SB","jGGoiXT7YoY","Improve your Blood Flow & Circulation | Exercises & Explanation | Saurabh Bothra","Poor Circulation","high","yes","title:Blood Flow | tag:blood flow / blood flow exercise / blood flow in heart"
"SB","jGGoiXT7YoY","Improve your Blood Flow & Circulation | Exercises & Explanation | Saurabh Bothra","Beginner Workout","low","no","desc:Chair Yoga"
"SB","KFzXh11pdCc","10-Minute Chair Yoga for Beginners | Simple Daily Fitness | Saurabh Bothra","Knee Pain","medium","yes","tag:chair yoga for knee pain"
"SB","KFzXh11pdCc","10-Minute Chair Yoga for Beginners | Simple Daily Fitness | Saurabh Bothra","Overweight","medium","yes","tag:yoga for weight loss / yoga for belly fat / chair yoga for weight loss"
"SB","KFzXh11pdCc","10-Minute Chair Yoga for Beginners | Simple Daily Fitness | Saurabh Bothra","Weight Loss","medium","yes","tag:yoga for weight loss / yoga for belly fat / chair yoga for weight loss"
"SB","KFzXh11pdCc","10-Minute Chair Yoga for Beginners | Simple Daily Fitness | Saurabh Bothra","Belly Fat","low","no","tag:yoga for belly fat"
"SB","KFzXh11pdCc","10-Minute Chair Yoga for Beginners | Simple Daily Fitness | Saurabh Bothra","Beginner Workout","high","yes","title:Chair Yoga | tag:yoga for beginners / chair yoga / chair yoga for seniors"
"SB","OKSjNuYrbOw","The TRUTH about SUPPLEMENTS! | Risks & Benefits | Saurabh Bothra","Overweight","medium","yes","tag:supplements for weight loss / supplements for weight gain / supplements for fat loss"
"SB","OKSjNuYrbOw","The TRUTH about SUPPLEMENTS! | Risks & Benefits | Saurabh Bothra","Weight Loss","low","no","tag:supplements for weight loss / supplements for fat loss"
"SB","OKSjNuYrbOw","The TRUTH about SUPPLEMENTS! | Risks & Benefits | Saurabh Bothra","Healthy Eating","low","no","desc:Healthy Eating"
"SB","OKSjNuYrbOw","The TRUTH about SUPPLEMENTS! | Risks & Benefits | Saurabh Bothra","Dry Skin","low","no","tag:supplements for glowing skin"
"SB","OKSjNuYrbOw","The TRUTH about SUPPLEMENTS! | Risks & Benefits | Saurabh Bothra","Hair Loss","medium","yes","tag:supplements for hair growth / supplements for hair growth and thickness"
"SB","OKSjNuYrbOw","The TRUTH about SUPPLEMENTS! | Risks & Benefits | Saurabh Bothra","Beginner Workout","low","no","tag:supplements for beginners"
"SB","xO1AJG2SMJI","All about VEGETARIAN PROTEIN | Sources & Easy Habits | Saurabh Bothra","Overweight","low","no","tag:protein powder for weight gain / protein shake for weight gain"
"SB","xO1AJG2SMJI","All about VEGETARIAN PROTEIN | Sources & Easy Habits | Saurabh Bothra","Healthy Eating","low","no","tag:protein breakfast recipes / nutrition"
"SB","T1c2D8uK-pg","How to Live LONGER & HEALTHIER? | 6 Habits for a BETTER You | Saurabh Bothra","Stress","low","no","desc:STRESS"
"SB","T1c2D8uK-pg","How to Live LONGER & HEALTHIER? | 6 Habits for a BETTER You | Saurabh Bothra","Overweight","low","no","tag:healthy diet plan for weight loss"
"SB","T1c2D8uK-pg","How to Live LONGER & HEALTHIER? | 6 Habits for a BETTER You | Saurabh Bothra","Weight Loss","low","no","tag:healthy diet plan for weight loss"
"SB","T1c2D8uK-pg","How to Live LONGER & HEALTHIER? | 6 Habits for a BETTER You | Saurabh Bothra","Healthy Eating","low","no","tag:healthy diet plan for weight loss"
"SB","T1c2D8uK-pg","How to Live LONGER & HEALTHIER? | 6 Habits for a BETTER You | Saurabh Bothra","Memory Loss","low","no","desc:MEMORY"
"SB","07VHKRRllTo","How to Correct HUNCH BACK? | 6 Easy Exercises | Saurabh Bothra","Fatigue","low","no","desc:ENERGY LEVEL"
"SB","07VHKRRllTo","How to Correct HUNCH BACK? | 6 Easy Exercises | Saurabh Bothra","Low Energy","low","no","desc:ENERGY LEVEL"
"SB","07VHKRRllTo","How to Correct HUNCH BACK? | 6 Easy Exercises | Saurabh Bothra","Poor Posture","medium","yes","tag:back posture / bad posture / how to have good posture | desc:POSTURE"
"SB","07VHKRRllTo","How to Correct HUNCH BACK? | 6 Easy Exercises | Saurabh Bothra","Slouching","high","yes","title:HUNCH | tag:hunch back / hunchback / hunch back problems"
"SB","07VHKRRllTo","How to Correct HUNCH BACK? | 6 Easy Exercises | Saurabh Bothra","Ultra-Processed Foods","low","no","desc:JUNK FOOD"
"SB","QSW0DJjfAsU","JUNK FOOD vs ENERGY LEVELS | 3 foods for HIGH ENERGY | Saurabh Bothra","Fatigue","high","yes","title:ENERGY LEVEL | tag:energy levels / low energy"
"SB","QSW0DJjfAsU","JUNK FOOD vs ENERGY LEVELS | 3 foods for HIGH ENERGY | Saurabh Bothra","Low Energy","high","yes","title:ENERGY LEVEL | tag:energy levels / low energy"
"SB","QSW0DJjfAsU","JUNK FOOD vs ENERGY LEVELS | 3 foods for HIGH ENERGY | Saurabh Bothra","Ultra-Processed Foods","high","yes","title:JUNK FOOD | tag:junk food / junk food and healthy food / junk food video"
"SB","1qCk0RaT0kg","Why I do YOGA EVERYDAY! | 1550+ Days & Counting","Overweight","medium","yes","tag:yoga for weight loss / weight loss yoga / yoga for fat loss"
"SB","1qCk0RaT0kg","Why I do YOGA EVERYDAY! | 1550+ Days & Counting","Weight Loss","medium","yes","tag:yoga for weight loss / weight loss yoga / yoga for fat loss"
"SB","1qCk0RaT0kg","Why I do YOGA EVERYDAY! | 1550+ Days & Counting","Menstrual Pain","medium","yes","tag:yoga menstrual phases / yoga menstrual cycle"
"SB","1qCk0RaT0kg","Why I do YOGA EVERYDAY! | 1550+ Days & Counting","Beginner Workout","low","no","tag:yoga for beginners / yoga for beginners by saurabh bothra | desc:Beginner"
"SB","QfMuY8floRo","5 Harmful Items in Kitchen & their Alternatives | Saurabh Bothra","Sugar","medium","yes","tag:sugar / harmful sugar / sugary drinks"
"SB","QfMuY8floRo","5 Harmful Items in Kitchen & their Alternatives | Saurabh Bothra","Healthy Eating","low","no","tag:healthy diet"
"SB","lAmE8K--HNg","Fix your ELBOW PAIN | Tennis Elbow Relief | Saurabh Bothra","Overweight","low","no","desc:Fat Loss"
"SB","lAmE8K--HNg","Fix your ELBOW PAIN | Tennis Elbow Relief | Saurabh Bothra","Weight Loss","low","no","desc:Fat Loss"
"SB","J1CwqpmOt6s","Fat Loss vs Weight Loss | Steps to your DREAM SHAPE | Saurabh Bothra","Overweight","high","yes","title:Fat Loss | tag:weight loss / fat loss / weight loss vs fat loss"
"SB","J1CwqpmOt6s","Fat Loss vs Weight Loss | Steps to your DREAM SHAPE | Saurabh Bothra","Weight Loss","high","yes","title:Fat Loss | tag:weight loss / fat loss / weight loss vs fat loss"
"SB","J1CwqpmOt6s","Fat Loss vs Weight Loss | Steps to your DREAM SHAPE | Saurabh Bothra","Sugar","low","no","desc:SUGAR"
"SB","J1CwqpmOt6s","Fat Loss vs Weight Loss | Steps to your DREAM SHAPE | Saurabh Bothra","Healthy Eating","low","no","tag:fat loss diet plan for men"
"SB","efqlNgB6c5w","5 Reasons to QUIT SUGAR! | HARMFUL EFFECTS | Saurabh Bothra","Sugar","high","yes","title:SUGAR | tag:sugar / harmful effects of sugar / sugar is harmful | desc:Sugar"
"SB","I77hh5I69gA","Daily Pranayama under 15-Minutes | Breathing Exercises & Yoga | Saurabh Bothra","Overweight","low","no","tag:pranayama yoga for weight loss"
"SB","I77hh5I69gA","Daily Pranayama under 15-Minutes | Breathing Exercises & Yoga | Saurabh Bothra","Weight Loss","low","no","tag:pranayama yoga for weight loss"
"SB","I77hh5I69gA","Daily Pranayama under 15-Minutes | Breathing Exercises & Yoga | Saurabh Bothra","Shortness of Breath","high","yes","title:Breathing Exercise | desc:Breathing Exercise"
"SB","I77hh5I69gA","Daily Pranayama under 15-Minutes | Breathing Exercises & Yoga | Saurabh Bothra","Beginner Workout","low","no","tag:pranayama for beginners / pranayama yoga for beginners | desc:Beginner"
"SB","tA8E4l8Dj34","10-Minute Yoga for Beginners | Daily Fitness | Saurabh Bothra","Overweight","low","no","tag:yoga for weight loss"
"SB","tA8E4l8Dj34","10-Minute Yoga for Beginners | Daily Fitness | Saurabh Bothra","Weight Loss","low","no","tag:yoga for weight loss"
"SB","tA8E4l8Dj34","10-Minute Yoga for Beginners | Daily Fitness | Saurabh Bothra","Beginner Workout","high","yes","title:Beginner | tag:beginner yoga / yoga for beginners"
"SB","kL4fxo2CJXA","How to STOP HAIRFALL? | Causes and Solutions Explained | Saurabh Bothra","Dry Skin","low","no","desc:Skincare"
"SB","kL4fxo2CJXA","How to STOP HAIRFALL? | Causes and Solutions Explained | Saurabh Bothra","Hair Loss","medium","yes","tag:hairfall and hair growth treatment at home / hair fall / hairfall and hair growth"
"SB","kL4fxo2CJXA","How to STOP HAIRFALL? | Causes and Solutions Explained | Saurabh Bothra","Dandruff","medium","yes","tag:hairfall and dandruff treatment at home"
"SB","Z9MYzZRs_38","CAN’T do Surya Namaskars? TRY THIS! | Saurabh Bothra Yoga","Overweight","low","no","tag:surya namaskar asanas for weight loss"
"SB","Z9MYzZRs_38","CAN’T do Surya Namaskars? TRY THIS! | Saurabh Bothra Yoga","Weight Loss","low","no","tag:surya namaskar asanas for weight loss"
"SB","Z9MYzZRs_38","CAN’T do Surya Namaskars? TRY THIS! | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:suryanamaskar asan for beginners"
"SB","Ni6LWqFK7Vo","Fitness in 4 Minutes | Daily TABATA | Saurabh Bothra","Overweight","low","no","tag:tabata workout for weight loss / daily workout to lose weight"
"SB","Ni6LWqFK7Vo","Fitness in 4 Minutes | Daily TABATA | Saurabh Bothra","Weight Loss","low","no","tag:tabata workout for weight loss / daily workout to lose weight"
"SB","Ni6LWqFK7Vo","Fitness in 4 Minutes | Daily TABATA | Saurabh Bothra","Dry Skin","low","no","desc:Skincare"
"SB","Ni6LWqFK7Vo","Fitness in 4 Minutes | Daily TABATA | Saurabh Bothra","Beginner Workout","low","no","tag:tabata workout for beginners"
"SB","0Q0x2nOOCNg","Skincare Habits You Can't Miss | Natural Solutions | Saurabh Bothra","Skin Acne","low","no","tag:skincare routıne for acne prone skin"
"SB","0Q0x2nOOCNg","Skincare Habits You Can't Miss | Natural Solutions | Saurabh Bothra","Dry Skin","high","yes","title:Skincare | tag:skin care / skin care routıne / skin care tips"
"SB","0Q0x2nOOCNg","Skincare Habits You Can't Miss | Natural Solutions | Saurabh Bothra","Beginner Workout","low","no","tag:skincare routıne for beginners / skincare for beginners"
"SB","wzsk3NEbO58","How to keep BONES HEALTHY? | Food & Exercises for Strong Bones | Saurabh Bothra","Calcium Deficiency","low","no","tag:calcium"
"SB","wzsk3NEbO58","How to keep BONES HEALTHY? | Food & Exercises for Strong Bones | Saurabh Bothra","Osteoporosis","high","yes","title:Strong Bones | tag:bone health / bone health food / bone health natural"
"SB","wzsk3NEbO58","How to keep BONES HEALTHY? | Food & Exercises for Strong Bones | Saurabh Bothra","Frozen Shoulder","low","no","desc:Frozen Shoulder"
"SB","wzsk3NEbO58","How to keep BONES HEALTHY? | Food & Exercises for Strong Bones | Saurabh Bothra","Healthy Eating","low","no","tag:nutritions for healthy bones"
"SB","7zQsSW8IqJA","Frozen Shoulder Relief | Easy Exercises You Can Do at Home | Saurabh Bothra","Stress","low","no","desc:Stress"
"SB","7zQsSW8IqJA","Frozen Shoulder Relief | Easy Exercises You Can Do at Home | Saurabh Bothra","Shoulder Pain","medium","yes","tag:shoulder mobility / shoulder mobility exercises / frozen shoulder exercise at home"
"SB","7zQsSW8IqJA","Frozen Shoulder Relief | Easy Exercises You Can Do at Home | Saurabh Bothra","Frozen Shoulder","high","yes","title:Frozen Shoulder | tag:frozen shoulder / frozen shoulders / how to cure frozen shoulder?"
"SB","8TTABLdGCKI","5-Minute Stress Buster | BOX BREATHING Exercises That Work | Saurabh Bothra","Stress","high","yes","title:Stress | desc:stress"
"SB","8TTABLdGCKI","5-Minute Stress Buster | BOX BREATHING Exercises That Work | Saurabh Bothra","Shortness of Breath","high","yes","title:BREATHING Exercise | tag:test your lung capacity / how to increase lung capacity / healthy lung capacity"
"SB","vD0QTKMCGQE","4-Minute Daily Fitness Routine | TABATA Version 2 | Saurabh Bothra","Beginner Workout","low","no","tag:easy workout"
"SB","CGSUyJlCLLM","How to STOP SMOKING? | Saurabh Bothra","Dental Pain","medium","yes","tag:nicotine gums / nicotine gums vs smoking"
"SB","j-XO9WxBqAA","VARICOSE VEINS explained under 10 minutes | Saurabh Bothra Yoga","Diabetes","low","no","desc:Diabet"
"SB","j-XO9WxBqAA","VARICOSE VEINS explained under 10 minutes | Saurabh Bothra Yoga","Varicose Veins","high","yes","title:VARICOSE | tag:varicose veins / varicose vein / what is varicose veins"
"SB","j-XO9WxBqAA","VARICOSE VEINS explained under 10 minutes | Saurabh Bothra Yoga","Edema","low","no","tag:swelling in varicose veins"
"SB","j-XO9WxBqAA","VARICOSE VEINS explained under 10 minutes | Saurabh Bothra Yoga","Swelling","medium","yes","tag:swelling in varicose veins"
"SB","wZaWPQNsOxE","EFFECTIVE Solutions for Diabetes | Tips to control Blood Sugar & Insulin Levels | #saurabhbothra","Diabetes","high","yes","title:Diabet | tag:diabetes / reverse your diabetes / diabetic"
"SB","wZaWPQNsOxE","EFFECTIVE Solutions for Diabetes | Tips to control Blood Sugar & Insulin Levels | #saurabhbothra","Sugar","high","yes","title:Sugar | tag:blood sugar level / control blood sugar level / how to control blood sugar level"
"SB","wZaWPQNsOxE","EFFECTIVE Solutions for Diabetes | Tips to control Blood Sugar & Insulin Levels | #saurabhbothra","Blood Sugar","high","yes","title:Blood Sugar | tag:blood sugar level / control blood sugar level / how to control blood sugar level"
"SB","wZaWPQNsOxE","EFFECTIVE Solutions for Diabetes | Tips to control Blood Sugar & Insulin Levels | #saurabhbothra","Insulin Resistance","high","yes","title:Insulin | tag:insulin level / control insulin / control insulin level"
"SB","wZaWPQNsOxE","EFFECTIVE Solutions for Diabetes | Tips to control Blood Sugar & Insulin Levels | #saurabhbothra","Healthy Eating","low","no","tag:what to eat in diabetes"
"SB","wZaWPQNsOxE","EFFECTIVE Solutions for Diabetes | Tips to control Blood Sugar & Insulin Levels | #saurabhbothra","Memory Loss","low","no","desc:MEMORY"
"SB","d6mF2qjdKGs","How to IMPROVE your MEMORY at ANY AGE? | 3 Brain Exercises that Work! | Saurabh Bothra","Fatigue","low","no","desc:Boost Energy"
"SB","d6mF2qjdKGs","How to IMPROVE your MEMORY at ANY AGE? | 3 Brain Exercises that Work! | Saurabh Bothra","Low Energy","low","no","desc:Boost Energy"
"SB","d6mF2qjdKGs","How to IMPROVE your MEMORY at ANY AGE? | 3 Brain Exercises that Work! | Saurabh Bothra","Depression","medium","yes","tag:depression"
"SB","d6mF2qjdKGs","How to IMPROVE your MEMORY at ANY AGE? | 3 Brain Exercises that Work! | Saurabh Bothra","Overweight","low","no","desc:lose weight"
"SB","d6mF2qjdKGs","How to IMPROVE your MEMORY at ANY AGE? | 3 Brain Exercises that Work! | Saurabh Bothra","Weight Loss","low","no","desc:lose weight"
"SB","d6mF2qjdKGs","How to IMPROVE your MEMORY at ANY AGE? | 3 Brain Exercises that Work! | Saurabh Bothra","Healthy Eating","low","no","desc:Superfood"
"SB","d6mF2qjdKGs","How to IMPROVE your MEMORY at ANY AGE? | 3 Brain Exercises that Work! | Saurabh Bothra","Memory Loss","high","yes","title:MEMORY | tag:memory loss / how to enhance the memory / memory test"
"SB","d6mF2qjdKGs","How to IMPROVE your MEMORY at ANY AGE? | 3 Brain Exercises that Work! | Saurabh Bothra","Poor Concentration","high","yes","title:Brain Exercise | tag:brain exercise / best brain exercises / how to do brain exercise"
"SB","d6mF2qjdKGs","How to IMPROVE your MEMORY at ANY AGE? | 3 Brain Exercises that Work! | Saurabh Bothra","Brain Fog","high","yes","title:Brain Exercise | tag:brain exercise / best brain exercises / how to do brain exercise"
"SB","d6mF2qjdKGs","How to IMPROVE your MEMORY at ANY AGE? | 3 Brain Exercises that Work! | Saurabh Bothra","Cognitive Decline","high","yes","title:Brain Exercise | tag:brain exercise / cognitive / dementia"
"SB","bGgbt55vdrE","10 Superfoods You MUST EAT to Loose Weight, Boost Energy, Clear Skin | Saurabh Bothra Hindi","Fatigue","high","yes","title:Boost Energy"
"SB","bGgbt55vdrE","10 Superfoods You MUST EAT to Loose Weight, Boost Energy, Clear Skin | Saurabh Bothra Hindi","Low Energy","high","yes","title:Boost Energy"
"SB","bGgbt55vdrE","10 Superfoods You MUST EAT to Loose Weight, Boost Energy, Clear Skin | Saurabh Bothra Hindi","Overweight","low","no","desc:BELLY FAT"
"SB","bGgbt55vdrE","10 Superfoods You MUST EAT to Loose Weight, Boost Energy, Clear Skin | Saurabh Bothra Hindi","Weight Loss","low","no","desc:BELLY FAT"
"SB","bGgbt55vdrE","10 Superfoods You MUST EAT to Loose Weight, Boost Energy, Clear Skin | Saurabh Bothra Hindi","Belly Fat","low","no","desc:BELLY FAT"
"SB","bGgbt55vdrE","10 Superfoods You MUST EAT to Loose Weight, Boost Energy, Clear Skin | Saurabh Bothra Hindi","Healthy Eating","high","yes","title:Superfood | tag:superfood"
"SB","bGgbt55vdrE","10 Superfoods You MUST EAT to Loose Weight, Boost Energy, Clear Skin | Saurabh Bothra Hindi","Immune Weakness","low","no","tag:immunity / boost immunity"
"SB","hwHFwFynJgw","The ONLY way to REDUCE BELLY FAT that works | Saurabh Bothra Hindi","Stress","low","no","desc:STRESS"
"SB","hwHFwFynJgw","The ONLY way to REDUCE BELLY FAT that works | Saurabh Bothra Hindi","Overweight","high","yes","title:BELLY FAT | tag:belly fat / fat loss / how to lose weight"
"SB","hwHFwFynJgw","The ONLY way to REDUCE BELLY FAT that works | Saurabh Bothra Hindi","Weight Loss","high","yes","title:BELLY FAT | tag:belly fat / fat loss / how to lose weight"
"SB","hwHFwFynJgw","The ONLY way to REDUCE BELLY FAT that works | Saurabh Bothra Hindi","Belly Fat","high","yes","title:BELLY FAT | tag:belly fat / belly fat loss / how to lose belly fat"
"SB","B0cAubjKI4E","Is STRESS Killing You? | 5 Effective ways to DEAL with it | Saurabh Bothra","Insomnia","medium","yes","tag:insomnia / meditation for insomnia"
"SB","B0cAubjKI4E","Is STRESS Killing You? | 5 Effective ways to DEAL with it | Saurabh Bothra","Sleep","medium","yes","tag:insomnia / meditation for insomnia"
"SB","B0cAubjKI4E","Is STRESS Killing You? | 5 Effective ways to DEAL with it | Saurabh Bothra","Stress","high","yes","title:STRESS | tag:stress / stress meditation / meditation stress"
"SB","B0cAubjKI4E","Is STRESS Killing You? | 5 Effective ways to DEAL with it | Saurabh Bothra","Anxiety","medium","yes","tag:meditation for anxiety / anxiety meditation / meditation for anxiety relief"
"SB","B0cAubjKI4E","Is STRESS Killing You? | 5 Effective ways to DEAL with it | Saurabh Bothra","Depression","medium","yes","tag:depression / mediation for depression"
"SB","QOgBzZ_Fixw","10 Practical Solutions for HORMONAL IMBALANCE | #saurabhbothra","Stress","low","no","tag:stress"
"SB","QOgBzZ_Fixw","10 Practical Solutions for HORMONAL IMBALANCE | #saurabhbothra","Gut Health","low","no","tag:gut health"
"SB","QOgBzZ_Fixw","10 Practical Solutions for HORMONAL IMBALANCE | #saurabhbothra","PCOS","medium","yes","tag:pcod / pcos / solutions for pcod"
"SB","Cs50B92Cpek","Dark Truths about PALM OIL | Saurabh Bothra | Saurabh Bothra","Beginner Workout","low","no","desc:Beginner"
"SB","UJ1L3Kpdgw0","Step by Step SURYANAMASKAR for Beginners | Saurabh Bothra Yoga","Beginner Workout","high","yes","title:Beginner"
"SB","HJXG4R6UxFo","Why is Eating Nuts so IMPORTANT? | Saurabh Bothra","Healthy Eating","medium","yes","tag:recipes / healthy recipes / recipes of dry fruits"
"SB","HJXG4R6UxFo","Why is Eating Nuts so IMPORTANT? | Saurabh Bothra","Inflammation","low","no","desc:INFLAMMAT"
"SB","b8orQzNEQOU","Why is INFLAMMATION so DANGEROUS! and 5 Ways to Prevent it! | Saurabh Bothra","Diabetes","low","no","tag:diabetes"
"SB","b8orQzNEQOU","Why is INFLAMMATION so DANGEROUS! and 5 Ways to Prevent it! | Saurabh Bothra","Gut Health","medium","yes","tag:gut / gut problem / gut issues"
"SB","b8orQzNEQOU","Why is INFLAMMATION so DANGEROUS! and 5 Ways to Prevent it! | Saurabh Bothra","Inflammation","high","yes","title:INFLAMMAT | tag:inflammation / inflammation cure / inflammation cause"
"SB","N_K8xRnRhJ4","WE are BETTER TOGETHER! | @guinnessworldrecords | Saurabh Bothra Yoga","Acid Reflux","low","no","desc:Acidity"
"SB","eHUhGUnYlHo","Your Stomach NEEDS THIS! | 5 Ways to Cure Acidity | Saurabh Bothra","Acid Reflux","high","yes","title:Acidity | tag:acidity / stomach acidity / bye bye acidity"
"SB","C1sPcGcBRqA","Daily 4-Minutes Workout to Stay FIT | TABATA | Saurabh Bothra","Beginner Workout","medium","yes","tag:Tabata for beginners / workout for beginners / easy workout"
"SB","OBW9pHjyyow","ARE YOU Really HEALTHY? | 10 HEALTH MARKERS to keep in check | Saurabh Bothra","High Blood Pressure","low","no","tag:blood pressure | desc:Hypertension"
"SB","OBW9pHjyyow","ARE YOU Really HEALTHY? | 10 HEALTH MARKERS to keep in check | Saurabh Bothra","High Cholesterol","low","no","tag:cholesterol"
"SB","OBW9pHjyyow","ARE YOU Really HEALTHY? | 10 HEALTH MARKERS to keep in check | Saurabh Bothra","Thyroid Disorder","medium","yes","tag:TSH test / thyroid"
"SB","OBW9pHjyyow","ARE YOU Really HEALTHY? | 10 HEALTH MARKERS to keep in check | Saurabh Bothra","Vitamin D Deficiency","low","no","tag:vitamin d"
"SB","OBW9pHjyyow","ARE YOU Really HEALTHY? | 10 HEALTH MARKERS to keep in check | Saurabh Bothra","Iron Deficiency","medium","yes","tag:haemoglobin / haemoglobin test"
"SB","OBW9pHjyyow","ARE YOU Really HEALTHY? | 10 HEALTH MARKERS to keep in check | Saurabh Bothra","B12 Deficiency","medium","yes","tag:vitamin b12 / vit b12"
"SB","OBW9pHjyyow","ARE YOU Really HEALTHY? | 10 HEALTH MARKERS to keep in check | Saurabh Bothra","Heart Palpitations","low","no","tag:heart rate"
"SB","OBW9pHjyyow","ARE YOU Really HEALTHY? | 10 HEALTH MARKERS to keep in check | Saurabh Bothra","Belly Fat","low","no","tag:waist to height ratio"
"SB","OBW9pHjyyow","ARE YOU Really HEALTHY? | 10 HEALTH MARKERS to keep in check | Saurabh Bothra","Insulin Resistance","low","no","tag:insulin"
"SB","_KB18nR27F8","HIGH BP? Do THIS Everyday for 15 Min | PRANAYAM for Hypertension | Saurabh Bothra Follow Along","High Blood Pressure","high","yes","title:HIGH BP | tag:high blood pressure / yoga for high bp / yoga for high blood pressure"
"SB","suaMUBYO8nk","BEWARE! Are you Sitting too Much? | Why No Exercise is Dangerous! | Saurabh Bothra","Stress","low","no","tag:stress"
"SB","suaMUBYO8nk","BEWARE! Are you Sitting too Much? | Why No Exercise is Dangerous! | Saurabh Bothra","Anxiety","low","no","tag:Nervous System"
"SB","suaMUBYO8nk","BEWARE! Are you Sitting too Much? | Why No Exercise is Dangerous! | Saurabh Bothra","Depression","medium","yes","tag:mental health / depression"
"SB","suaMUBYO8nk","BEWARE! Are you Sitting too Much? | Why No Exercise is Dangerous! | Saurabh Bothra","Indigestion","low","no","tag:Digestive System"
"SB","suaMUBYO8nk","BEWARE! Are you Sitting too Much? | Why No Exercise is Dangerous! | Saurabh Bothra","Immune Weakness","low","no","tag:Immune System"
"SB","lWuYUjitny4","How to Naturally Increase Oxygen Consumption? | BOLT Breathing Exercise | Saurabh Bothra Yoga","Stress","low","no","tag:relaxing breathing exercise"
"SB","lWuYUjitny4","How to Naturally Increase Oxygen Consumption? | BOLT Breathing Exercise | Saurabh Bothra Yoga","Anxiety","medium","yes","tag:breathing exercise for anxiety"
"SB","lWuYUjitny4","How to Naturally Increase Oxygen Consumption? | BOLT Breathing Exercise | Saurabh Bothra Yoga","Shortness of Breath","high","yes","title:Breathing Exercise | tag:breathing exercise / 5 minute breathing exercise / morning breathing exercise"
"SB","lWuYUjitny4","How to Naturally Increase Oxygen Consumption? | BOLT Breathing Exercise | Saurabh Bothra Yoga","Immune Weakness","low","no","desc:Immun"
"SB","MtVGm8hJocY","How to BOOST Immunity Naturally! 5 Foods & Habits Revealed | Saurabh Bothra","Immune Weakness","high","yes","title:Immun | tag:immune system / the immune system / immune system crash course"
"SB","MtVGm8hJocY","How to BOOST Immunity Naturally! 5 Foods & Habits Revealed | Saurabh Bothra","Beginner Workout","low","no","desc:Chair Yoga"
"SB","ihcBeW0eMWc","Chair Yoga for Beginners: Boost Energy & Health in Just 10 Minutes! | Saurabh Bothra Yoga","Fatigue","high","yes","title:Boost Energy"
"SB","ihcBeW0eMWc","Chair Yoga for Beginners: Boost Energy & Health in Just 10 Minutes! | Saurabh Bothra Yoga","Low Energy","high","yes","title:Boost Energy"
"SB","ihcBeW0eMWc","Chair Yoga for Beginners: Boost Energy & Health in Just 10 Minutes! | Saurabh Bothra Yoga","Overweight","low","no","tag:chair yoga for weight loss / chair yoga for seniors to lose belly fat"
"SB","ihcBeW0eMWc","Chair Yoga for Beginners: Boost Energy & Health in Just 10 Minutes! | Saurabh Bothra Yoga","Weight Loss","low","no","tag:chair yoga for weight loss / chair yoga for seniors to lose belly fat"
"SB","ihcBeW0eMWc","Chair Yoga for Beginners: Boost Energy & Health in Just 10 Minutes! | Saurabh Bothra Yoga","Belly Fat","low","no","tag:chair yoga for seniors to lose belly fat"
"SB","ihcBeW0eMWc","Chair Yoga for Beginners: Boost Energy & Health in Just 10 Minutes! | Saurabh Bothra Yoga","Beginner Workout","high","yes","title:Chair Yoga | tag:chair yoga for seniors / chair yoga / chair yoga for weight loss"
"SB","jl5-s6_VFWg","Why Is Poor Sleep SO Dangerous For Your Health? | Saurabh Bothra Yoga","Insomnia","medium","yes","tag:healthy sleep / healthy sleep habits / healthy sleeping habits"
"SB","jl5-s6_VFWg","Why Is Poor Sleep SO Dangerous For Your Health? | Saurabh Bothra Yoga","Sleep","medium","yes","tag:healthy sleep / healthy sleep habits / healthy sleeping habits"
"SB","jl5-s6_VFWg","Why Is Poor Sleep SO Dangerous For Your Health? | Saurabh Bothra Yoga","Depression","low","no","tag:lack of sleep effects on mental health"
"SB","jl5-s6_VFWg","Why Is Poor Sleep SO Dangerous For Your Health? | Saurabh Bothra Yoga","Overweight","low","no","tag:does lack of sleep cause weight gain"
"SB","jl5-s6_VFWg","Why Is Poor Sleep SO Dangerous For Your Health? | Saurabh Bothra Yoga","Sugar","low","no","desc:Sugar"
"SB","jl5-s6_VFWg","Why Is Poor Sleep SO Dangerous For Your Health? | Saurabh Bothra Yoga","Blood Sugar","low","no","desc:Blood Sugar"
"SB","jl5-s6_VFWg","Why Is Poor Sleep SO Dangerous For Your Health? | Saurabh Bothra Yoga","Headache","medium","yes","tag:lack of sleep headache"
"SB","iQfs3Lfn5GM","#1 Best Way to Control Blood Sugar Levels | Saurabh Bothra","Overweight","low","no","tag:healthy eating for weight loss"
"SB","iQfs3Lfn5GM","#1 Best Way to Control Blood Sugar Levels | Saurabh Bothra","Weight Loss","low","no","tag:healthy eating for weight loss"
"SB","iQfs3Lfn5GM","#1 Best Way to Control Blood Sugar Levels | Saurabh Bothra","Sugar","high","yes","title:Sugar"
"SB","iQfs3Lfn5GM","#1 Best Way to Control Blood Sugar Levels | Saurabh Bothra","Blood Sugar","high","yes","title:Blood Sugar"
"SB","iQfs3Lfn5GM","#1 Best Way to Control Blood Sugar Levels | Saurabh Bothra","Healthy Eating","medium","yes","tag:healthy eating / healthy eating for weight loss / food with nutrition"
"SB","iQfs3Lfn5GM","#1 Best Way to Control Blood Sugar Levels | Saurabh Bothra","Beginner Workout","low","no","tag:eating healthy for beginners"
"SB","IlwyGxYtYDw","Do THIS for Morning Energy | 7 BEST Breakfast Foods | Saurabh Bothra","Overweight","low","no","tag:healthy food for weight loss"
"SB","IlwyGxYtYDw","Do THIS for Morning Energy | 7 BEST Breakfast Foods | Saurabh Bothra","Weight Loss","low","no","tag:healthy food for weight loss"
"SB","IlwyGxYtYDw","Do THIS for Morning Energy | 7 BEST Breakfast Foods | Saurabh Bothra","Healthy Eating","medium","yes","tag:breakfast recipes / easy breakfast recipes / morning breakfast recipes | desc:Recipe"
"SB","wf4SjJVBK9g","Why Eating Healthy is NOT Enough? | Gut Health | Saurabh Bothra","Indigestion","low","no","tag:how to improve gut health and digestion"
"SB","wf4SjJVBK9g","Why Eating Healthy is NOT Enough? | Gut Health | Saurabh Bothra","Gut Health","high","yes","title:Gut Health | tag:gut health / how to improve gut health / gut health diet"
"SB","wf4SjJVBK9g","Why Eating Healthy is NOT Enough? | Gut Health | Saurabh Bothra","Overweight","low","no","tag:gut health and weight loss"
"SB","wf4SjJVBK9g","Why Eating Healthy is NOT Enough? | Gut Health | Saurabh Bothra","Weight Loss","low","no","tag:gut health and weight loss"
"SB","wf4SjJVBK9g","Why Eating Healthy is NOT Enough? | Gut Health | Saurabh Bothra","Healthy Eating","low","no","tag:gut health recipes / healthy diet | desc:Healthy Eating"
"SB","ZD8nZARDmaY","Why 90% FAIL at Healthy Eating & How YOU CAN Succeed! | Saurabh Bothra","Healthy Eating","high","yes","title:Healthy Eating | tag:healthy eating / healthy eating habits / healthy eating recipes"
"SB","ZD8nZARDmaY","Why 90% FAIL at Healthy Eating & How YOU CAN Succeed! | Saurabh Bothra","Liver Disorder","low","no","desc:LIVER"
"SB","ZD8nZARDmaY","Why 90% FAIL at Healthy Eating & How YOU CAN Succeed! | Saurabh Bothra","Beginner Workout","low","no","tag:eating healthy for beginners / how to start eating healthy for beginners"
"SB","qfyjAjAxM7U","LIVER Health EXPLAINED : Facts, Symptoms, Diet & Solutions | Saurabh Bothra","Liver Disorder","high","yes","title:LIVER | tag:liver / liver health / liver problems"
"SB","qfyjAjAxM7U","LIVER Health EXPLAINED : Facts, Symptoms, Diet & Solutions | Saurabh Bothra","Fatty Liver","medium","yes","tag:fatty liver treatment / fatty liver / fatty liver symptoms"
"SB","qfyjAjAxM7U","LIVER Health EXPLAINED : Facts, Symptoms, Diet & Solutions | Saurabh Bothra","Frequent Infections","low","no","tag:liver infection"
"SB","7z3dIupRStI","KEGEL Exercises: Unlock Your Pelvic Strength | Saurabh Bothra Yoga","Menstrual Pain","low","no","desc:PERIOD PAIN"
"SB","7z3dIupRStI","KEGEL Exercises: Unlock Your Pelvic Strength | Saurabh Bothra Yoga","Pregnancy Discomfort","low","no","tag:kegel exercise for pregnant women"
"SB","tF1b0dQ35r4","Solutions for PERIOD PAIN | Saurabh Bothra Yoga","Back Pain","medium","yes","tag:period back pain relief exercises"
"SB","tF1b0dQ35r4","Solutions for PERIOD PAIN | Saurabh Bothra Yoga","Menstrual Pain","high","yes","title:PERIOD PAIN | tag:period pain relief / period pain / period pain relief exercises"
"SB","Wbn2-YvoPPQ","Unlock the Secret Power of FIBER in Your Diet! | Anti-Ageing, Digestion & More | Saurabh Bothra","Diabetes","low","no","tag:diabetes"
"SB","Wbn2-YvoPPQ","Unlock the Secret Power of FIBER in Your Diet! | Anti-Ageing, Digestion & More | Saurabh Bothra","Balance Issues","low","no","tag:balanced diet"
"SB","Wbn2-YvoPPQ","Unlock the Secret Power of FIBER in Your Diet! | Anti-Ageing, Digestion & More | Saurabh Bothra","Indigestion","high","yes","title:Digestion"
"SB","Wbn2-YvoPPQ","Unlock the Secret Power of FIBER in Your Diet! | Anti-Ageing, Digestion & More | Saurabh Bothra","Constipation","medium","yes","tag:fiber foods for constipation / constipation"
"SB","Wbn2-YvoPPQ","Unlock the Secret Power of FIBER in Your Diet! | Anti-Ageing, Digestion & More | Saurabh Bothra","Overweight","low","no","tag:fiber food for weight loss / weight loss"
"SB","Wbn2-YvoPPQ","Unlock the Secret Power of FIBER in Your Diet! | Anti-Ageing, Digestion & More | Saurabh Bothra","Weight Loss","low","no","tag:fiber food for weight loss / weight loss"
"SB","Wbn2-YvoPPQ","Unlock the Secret Power of FIBER in Your Diet! | Anti-Ageing, Digestion & More | Saurabh Bothra","Healthy Eating","high","yes","title:in Your Diet | tag:balanced diet | desc:Recipe"
"SB","Wbn2-YvoPPQ","Unlock the Secret Power of FIBER in Your Diet! | Anti-Ageing, Digestion & More | Saurabh Bothra","Menopause Symptoms","low","no","desc:Menopaus"
"SB","Wbn2-YvoPPQ","Unlock the Secret Power of FIBER in Your Diet! | Anti-Ageing, Digestion & More | Saurabh Bothra","Menopause","low","no","desc:Menopaus"
"SB","33qq2Ua8tNA","Menopause in India: Breaking Down Myths and Realities | Saurabh Bothra Hindi","Stress","low","no","tag:stress"
"SB","33qq2Ua8tNA","Menopause in India: Breaking Down Myths and Realities | Saurabh Bothra Hindi","Mood Swings","medium","yes","tag:mood swings"
"SB","33qq2Ua8tNA","Menopause in India: Breaking Down Myths and Realities | Saurabh Bothra Hindi","Overweight","low","no","tag:menopause weight loss / menopause belly fat how to get rid of"
"SB","33qq2Ua8tNA","Menopause in India: Breaking Down Myths and Realities | Saurabh Bothra Hindi","Weight Loss","low","no","tag:menopause weight loss / menopause belly fat how to get rid of"
"SB","33qq2Ua8tNA","Menopause in India: Breaking Down Myths and Realities | Saurabh Bothra Hindi","Belly Fat","low","no","tag:menopause belly fat how to get rid of"
"SB","33qq2Ua8tNA","Menopause in India: Breaking Down Myths and Realities | Saurabh Bothra Hindi","Healthy Eating","low","no","desc:Diet plan"
"SB","33qq2Ua8tNA","Menopause in India: Breaking Down Myths and Realities | Saurabh Bothra Hindi","Menstrual Pain","low","no","tag:period pain"
"SB","33qq2Ua8tNA","Menopause in India: Breaking Down Myths and Realities | Saurabh Bothra Hindi","Menopause Symptoms","high","yes","title:Menopaus | tag:menopause symptoms / menopause / menopause in women"
"SB","33qq2Ua8tNA","Menopause in India: Breaking Down Myths and Realities | Saurabh Bothra Hindi","Menopause","high","yes","title:Menopaus | tag:menopause symptoms / menopause / menopause in women"
"SB","NDnEViJaldM","SUPER ACTIVE even at 74? | DR. KIRAN BEDI shares her SECRETS to a Healthy Life | Saurabh Bothra","Insomnia","low","no","desc:Bed Time YOGA"
"SB","NDnEViJaldM","SUPER ACTIVE even at 74? | DR. KIRAN BEDI shares her SECRETS to a Healthy Life | Saurabh Bothra","Sleep","low","no","desc:Bed Time YOGA"
"SB","NDnEViJaldM","SUPER ACTIVE even at 74? | DR. KIRAN BEDI shares her SECRETS to a Healthy Life | Saurabh Bothra","Mood Swings","medium","yes","tag:mood swings / how to handle mood swings"
"SB","RAHrwW1_qsE","Bed Time YOGA for Peaceful Sleep | Saurabh Bothra Yoga","High Cholesterol","low","no","desc:CHOLESTEROL"
"SB","RAHrwW1_qsE","Bed Time YOGA for Peaceful Sleep | Saurabh Bothra Yoga","Insomnia","high","yes","title:Bed Time YOGA | tag:yoga for good sleep / yoga for better sleep / deep sleep yoga"
"SB","RAHrwW1_qsE","Bed Time YOGA for Peaceful Sleep | Saurabh Bothra Yoga","Sleep","high","yes","title:Bed Time YOGA | tag:yoga for good sleep / yoga for better sleep / deep sleep yoga"
"SB","RAHrwW1_qsE","Bed Time YOGA for Peaceful Sleep | Saurabh Bothra Yoga","Stress","low","no","tag:yoga for sleep and relaxation"
"SB","RAHrwW1_qsE","Bed Time YOGA for Peaceful Sleep | Saurabh Bothra Yoga","Snoring","low","no","tag:yoga for sleep apnea"
"SB","RAHrwW1_qsE","Bed Time YOGA for Peaceful Sleep | Saurabh Bothra Yoga","Knee Pain","low","no","desc:KNEE PAIN"
"SB","p6nVYeiXohg","IMPORTANT FACTS about CHOLESTEROL you NEED to Know! | Saurabh Bothra","High Blood Pressure","low","no","desc:High BLOOD PRESSURE"
"SB","p6nVYeiXohg","IMPORTANT FACTS about CHOLESTEROL you NEED to Know! | Saurabh Bothra","High Cholesterol","high","yes","title:CHOLESTEROL | tag:cholesterol / cholesterol control food / cholesterol control"
"SB","QD-7Gg6xtnY","YOUR Heart Needs THIS! | High BP and Heart Health | Saurabh Bothra Yoga","High Blood Pressure","high","yes","title:High BP | tag:blood pressure / blood pressure control / blood pressure measurement"
"SB","QD-7Gg6xtnY","YOUR Heart Needs THIS! | High BP and Heart Health | Saurabh Bothra Yoga","Low Blood Pressure","medium","yes","tag:low blood pressure
High / low blood pressure treatment / low blood pressure symptoms"
"SB","QD-7Gg6xtnY","YOUR Heart Needs THIS! | High BP and Heart Health | Saurabh Bothra Yoga","Overweight","low","no","desc:LOSE WEIGHT"
"SB","QD-7Gg6xtnY","YOUR Heart Needs THIS! | High BP and Heart Health | Saurabh Bothra Yoga","Weight Loss","low","no","desc:LOSE WEIGHT"
"SB","ptXAkdmanSc","The BEST way to LOSE WEIGHT | 10 Effective Tips | Saurabh Bothra","Overweight","high","yes","title:LOSE WEIGHT | tag:weight loss / weight loss diet / weight loss journey"
"SB","ptXAkdmanSc","The BEST way to LOSE WEIGHT | 10 Effective Tips | Saurabh Bothra","Weight Loss","high","yes","title:LOSE WEIGHT | tag:weight loss / weight loss diet / weight loss journey"
"SB","ptXAkdmanSc","The BEST way to LOSE WEIGHT | 10 Effective Tips | Saurabh Bothra","Healthy Eating","low","no","tag:diet plan to lose weight fast / what to eat to lose weight"
"SB","ptXAkdmanSc","The BEST way to LOSE WEIGHT | 10 Effective Tips | Saurabh Bothra","Eye Strain","low","no","desc:EYE YOGA"
"SB","4l85ddf6jrU","Effective EYE YOGA for Healthy Eyes! | Saurabh Bothra Yoga","Eye Strain","high","yes","title:EYE YOGA"
"SB","4l85ddf6jrU","Effective EYE YOGA for Healthy Eyes! | Saurabh Bothra Yoga","Blurry Vision","medium","yes","tag:how to improve eyesight / eyesight improvement / how to improve eyesight naturally at home"
"SB","O3RQfEd6dEE","10 Signs of NUTRIENT DEFICIENCY | Facts, Symptoms & Bonus Tips | Saurabh Bothra","Vitamin D Deficiency","medium","yes","tag:vitamin d deficiency symptoms / vitamin d deficiency"
"SB","O3RQfEd6dEE","10 Signs of NUTRIENT DEFICIENCY | Facts, Symptoms & Bonus Tips | Saurabh Bothra","Iron Deficiency","medium","yes","tag:iron deficiency / iron deficiency symptoms"
"SB","O3RQfEd6dEE","10 Signs of NUTRIENT DEFICIENCY | Facts, Symptoms & Bonus Tips | Saurabh Bothra","B12 Deficiency","medium","yes","tag:b12 deficiency symptoms / vitamin b12 deficiency symptoms / b12 deficiency"
"SB","J6iu4eK9UdE","I can't believe THIS WORKS So Well! | Do This for an Incredibly Better SLEEP!","Insomnia","high","yes","title:Better SLEEP | tag:good sleep"
"SB","J6iu4eK9UdE","I can't believe THIS WORKS So Well! | Do This for an Incredibly Better SLEEP!","Sleep","high","yes","title:Better SLEEP | tag:good sleep"
"SB","J6iu4eK9UdE","I can't believe THIS WORKS So Well! | Do This for an Incredibly Better SLEEP!","Stress","low","no","tag:calm sleep"
"SB","hr_98S1K76Y","5 ANTI-AGEING Habits to look YOUNGER | Reverse Your Age | Saurabh Bothra Yoga","Insomnia","low","no","tag:better sleep"
"SB","hr_98S1K76Y","5 ANTI-AGEING Habits to look YOUNGER | Reverse Your Age | Saurabh Bothra Yoga","Sleep","medium","yes","tag:better sleep"
"SB","hr_98S1K76Y","5 ANTI-AGEING Habits to look YOUNGER | Reverse Your Age | Saurabh Bothra Yoga","Neck Pain","low","no","desc:NECK"
"SB","hr_98S1K76Y","5 ANTI-AGEING Habits to look YOUNGER | Reverse Your Age | Saurabh Bothra Yoga","Shortness of Breath","low","no","tag:slow breathing exercise
High"
"SB","hr_98S1K76Y","5 ANTI-AGEING Habits to look YOUNGER | Reverse Your Age | Saurabh Bothra Yoga","Dry Skin","low","no","tag:anti ageing skincare"
"SB","hr_98S1K76Y","5 ANTI-AGEING Habits to look YOUNGER | Reverse Your Age | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:pranayama for beginners"
"SB","0P0khjYKNlQ","6 Exercises for NECK MOBILITY | Follow Along Video in Hindi | Saurabh Bothra Yoga","Neck Pain","high","yes","title:NECK | tag:neck mobility exercises / neck mobility / neck pain relief exercises | desc:Neck"
"SB","0P0khjYKNlQ","6 Exercises for NECK MOBILITY | Follow Along Video in Hindi | Saurabh Bothra Yoga","Shoulder Pain","medium","yes","tag:yoga for neck and shoulder pain"
"SB","Fls_l7e7omk","I Can't Believe We DID THIS! | International Yoga Day | Saurabh Bothra Yoga","Insomnia","low","no","desc:DEEP SLEEP"
"SB","Fls_l7e7omk","I Can't Believe We DID THIS! | International Yoga Day | Saurabh Bothra Yoga","Sleep","low","no","desc:DEEP SLEEP"
"SB","Fls_l7e7omk","I Can't Believe We DID THIS! | International Yoga Day | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:yoga for beginners"
"SB","GX8TPloZLRQ","10 Minutes YOG NIDRA meditation for DEEP SLEEP | Saurabh Bothra Yoga","Insomnia","high","yes","title:DEEP SLEEP | tag:yoga nidra
High / yoga nidra meditation / yoga nidra sleep meditation
High"
"SB","GX8TPloZLRQ","10 Minutes YOG NIDRA meditation for DEEP SLEEP | Saurabh Bothra Yoga","Sleep","high","yes","title:DEEP SLEEP | tag:yoga nidra
High / yoga nidra meditation / yoga nidra sleep meditation
High"
"SB","GX8TPloZLRQ","10 Minutes YOG NIDRA meditation for DEEP SLEEP | Saurabh Bothra Yoga","Stress","medium-tradition","yes","tradition:meditation | desc:stress"
"SB","GX8TPloZLRQ","10 Minutes YOG NIDRA meditation for DEEP SLEEP | Saurabh Bothra Yoga","Back Pain","low","no","desc:BACK PAIN"
"SB","zy_ooU96znI","9 Exercises for BACK PAIN RELIEF in Hindi | Follow Along | Saurabh Bothra Yoga","Thyroid Disorder","low","no","desc:THYROID"
"SB","zy_ooU96znI","9 Exercises for BACK PAIN RELIEF in Hindi | Follow Along | Saurabh Bothra Yoga","Back Pain","high","yes","title:BACK PAIN | tag:back pain relief exercises / lower back pain exercises / back pain"
"SB","Ho0I4AOcY30","How to Deal with THYROID? | Natural Remedies & Causes | Saurabh Bothra Hindi","Thyroid Disorder","high","yes","title:THYROID | tag:thyroid / thyroid symptoms / thyroid ke lakshan"
"SB","Ho0I4AOcY30","How to Deal with THYROID? | Natural Remedies & Causes | Saurabh Bothra Hindi","Insomnia","low","no","desc:Sleep Quality"
"SB","Ho0I4AOcY30","How to Deal with THYROID? | Natural Remedies & Causes | Saurabh Bothra Hindi","Sleep","low","no","desc:Sleep Quality"
"SB","Ho0I4AOcY30","How to Deal with THYROID? | Natural Remedies & Causes | Saurabh Bothra Hindi","Overweight","low","no","tag:thyroid diet for weight loss"
"SB","Ho0I4AOcY30","How to Deal with THYROID? | Natural Remedies & Causes | Saurabh Bothra Hindi","Weight Loss","low","no","tag:thyroid diet for weight loss"
"SB","Ho0I4AOcY30","How to Deal with THYROID? | Natural Remedies & Causes | Saurabh Bothra Hindi","Healthy Eating","low","no","desc:Diet plan"
"SB","Ho0I4AOcY30","How to Deal with THYROID? | Natural Remedies & Causes | Saurabh Bothra Hindi","PCOS","low","no","desc:PCOS"
"SB","HAnRMtz8eKQ","Don't ignore PCOS / PCOD | Symptoms & Remedies Explained in HINDI | @saurabhbothra","Poor Posture","low","no","desc:POSTURE"
"SB","HAnRMtz8eKQ","Don't ignore PCOS / PCOD | Symptoms & Remedies Explained in HINDI | @saurabhbothra","Overweight","low","no","tag:pcos diet for weight loss / pcod diet chart for weight loss"
"SB","HAnRMtz8eKQ","Don't ignore PCOS / PCOD | Symptoms & Remedies Explained in HINDI | @saurabhbothra","Weight Loss","low","no","tag:pcos diet for weight loss / pcod diet chart for weight loss"
"SB","HAnRMtz8eKQ","Don't ignore PCOS / PCOD | Symptoms & Remedies Explained in HINDI | @saurabhbothra","PCOS","high","yes","title:PCOS | tag:pcod kya hota hai / pcod yoga exercises / pcod"
"SB","fpREuYVUYc8","Correct your BAD POSTURE in 15 minutes | Pain Relief & Posture correction exercises | Saurabh Bothra","B12 Deficiency","low","no","desc:Vitamin B12"
"SB","fpREuYVUYc8","Correct your BAD POSTURE in 15 minutes | Pain Relief & Posture correction exercises | Saurabh Bothra","Back Pain","medium","yes","tag:back pain relief exercises / upper back pain relief exercises / yoga for back pain relief"
"SB","fpREuYVUYc8","Correct your BAD POSTURE in 15 minutes | Pain Relief & Posture correction exercises | Saurabh Bothra","Neck Pain","medium","yes","tag:neck pain relief exercises / neck pain / yoga for neck and shoulder pain"
"SB","fpREuYVUYc8","Correct your BAD POSTURE in 15 minutes | Pain Relief & Posture correction exercises | Saurabh Bothra","Shoulder Pain","medium","yes","tag:yoga for neck and shoulder pain"
"SB","fpREuYVUYc8","Correct your BAD POSTURE in 15 minutes | Pain Relief & Posture correction exercises | Saurabh Bothra","Poor Posture","high","yes","title:POSTURE | tag:posture correction exercises / posture correction belt / body posture correction"
"SB","WlgVfzvBkOA","Why Vitamin B12 is so IMPORTANT? | Benefits, Deficiency and Practical tips | Saurabh Bothra Hindi","B12 Deficiency","high","yes","title:Vitamin B12 | tag:vitamin b12 foods / vitamin b12 / b12 vitamin foods"
"SB","WlgVfzvBkOA","Why Vitamin B12 is so IMPORTANT? | Benefits, Deficiency and Practical tips | Saurabh Bothra Hindi","Fatigue","medium","yes","tag:fatigue / no fatigue"
"SB","WlgVfzvBkOA","Why Vitamin B12 is so IMPORTANT? | Benefits, Deficiency and Practical tips | Saurabh Bothra Hindi","Low Energy","medium","yes","tag:fatigue / no fatigue"
"SB","WlgVfzvBkOA","Why Vitamin B12 is so IMPORTANT? | Benefits, Deficiency and Practical tips | Saurabh Bothra Hindi","Depression","medium","yes","tag:depression"
"SB","WlgVfzvBkOA","Why Vitamin B12 is so IMPORTANT? | Benefits, Deficiency and Practical tips | Saurabh Bothra Hindi","Gut Health","medium","yes","tag:fermented foods / fermented foods for gut health / gut health"
"SB","WlgVfzvBkOA","Why Vitamin B12 is so IMPORTANT? | Benefits, Deficiency and Practical tips | Saurabh Bothra Hindi","Overweight","low","no","tag:gut health and weight loss"
"SB","WlgVfzvBkOA","Why Vitamin B12 is so IMPORTANT? | Benefits, Deficiency and Practical tips | Saurabh Bothra Hindi","Weight Loss","low","no","tag:gut health and weight loss"
"SB","SOJ_N4kymTE","The Reality of Cooking OIL | Facts, Recommendations and Bonus Cooking Tips | Saurabh Bothra Hindi","Healthy Eating","low","no","tag:sesame oil recipe"
"SB","J05qcopKhOo","8 Amazing Exercises for KNEE PAIN RELIEF in Hindi | Saurabh Bothra Yoga","Knee Pain","high","yes","title:KNEE PAIN | tag:knee pain exercises
High / knee pain / knee pain relief | desc:Knee Pain"
"SB","J05qcopKhOo","8 Amazing Exercises for KNEE PAIN RELIEF in Hindi | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:basic exercises for beginners at home"
"SB","9R-xvu3pLrI","Only SURYANAMASKAR video you need to watch! | Saurabh Bothra Yoga","High Blood Pressure","low","no","desc:high blood pressure"
"SB","9R-xvu3pLrI","Only SURYANAMASKAR video you need to watch! | Saurabh Bothra Yoga","Overweight","medium","yes","tag:surya namaskar for weight loss / fat loss / belly fat loss"
"SB","9R-xvu3pLrI","Only SURYANAMASKAR video you need to watch! | Saurabh Bothra Yoga","Weight Loss","medium","yes","tag:surya namaskar for weight loss / fat loss / belly fat loss"
"SB","9R-xvu3pLrI","Only SURYANAMASKAR video you need to watch! | Saurabh Bothra Yoga","Belly Fat","low","no","tag:belly fat loss"
"SB","9R-xvu3pLrI","Only SURYANAMASKAR video you need to watch! | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:surya namaskar for beginners"
"SB","EVksw5lYgLM","IS SUN BAD! for You? | Life-Changing Effects of Sunlight | Saurabh Bothra","Insomnia","medium","yes","tag:how to improve sleep quality / asmr video boost your sleep quality / improve sleep quality"
"SB","EVksw5lYgLM","IS SUN BAD! for You? | Life-Changing Effects of Sunlight | Saurabh Bothra","Sleep","medium","yes","tag:how to improve sleep quality / asmr video boost your sleep quality / improve sleep quality"
"SB","EVksw5lYgLM","IS SUN BAD! for You? | Life-Changing Effects of Sunlight | Saurabh Bothra","Depression","medium","yes","tag:mental health / men's mental health / mental health awareness"
"SB","EVksw5lYgLM","IS SUN BAD! for You? | Life-Changing Effects of Sunlight | Saurabh Bothra","Immune Weakness","medium","yes","tag:immunity power kaise badhaye / immunity / immunity physiology
High"
"SB","168HmF3_j58","Top 5 DIETS truths you need to know! | What is Best Diet plan? | Saurabh Bothra","Diabetes","low","no","tag:diabetic diet meal plan"
"SB","168HmF3_j58","Top 5 DIETS truths you need to know! | What is Best Diet plan? | Saurabh Bothra","Overweight","medium","yes","tag:weight loss diet / diet plan to lose weight fast / fat loss diet"
"SB","168HmF3_j58","Top 5 DIETS truths you need to know! | What is Best Diet plan? | Saurabh Bothra","Weight Loss","medium","yes","tag:weight loss diet / diet plan to lose weight fast / fat loss diet"
"SB","168HmF3_j58","Top 5 DIETS truths you need to know! | What is Best Diet plan? | Saurabh Bothra","Healthy Eating","high","yes","title:Diet plan | tag:diet plan to lose weight fast / diet plan / weight loss diet plan for women"
"SB","58AtmJld4bI","The Silent Epidemic : Vitamin D Deficiency | Symptoms & Practical Solutions in HINDI@saurabhbothra","Vitamin D Deficiency","high","yes","title:Vitamin D | tag:vitamin d / vitamin d deficiency symptoms / vitamin d deficiency"
"SB","58AtmJld4bI","The Silent Epidemic : Vitamin D Deficiency | Symptoms & Practical Solutions in HINDI@saurabhbothra","Calcium Deficiency","medium","yes","tag:calcium and vitamin d3 tablets ip / shelcal 500 calcium with vitamin d3 hindi"
"SB","58AtmJld4bI","The Silent Epidemic : Vitamin D Deficiency | Symptoms & Practical Solutions in HINDI@saurabhbothra","Back Pain","medium","yes","tag:back pain"
"SB","58AtmJld4bI","The Silent Epidemic : Vitamin D Deficiency | Symptoms & Practical Solutions in HINDI@saurabhbothra","Numbness or Tingling","low","no","desc:numb"
"SB","kgC1rEqFlsA","3 Effective Ways to Wake UP FRESH | How to Increase your Energy Levels | Saurabh Bothra Hindi","Vitamin D Deficiency","low","no","tag:vitamin d"
"SB","kgC1rEqFlsA","3 Effective Ways to Wake UP FRESH | How to Increase your Energy Levels | Saurabh Bothra Hindi","Insomnia","medium","yes","tag:deep sleep / sleep cycle"
"SB","kgC1rEqFlsA","3 Effective Ways to Wake UP FRESH | How to Increase your Energy Levels | Saurabh Bothra Hindi","Sleep","medium","yes","tag:deep sleep / sleep cycle"
"SB","kgC1rEqFlsA","3 Effective Ways to Wake UP FRESH | How to Increase your Energy Levels | Saurabh Bothra Hindi","Fatigue","high","yes","title:Wake UP FRESH"
"SB","kgC1rEqFlsA","3 Effective Ways to Wake UP FRESH | How to Increase your Energy Levels | Saurabh Bothra Hindi","Low Energy","high","yes","title:Wake UP FRESH"
"SB","iPus54eHptk","These 3 HABITS can Change Your Life! |@saurabhbothra  HINDI","Healthy Eating","medium","yes","tag:healthy eating / nutrition / all about nutrition"
"SB","02hefzwr1xU","5 Simple Tips that will Improve Your Sleep Quality | Fix your Insomnia @saurabhbothra","Insomnia","high","yes","title:Sleep Quality | tag:deep sleep / how to sleep better / better sleep | desc:good sleep"
"SB","02hefzwr1xU","5 Simple Tips that will Improve Your Sleep Quality | Fix your Insomnia @saurabhbothra","Sleep","high","yes","title:Sleep Quality | tag:deep sleep / how to sleep better / better sleep | desc:good sleep"
"SB","j1rTo9ml6tw","Secrets to Peaceful Sleep REVEALED | Practical Solutions for SNORING in HINDI | #SaurabhBothra","Insomnia","low","no","tag:good sleep"
"SB","j1rTo9ml6tw","Secrets to Peaceful Sleep REVEALED | Practical Solutions for SNORING in HINDI | #SaurabhBothra","Sleep","medium","yes","tag:good sleep"
"SB","j1rTo9ml6tw","Secrets to Peaceful Sleep REVEALED | Practical Solutions for SNORING in HINDI | #SaurabhBothra","Snoring","high","yes","title:SNOR | tag:snoring / snoring asmr / snoring sound
High | desc:snor"
"SB","t7md7x5dGFs","I WISH more people understood this...","Snoring","medium","yes","tag:snoring / snoring sound"
"SB","t7md7x5dGFs","I WISH more people understood this...","Shortness of Breath","medium","yes","tag:nose breathing exercise / breathing exercises / deep breathing exercises"
"SB","t7md7x5dGFs","I WISH more people understood this...","Dental Pain","low","no","desc:dental"
"SB","t7md7x5dGFs","I WISH more people understood this...","Jaw Pain","medium","yes","tag:jawline exercise / jawline / jawline exercises for women"
"SB","xq8ArEwGknc","Intermittent Fasting EXPLAINED in HINDI | Benefits, Practical Tips and MORE! | #SaurabhBothra","Diabetes","low","no","tag:type 2 diabetes / reversing type 2 diabetes"
"SB","xq8ArEwGknc","Intermittent Fasting EXPLAINED in HINDI | Benefits, Practical Tips and MORE! | #SaurabhBothra","Overweight","low","no","tag:intermittent fasting weight loss / fasting weight loss | desc:lose weight"
"SB","xq8ArEwGknc","Intermittent Fasting EXPLAINED in HINDI | Benefits, Practical Tips and MORE! | #SaurabhBothra","Weight Loss","low","no","tag:intermittent fasting weight loss / fasting weight loss | desc:lose weight"
"SB","xq8ArEwGknc","Intermittent Fasting EXPLAINED in HINDI | Benefits, Practical Tips and MORE! | #SaurabhBothra","Insulin Resistance","low","no","tag:how to reduce insulin levels | desc:insulin"
"SB","xq8ArEwGknc","Intermittent Fasting EXPLAINED in HINDI | Benefits, Practical Tips and MORE! | #SaurabhBothra","PCOS","low","no","desc:PCOD"
"SB","xq8ArEwGknc","Intermittent Fasting EXPLAINED in HINDI | Benefits, Practical Tips and MORE! | #SaurabhBothra","Inflammation","medium","yes","tag:inflammation"
"SB","xq8ArEwGknc","Intermittent Fasting EXPLAINED in HINDI | Benefits, Practical Tips and MORE! | #SaurabhBothra","Beginner Workout","low","no","tag:intermittent fasting for beginners"
"SB","AkOZKsB4y3w","3 EFFECTIVE Breathing Exercises | Power of PRANAYAMA | #SaurabhBothra","Fatigue","low","no","desc:energy level"
"SB","AkOZKsB4y3w","3 EFFECTIVE Breathing Exercises | Power of PRANAYAMA | #SaurabhBothra","Low Energy","low","no","desc:energy level"
"SB","AkOZKsB4y3w","3 EFFECTIVE Breathing Exercises | Power of PRANAYAMA | #SaurabhBothra","Anxiety","medium","yes","tag:anxiety breathing exercises"
"SB","AkOZKsB4y3w","3 EFFECTIVE Breathing Exercises | Power of PRANAYAMA | #SaurabhBothra","Shortness of Breath","high","yes","title:Breathing Exercise | tag:breathing exercise / increase lung capacity / deep breathing exercises"
"SB","AkOZKsB4y3w","3 EFFECTIVE Breathing Exercises | Power of PRANAYAMA | #SaurabhBothra","Beginner Workout","low","no","tag:pranayama for beginners / pranayama yoga for beginners"
"SB","6VW8Uzjaqqo","3 MAJOR Breathing Mistakes that No One talks about! |#saurabhbothra","Stress","low","no","tag:stress / stress relief"
"SB","6VW8Uzjaqqo","3 MAJOR Breathing Mistakes that No One talks about! |#saurabhbothra","Snoring","medium","yes","tag:sleep apnea / snoring / snoring issues"
"SB","6VW8Uzjaqqo","3 MAJOR Breathing Mistakes that No One talks about! |#saurabhbothra","Shortness of Breath","medium","yes","tag:lung capacity / breathing exercises"
"SB","6VW8Uzjaqqo","3 MAJOR Breathing Mistakes that No One talks about! |#saurabhbothra","Beginner Workout","low","no","tag:beginner yoga"
"SB","nStecTRNeHE","PRACTICAL Solutions for DIABETES | WATCH this BEFORE it’s too LATE! #SaurabhBothra","Diabetes","high","yes","title:DIABET | tag:diabetes / diabetes symptoms / diabetes foods to eat | desc:Diabet"
"NBS","qrfTmfrT3t8","Why Low-Carb Works - But Carbs Aren’t Actually the Problem","Diabetes","medium","yes","tag:Type 2 Diabetes / Prediabetes / diabetes"
"NBS","qrfTmfrT3t8","Why Low-Carb Works - But Carbs Aren’t Actually the Problem","Overweight","medium","yes","tag:Weight gain / weight loss / how to lose weight | desc:weight loss"
"NBS","qrfTmfrT3t8","Why Low-Carb Works - But Carbs Aren’t Actually the Problem","Weight Loss","medium","yes","tag:weight loss / how to lose weight / weight loss tips | desc:weight loss"
"NBS","qrfTmfrT3t8","Why Low-Carb Works - But Carbs Aren’t Actually the Problem","Sugar","low","no","desc:sugar"
"NBS","qrfTmfrT3t8","Why Low-Carb Works - But Carbs Aren’t Actually the Problem","Blood Sugar","low","no","tag:Glucose tolerance / Glucose intolerance | desc:blood sugar"
"NBS","qrfTmfrT3t8","Why Low-Carb Works - But Carbs Aren’t Actually the Problem","Insulin Resistance","medium","yes","tag:Insulin resistance / Insulin sensitivity / insulin resistance diet"
"NBS","qrfTmfrT3t8","Why Low-Carb Works - But Carbs Aren’t Actually the Problem","Healthy Eating","medium","yes","tag:Nutrition / Healthy Diet / Healthy Eating"
"NBS","KCvCCuhf2XQ","The Red Meat - Diabetes Controversy: Data vs Claims","Diabetes","high","yes","title:Diabet | tag:Diabetes / Type 2 Diabetes | desc:type 2"
"NBS","KCvCCuhf2XQ","The Red Meat - Diabetes Controversy: Data vs Claims","Healthy Eating","medium","yes","tag:Nutrition / Healthy Diet / Healthy Eating"
"NBS","p4IECYKcZaM","Just ‘Managing’ Blood Sugar Isn’t Enough to Protect Your Heart","Diabetes","low","no","tag:type 2 diabetes / Prediabetes | desc:Type 2"
"NBS","p4IECYKcZaM","Just ‘Managing’ Blood Sugar Isn’t Enough to Protect Your Heart","Weight Loss","low","no","tag:Atherosclerotic cardiovascular disease"
"NBS","p4IECYKcZaM","Just ‘Managing’ Blood Sugar Isn’t Enough to Protect Your Heart","Sugar","high","yes","title:Sugar"
"NBS","p4IECYKcZaM","Just ‘Managing’ Blood Sugar Isn’t Enough to Protect Your Heart","Blood Sugar","high","yes","title:Blood Sugar"
"NBS","p4IECYKcZaM","Just ‘Managing’ Blood Sugar Isn’t Enough to Protect Your Heart","Healthy Eating","medium","yes","tag:Nutrition / Healthy Diet / Healthy Eating"
"NBS","30Ck92FeE5E","The New U.S. Dietary Guidelines: Rooted in Science or Dogma?","Healthy Eating","medium","yes","tag:Nutrition / Healthy Diet / Healthy Eating"
"NBS","hC756z_ovLs","What Happens When You Eat Less Ultra-Processed Foods (UPF)? A Conversation with Sam Dicken, PhD","Obesity","medium","yes","tag:Obesity"
"NBS","hC756z_ovLs","What Happens When You Eat Less Ultra-Processed Foods (UPF)? A Conversation with Sam Dicken, PhD","Overweight","medium","yes","tag:Weight gain / Overweight / weight gain"
"NBS","hC756z_ovLs","What Happens When You Eat Less Ultra-Processed Foods (UPF)? A Conversation with Sam Dicken, PhD","Weight Loss","low","no","tag:body weight / Weight loss | desc:body weight"
"NBS","hC756z_ovLs","What Happens When You Eat Less Ultra-Processed Foods (UPF)? A Conversation with Sam Dicken, PhD","Ultra-Processed Foods","high","yes","title:Ultra-Processed | tag:ultra processed food / Ultraprocessed foods | desc:ultra-processed"
"NBS","hC756z_ovLs","What Happens When You Eat Less Ultra-Processed Foods (UPF)? A Conversation with Sam Dicken, PhD","Healthy Eating","medium","yes","tag:Nutrition / Healthy Diet / Healthy Eating"
"NBS","AexsMek_FzQ","Your Mitochondria Need THIS to Be Healthy. A Conversation with Nicolas Verhoeven, PhD (Physionic).","Diabetes","low","no","tag:diabetes / prevention of diabetes"
"NBS","AexsMek_FzQ","Your Mitochondria Need THIS to Be Healthy. A Conversation with Nicolas Verhoeven, PhD (Physionic).","Blood Sugar","low","no","tag:glucose intolerance"
"NBS","AexsMek_FzQ","Your Mitochondria Need THIS to Be Healthy. A Conversation with Nicolas Verhoeven, PhD (Physionic).","Insulin Resistance","low","no","tag:insulin resistance / insulin sensitivity"
"NBS","AexsMek_FzQ","Your Mitochondria Need THIS to Be Healthy. A Conversation with Nicolas Verhoeven, PhD (Physionic).","Healthy Eating","medium","yes","tag:Nutrition / Healthy Diet / Healthy Eating"
"NBS","gdqp-j9bxMI","The Missing Diabetes Blood Test: How and Why to Measure Beta-Cell Function","Diabetes","high","yes","title:Diabet | tag:Prediabetes / Type 2 Diabetes / Diabetes Mellitus | desc:beta-cell"
"NBS","gdqp-j9bxMI","The Missing Diabetes Blood Test: How and Why to Measure Beta-Cell Function","Blood Sugar","medium","yes","tag:Glucose Tolerance / Glucose Intolerance / Glucose Goddess"
"NBS","gdqp-j9bxMI","The Missing Diabetes Blood Test: How and Why to Measure Beta-Cell Function","Insulin Resistance","high","yes","title:Beta-Cell | tag:Insulin sensitivity / Insulin resistance / beta cells and insulin | desc:insulin sensitiv"
"NBS","gdqp-j9bxMI","The Missing Diabetes Blood Test: How and Why to Measure Beta-Cell Function","Healthy Eating","medium","yes","tag:Nutrition / Healthy Diet / Healthy Eating"
"NBS","jleyHsv6jss","Effective Weight Loss Diets Have THESE Characteristics","Obesity","medium","yes","tag:Obesity"
"NBS","jleyHsv6jss","Effective Weight Loss Diets Have THESE Characteristics","Overweight","high","yes","title:Weight Loss | tag:Overweight / How to lose weight / weight loss drugs | desc:weight loss"
"NBS","jleyHsv6jss","Effective Weight Loss Diets Have THESE Characteristics","Weight Loss","high","yes","title:Weight Loss | tag:How to lose weight / weight loss drugs | desc:weight loss"
"NBS","jleyHsv6jss","Effective Weight Loss Diets Have THESE Characteristics","Healthy Eating","low","no","tag:nutrition / healthy diet"
"NBS","T38Q2ZHz10U","How Different Dietary Fibers Impact LDL-Cholesterol, Insulin Resistance, and Cardiovascular Risk","High Cholesterol","high","yes","title:LDL | tag:LDL / cholesterol / LDL-cholesterol | desc:LDL"
"NBS","T38Q2ZHz10U","How Different Dietary Fibers Impact LDL-Cholesterol, Insulin Resistance, and Cardiovascular Risk","Chest Pain","low","no","tag:heart attack"
"NBS","T38Q2ZHz10U","How Different Dietary Fibers Impact LDL-Cholesterol, Insulin Resistance, and Cardiovascular Risk","Weight Loss","high","yes","title:Cardio | tag:Cardiovascular disease | desc:cardio"
"NBS","T38Q2ZHz10U","How Different Dietary Fibers Impact LDL-Cholesterol, Insulin Resistance, and Cardiovascular Risk","Sugar","low","no","tag:sugar"
"NBS","T38Q2ZHz10U","How Different Dietary Fibers Impact LDL-Cholesterol, Insulin Resistance, and Cardiovascular Risk","Insulin Resistance","high","yes","title:Insulin Resist | tag:insulin sensitivity / insulin resistance | desc:insulin resist"
"NBS","T38Q2ZHz10U","How Different Dietary Fibers Impact LDL-Cholesterol, Insulin Resistance, and Cardiovascular Risk","Healthy Eating","low","no","tag:nutrition / healthy diet"
"NBS","R8fOBSAgdBY","How to Prevent or Reverse Insulin Resistance","Diabetes","medium","yes","tag:type 2 diabetes / prediabetes / beta-cell function"
"NBS","R8fOBSAgdBY","How to Prevent or Reverse Insulin Resistance","Overweight","low","no","tag:weight loss"
"NBS","R8fOBSAgdBY","How to Prevent or Reverse Insulin Resistance","Weight Loss","low","no","tag:weight loss"
"NBS","R8fOBSAgdBY","How to Prevent or Reverse Insulin Resistance","Sugar","low","no","tag:blood sugar / high blood sugar"
"NBS","R8fOBSAgdBY","How to Prevent or Reverse Insulin Resistance","Blood Sugar","medium","yes","tag:blood sugar / blood glucose / high blood sugar"
"NBS","R8fOBSAgdBY","How to Prevent or Reverse Insulin Resistance","Insulin Resistance","high","yes","title:Insulin Resist | tag:insulin sensitivity / insulin resistance / blood insulin | desc:insulin resist"
"NBS","R8fOBSAgdBY","How to Prevent or Reverse Insulin Resistance","Healthy Eating","low","no","tag:nutrition"
"NBS","dj6bJ511Tp8","Do THIS to Lose Weight: 7 Strategies (No Calorie Counting)","Diabetes","medium","yes","tag:Reversing Diabetes / Reversing Type 2 Diabetes / Type 2 Diabetes"
"NBS","dj6bJ511Tp8","Do THIS to Lose Weight: 7 Strategies (No Calorie Counting)","Overweight","high","yes","title:Lose Weight | tag:Weight Loss / Lose Weight | desc:lose weight"
"NBS","dj6bJ511Tp8","Do THIS to Lose Weight: 7 Strategies (No Calorie Counting)","Weight Loss","high","yes","title:Lose Weight | tag:Weight Loss / Lose Weight | desc:lose weight"
"NBS","dj6bJ511Tp8","Do THIS to Lose Weight: 7 Strategies (No Calorie Counting)","Emotional Eating","low","no","tag:Overeating"
"NBS","dj6bJ511Tp8","Do THIS to Lose Weight: 7 Strategies (No Calorie Counting)","Belly Fat","low","no","tag:visceral fat how to get rid of it"
"NBS","dj6bJ511Tp8","Do THIS to Lose Weight: 7 Strategies (No Calorie Counting)","Insulin Resistance","low","no","tag:Insulin Resistance"
"NBS","dj6bJ511Tp8","Do THIS to Lose Weight: 7 Strategies (No Calorie Counting)","Ultra-Processed Foods","low","no","tag:Ultra-Processed Food"
"NBS","8JLUipIcots","The Surprising Health Benefits of Dark Chocolate for Diabetes","Diabetes","high","yes","title:Diabet | tag:Type 2 Diabetes / Diabetes Mellitus / Beta-Cell Function | desc:type 2"
"NBS","8JLUipIcots","The Surprising Health Benefits of Dark Chocolate for Diabetes","Blood Sugar","low","no","tag:Glucose Tolerance / Glucose Intolerance | desc:glucose"
"NBS","8JLUipIcots","The Surprising Health Benefits of Dark Chocolate for Diabetes","Insulin Resistance","medium","yes","tag:Insulin Sensitivity / Insulin Resistance / Beta-Cell Function | desc:insulin sensitiv"
"NBS","50ujZ6iUASk","Light and Glucose Tolerance","Diabetes","medium","yes","tag:type 2 diabetes / diabetes mellitus / beta-cell function"
"NBS","50ujZ6iUASk","Light and Glucose Tolerance","Vitamin D Deficiency","low","no","tag:vitamin D"
"NBS","50ujZ6iUASk","Light and Glucose Tolerance","Sugar","low","no","tag:blood sugar / blood sugar regulation | desc:sugar"
"NBS","50ujZ6iUASk","Light and Glucose Tolerance","Blood Sugar","high","yes","title:Glucose | tag:blood glucose / blood sugar / blood sugar regulation | desc:blood sugar"
"NBS","50ujZ6iUASk","Light and Glucose Tolerance","Insulin Resistance","medium","yes","tag:insulin sensitivity / insulin resistance / beta-cell function"
"NBS","qPmWQvQH1Sc","Intermittent Fasting: Effects on Body Weight and Blood Sugar Regulation","Diabetes","low","no","tag:beta-cell function"
"NBS","qPmWQvQH1Sc","Intermittent Fasting: Effects on Body Weight and Blood Sugar Regulation","Overweight","medium","yes","tag:weight loss / fat loss / weight loss journey"
"NBS","qPmWQvQH1Sc","Intermittent Fasting: Effects on Body Weight and Blood Sugar Regulation","Weight Loss","high","yes","title:Body Weight | tag:weight loss / body weight / fat loss | desc:body weight"
"NBS","qPmWQvQH1Sc","Intermittent Fasting: Effects on Body Weight and Blood Sugar Regulation","Sugar","high","yes","title:Sugar | tag:blood sugar / blood sugar control | desc:sugar"
"NBS","qPmWQvQH1Sc","Intermittent Fasting: Effects on Body Weight and Blood Sugar Regulation","Belly Fat","low","no","tag:visceral fat"
"NBS","qPmWQvQH1Sc","Intermittent Fasting: Effects on Body Weight and Blood Sugar Regulation","Blood Sugar","high","yes","title:Blood Sugar | tag:blood sugar / blood glucose / glycemic control | desc:blood sugar"
"NBS","qPmWQvQH1Sc","Intermittent Fasting: Effects on Body Weight and Blood Sugar Regulation","Insulin Resistance","medium","yes","tag:insulin sensitivity / insulin resistance / beta-cell function"
"NBS","qPmWQvQH1Sc","Intermittent Fasting: Effects on Body Weight and Blood Sugar Regulation","Liver Disorder","low","no","tag:liver fat"
"NBS","qPmWQvQH1Sc","Intermittent Fasting: Effects on Body Weight and Blood Sugar Regulation","Fatty Liver","low","no","tag:liver fat"
"NBS","wUPXA3RVR00","Time-Restricted Eating to Lower Insulin Resistance and Blood Sugar","Diabetes","medium","yes","tag:diabetes / type 2 diabetes / diabetes mellitus"
"NBS","wUPXA3RVR00","Time-Restricted Eating to Lower Insulin Resistance and Blood Sugar","Sugar","high","yes","title:Sugar | tag:blood sugar / sugar levels"
"NBS","wUPXA3RVR00","Time-Restricted Eating to Lower Insulin Resistance and Blood Sugar","Blood Sugar","high","yes","title:Blood Sugar | tag:glucose / blood sugar / blood glucose | desc:glycemic"
"NBS","wUPXA3RVR00","Time-Restricted Eating to Lower Insulin Resistance and Blood Sugar","Insulin Resistance","high","yes","title:Insulin Resist | tag:insulin / insulin sensitivity / insulin resistance | desc:insulin sensitiv"
"NBS","wUPXA3RVR00","Time-Restricted Eating to Lower Insulin Resistance and Blood Sugar","Healthy Eating","medium","yes","tag:nutrition made simple / nutrition / diabetes diet plan"
"NBS","rTMBBrU-kpY","Can Time-Restricted Eating Really Lower Visceral and Liver Fat?","Overweight","medium","yes","tag:weight loss / fat loss / intermittent fasting weight loss"
"NBS","rTMBBrU-kpY","Can Time-Restricted Eating Really Lower Visceral and Liver Fat?","Weight Loss","medium","yes","tag:weight loss / body weight / fat loss | desc:body weight"
"NBS","rTMBBrU-kpY","Can Time-Restricted Eating Really Lower Visceral and Liver Fat?","Belly Fat","low","no","tag:visceral fat | desc:visceral fat"
"NBS","rTMBBrU-kpY","Can Time-Restricted Eating Really Lower Visceral and Liver Fat?","Liver Disorder","high","yes","title:Liver | tag:liver fat / fatty liver / non-alcoholic fatty liver disease | desc:liver"
"NBS","rTMBBrU-kpY","Can Time-Restricted Eating Really Lower Visceral and Liver Fat?","Fatty Liver","high","yes","title:Liver Fat | tag:liver fat / fatty liver / non-alcoholic fatty liver disease | desc:liver fat"
"NBS","DVND90vQ0xI","The Complete Guide to Understanding Your CGM Data","Diabetes","medium","yes","tag:Diabetes / Prediabetes / Beta-Cell Function"
"NBS","DVND90vQ0xI","The Complete Guide to Understanding Your CGM Data","Sugar","low","no","tag:Blood Sugar / Blood Sugar Levels | desc:sugar"
"NBS","DVND90vQ0xI","The Complete Guide to Understanding Your CGM Data","Blood Sugar","high","yes","title:CGM | tag:continuous glucose monitor / CGM / Blood Sugar | desc:CGM"
"NBS","DVND90vQ0xI","The Complete Guide to Understanding Your CGM Data","Insulin Resistance","medium","yes","tag:Insulin / Insulin Resistance / Insulin Sensitivity"
"NBS","DVND90vQ0xI","The Complete Guide to Understanding Your CGM Data","Pancreatitis","low","no","tag:Pancreatic Beta-Cell Function"
"NBS","1a7OJjyS4GU","Emotional Eating: a Major Driver of Overeating and Weight Gain","Obesity","medium","yes","tag:Obesity"
"NBS","1a7OJjyS4GU","Emotional Eating: a Major Driver of Overeating and Weight Gain","Overweight","high","yes","title:Weight Gain | tag:Overweight / weight gain / weight loss | desc:weight gain"
"NBS","1a7OJjyS4GU","Emotional Eating: a Major Driver of Overeating and Weight Gain","Weight Loss","medium","yes","tag:weight loss / body weight / healthy body weight"
"NBS","1a7OJjyS4GU","Emotional Eating: a Major Driver of Overeating and Weight Gain","Emotional Eating","high","yes","title:Emotional Eating | tag:emotional eating / overeating | desc:overeating"
"NBS","DLtle7P5mN8","Understanding The Triggers of Overeating And Weight Gain","Diabetes","low","no","tag:Type 2 diabetes"
"NBS","DLtle7P5mN8","Understanding The Triggers of Overeating And Weight Gain","Obesity","medium","yes","tag:Obesity"
"NBS","DLtle7P5mN8","Understanding The Triggers of Overeating And Weight Gain","Overweight","high","yes","title:Weight Gain | tag:Overweight / weight gain / weight loss | desc:weight gain"
"NBS","DLtle7P5mN8","Understanding The Triggers of Overeating And Weight Gain","Weight Loss","low","no","tag:weight loss / cardiovascular disease"
"NBS","DLtle7P5mN8","Understanding The Triggers of Overeating And Weight Gain","Sugar","low","no","tag:blood sugar"
"NBS","DLtle7P5mN8","Understanding The Triggers of Overeating And Weight Gain","Emotional Eating","high","yes","title:Overeating | tag:overeating | desc:overeating"
"NBS","DLtle7P5mN8","Understanding The Triggers of Overeating And Weight Gain","Blood Sugar","low","no","tag:blood sugar / blood glucose"
"NBS","DLtle7P5mN8","Understanding The Triggers of Overeating And Weight Gain","Insulin Resistance","low","no","tag:insulin"
"NBS","DLtle7P5mN8","Understanding The Triggers of Overeating And Weight Gain","Ultra-Processed Foods","low","no","tag:ultra-processed foods"
"NBS","DLtle7P5mN8","Understanding The Triggers of Overeating And Weight Gain","Liver Disorder","medium","yes","tag:fatty liver disease / Fatty Liver"
"NBS","DLtle7P5mN8","Understanding The Triggers of Overeating And Weight Gain","Fatty Liver","medium","yes","tag:fatty liver disease / Fatty Liver"
"NBS","eUaU4WeA9zk","Stop Dieting and Achieve Healthy Weight Loss by Maximizing Satiety per Calorie","Diabetes","medium","yes","tag:type 2 diabetes / diabetes mellitus / reversing type 2 diabetes"
"NBS","eUaU4WeA9zk","Stop Dieting and Achieve Healthy Weight Loss by Maximizing Satiety per Calorie","Obesity","medium","yes","tag:obesity"
"NBS","eUaU4WeA9zk","Stop Dieting and Achieve Healthy Weight Loss by Maximizing Satiety per Calorie","Overweight","high","yes","title:Weight Loss | tag:Weight loss / weight loss diet / weight loss diet plan"
"NBS","eUaU4WeA9zk","Stop Dieting and Achieve Healthy Weight Loss by Maximizing Satiety per Calorie","Weight Loss","high","yes","title:Healthy Weight | tag:Weight loss / weight loss diet / weight loss diet plan | desc:body weight"
"NBS","eUaU4WeA9zk","Stop Dieting and Achieve Healthy Weight Loss by Maximizing Satiety per Calorie","Emotional Eating","low","no","tag:overeating"
"NBS","eUaU4WeA9zk","Stop Dieting and Achieve Healthy Weight Loss by Maximizing Satiety per Calorie","Insulin Resistance","medium","yes","tag:insulin resistance / insulin sensitivity / reversing insulin resistance"
"NBS","eUaU4WeA9zk","Stop Dieting and Achieve Healthy Weight Loss by Maximizing Satiety per Calorie","Healthy Eating","medium","yes","tag:weight loss diet plan / nutrition made simple / nutrition"
"NBS","c4WEeN_6AoI","Keys to a Healthy Body Weight: Avoid Liquid Calories","Diabetes","low","no","tag:type 2 diabetes"
"NBS","c4WEeN_6AoI","Keys to a Healthy Body Weight: Avoid Liquid Calories","Overweight","low","no","desc:weight gain"
"NBS","c4WEeN_6AoI","Keys to a Healthy Body Weight: Avoid Liquid Calories","Weight Loss","high","yes","title:Body Weight"
"NBS","c4WEeN_6AoI","Keys to a Healthy Body Weight: Avoid Liquid Calories","Sugar","low","no","tag:sugar-sweetened beverages | desc:sugar"
"NBS","c4WEeN_6AoI","Keys to a Healthy Body Weight: Avoid Liquid Calories","Blood Sugar","low","no","tag:glucose"
"NBS","c4WEeN_6AoI","Keys to a Healthy Body Weight: Avoid Liquid Calories","Insulin Resistance","low","no","tag:Insulin resistance"
"NBS","c4WEeN_6AoI","Keys to a Healthy Body Weight: Avoid Liquid Calories","Liver Disorder","medium","yes","tag:fatty liver / fatty liver disease / non-alcoholic fatty liver disease | desc:liver"
"NBS","c4WEeN_6AoI","Keys to a Healthy Body Weight: Avoid Liquid Calories","Fatty Liver","medium","yes","tag:fatty liver / fatty liver disease / non-alcoholic fatty liver disease | desc:fatty liver"
"NBS","xjPDA0Ccl50","Blood Lipids and Cardiovascular Risk: Everything You Need to Know","High Cholesterol","high","yes","title:Blood Lipid | tag:LDL / LDL-cholesterol / LDL-cholesterin | desc:blood lipid"
"NBS","xjPDA0Ccl50","Blood Lipids and Cardiovascular Risk: Everything You Need to Know","Chest Pain","low","no","tag:heart attack"
"NBS","xjPDA0Ccl50","Blood Lipids and Cardiovascular Risk: Everything You Need to Know","Weight Loss","high","yes","title:Cardio | tag:cardiovascular disease | desc:cardio"
"NBS","xjPDA0Ccl50","Blood Lipids and Cardiovascular Risk: Everything You Need to Know","Healthy Eating","low","no","tag:nutrition"
"NBS","Fg3n-vi2t3Y","Insulin Resistance Syndrome: A Neglected Risk Factor for Chronic Disease","High Blood Pressure","low","no","desc:blood pressure"
"NBS","Fg3n-vi2t3Y","Insulin Resistance Syndrome: A Neglected Risk Factor for Chronic Disease","Diabetes","medium","yes","tag:diabetes / type 2 diabetes / diabetes mellitus"
"NBS","Fg3n-vi2t3Y","Insulin Resistance Syndrome: A Neglected Risk Factor for Chronic Disease","High Cholesterol","low","no","desc:cholesterol"
"NBS","Fg3n-vi2t3Y","Insulin Resistance Syndrome: A Neglected Risk Factor for Chronic Disease","Overweight","low","no","tag:weight loss"
"NBS","Fg3n-vi2t3Y","Insulin Resistance Syndrome: A Neglected Risk Factor for Chronic Disease","Weight Loss","low","no","tag:weight loss"
"NBS","Fg3n-vi2t3Y","Insulin Resistance Syndrome: A Neglected Risk Factor for Chronic Disease","Sugar","low","no","tag:blood sugar | desc:sugar"
"NBS","Fg3n-vi2t3Y","Insulin Resistance Syndrome: A Neglected Risk Factor for Chronic Disease","Belly Fat","low","no","tag:visceral fat"
"NBS","Fg3n-vi2t3Y","Insulin Resistance Syndrome: A Neglected Risk Factor for Chronic Disease","Blood Sugar","low","no","tag:blood sugar / blood glucose | desc:blood sugar"
"NBS","Fg3n-vi2t3Y","Insulin Resistance Syndrome: A Neglected Risk Factor for Chronic Disease","Insulin Resistance","high","yes","title:Insulin Resist | tag:insulin resistance / blood insulin"
"NBS","Fg3n-vi2t3Y","Insulin Resistance Syndrome: A Neglected Risk Factor for Chronic Disease","Healthy Eating","low","no","tag:nutrition"
"NBS","Fg3n-vi2t3Y","Insulin Resistance Syndrome: A Neglected Risk Factor for Chronic Disease","Liver Disorder","medium","yes","tag:liver fat / non-alcoholic fatty liver disease / fatty liver disease"
"NBS","Fg3n-vi2t3Y","Insulin Resistance Syndrome: A Neglected Risk Factor for Chronic Disease","Fatty Liver","medium","yes","tag:liver fat / NAFLD / non-alcoholic fatty liver disease"
"NBS","HYtnlRCq83s","Insulin Resistance: Top Causes & Contributing Factors","Diabetes","medium","yes","tag:diabetes / type 2 diabetes / diabetes diet"
"NBS","HYtnlRCq83s","Insulin Resistance: Top Causes & Contributing Factors","Stress","low","no","tag:stress / stress and insulin resistance"
"NBS","HYtnlRCq83s","Insulin Resistance: Top Causes & Contributing Factors","Muscle Weakness","medium","yes","tag:low muscle mass / sarcopenia"
"NBS","HYtnlRCq83s","Insulin Resistance: Top Causes & Contributing Factors","Gut Health","low","no","tag:gut microbiota / gut bacteria"
"NBS","HYtnlRCq83s","Insulin Resistance: Top Causes & Contributing Factors","Belly Fat","low","no","tag:visceral fat"
"NBS","HYtnlRCq83s","Insulin Resistance: Top Causes & Contributing Factors","Blood Sugar","low","no","tag:glucose tolerance / glucose intolerance"
"NBS","HYtnlRCq83s","Insulin Resistance: Top Causes & Contributing Factors","Insulin Resistance","high","yes","title:Insulin Resist | tag:insulin resistance / insulin sensitivity / insulin | desc:insulin resist"
"NBS","HYtnlRCq83s","Insulin Resistance: Top Causes & Contributing Factors","Healthy Eating","low","no","tag:nutrition"
"NBS","HYtnlRCq83s","Insulin Resistance: Top Causes & Contributing Factors","Pregnancy Discomfort","low","no","tag:pregnancy"
"NBS","ZcVenUbqsYY","Do Carbs Cause Insulin Resistance?","Diabetes","medium","yes","tag:Diabetes / Diabetes mellitus / Type 2 diabetes"
"NBS","ZcVenUbqsYY","Do Carbs Cause Insulin Resistance?","Sugar","medium","yes","tag:blood sugar / high blood sugar / elevated blood sugar"
"NBS","ZcVenUbqsYY","Do Carbs Cause Insulin Resistance?","Blood Sugar","medium","yes","tag:blood sugar / blood glucose / high blood sugar"
"NBS","ZcVenUbqsYY","Do Carbs Cause Insulin Resistance?","Insulin Resistance","high","yes","title:Insulin Resist | tag:insulin resistance / insulin sensitivity / causes of insulin resistance | desc:insulin resist"
"NBS","ZcVenUbqsYY","Do Carbs Cause Insulin Resistance?","Healthy Eating","low","no","desc:nutrition"
"NBS","cP57oM8lBaU","Causes of Insulin Resistance: The Personal Fat Threshold","Diabetes","medium","yes","tag:type 2 diabetes / diabetes mellitus / type 2 diabetes mellitus | desc:type 2"
"NBS","cP57oM8lBaU","Causes of Insulin Resistance: The Personal Fat Threshold","Sugar","low","no","tag:sugar / blood sugar"
"NBS","cP57oM8lBaU","Causes of Insulin Resistance: The Personal Fat Threshold","Belly Fat","low","no","tag:visceral fat"
"NBS","cP57oM8lBaU","Causes of Insulin Resistance: The Personal Fat Threshold","Blood Sugar","medium","yes","tag:glucose tolerance / glucose intolerance / glucose"
"NBS","cP57oM8lBaU","Causes of Insulin Resistance: The Personal Fat Threshold","Insulin Resistance","high","yes","title:Insulin Resist | tag:insulin resistance / insulin resistance diet / insulin sensitivity | desc:insulin resist"
"NBS","cP57oM8lBaU","Causes of Insulin Resistance: The Personal Fat Threshold","Healthy Eating","low","no","tag:nutrition / diabetes and nutrition"
"NBS","OZtxodqOBbw","Measuring Insulin Resistance","Diabetes","medium","yes","tag:type 2 diabetes / type 1 diabetes / diabetes"
"NBS","OZtxodqOBbw","Measuring Insulin Resistance","Sugar","medium","yes","tag:blood sugar / blood sugar level / blood sugar concentration"
"NBS","OZtxodqOBbw","Measuring Insulin Resistance","Blood Sugar","medium","yes","tag:glucose / blood glucose / blood glucose level"
"NBS","OZtxodqOBbw","Measuring Insulin Resistance","Insulin Resistance","high","yes","title:Insulin Resist | tag:insulin resistance / insulin resistance test / insulin sensitivity | desc:insulin resist"
"NBS","OZtxodqOBbw","Measuring Insulin Resistance","Healthy Eating","low","no","tag:nutrition"
"NBS","OZtxodqOBbw","Measuring Insulin Resistance","Poor Concentration","medium","yes","tag:blood glucose concentration / blood sugar concentration"
"NBS","kxUP0zzBECA","Blood sugar spikes, reactive hypoglycemia, and how to avoid them: an interview with Penny Figtree MD","Diabetes","medium","yes","tag:Diabetes / Type 2 Diabetes / prediabetes"
"NBS","kxUP0zzBECA","Blood sugar spikes, reactive hypoglycemia, and how to avoid them: an interview with Penny Figtree MD","Sugar","high","yes","title:sugar | tag:blood sugar spikes / foods that spike blood sugar / elevated blood sugar | desc:sugar"
"NBS","kxUP0zzBECA","Blood sugar spikes, reactive hypoglycemia, and how to avoid them: an interview with Penny Figtree MD","Blood Sugar","high","yes","title:Blood sugar | tag:blood sugar spikes / Blood Glucose Spike / foods that spike blood sugar | desc:blood sugar"
"NBS","kxUP0zzBECA","Blood sugar spikes, reactive hypoglycemia, and how to avoid them: an interview with Penny Figtree MD","Healthy Eating","low","no","tag:Nutrition / diabetes diet plan"
"NBS","kxUP0zzBECA","Blood sugar spikes, reactive hypoglycemia, and how to avoid them: an interview with Penny Figtree MD","Poor Concentration","medium","yes","tag:blood sugar concentrations / blood glucose concentrations"
"NBS","LVw60RIhbzg","Blood Sugar Spikes Q&A","Diabetes","medium","yes","tag:diabetes / type 2 diabetes / type 1 diabetes"
"NBS","LVw60RIhbzg","Blood Sugar Spikes Q&A","Sugar","high","yes","title:Sugar | tag:blood sugar / blood sugar spike / blood sugar level | desc:sugar"
"NBS","LVw60RIhbzg","Blood Sugar Spikes Q&A","Blood Sugar","high","yes","title:Blood Sugar | tag:blood sugar / blood sugar spike / blood sugar level | desc:blood sugar"
"NBS","LVw60RIhbzg","Blood Sugar Spikes Q&A","Insulin Resistance","medium","yes","tag:insulin / insulin sensitivity / insulin resistance"
"NBS","LVw60RIhbzg","Blood Sugar Spikes Q&A","Healthy Eating","low","no","tag:nutrition"
"NBS","LVw60RIhbzg","Blood Sugar Spikes Q&A","Poor Concentration","medium","yes","tag:blood sugar concentration / blood glucose concentration"
"NBS","yg0Y3eNSANg","How to Avoid Blood Sugar Spikes (Without Reducing Carb Intake)","Diabetes","medium","yes","tag:type 1 diabetes / type 2 diabetes / prediabetes"
"NBS","yg0Y3eNSANg","How to Avoid Blood Sugar Spikes (Without Reducing Carb Intake)","Sugar","high","yes","title:Sugar | tag:blood sugar spikes / blood sugar spikes caused by / blood sugar spikes after eating | desc:sugar"
"NBS","yg0Y3eNSANg","How to Avoid Blood Sugar Spikes (Without Reducing Carb Intake)","Blood Sugar","high","yes","title:Blood Sugar | tag:blood sugar spikes / blood sugar spikes caused by / blood sugar spikes after eating | desc:blood sugar"
"NBS","yg0Y3eNSANg","How to Avoid Blood Sugar Spikes (Without Reducing Carb Intake)","Healthy Eating","low","no","tag:diabetes nutrition / diabetes nutrition education"
"NBS","YABci2kfL-o","Does Erythritol Increase the Risk of Heart Disease and Stroke?","Chest Pain","low","no","tag:heart attack"
"NBS","YABci2kfL-o","Does Erythritol Increase the Risk of Heart Disease and Stroke?","Weight Loss","low","no","tag:cardiovascular disease"
"NBS","YABci2kfL-o","Does Erythritol Increase the Risk of Heart Disease and Stroke?","Sugar","medium","yes","tag:sugar alcohol / sugar replacement / non-caloric sweetener | desc:sugar"
"NBS","6fmlyz6i3kw","The Glycemic Index and Health Outcomes","Diabetes","low","no","tag:type 2 diabetes / diabetes mellitus | desc:type 2"
"NBS","6fmlyz6i3kw","The Glycemic Index and Health Outcomes","Obesity","medium","yes","tag:obesity | desc:obesity"
"NBS","6fmlyz6i3kw","The Glycemic Index and Health Outcomes","Overweight","low","no","tag:weight loss"
"NBS","6fmlyz6i3kw","The Glycemic Index and Health Outcomes","Weight Loss","low","no","tag:body weight / weight loss"
"NBS","6fmlyz6i3kw","The Glycemic Index and Health Outcomes","Sugar","medium","yes","tag:sugar / blood sugar / blood sugar spike"
"NBS","6fmlyz6i3kw","The Glycemic Index and Health Outcomes","Blood Sugar","high","yes","title:Glycemic | tag:Glycemic index / Glycemic load / blood sugar | desc:glycemic"
"NBS","6fmlyz6i3kw","The Glycemic Index and Health Outcomes","Healthy Eating","medium","yes","tag:nutrition / healthy diet / healthy eating"
"NBS","6fmlyz6i3kw","The Glycemic Index and Health Outcomes","Frequent Urination","low","no","tag:bladder cancer"
"NBS","v1zCVE3ifn0","The Dietary Glycemic Index: Everything You Need to Know","Diabetes","medium","yes","tag:Diabetes / Diabetes Mellitus / Type 1 Diabetes"
"NBS","v1zCVE3ifn0","The Dietary Glycemic Index: Everything You Need to Know","Overweight","low","no","tag:How to lose weight"
"NBS","v1zCVE3ifn0","The Dietary Glycemic Index: Everything You Need to Know","Weight Loss","low","no","tag:How to lose weight"
"NBS","v1zCVE3ifn0","The Dietary Glycemic Index: Everything You Need to Know","Sugar","medium","yes","tag:Lower Blood Sugar / How to lower blood sugar / blood sugar | desc:sugar"
"NBS","v1zCVE3ifn0","The Dietary Glycemic Index: Everything You Need to Know","Blood Sugar","high","yes","title:Glycemic | tag:Glycemic index / Glycemic Load / Glucose Response | desc:glycemic"
"NBS","v1zCVE3ifn0","The Dietary Glycemic Index: Everything You Need to Know","Healthy Eating","medium","yes","tag:healthy nutrition / nutrition / healthy eating"
"NBS","Fce5Tyul6ng","How To Use a Continuous Glucose Monitor for Maximum Benefit","Diabetes","low","no","tag:diabetes / diabetes mellitus"
"NBS","Fce5Tyul6ng","How To Use a Continuous Glucose Monitor for Maximum Benefit","Sugar","medium","yes","tag:blood sugar / blood sugar levels / blood sugar regulation"
"NBS","Fce5Tyul6ng","How To Use a Continuous Glucose Monitor for Maximum Benefit","Blood Sugar","high","yes","title:Glucose | tag:continuous glucose monitor / continuous glucose monitoring / blood sugar | desc:glucose"
"NBS","Fce5Tyul6ng","How To Use a Continuous Glucose Monitor for Maximum Benefit","Healthy Eating","low","no","tag:nutrition"
"NBS","Yg9AS2sfY9Y","The Regulation of Blood Sugar: Everything You Need to Know","Diabetes","medium","yes","tag:type 2 diabetes / type 1 diabetes / diabetes diagnosis | desc:diabet"
"NBS","Yg9AS2sfY9Y","The Regulation of Blood Sugar: Everything You Need to Know","Sugar","high","yes","title:Sugar | tag:sugar / blood sugar / blood sugar levels | desc:sugar"
"NBS","Yg9AS2sfY9Y","The Regulation of Blood Sugar: Everything You Need to Know","Blood Sugar","high","yes","title:Blood Sugar | tag:glucose tolerance / glycemic control / glucose effectiveness | desc:blood sugar"
"NBS","Yg9AS2sfY9Y","The Regulation of Blood Sugar: Everything You Need to Know","Insulin Resistance","low","no","tag:insulin sensitivity / insulin resistance"
"NBS","s5qApN0o-Hk","Is Anecdotal Evidence Valuable? 5 Reasons To be Cautious!","Healthy Eating","medium","yes","tag:nutrition / nutrition research / nutrition science"
"NBS","LhEyByBibKo","Ultraprocessed Foods: The #1 Cause Of Overeating And Weight Gain?","Obesity","medium","yes","tag:obesity"
"NBS","LhEyByBibKo","Ultraprocessed Foods: The #1 Cause Of Overeating And Weight Gain?","Overweight","high","yes","title:Weight Gain | tag:weight gain / weight loss / overweight | desc:weight gain"
"NBS","LhEyByBibKo","Ultraprocessed Foods: The #1 Cause Of Overeating And Weight Gain?","Weight Loss","medium","yes","tag:weight loss / how to lose weight fast / lose weight"
"NBS","LhEyByBibKo","Ultraprocessed Foods: The #1 Cause Of Overeating And Weight Gain?","Emotional Eating","high","yes","title:Overeating | tag:overeating | desc:overeating"
"NBS","LhEyByBibKo","Ultraprocessed Foods: The #1 Cause Of Overeating And Weight Gain?","Ultra-Processed Foods","high","yes","title:Ultraprocessed | tag:ultra-processed foods / ultra processed foods / ultraprocessed diet | desc:ultra-processed"
"NBS","LhEyByBibKo","Ultraprocessed Foods: The #1 Cause Of Overeating And Weight Gain?","Healthy Eating","medium","yes","tag:Nutrition / diet plan to lose weight fast / healthy eating"
"NBS","IJQPpRsZ1yU","New Study on Time-Restricted Eating and Weight Loss","Obesity","medium","yes","tag:obesity"
"NBS","IJQPpRsZ1yU","New Study on Time-Restricted Eating and Weight Loss","Overweight","high","yes","title:Weight Loss | tag:overweight / weight loss / time restricted eating weight loss | desc:weight loss"
"NBS","IJQPpRsZ1yU","New Study on Time-Restricted Eating and Weight Loss","Weight Loss","high","yes","title:Weight Loss | tag:weight loss / time restricted eating weight loss / intermittent fasting weight loss | desc:weight loss"
"NBS","IJQPpRsZ1yU","New Study on Time-Restricted Eating and Weight Loss","Healthy Eating","low","no","tag:nutrition"
"NBS","OunoPexoIaA","Can Diet and Lifestyle Prevent or Even Reverse Chronic Diseases?","Diabetes","medium","yes","tag:diabetes / type 2 diabetes / prevention of diabetes | desc:type 2"
"NBS","OunoPexoIaA","Can Diet and Lifestyle Prevent or Even Reverse Chronic Diseases?","Obesity","medium","yes","tag:obesity"
"NBS","OunoPexoIaA","Can Diet and Lifestyle Prevent or Even Reverse Chronic Diseases?","Overweight","low","no","tag:overweight"
"NBS","OunoPexoIaA","Can Diet and Lifestyle Prevent or Even Reverse Chronic Diseases?","Weight Loss","low","no","tag:cardiovascular disease / prevention of cardiovascular disease"
"NBS","OunoPexoIaA","Can Diet and Lifestyle Prevent or Even Reverse Chronic Diseases?","Healthy Eating","medium","yes","tag:nutrition / healthy eating / healthy diet"
"NBS","ZACaF8pD6JI","The #1 Factor Driving the Obesity Epidemic","Diabetes","medium","yes","tag:What Triggered the Diabetes Epidemic? / Diabetes Epidemic / Global Diabetes Epidemic | desc:diabet"
"NBS","ZACaF8pD6JI","The #1 Factor Driving the Obesity Epidemic","Obesity","high","yes","title:Obesity | tag:What Triggered The Obesity Epidemic? / Obesity Epidemic / Global Obesity Epidemic | desc:obesity"
"NBS","ZACaF8pD6JI","The #1 Factor Driving the Obesity Epidemic","Ultra-Processed Foods","low","no","tag:Ultra-processed Foods and Obesity / Ultra-Processed Foods"
"NBS","ZACaF8pD6JI","The #1 Factor Driving the Obesity Epidemic","Healthy Eating","medium","yes","tag:The Global Nutrition Transition (Why Nutrition Matters) / The Global Nutrition Transition / Why Nutrition Matters"
"NBS","s0hPJii3DDo","Micronutrient Deficiencies (Why Nutrition Matters)","Thyroid Disorder","medium","yes","tag:thyroid / thyroid disease / thyroid gland"
"NBS","s0hPJii3DDo","Micronutrient Deficiencies (Why Nutrition Matters)","Iron Deficiency","low","no","tag:anemia"
"NBS","s0hPJii3DDo","Micronutrient Deficiencies (Why Nutrition Matters)","Calcium Deficiency","low","no","tag:calcium"
"NBS","s0hPJii3DDo","Micronutrient Deficiencies (Why Nutrition Matters)","Osteoporosis","medium","yes","tag:osteoporosis"
"NBS","s0hPJii3DDo","Micronutrient Deficiencies (Why Nutrition Matters)","Healthy Eating","high","yes","title:Nutrition | tag:Nutrition / Why Nutrition Matters / Why Nutrition is Important | desc:healthy diet"
"NBS","Pkgs9DNIAzs","Nutrition Books vs. Science: Red Pen Reviews","Diabetes","low","no","tag:diabetes / type 2 diabetes"
"NBS","Pkgs9DNIAzs","Nutrition Books vs. Science: Red Pen Reviews","Obesity","medium","yes","tag:obesity"
"NBS","Pkgs9DNIAzs","Nutrition Books vs. Science: Red Pen Reviews","Weight Loss","low","no","tag:cardiovascular disease"
"NBS","Pkgs9DNIAzs","Nutrition Books vs. Science: Red Pen Reviews","Healthy Eating","high","yes","title:Nutrition | tag:Nutrition / Nutrition Books / evidence-based nutrition | desc:nutrition"
"NBS","xi466xMG9Ls","Welcome to Nourished by Science","Diabetes","low","no","tag:Type 2 Diabetes / diabetes"
"NBS","xi466xMG9Ls","Welcome to Nourished by Science","Obesity","medium","yes","tag:Obesity"
"NBS","xi466xMG9Ls","Welcome to Nourished by Science","Weight Loss","low","no","tag:Cardiovascular Disease"
"NBS","xi466xMG9Ls","Welcome to Nourished by Science","Healthy Eating","medium","yes","tag:Nutrition / healthy diet / healthy eating | desc:nutrition"
"DRSK","2kYueVN3wlo","What If a Blood Clot Is Forming in Your Leg RIGHT NOW? (DVT Warning Signs)","Leg Pain","medium","yes","tag:leg pain blood clot"
"DRSK","2kYueVN3wlo","What If a Blood Clot Is Forming in Your Leg RIGHT NOW? (DVT Warning Signs)","Poor Circulation","high","yes","title:Blood Clot | tag:vascular health / blood circulation / blood clot warning signs | desc:DVT"
"DRSK","2kYueVN3wlo","What If a Blood Clot Is Forming in Your Leg RIGHT NOW? (DVT Warning Signs)","Varicose Veins","medium","yes","tag:varicose veins / venous insufficiency / varicose vein treatment"
"DRSK","2kYueVN3wlo","What If a Blood Clot Is Forming in Your Leg RIGHT NOW? (DVT Warning Signs)","Edema","low","no","tag:leg swelling causes | desc:leg swell"
"DRSK","2kYueVN3wlo","What If a Blood Clot Is Forming in Your Leg RIGHT NOW? (DVT Warning Signs)","Swelling","medium","yes","tag:leg swelling causes | desc:leg swell"
"DRSK","F2dLd4RT6ns","Spider Veins Vs Varicose Veins: Which can be DANGEROUS?","Poor Circulation","medium","yes","tag:vascular health / blood circulation / peripheral artery disease"
"DRSK","F2dLd4RT6ns","Spider Veins Vs Varicose Veins: Which can be DANGEROUS?","Varicose Veins","high","yes","title:Spider Vein | tag:varicose veins / venous insufficiency / varicose vein treatment | desc:Spider vein"
"DRSK","F2dLd4RT6ns","Spider Veins Vs Varicose Veins: Which can be DANGEROUS?","Edema","low","no","tag:swollen legs"
"DRSK","F2dLd4RT6ns","Spider Veins Vs Varicose Veins: Which can be DANGEROUS?","Swelling","low","no","tag:swollen legs"
"DRSK","GiNc4icpHq0","Vascular Surgeon Warns: If Your Wound Hasn't Healed In 2 Weeks, Watch This Before It's Too Late","Diabetes","medium","yes","tag:diabetic foot ulcer / diabetes foot ulcer / diabetic foot gangrene | desc:diabet"
"DRSK","GiNc4icpHq0","Vascular Surgeon Warns: If Your Wound Hasn't Healed In 2 Weeks, Watch This Before It's Too Late","Poor Circulation","high","yes","title:Wound Hasn | tag:vascular health / blood circulation / peripheral artery disease | desc:circulation"
"DRSK","GiNc4icpHq0","Vascular Surgeon Warns: If Your Wound Hasn't Healed In 2 Weeks, Watch This Before It's Too Late","Varicose Veins","medium","yes","tag:varicose veins / venous insufficiency"
"DRSK","GiNc4icpHq0","Vascular Surgeon Warns: If Your Wound Hasn't Healed In 2 Weeks, Watch This Before It's Too Late","Numbness or Tingling","low","no","tag:diabetic neuropathy feet"
"DRSK","HT8k5FbBBHg","2 Silent Killers Growing Inside You (And Why You Don't Feel Them)","Chest Pain","low","no","tag:silent heart attack symptoms"
"DRSK","HT8k5FbBBHg","2 Silent Killers Growing Inside You (And Why You Don't Feel Them)","Poor Circulation","medium","yes","tag:vascular health / blood circulation / peripheral artery disease | desc:arteries"
"DRSK","HT8k5FbBBHg","2 Silent Killers Growing Inside You (And Why You Don't Feel Them)","Varicose Veins","medium","yes","tag:varicose veins / venous insufficiency / varicose vein treatment"
"DRSK","QQJ9CuCbwWA","Your Arteries Are Aging Every Time You Eat: Here�s How to Stop It","High Blood Pressure","medium","yes","tag:high blood pressure"
"DRSK","QQJ9CuCbwWA","Your Arteries Are Aging Every Time You Eat: Here�s How to Stop It","Diabetes","low","no","tag:diabetes prevention / diabetes India | desc:diabet"
"DRSK","QQJ9CuCbwWA","Your Arteries Are Aging Every Time You Eat: Here�s How to Stop It","Poor Circulation","high","yes","title:Arteries | tag:unclog arteries / vascular health | desc:arteries"
"DRSK","QQJ9CuCbwWA","Your Arteries Are Aging Every Time You Eat: Here�s How to Stop It","Sugar","medium","yes","tag:blood sugar after eating / post meal blood sugar spike / blood sugar control naturally | desc:sugar"
"DRSK","QQJ9CuCbwWA","Your Arteries Are Aging Every Time You Eat: Here�s How to Stop It","Blood Sugar","medium","yes","tag:blood sugar after eating / post meal blood sugar spike / blood sugar control naturally | desc:blood sugar"
"DRSK","QQJ9CuCbwWA","Your Arteries Are Aging Every Time You Eat: Here�s How to Stop It","Insulin Resistance","low","no","tag:insulin resistance"
"DRSK","JpQV74djoP4","After 50, Your Legs Get Weak Because of THIS: 3g Roti vs 15g High Protein Roti","Diabetes","low","no","tag:diabetic diet / diabetic atta"
"DRSK","JpQV74djoP4","After 50, Your Legs Get Weak Because of THIS: 3g Roti vs 15g High Protein Roti","Fatigue","low","no","desc:fatigue"
"DRSK","JpQV74djoP4","After 50, Your Legs Get Weak Because of THIS: 3g Roti vs 15g High Protein Roti","Low Energy","low","no","desc:fatigue"
"DRSK","JpQV74djoP4","After 50, Your Legs Get Weak Because of THIS: 3g Roti vs 15g High Protein Roti","Muscle Weakness","high","yes","title:Legs Get Weak | tag:weak legs after 50 | desc:weak legs"
"DRSK","JpQV74djoP4","After 50, Your Legs Get Weak Because of THIS: 3g Roti vs 15g High Protein Roti","Poor Circulation","low","no","tag:vascular health / blood circulation"
"DRSK","JpQV74djoP4","After 50, Your Legs Get Weak Because of THIS: 3g Roti vs 15g High Protein Roti","Varicose Veins","medium","yes","tag:varicose veins / venous insufficiency / varicose vein treatment"
"DRSK","JpQV74djoP4","After 50, Your Legs Get Weak Because of THIS: 3g Roti vs 15g High Protein Roti","Healthy Eating","low","no","tag:high protein indian recipes / healthy diet"
"DRSK","DxDjiBXqgcc","Why Your Legs Swell Every Night (And How to Fix It)","Poor Circulation","medium","yes","tag:vascular health / blood circulation / peripheral artery disease | desc:circulation"
"DRSK","DxDjiBXqgcc","Why Your Legs Swell Every Night (And How to Fix It)","Varicose Veins","low","no","tag:venous insufficiency"
"DRSK","DxDjiBXqgcc","Why Your Legs Swell Every Night (And How to Fix It)","Edema","high","yes","title:Legs Swell | tag:swollen legs / leg swelling / reduce leg swelling naturally | desc:swollen"
"DRSK","DxDjiBXqgcc","Why Your Legs Swell Every Night (And How to Fix It)","Swelling","high","yes","title:Legs Swell | tag:swollen legs / leg swelling / reduce leg swelling naturally | desc:swollen"
"DRSK","tliDC_doSzA","That 30-Second Morning Mistake Is Quietly Damaging Your Arteries | Vascular Surgeon Warning","High Blood Pressure","low","no","tag:blood pressure morning"
"DRSK","tliDC_doSzA","That 30-Second Morning Mistake Is Quietly Damaging Your Arteries | Vascular Surgeon Warning","Chest Pain","medium","yes","tag:heart attack symptoms / heart attack | desc:heart attack"
"DRSK","tliDC_doSzA","That 30-Second Morning Mistake Is Quietly Damaging Your Arteries | Vascular Surgeon Warning","Poor Circulation","high","yes","title:Arteries | tag:vascular health / blood circulation / peripheral artery disease | desc:arteries"
"DRSK","tliDC_doSzA","That 30-Second Morning Mistake Is Quietly Damaging Your Arteries | Vascular Surgeon Warning","Varicose Veins","medium","yes","tag:varicose veins / venous insufficiency / varicose vein treatment"
"DRSK","SVdB56lLLrA","Your Arteries Are Ageing Faster Than You Think � A Vascular Surgeon Explains Why","Joint Stiffness","low","no","tag:arterial stiffness | desc:stiffness"
"DRSK","SVdB56lLLrA","Your Arteries Are Ageing Faster Than You Think � A Vascular Surgeon Explains Why","Poor Circulation","high","yes","title:Arteries | tag:artery health / vascular health / blood vessel health | desc:artery"
"DRSK","wHAaOqDSwqw","Save Money on Varicose Veins Treatment!","Poor Circulation","low","no","tag:vascular health / blood circulation"
"DRSK","wHAaOqDSwqw","Save Money on Varicose Veins Treatment!","Varicose Veins","high","yes","title:Varicose | tag:varicose veins / venous insufficiency / varicose vein treatment | desc:varicose"
"DRSK","L4PBAcuxuso","Stop Wasting Money On Creams � A Doctor's 5-Minute Evening Ritual For Varicose Veins","Leg Pain","medium","yes","tag:leg pain varicose veins"
"DRSK","L4PBAcuxuso","Stop Wasting Money On Creams � A Doctor's 5-Minute Evening Ritual For Varicose Veins","Poor Circulation","low","no","tag:leg circulation problems"
"DRSK","L4PBAcuxuso","Stop Wasting Money On Creams � A Doctor's 5-Minute Evening Ritual For Varicose Veins","Varicose Veins","high","yes","title:Varicose | tag:varicose veins / varicose veins treatment at home / varicose veins exercise | desc:Varicose"
"DRSK","L4PBAcuxuso","Stop Wasting Money On Creams � A Doctor's 5-Minute Evening Ritual For Varicose Veins","Edema","medium","yes","tag:ankle swelling causes / leg swelling at night"
"DRSK","L4PBAcuxuso","Stop Wasting Money On Creams � A Doctor's 5-Minute Evening Ritual For Varicose Veins","Swelling","medium","yes","tag:ankle swelling causes / leg swelling at night"
"DRSK","PjLggsOgmZ4","Your Body Makes 50% Less of THIS After 50 � 7 Foods That Bring It Back Naturally","High Blood Pressure","medium","yes","tag:high blood pressure / blood pressure / beetroot for blood pressure | desc:blood pressure"
"DRSK","PjLggsOgmZ4","Your Body Makes 50% Less of THIS After 50 � 7 Foods That Bring It Back Naturally","Poor Circulation","medium","yes","tag:foods that improve blood flow / blood flow after 50 / improve circulation | desc:blood flow"
"DRSK","qJAQayyZhmI","I've Operated on 1000 Blocked Arteries � This Hidden Ingredient Was in EVERY Patient's Diet","High Blood Pressure","medium","yes","tag:high blood pressure"
"DRSK","qJAQayyZhmI","I've Operated on 1000 Blocked Arteries � This Hidden Ingredient Was in EVERY Patient's Diet","Chest Pain","low","no","tag:heart attack warning signs"
"DRSK","qJAQayyZhmI","I've Operated on 1000 Blocked Arteries � This Hidden Ingredient Was in EVERY Patient's Diet","Poor Circulation","high","yes","title:Blocked Arter | tag:blocked arteries / blocked arteries symptoms / clogged arteries symptoms | desc:blocked arter"
"DRSK","qJAQayyZhmI","I've Operated on 1000 Blocked Arteries � This Hidden Ingredient Was in EVERY Patient's Diet","Weight Loss","low","no","tag:cardiovascular disease"
"DRSK","qJAQayyZhmI","I've Operated on 1000 Blocked Arteries � This Hidden Ingredient Was in EVERY Patient's Diet","Sugar","medium","yes","tag:hidden sugar / hidden sugar in food / blood sugar spikes | desc:sugar"
"DRSK","qJAQayyZhmI","I've Operated on 1000 Blocked Arteries � This Hidden Ingredient Was in EVERY Patient's Diet","Blood Sugar","low","no","tag:blood sugar spikes"
"DRSK","qJAQayyZhmI","I've Operated on 1000 Blocked Arteries � This Hidden Ingredient Was in EVERY Patient's Diet","Insulin Resistance","low","no","tag:insulin resistance / insulin resistance India"
"DRSK","qJAQayyZhmI","I've Operated on 1000 Blocked Arteries � This Hidden Ingredient Was in EVERY Patient's Diet","Inflammation","medium","yes","tag:artery inflammation"
"DRSK","2QGuwGU_k64","The 3-Step Test to Detect Blocked Leg Arteries Before It's Too Late","High Blood Pressure","medium","yes","tag:high blood pressure"
"DRSK","2QGuwGU_k64","The 3-Step Test to Detect Blocked Leg Arteries Before It's Too Late","Leg Pain","medium","yes","tag:leg pain while walking"
"DRSK","2QGuwGU_k64","The 3-Step Test to Detect Blocked Leg Arteries Before It's Too Late","Chest Pain","low","no","tag:heart attack warning signs | desc:heart attack"
"DRSK","2QGuwGU_k64","The 3-Step Test to Detect Blocked Leg Arteries Before It's Too Late","Poor Circulation","high","yes","title:Blocked Leg | tag:blocked arteries in legs / poor leg circulation / peripheral artery disease | desc:blocked arter"
"DRSK","2QGuwGU_k64","The 3-Step Test to Detect Blocked Leg Arteries Before It's Too Late","Varicose Veins","medium","yes","tag:varicose veins"
"DRSK","2QGuwGU_k64","The 3-Step Test to Detect Blocked Leg Arteries Before It's Too Late","Numbness or Tingling","low","no","tag:leg numbness causes"
"DRSK","2QGuwGU_k64","The 3-Step Test to Detect Blocked Leg Arteries Before It's Too Late","Beginner Workout","low","no","desc:no equipment"
"DRSK","p5hBzvD2piU","He Was Told His Leg Cannot Be Saved � What a Vascular Surgeon Did Next","Diabetes","medium","yes","tag:diabetic foot / diabetes complications / diabetic foot care | desc:diabet"
"DRSK","p5hBzvD2piU","He Was Told His Leg Cannot Be Saved � What a Vascular Surgeon Did Next","Leg Pain","medium","yes","tag:leg pain / leg pain at night / leg pain causes"
"DRSK","p5hBzvD2piU","He Was Told His Leg Cannot Be Saved � What a Vascular Surgeon Did Next","Poor Circulation","medium","yes","tag:peripheral artery disease / blood circulation / poor circulation in legs | desc:Peripheral arter"
"DRSK","HaUf7TJ_CA0","The Real Reason Your Leg Pain Gets Worse After the Gym","Leg Pain","high","yes","title:Leg Pain | tag:varicose veins leg pain | desc:leg pain"
"DRSK","HaUf7TJ_CA0","The Real Reason Your Leg Pain Gets Worse After the Gym","Poor Circulation","low","no","tag:calf muscle blood circulation / leg circulation problems"
"DRSK","HaUf7TJ_CA0","The Real Reason Your Leg Pain Gets Worse After the Gym","Varicose Veins","medium","yes","tag:varicose veins / varicose veins treatment / varicose veins symptoms | desc:varicose"
"DRSK","HaUf7TJ_CA0","The Real Reason Your Leg Pain Gets Worse After the Gym","Edema","low","no","tag:swollen veins in legs | desc:swelling"
"DRSK","HaUf7TJ_CA0","The Real Reason Your Leg Pain Gets Worse After the Gym","Swelling","low","no","tag:swollen veins in legs | desc:swelling"
"DRSK","3wauCUPQtaw","Your Cholesterol Is Normal � But Your Arteries May Still Be Clogging","High Cholesterol","high","yes","title:Cholesterol | desc:cholesterol"
"DRSK","3wauCUPQtaw","Your Cholesterol Is Normal � But Your Arteries May Still Be Clogging","Chest Pain","low","no","desc:heart attack"
"DRSK","3wauCUPQtaw","Your Cholesterol Is Normal � But Your Arteries May Still Be Clogging","Poor Circulation","high","yes","title:Arteries | tag:vascular health / blood circulation / peripheral artery disease | desc:artery"
"DRSK","3wauCUPQtaw","Your Cholesterol Is Normal � But Your Arteries May Still Be Clogging","Varicose Veins","medium","yes","tag:varicose veins / venous insufficiency / varicose vein treatment"
"DRSK","581dC0Y8Gmo","3 Vitamins Every Diabetic MUST Take to Lower Blood Sugar and Protect Arteries","High Blood Pressure","low","no","tag:magnesium blood pressure diabetes"
"DRSK","581dC0Y8Gmo","3 Vitamins Every Diabetic MUST Take to Lower Blood Sugar and Protect Arteries","Diabetes","high","yes","title:Diabet | tag:vitamins for diabetics / vitamin D diabetes / vitamin B12 diabetes | desc:diabet"
"DRSK","581dC0Y8Gmo","3 Vitamins Every Diabetic MUST Take to Lower Blood Sugar and Protect Arteries","Vitamin D Deficiency","medium","yes","tag:vitamin D diabetes / vitamin D insulin sensitivity | desc:Vitamin D"
"DRSK","581dC0Y8Gmo","3 Vitamins Every Diabetic MUST Take to Lower Blood Sugar and Protect Arteries","B12 Deficiency","medium","yes","tag:vitamin B12 diabetes / metformin B12 deficiency / diabetic neuropathy B12 | desc:Vitamin B12"
"DRSK","581dC0Y8Gmo","3 Vitamins Every Diabetic MUST Take to Lower Blood Sugar and Protect Arteries","Poor Circulation","high","yes","title:Arteries | tag:diabetes artery protection | desc:arteries"
"DRSK","581dC0Y8Gmo","3 Vitamins Every Diabetic MUST Take to Lower Blood Sugar and Protect Arteries","Sugar","high","yes","title:Sugar | tag:lower blood sugar naturally / blood sugar control | desc:sugar"
"DRSK","581dC0Y8Gmo","3 Vitamins Every Diabetic MUST Take to Lower Blood Sugar and Protect Arteries","Blood Sugar","high","yes","title:Blood Sugar | tag:lower blood sugar naturally / blood sugar control | desc:blood sugar"
"DRSK","581dC0Y8Gmo","3 Vitamins Every Diabetic MUST Take to Lower Blood Sugar and Protect Arteries","Insulin Resistance","low","no","tag:insulin resistance vitamins / vitamin D insulin sensitivity"
"DRSK","581dC0Y8Gmo","3 Vitamins Every Diabetic MUST Take to Lower Blood Sugar and Protect Arteries","Numbness or Tingling","low","no","tag:diabetic neuropathy B12"
"DRSK","Gd175MRh234","5 Bedtime Mistakes That Are Silently Damaging Your Arteries � A Vascular Surgeon's WARNING","High Blood Pressure","medium","yes","tag:blood pressure while sleeping / stress and blood pressure"
"DRSK","Gd175MRh234","5 Bedtime Mistakes That Are Silently Damaging Your Arteries � A Vascular Surgeon's WARNING","Insomnia","low","no","tag:sleep quality and heart"
"DRSK","Gd175MRh234","5 Bedtime Mistakes That Are Silently Damaging Your Arteries � A Vascular Surgeon's WARNING","Sleep","medium","yes","tag:sleep quality and heart"
"DRSK","Gd175MRh234","5 Bedtime Mistakes That Are Silently Damaging Your Arteries � A Vascular Surgeon's WARNING","Stress","low","no","tag:cortisol and heart health / stress and blood pressure"
"DRSK","Gd175MRh234","5 Bedtime Mistakes That Are Silently Damaging Your Arteries � A Vascular Surgeon's WARNING","Joint Stiffness","low","no","tag:arterial stiffness causes | desc:stiffness"
"DRSK","Gd175MRh234","5 Bedtime Mistakes That Are Silently Damaging Your Arteries � A Vascular Surgeon's WARNING","Chest Pain","low","no","tag:heart attack prevention | desc:heart attack"
"DRSK","Gd175MRh234","5 Bedtime Mistakes That Are Silently Damaging Your Arteries � A Vascular Surgeon's WARNING","Poor Circulation","high","yes","title:Arteries | tag:bedtime mistakes arteries / how to protect arteries / silent artery damage | desc:arteries"
"DRSK","Gd175MRh234","5 Bedtime Mistakes That Are Silently Damaging Your Arteries � A Vascular Surgeon's WARNING","Weight Loss","low","no","tag:sleep and cardiovascular health / cardiovascular health tips | desc:cardio"
"DRSK","D9EnmFTZleA","High Blockage But No Stent? When Conservative Treatment Works Better","Poor Circulation","medium","yes","tag:vascular health / blood circulation / peripheral artery disease | desc:blocked arter"
"DRSK","xIr5SfT4K2s","Poor Leg Circulation? A Vascular Surgeon's 30-Second Home Test + 3 FAST Fixes","Diabetes","low","no","tag:diabetes leg circulation"
"DRSK","xIr5SfT4K2s","Poor Leg Circulation? A Vascular Surgeon's 30-Second Home Test + 3 FAST Fixes","Leg Cramps","medium","yes","tag:leg cramps while walking"
"DRSK","xIr5SfT4K2s","Poor Leg Circulation? A Vascular Surgeon's 30-Second Home Test + 3 FAST Fixes","Poor Circulation","high","yes","title:Circulation | tag:poor leg circulation / blood circulation in legs / improve blood flow in legs | desc:circulation"
"DRSK","xIr5SfT4K2s","Poor Leg Circulation? A Vascular Surgeon's 30-Second Home Test + 3 FAST Fixes","Edema","medium","yes","tag:heavy legs causes / ankle swelling causes"
"DRSK","xIr5SfT4K2s","Poor Leg Circulation? A Vascular Surgeon's 30-Second Home Test + 3 FAST Fixes","Swelling","medium","yes","tag:heavy legs causes / ankle swelling causes"
"DRSK","ngblMgK84os","Over 60 With Knee Pain? Do These 3 Simple Exercises Instead of Walking","Knee Pain","high","yes","title:Knee Pain | tag:knee lifts / knee pain exercises"
"DRSK","ngblMgK84os","Over 60 With Knee Pain? Do These 3 Simple Exercises Instead of Walking","Balance Issues","low","no","tag:balance exercises for seniors"
"DRSK","ngblMgK84os","Over 60 With Knee Pain? Do These 3 Simple Exercises Instead of Walking","Poor Circulation","low","no","tag:blood circulation exercises"
"DRSK","ngblMgK84os","Over 60 With Knee Pain? Do These 3 Simple Exercises Instead of Walking","Varicose Veins","low","no","desc:Varicose"
"DRSK","ngblMgK84os","Over 60 With Knee Pain? Do These 3 Simple Exercises Instead of Walking","Beginner Workout","low","no","tag:gentle exercises for seniors"
"DRSK","K_fCKLp01p4","Can't Walk 100m Without Calf Pain? This Stop-Go Protocol Changes Everything","Leg Pain","high","yes","title:Calf Pain | tag:leg pain when walking / calf pain walking | desc:calf pain"
"DRSK","K_fCKLp01p4","Can't Walk 100m Without Calf Pain? This Stop-Go Protocol Changes Everything","Poor Circulation","medium","yes","tag:Peripheral Artery Disease / poor leg circulation / leg circulation after 60 | desc:Peripheral Arter"
"DRSK","XHGA9et3gNE","2,000 Wasted? The 7 Compression Stockings Mistakes You're Making Right Now","Varicose Veins","high","yes","title:Compression Stocking | tag:compression stockings / varicose veins / varicose veins treatment | desc:compression stocking"
"DRSK","XHGA9et3gNE","2,000 Wasted? The 7 Compression Stockings Mistakes You're Making Right Now","Edema","medium","yes","tag:leg swelling treatment / swollen legs / swollen ankles treatment | desc:leg swell"
"DRSK","XHGA9et3gNE","2,000 Wasted? The 7 Compression Stockings Mistakes You're Making Right Now","Swelling","medium","yes","tag:leg swelling treatment / swollen legs / swollen ankles treatment | desc:leg swell"
"DRSK","NB_GTKn27EU","Does Drinking Water Thin Your Blood? The SHOCKING Truth! | Dr. Sumit Kapadia","Poor Circulation","medium","yes","tag:blood clot / blood clots / DVT | desc:blood clot"
"DRSK","NB_GTKn27EU","Does Drinking Water Thin Your Blood? The SHOCKING Truth! | Dr. Sumit Kapadia","Edema","low","no","tag:leg swelling"
"DRSK","NB_GTKn27EU","Does Drinking Water Thin Your Blood? The SHOCKING Truth! | Dr. Sumit Kapadia","Swelling","medium","yes","tag:leg swelling"
"DRSK","DskWkP2r0Ao","The Sleep Position That's Slowly Killing Your Circulation Every Night (Vascular Surgeon Warns)","Poor Circulation","high","yes","title:Circulation | tag:sleep position blood circulation / blood circulation / best sleep position for circulation | desc:circulation"
"DRSK","DskWkP2r0Ao","The Sleep Position That's Slowly Killing Your Circulation Every Night (Vascular Surgeon Warns)","Varicose Veins","medium","yes","tag:varicose veins / how to sleep with varicose veins / venous insufficiency | desc:Varicose"
"DRSK","DskWkP2r0Ao","The Sleep Position That's Slowly Killing Your Circulation Every Night (Vascular Surgeon Warns)","Edema","medium","yes","tag:leg swelling / swollen legs"
"DRSK","DskWkP2r0Ao","The Sleep Position That's Slowly Killing Your Circulation Every Night (Vascular Surgeon Warns)","Swelling","medium","yes","tag:leg swelling / swollen legs"
"DRSK","DskWkP2r0Ao","The Sleep Position That's Slowly Killing Your Circulation Every Night (Vascular Surgeon Warns)","Weight Loss","low","no","tag:cardiovascular health"
"DRSK","ncyC0_9y4x0","Pair Mein Dard: Nerve, Artery ya Spine? 5 Tests Jo Doctor Bhi Karte Hain","Back Pain","high","yes","title:Spine | tag:lower back pain / back pain"
"DRSK","ncyC0_9y4x0","Pair Mein Dard: Nerve, Artery ya Spine? 5 Tests Jo Doctor Bhi Karte Hain","Leg Pain","high","yes","title:Pair Mein Dard | tag:pair mein dard / leg pain / leg pain causes | desc:Pair mein dard"
"DRSK","ncyC0_9y4x0","Pair Mein Dard: Nerve, Artery ya Spine? 5 Tests Jo Doctor Bhi Karte Hain","Sciatica","medium","yes","tag:sciatica / sciatica pain / sciatica test"
"DRSK","ncyC0_9y4x0","Pair Mein Dard: Nerve, Artery ya Spine? 5 Tests Jo Doctor Bhi Karte Hain","Poor Circulation","high","yes","title:Artery | tag:peripheral artery disease / artery blockage leg symptoms"
"DRSK","ncyC0_9y4x0","Pair Mein Dard: Nerve, Artery ya Spine? 5 Tests Jo Doctor Bhi Karte Hain","Varicose Veins","low","no","desc:Varicose"
"DRSK","ncyC0_9y4x0","Pair Mein Dard: Nerve, Artery ya Spine? 5 Tests Jo Doctor Bhi Karte Hain","Numbness or Tingling","high","yes","title:Nerve, Artery | tag:nerve pain / peripheral neuropathy / neuropathy symptoms"
"DRSK","wmaeJg9zYmE","Heart Doctor vs Vein Doctor? A Vascular Surgeon Explains Who Treats What (Most People Get This WRONG","Diabetes","low","no","tag:diabetic foot"
"DRSK","wmaeJg9zYmE","Heart Doctor vs Vein Doctor? A Vascular Surgeon Explains Who Treats What (Most People Get This WRONG","Leg Pain","medium","yes","tag:leg pain"
"DRSK","wmaeJg9zYmE","Heart Doctor vs Vein Doctor? A Vascular Surgeon Explains Who Treats What (Most People Get This WRONG","Poor Circulation","medium","yes","tag:blood circulation / vascular disease symptoms / peripheral artery disease"
"DRSK","wmaeJg9zYmE","Heart Doctor vs Vein Doctor? A Vascular Surgeon Explains Who Treats What (Most People Get This WRONG","Varicose Veins","high","yes","title:Vein Doctor | tag:varicose veins / varicose veins treatment / vein doctor | desc:Varicose"
"DRSK","wmaeJg9zYmE","Heart Doctor vs Vein Doctor? A Vascular Surgeon Explains Who Treats What (Most People Get This WRONG","Weight Loss","medium","yes","tag:cardiologist / vascular surgeon vs cardiologist / cardiologist vs vascular surgeon difference | desc:cardio"
"DRSK","_6mCI6ti5Ac","Varicose Veins: Creams, Massage & Heat are Making It WORSE | Vascular Surgeon's Warning","Poor Circulation","low","no","tag:blood clot varicose veins"
"DRSK","_6mCI6ti5Ac","Varicose Veins: Creams, Massage & Heat are Making It WORSE | Vascular Surgeon's Warning","Varicose Veins","high","yes","title:Varicose | tag:varicose veins / varicose veins treatment / varicose veins home remedies | desc:Varicose"
"DRSK","_6mCI6ti5Ac","Varicose Veins: Creams, Massage & Heat are Making It WORSE | Vascular Surgeon's Warning","Edema","low","no","tag:swollen veins in legs treatment"
"DRSK","_6mCI6ti5Ac","Varicose Veins: Creams, Massage & Heat are Making It WORSE | Vascular Surgeon's Warning","Swelling","low","no","tag:swollen veins in legs treatment"
"DRSK","hupgJNH1jdA","Sitting 8 Hours? A Vascular Surgeon's 30-60-5 Rule to Save Your Legs","Poor Circulation","medium","yes","tag:poor leg circulation / leg circulation / blood circulation"
"DRSK","hupgJNH1jdA","Sitting 8 Hours? A Vascular Surgeon's 30-60-5 Rule to Save Your Legs","Varicose Veins","medium","yes","tag:varicose veins / varicose veins prevention | desc:Varicose"
"DRSK","hupgJNH1jdA","Sitting 8 Hours? A Vascular Surgeon's 30-60-5 Rule to Save Your Legs","Edema","low","no","tag:leg swelling"
"DRSK","hupgJNH1jdA","Sitting 8 Hours? A Vascular Surgeon's 30-60-5 Rule to Save Your Legs","Swelling","medium","yes","tag:leg swelling"
"DRSK","9_XDKmvsH9A","Poor Leg Circulation? 3 Seated Exercises If You Can't Walk | Vascular Surgeon","Poor Circulation","high","yes","title:Circulation | tag:poor leg circulation / leg circulation exercises / seated exercises for blood circulation | desc:circulation"
"DRSK","9_XDKmvsH9A","Poor Leg Circulation? 3 Seated Exercises If You Can't Walk | Vascular Surgeon","Varicose Veins","low","no","desc:Varicose"
"DRSK","SbZ20YP5rZM","Your Legs Will Be Cut Off If You Don't STOP Tobacco � Vascular Surgeon Warns","Leg Pain","medium","yes","tag:smoking leg pain"
"DRSK","SbZ20YP5rZM","Your Legs Will Be Cut Off If You Don't STOP Tobacco � Vascular Surgeon Warns","Poor Circulation","medium","yes","tag:64 peripheral arterial disease / 29 leg artery blockage / 27 peripheral artery disease symptoms | desc:arteries"
"DRSK","5zRurRwRS7A","5 Varicose Veins Myths That Are Making Your Condition WORSE (Surgeon Exposes)","Varicose Veins","high","yes","title:Varicose | tag:varicose veins / varicose veins treatment / varicose veins symptoms | desc:Varicose"
"DRSK","us_RGRXfb6I","Your Legs Are Slowly Dying Standing All Day � A Vascular Surgeon's 7-Move Survival Plan","Leg Pain","medium","yes","tag:standing job leg pain"
"DRSK","us_RGRXfb6I","Your Legs Are Slowly Dying Standing All Day � A Vascular Surgeon's 7-Move Survival Plan","Poor Circulation","low","no","tag:ankle pumps circulation"
"DRSK","us_RGRXfb6I","Your Legs Are Slowly Dying Standing All Day � A Vascular Surgeon's 7-Move Survival Plan","Varicose Veins","medium","yes","tag:varicose veins / varicose veins prevention / how to prevent varicose veins | desc:Varicose"
"DRSK","us_RGRXfb6I","Your Legs Are Slowly Dying Standing All Day � A Vascular Surgeon's 7-Move Survival Plan","Edema","medium","yes","tag:leg swelling / leg swelling after standing"
"DRSK","us_RGRXfb6I","Your Legs Are Slowly Dying Standing All Day � A Vascular Surgeon's 7-Move Survival Plan","Swelling","medium","yes","tag:leg swelling / leg swelling after standing"
"DRSK","Y_gDqfC9Ci8","Don't Ignore These 10 LEG PAIN Signs That Could Save Your Life","Leg Pain","high","yes","title:LEG PAIN | tag:70 leg pain | desc:Leg Pain"
"DRSK","Y_gDqfC9Ci8","Don't Ignore These 10 LEG PAIN Signs That Could Save Your Life","Poor Circulation","medium","yes","tag:62 dvt symptoms / 57 blood clot symptoms / 55 blood clot in leg | desc:Blood Clot"
"DRSK","Y_gDqfC9Ci8","Don't Ignore These 10 LEG PAIN Signs That Could Save Your Life","Varicose Veins","low","no","tag:vein doctor"
"DRSK","Y_gDqfC9Ci8","Don't Ignore These 10 LEG PAIN Signs That Could Save Your Life","Edema","low","no","tag:58 leg swelling"
"DRSK","Y_gDqfC9Ci8","Don't Ignore These 10 LEG PAIN Signs That Could Save Your Life","Swelling","medium","yes","tag:58 leg swelling"
"DRSK","AyvXPXNxubw","Your Arteries Are Being Destroyed By Blood Sugar � Here's What No One Tells You","Diabetes","medium","yes","tag:diabetes / type 2 diabetes / prediabetes"
"DRSK","AyvXPXNxubw","Your Arteries Are Being Destroyed By Blood Sugar � Here's What No One Tells You","Poor Circulation","high","yes","title:Arteries | tag:arteries / blood vessel damage / blood vessels | desc:Arteries"
"DRSK","AyvXPXNxubw","Your Arteries Are Being Destroyed By Blood Sugar � Here's What No One Tells You","Varicose Veins","low","no","desc:Varicose"
"DRSK","AyvXPXNxubw","Your Arteries Are Being Destroyed By Blood Sugar � Here's What No One Tells You","Sugar","high","yes","title:Sugar | tag:blood sugar / high blood sugar / blood sugar control | desc:Sugar"
"DRSK","AyvXPXNxubw","Your Arteries Are Being Destroyed By Blood Sugar � Here's What No One Tells You","Blood Sugar","high","yes","title:Blood Sugar | tag:blood sugar / high blood sugar / blood sugar control | desc:Blood Sugar"
"DRSK","AyvXPXNxubw","Your Arteries Are Being Destroyed By Blood Sugar � Here's What No One Tells You","Insulin Resistance","medium","yes","tag:insulin resistance / what is insulin resistance / reverse insulin resistance"
"DRSK","kK2lBR9zdVw","10 No-Equipment Moves to Boost Circulation and Build Strength (Surgeon Approved)","High Blood Pressure","low","no","tag:blood pressure and exercise"
"DRSK","kK2lBR9zdVw","10 No-Equipment Moves to Boost Circulation and Build Strength (Surgeon Approved)","Weak Core","medium","yes","tag:plank exercise / bird dog exercise / core strength exercises"
"DRSK","kK2lBR9zdVw","10 No-Equipment Moves to Boost Circulation and Build Strength (Surgeon Approved)","Muscle Weakness","medium","yes","tag:wall sit / strength training at home"
"DRSK","kK2lBR9zdVw","10 No-Equipment Moves to Boost Circulation and Build Strength (Surgeon Approved)","Poor Circulation","high","yes","title:Circulation | tag:vascular health exercise / exercises for circulation"
"DRSK","kK2lBR9zdVw","10 No-Equipment Moves to Boost Circulation and Build Strength (Surgeon Approved)","Varicose Veins","low","no","desc:Varicose"
"DRSK","kK2lBR9zdVw","10 No-Equipment Moves to Boost Circulation and Build Strength (Surgeon Approved)","Beginner Workout","low","no","tag:home workout no equipment / isometric exercises for beginners"
"DRSK","to5du3iB6mo","Your Arteries Are Collapsing at Night�Here's What to Do","Insomnia","low","no","tag:deep sleep artery repair"
"DRSK","to5du3iB6mo","Your Arteries Are Collapsing at Night�Here's What to Do","Sleep","medium","yes","tag:deep sleep artery repair"
"DRSK","to5du3iB6mo","Your Arteries Are Collapsing at Night�Here's What to Do","Stress","low","no","tag:cortisol and heart"
"DRSK","to5du3iB6mo","Your Arteries Are Collapsing at Night�Here's What to Do","Snoring","low","no","tag:sleep apnea heart risk"
"DRSK","to5du3iB6mo","Your Arteries Are Collapsing at Night�Here's What to Do","Chest Pain","medium","yes","tag:heart attack morning / morning heart attack risk / prevent heart attack in sleep | desc:heart attack"
"DRSK","to5du3iB6mo","Your Arteries Are Collapsing at Night�Here's What to Do","Poor Circulation","high","yes","title:Arteries | tag:blood vessel repair during sleep / how sleep affects arteries / deep sleep artery repair"
"DRSK","to5du3iB6mo","Your Arteries Are Collapsing at Night�Here's What to Do","Varicose Veins","low","no","desc:Varicose"
"DRSK","to5du3iB6mo","Your Arteries Are Collapsing at Night�Here's What to Do","Weight Loss","low","no","tag:cardiovascular health sleep"
"DRSK","1aQEeUvPfs4","Poor Leg Circulation? Do These 4 Exercises While Sitting | Doctor Demonstrates","Poor Circulation","high","yes","title:Circulation | tag:vascular health / blood circulation / poor leg circulation | desc:circulation"
"DRSK","1aQEeUvPfs4","Poor Leg Circulation? Do These 4 Exercises While Sitting | Doctor Demonstrates","Varicose Veins","medium","yes","tag:varicose veins | desc:Varicose"
"DRSK","OMedFfwpy7c","The 5-Minute Brain Stroke Test That Can Save Your Life | Dr. Sandip Mavani","Poor Circulation","low","no","tag:brain circulation"
"DRSK","OMedFfwpy7c","The 5-Minute Brain Stroke Test That Can Save Your Life | Dr. Sandip Mavani","Varicose Veins","low","no","desc:Varicose"
"DRSK","OMedFfwpy7c","The 5-Minute Brain Stroke Test That Can Save Your Life | Dr. Sandip Mavani","Cognitive Decline","low","no","tag:brain health"
"DRSK","a-DA7IxBGeg","Heart Attack Ka Pehla Warning Sign | CRP Test Importance","High Cholesterol","low","no","tag:cholesterol test"
"DRSK","a-DA7IxBGeg","Heart Attack Ka Pehla Warning Sign | CRP Test Importance","Chest Pain","high","yes","title:Heart Attack | tag:heart attack risk / heart attack prediction"
"DRSK","a-DA7IxBGeg","Heart Attack Ka Pehla Warning Sign | CRP Test Importance","Poor Circulation","medium","yes","tag:vascular health / blocked arteries / artery blockages"
"DRSK","a-DA7IxBGeg","Heart Attack Ka Pehla Warning Sign | CRP Test Importance","Varicose Veins","low","no","desc:Varicose"
"DRSK","a-DA7IxBGeg","Heart Attack Ka Pehla Warning Sign | CRP Test Importance","Inflammation","medium","yes","tag:inflammation / inflammation markers / arterial inflammation | desc:inflammat"
"DRSK","QSZ332HMzLk","5 Foods That UNCLOG Arteries Like Magic (Science-Backed)","High Blood Pressure","medium","yes","tag:high blood pressure"
"DRSK","QSZ332HMzLk","5 Foods That UNCLOG Arteries Like Magic (Science-Backed)","High Cholesterol","low","no","tag:cholesterol"
"DRSK","QSZ332HMzLk","5 Foods That UNCLOG Arteries Like Magic (Science-Backed)","Poor Circulation","high","yes","title:Arteries | tag:vascular health / blood circulation / peripheral artery disease | desc:artery"
"DRSK","QSZ332HMzLk","5 Foods That UNCLOG Arteries Like Magic (Science-Backed)","Varicose Veins","low","no","desc:Varicose"
"DRSK","QSZ332HMzLk","5 Foods That UNCLOG Arteries Like Magic (Science-Backed)","Inflammation","low","no","tag:anti inflammatory foods"
"DRSK","Hnn4rYFs6_A","I'm a Vascular Surgeon � Here's What I REALLY Think About Statins","High Cholesterol","high","yes","title:Statin | tag:high cholesterol / statin side effects / cholesterol scam | desc:cholesterol"
"DRSK","Hnn4rYFs6_A","I'm a Vascular Surgeon � Here's What I REALLY Think About Statins","Chest Pain","low","no","tag:heart attack prevention"
"DRSK","Hnn4rYFs6_A","I'm a Vascular Surgeon � Here's What I REALLY Think About Statins","Poor Circulation","low","no","tag:vascular health / peripheral artery disease"
"DRSK","Hnn4rYFs6_A","I'm a Vascular Surgeon � Here's What I REALLY Think About Statins","Varicose Veins","low","no","desc:Varicose"
"DRSK","Hnn4rYFs6_A","I'm a Vascular Surgeon � Here's What I REALLY Think About Statins","Weight Loss","low","no","tag:cardiovascular health"
"DRSK","aquSP2ySRck","Knee Pain? STOP Squats! 5 Doctor-Approved Exercises for Stronger Legs","Diabetes","low","no","tag:diabetic foot"
"DRSK","aquSP2ySRck","Knee Pain? STOP Squats! 5 Doctor-Approved Exercises for Stronger Legs","Knee Pain","high","yes","title:Knee Pain | desc:knee pain"
"DRSK","aquSP2ySRck","Knee Pain? STOP Squats! 5 Doctor-Approved Exercises for Stronger Legs","Leg Pain","medium","yes","tag:leg pain"
"DRSK","aquSP2ySRck","Knee Pain? STOP Squats! 5 Doctor-Approved Exercises for Stronger Legs","Poor Circulation","medium","yes","tag:vascular health / blood circulation / dvt"
"DRSK","aquSP2ySRck","Knee Pain? STOP Squats! 5 Doctor-Approved Exercises for Stronger Legs","Varicose Veins","medium","yes","tag:varicose veins / venous insufficiency / varicose vein treatment | desc:Varicose"
"DRSK","aquSP2ySRck","Knee Pain? STOP Squats! 5 Doctor-Approved Exercises for Stronger Legs","Edema","low","no","tag:leg swelling"
"DRSK","aquSP2ySRck","Knee Pain? STOP Squats! 5 Doctor-Approved Exercises for Stronger Legs","Swelling","medium","yes","tag:leg swelling"
"DRSK","M3M02k0momc","Poor Leg Circulation? This Is What's Happening Inside Your Veins","Poor Circulation","high","yes","title:Circulation | tag:vascular health / sitting blood clot risk / blood clot prevention"
"DRSK","M3M02k0momc","Poor Leg Circulation? This Is What's Happening Inside Your Veins","Varicose Veins","medium","yes","tag:varicose veins | desc:Varicose"
"DRSK","OwT0_24umzc","Your Doctor Missed This: HOMA-IR Test Catches Insulin Resistance 10 Years Early","Diabetes","medium","yes","tag:diabetic foot / prediabetes / prediabetes reversal"
"DRSK","OwT0_24umzc","Your Doctor Missed This: HOMA-IR Test Catches Insulin Resistance 10 Years Early","Poor Circulation","medium","yes","tag:vascular health / peripheral artery disease / blocked arteries | desc:blocked arter"
"DRSK","OwT0_24umzc","Your Doctor Missed This: HOMA-IR Test Catches Insulin Resistance 10 Years Early","Varicose Veins","low","no","desc:Varicose"
"DRSK","OwT0_24umzc","Your Doctor Missed This: HOMA-IR Test Catches Insulin Resistance 10 Years Early","Weight Loss","low","no","tag:zone 2 cardio"
"DRSK","OwT0_24umzc","Your Doctor Missed This: HOMA-IR Test Catches Insulin Resistance 10 Years Early","Sugar","low","no","desc:sugar"
"DRSK","OwT0_24umzc","Your Doctor Missed This: HOMA-IR Test Catches Insulin Resistance 10 Years Early","Insulin Resistance","high","yes","title:Insulin Resist | tag:insulin resistance / insulin resistance explained / reverse insulin resistance"
"DRSK","7Asx6JZGmFk","Muscle Cramp or DEADLY Blood Clot 5 Signs to Watch","Leg Pain","medium","yes","tag:leg pain / leg pain vs blood clot | desc:leg pain"
"DRSK","7Asx6JZGmFk","Muscle Cramp or DEADLY Blood Clot 5 Signs to Watch","Leg Cramps","high","yes","title:Muscle Cramp | tag:dvt vs muscle cramp | desc:muscle cramp"
"DRSK","7Asx6JZGmFk","Muscle Cramp or DEADLY Blood Clot 5 Signs to Watch","Poor Circulation","high","yes","title:Blood Clot | tag:vascular health / blood circulation / dvt | desc:blood clot"
"DRSK","7Asx6JZGmFk","Muscle Cramp or DEADLY Blood Clot 5 Signs to Watch","Edema","low","no","tag:leg swelling"
"DRSK","7Asx6JZGmFk","Muscle Cramp or DEADLY Blood Clot 5 Signs to Watch","Swelling","medium","yes","tag:leg swelling"
"DRSK","2z7xyXnUpGk","The 'Cry of Dying Nerves': 6 Stages of Leg Artery Blockage (Must Watch) ","Diabetes","low","no","tag:diabetic foot ulcer"
"DRSK","2z7xyXnUpGk","The 'Cry of Dying Nerves': 6 Stages of Leg Artery Blockage (Must Watch) ","Leg Pain","medium","yes","tag:leg pain / leg pain while walking / rest pain in legs | desc:leg pain"
"DRSK","2z7xyXnUpGk","The 'Cry of Dying Nerves': 6 Stages of Leg Artery Blockage (Must Watch) ","Poor Circulation","high","yes","title:Artery | tag:vascular health / blood circulation / blood clot"
"DRSK","2z7xyXnUpGk","The 'Cry of Dying Nerves': 6 Stages of Leg Artery Blockage (Must Watch) ","Varicose Veins","low","no","desc:Varicose"
"DRSK","xZHHO3HcQDk","Varicose Vein Surgery is DEAD in 2026! Laser, RFA, Glue & Sclerotherapy are the New Standard","Varicose Veins","high","yes","title:Varicose | tag:varicose veins / varicose vein treatment / varicose veins 2026 | desc:Varicose"
"DRSK","d1Z5xL0MMlI","5 Indian Foods CLOGGING Your Arteries (Vanaspati, Maida, Pickle, Dairy, Biscuits)","High Cholesterol","low","no","desc:cholesterol"
"DRSK","d1Z5xL0MMlI","5 Indian Foods CLOGGING Your Arteries (Vanaspati, Maida, Pickle, Dairy, Biscuits)","Poor Circulation","high","yes","title:Arteries | tag:indian foods clogging arteries / blocked arteries diet india / blocked arteries | desc:arteries"
"DRSK","d1Z5xL0MMlI","5 Indian Foods CLOGGING Your Arteries (Vanaspati, Maida, Pickle, Dairy, Biscuits)","Blood Sugar","low","no","tag:white carbs glycemic load"
"DRSK","KHg_a9Nu3uU","Cholesterol Normal? Biggest Lie! 5 Tests to Check BLOCKED ARTERIES","High Cholesterol","high","yes","title:Cholesterol | tag:cholesterol myth | desc:cholesterol"
"DRSK","KHg_a9Nu3uU","Cholesterol Normal? Biggest Lie! 5 Tests to Check BLOCKED ARTERIES","Calcium Deficiency","low","no","tag:coronary calcium score"
"DRSK","KHg_a9Nu3uU","Cholesterol Normal? Biggest Lie! 5 Tests to Check BLOCKED ARTERIES","Leg Pain","medium","yes","tag:leg pain / leg pain walking"
"DRSK","KHg_a9Nu3uU","Cholesterol Normal? Biggest Lie! 5 Tests to Check BLOCKED ARTERIES","Poor Circulation","high","yes","title:BLOCKED ARTER | tag:blood circulation / peripheral artery disease / blocked arteries | desc:arteries"
"DRSK","KHg_a9Nu3uU","Cholesterol Normal? Biggest Lie! 5 Tests to Check BLOCKED ARTERIES","Varicose Veins","low","no","desc:Varicose"
"DRSK","KHg_a9Nu3uU","Cholesterol Normal? Biggest Lie! 5 Tests to Check BLOCKED ARTERIES","Insulin Resistance","low","no","tag:insulin resistance"
"DRSK","WktoS9fJXN4","SHOCKING Truth About Vitamin D Supplements Exposed D3 + K2 + Magnesium","Vitamin D Deficiency","high","yes","title:Vitamin D | tag:vitamin d absorption / magnesium benefits for vitamin d / vitamin d magnesium k2 interaction | desc:Vitamin D"
"DRSK","WktoS9fJXN4","SHOCKING Truth About Vitamin D Supplements Exposed D3 + K2 + Magnesium","Calcium Deficiency","medium","yes","tag:calcium supplements side effects / kidney stones from calcium"
"DRSK","WktoS9fJXN4","SHOCKING Truth About Vitamin D Supplements Exposed D3 + K2 + Magnesium","Fatigue","low","no","desc:low energy"
"DRSK","WktoS9fJXN4","SHOCKING Truth About Vitamin D Supplements Exposed D3 + K2 + Magnesium","Low Energy","low","no","desc:low energy"
"DRSK","WktoS9fJXN4","SHOCKING Truth About Vitamin D Supplements Exposed D3 + K2 + Magnesium","Poor Circulation","low","no","tag:vitamin k2 artery calcification"
"DRSK","WktoS9fJXN4","SHOCKING Truth About Vitamin D Supplements Exposed D3 + K2 + Magnesium","Varicose Veins","low","no","desc:Varicose"
"DRSK","WktoS9fJXN4","SHOCKING Truth About Vitamin D Supplements Exposed D3 + K2 + Magnesium","Kidney Stones","medium","yes","tag:kidney stones from calcium"
"DRSK","miLOcBvtL_Y","The Vitamin D Deficiency Trap 90% Fall Into","Vitamin D Deficiency","high","yes","title:Vitamin D | tag:vitamin D / best way to take vitamin d / how to take vitamin D | desc:Vitamin D"
"DRSK","miLOcBvtL_Y","The Vitamin D Deficiency Trap 90% Fall Into","Varicose Veins","low","no","desc:Varicose"
"DRSK","qUsWdh4lUN4","Are Blocked Arteries REALLY Caused by High Cholesterol?","Diabetes","low","no","tag:Insulin resistance vs diabetes"
"DRSK","qUsWdh4lUN4","Are Blocked Arteries REALLY Caused by High Cholesterol?","High Cholesterol","high","yes","title:Cholesterol | desc:cholesterol"
"DRSK","qUsWdh4lUN4","Are Blocked Arteries REALLY Caused by High Cholesterol?","Poor Circulation","high","yes","title:Blocked Arter | tag:blocked arteries / clogged arteries | desc:Blocked arter"
"DRSK","qUsWdh4lUN4","Are Blocked Arteries REALLY Caused by High Cholesterol?","Varicose Veins","low","no","desc:Varicose"
"DRSK","qUsWdh4lUN4","Are Blocked Arteries REALLY Caused by High Cholesterol?","Overweight","low","no","tag:weight loss / Insulin resistance lose weight"
"DRSK","qUsWdh4lUN4","Are Blocked Arteries REALLY Caused by High Cholesterol?","Weight Loss","low","no","tag:weight loss / Insulin resistance lose weight"
"DRSK","qUsWdh4lUN4","Are Blocked Arteries REALLY Caused by High Cholesterol?","Insulin Resistance","medium","yes","tag:insulin / Insulin resistance / what is Insulin resistance | desc:insulin"
"DRSK","xK_tH-ztCu0","3 Exercises a Vascular Surgeon Wants You to Do Daily for Better Leg Circulation","Poor Circulation","high","yes","title:Circulation | tag:poor circulation / increase circulation / leg circulation | desc:circulation"
"DRSK","xK_tH-ztCu0","3 Exercises a Vascular Surgeon Wants You to Do Daily for Better Leg Circulation","Varicose Veins","medium","yes","tag:Varicose veins / exercises for varicose veins | desc:Varicose"
"DRSK","xK_tH-ztCu0","3 Exercises a Vascular Surgeon Wants You to Do Daily for Better Leg Circulation","Edema","low","no","desc:swelling"
"DRSK","xK_tH-ztCu0","3 Exercises a Vascular Surgeon Wants You to Do Daily for Better Leg Circulation","Swelling","low","no","desc:swelling"
"DRSK","YOkndRPP5jo","Varicose Veins: Doctor Reveals Real Treatment vs Home Remedies | Laser, Cost & Prevention","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / varicose veins in hindi / varicose veins in hindi language | desc:Varicose"
"DRSK","ZTv-hZlhnqo","3 Simple AfterMeal Habits to Control Blood Sugar Spikes (Doctor�s Guide)","Diabetes","medium","yes","tag:diabetes tips / prediabetes / how to control diabetes naturally"
"DRSK","ZTv-hZlhnqo","3 Simple AfterMeal Habits to Control Blood Sugar Spikes (Doctor�s Guide)","Poor Circulation","low","no","tag:vascular health"
"DRSK","ZTv-hZlhnqo","3 Simple AfterMeal Habits to Control Blood Sugar Spikes (Doctor�s Guide)","Varicose Veins","low","no","desc:Varicose"
"DRSK","ZTv-hZlhnqo","3 Simple AfterMeal Habits to Control Blood Sugar Spikes (Doctor�s Guide)","Sugar","high","yes","title:Sugar | tag:blood sugar spikes / reduce blood sugar after eating / post meal blood sugar | desc:sugar"
"DRSK","ZTv-hZlhnqo","3 Simple AfterMeal Habits to Control Blood Sugar Spikes (Doctor�s Guide)","Blood Sugar","high","yes","title:Blood Sugar | tag:blood sugar spikes / glucose spikes / reduce blood sugar after eating | desc:blood sugar"
"DRSK","ZTv-hZlhnqo","3 Simple AfterMeal Habits to Control Blood Sugar Spikes (Doctor�s Guide)","Insulin Resistance","low","no","tag:insulin resistance / improve insulin sensitivity"
"DRSK","V8yClBZfHyQ","These 5 Isometric Exercises Keep You FIT & YOUNG (No Equipment Needed)","Poor Circulation","low","no","desc:circulation"
"DRSK","V8yClBZfHyQ","These 5 Isometric Exercises Keep You FIT & YOUNG (No Equipment Needed)","Varicose Veins","low","no","desc:Varicose"
"DRSK","V8yClBZfHyQ","These 5 Isometric Exercises Keep You FIT & YOUNG (No Equipment Needed)","Beginner Workout","high","yes","title:No Equipment"
"DRSK","6PNNDSRMhTU","The DANGEROUS Truth About Belly Fat You Need to Know","Varicose Veins","low","no","desc:Varicose"
"DRSK","6PNNDSRMhTU","The DANGEROUS Truth About Belly Fat You Need to Know","Overweight","high","yes","title:Belly Fat | tag:belly fat loss exercise / belly fat / belly fat video | desc:belly fat"
"DRSK","6PNNDSRMhTU","The DANGEROUS Truth About Belly Fat You Need to Know","Weight Loss","high","yes","title:Belly Fat | tag:belly fat loss exercise / belly fat / belly fat video | desc:belly fat"
"DRSK","6PNNDSRMhTU","The DANGEROUS Truth About Belly Fat You Need to Know","Belly Fat","high","yes","title:Belly Fat | tag:belly fat loss exercise / belly fat / visceral fat | desc:belly fat"
"DRSK","6PNNDSRMhTU","The DANGEROUS Truth About Belly Fat You Need to Know","Healthy Eating","low","no","tag:what to eat to lose belly fat"
"DRSK","53U05FZm80o","This JAPANESE WALKING Method Boosts Leg Circulation Better Than 10,000 Steps","Depression","low","no","tag:walking for mental health"
"DRSK","53U05FZm80o","This JAPANESE WALKING Method Boosts Leg Circulation Better Than 10,000 Steps","Poor Circulation","high","yes","title:Circulation | desc:circulation"
"DRSK","53U05FZm80o","This JAPANESE WALKING Method Boosts Leg Circulation Better Than 10,000 Steps","Varicose Veins","low","no","desc:Varicose"
"DRSK","53U05FZm80o","This JAPANESE WALKING Method Boosts Leg Circulation Better Than 10,000 Steps","Overweight","low","no","tag:walking for weight loss"
"DRSK","53U05FZm80o","This JAPANESE WALKING Method Boosts Leg Circulation Better Than 10,000 Steps","Weight Loss","low","no","tag:walking for weight loss"
"DRSK","53U05FZm80o","This JAPANESE WALKING Method Boosts Leg Circulation Better Than 10,000 Steps","Cognitive Decline","low","no","tag:how to walk for brain health"
"DRSK","WdYV7KyNH-4","5 Exercises Better Than Walking After 40 (Surgeon Approved)","Muscle Weakness","medium","yes","tag:strength training / strength training at home / sarcopenia"
"DRSK","WdYV7KyNH-4","5 Exercises Better Than Walking After 40 (Surgeon Approved)","Balance Issues","low","no","tag:fall prevention exercises"
"DRSK","WdYV7KyNH-4","5 Exercises Better Than Walking After 40 (Surgeon Approved)","Varicose Veins","low","no","desc:Varicose"
"DRSK","WdYV7KyNH-4","5 Exercises Better Than Walking After 40 (Surgeon Approved)","Beginner Workout","low","no","tag:beginner workout"
"DRSK","ZTgUzmT22r8","Salt Doesn't Cause High Blood Pressure - This Does!","High Blood Pressure","high","yes","title:High Blood Pressure | tag:high blood pressure / hypertension / blood pressure treatment | desc:high blood pressure"
"DRSK","ZTgUzmT22r8","Salt Doesn't Cause High Blood Pressure - This Does!","Poor Circulation","low","no","tag:vascular health"
"DRSK","ZTgUzmT22r8","Salt Doesn't Cause High Blood Pressure - This Does!","Varicose Veins","low","no","desc:Varicose"
"DRSK","ZTgUzmT22r8","Salt Doesn't Cause High Blood Pressure - This Does!","Insulin Resistance","low","no","tag:insulin resistance / insulin resistance and hypertension"
"DRSK","UhEuezWYpGQ","Say GOODBYE to Foot Pain with This SIMPLE Trick!","Foot Pain","high","yes","title:Foot Pain | tag:foot pain / foot pain relief / foot pain relief exercises | desc:foot pain"
"DRSK","UhEuezWYpGQ","Say GOODBYE to Foot Pain with This SIMPLE Trick!","Plantar Fasciitis","medium","yes","tag:plantar fasciitis / how to fix plantar fasciitis for good / exercises for plantar fasciitis"
"DRSK","UhEuezWYpGQ","Say GOODBYE to Foot Pain with This SIMPLE Trick!","Varicose Veins","low","no","desc:Varicose"
"DRSK","QBLYkDI36uY","REVERSE Insulin Resistance Naturally: Doctor's 3-Step Plan","Diabetes","low","no","tag:diabetes prevention"
"DRSK","QBLYkDI36uY","REVERSE Insulin Resistance Naturally: Doctor's 3-Step Plan","Varicose Veins","low","no","desc:Varicose"
"DRSK","QBLYkDI36uY","REVERSE Insulin Resistance Naturally: Doctor's 3-Step Plan","Overweight","low","no","tag:insulin resistance weight loss"
"DRSK","QBLYkDI36uY","REVERSE Insulin Resistance Naturally: Doctor's 3-Step Plan","Weight Loss","low","no","tag:insulin resistance weight loss"
"DRSK","QBLYkDI36uY","REVERSE Insulin Resistance Naturally: Doctor's 3-Step Plan","Sugar","low","no","tag:blood sugar"
"DRSK","QBLYkDI36uY","REVERSE Insulin Resistance Naturally: Doctor's 3-Step Plan","Blood Sugar","low","no","tag:blood sugar"
"DRSK","QBLYkDI36uY","REVERSE Insulin Resistance Naturally: Doctor's 3-Step Plan","Insulin Resistance","high","yes","title:Insulin Resist | tag:insulin resistance / what is insulin resistance / signs of insulin resistance | desc:Insulin resist"
"DRSK","QBLYkDI36uY","REVERSE Insulin Resistance Naturally: Doctor's 3-Step Plan","Healthy Eating","low","no","tag:nutrition"
"DRSK","QBLYkDI36uY","REVERSE Insulin Resistance Naturally: Doctor's 3-Step Plan","PCOS","medium","yes","tag:insulin resistance pcos / pcos"
"DRSK","JYjIvMDhmic","Surgeon Reveals TOP Methods for Beating OBESITY: Ft Bariatric Surgeon Dr PANKAJ KHANDELWAL","Poor Circulation","low","no","desc:artery"
"DRSK","JYjIvMDhmic","Surgeon Reveals TOP Methods for Beating OBESITY: Ft Bariatric Surgeon Dr PANKAJ KHANDELWAL","Varicose Veins","low","no","desc:Varicose"
"DRSK","JYjIvMDhmic","Surgeon Reveals TOP Methods for Beating OBESITY: Ft Bariatric Surgeon Dr PANKAJ KHANDELWAL","Obesity","high","yes","title:OBESITY | tag:obesity treatment / obesity causes / obesity surgery | desc:Obesity"
"DRSK","JYjIvMDhmic","Surgeon Reveals TOP Methods for Beating OBESITY: Ft Bariatric Surgeon Dr PANKAJ KHANDELWAL","Overweight","medium","yes","tag:mounjaro for weight loss / weight loss / weight loss tips"
"DRSK","JYjIvMDhmic","Surgeon Reveals TOP Methods for Beating OBESITY: Ft Bariatric Surgeon Dr PANKAJ KHANDELWAL","Weight Loss","medium","yes","tag:mounjaro for weight loss / weight loss / weight loss tips"
"DRSK","nd_kEoQ5idg","Build MUSCLE After 40: Reverse Aging Faster Than Any Cream or Pill!","Muscle Weakness","high","yes","title:Build MUSCLE | tag:muscle weakness / muscle mass / strength training | desc:muscle mass"
"DRSK","nd_kEoQ5idg","Build MUSCLE After 40: Reverse Aging Faster Than Any Cream or Pill!","Varicose Veins","low","no","desc:Varicose"
"DRSK","DVNqCXrMwpE","The Panic Attack Truth Nobody's Talking About","Stress","medium","yes","tag:stress and health / stress and health psychology / stress vs anxiety"
"DRSK","DVNqCXrMwpE","The Panic Attack Truth Nobody's Talking About","Anxiety","high","yes","title:Panic | tag:anxiety / panic attack / stress vs anxiety"
"DRSK","DVNqCXrMwpE","The Panic Attack Truth Nobody's Talking About","Depression","medium","yes","tag:mental health / mental health awareness / depression | desc:mental health"
"DRSK","DVNqCXrMwpE","The Panic Attack Truth Nobody's Talking About","Burnout","medium","yes","tag:burnout"
"DRSK","WKpAuF-HeQ8","Your Second Heart Is Dying and You Don't Know It","High Blood Pressure","low","no","tag:improve blood pressure"
"DRSK","WKpAuF-HeQ8","Your Second Heart Is Dying and You Don't Know It","Diabetes","low","no","tag:diabetes exercise"
"DRSK","WKpAuF-HeQ8","Your Second Heart Is Dying and You Don't Know It","Poor Circulation","medium","yes","tag:circulation exercise / boost blood flow / leg exercise for circulation"
"DRSK","WKpAuF-HeQ8","Your Second Heart Is Dying and You Don't Know It","Varicose Veins","medium","yes","tag:Varicose veins / chronic venous insufficiency / varicose veins remedy | desc:Varicose"
"DRSK","WKpAuF-HeQ8","Your Second Heart Is Dying and You Don't Know It","Edema","medium","yes","tag:reduce leg swelling / how to reduce swelling"
"DRSK","WKpAuF-HeQ8","Your Second Heart Is Dying and You Don't Know It","Swelling","medium","yes","tag:reduce leg swelling / how to reduce swelling"
"DRSK","sUpYAI6Ek5o","Want to Keep Your Muscles YOUNGER? Eat this Now!","Muscle Weakness","medium","yes","tag:muscle weakness / sarcopenia / how to reduce sarcopenia"
"DRSK","sUpYAI6Ek5o","Want to Keep Your Muscles YOUNGER? Eat this Now!","Varicose Veins","low","no","desc:Varicose"
"DRSK","sUpYAI6Ek5o","Want to Keep Your Muscles YOUNGER? Eat this Now!","Healthy Eating","low","no","tag:nutrition"
"DRSK","umZ-yIDR2TM","Have YOU Tried TAI-CHI for Varicose Veins?","Balance Issues","low","no","tag:tai chi for varicose veins"
"DRSK","umZ-yIDR2TM","Have YOU Tried TAI-CHI for Varicose Veins?","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / varicose veins permanent solution / venous insufficiency in legs | desc:Varicose"
"DRSK","G3zZvzOCS2s","Want to Reverse your PRE-DIABETES?","Diabetes","high","yes","title:DIABET | tag:prediabetes symptoms / prediabetes / prediabetes treatment | desc:diabet"
"DRSK","G3zZvzOCS2s","Want to Reverse your PRE-DIABETES?","Varicose Veins","low","no","desc:Varicose"
"DRSK","G3zZvzOCS2s","Want to Reverse your PRE-DIABETES?","Insulin Resistance","low","no","tag:insulin resistance | desc:insulin resist"
"DRSK","G1lMg1q66Vg","These 5 Varicocele Symptoms Are More Common Than You Think","Varicose Veins","medium","yes","tag:Varicose veins / varicose veins treatment in hindi / best doctor for varicose veins | desc:Varicose"
"DRSK","G1lMg1q66Vg","These 5 Varicocele Symptoms Are More Common Than You Think","Infertility","medium","yes","tag:male infertility varicocele"
"DRSK","8emhGHpNHZY","5 Morning Water Drinking Mistakes You Might Be Making","Varicose Veins","low","no","desc:Varicose"
"DRSK","8emhGHpNHZY","5 Morning Water Drinking Mistakes You Might Be Making","Overweight","low","no","tag:how to drink water for weight loss / how much water for weight loss"
"DRSK","8emhGHpNHZY","5 Morning Water Drinking Mistakes You Might Be Making","Weight Loss","low","no","tag:how to drink water for weight loss / how much water for weight loss"
"DRSK","Ogu3Bv5x-H8","Top Vascular Surgeon Shares Secret Varicose Vein Treatment Techniques","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / varicose vein doctor | desc:Varicose"
"DRSK","JCYTYlLrlhA","Taking B12 Without Knowing This? Big Mistake","B12 Deficiency","high","yes","title:B12 | tag:vitamin B12 deficiency / vitamin B12 physiology / vitamin B12 injection | desc:Vitamin B12"
"DRSK","JCYTYlLrlhA","Taking B12 Without Knowing This? Big Mistake","Varicose Veins","low","no","desc:Varicose"
"DRSK","rVsnxXihaI4","Watch This Before You TRY out EXERCISES for Varicose Veins!","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / varicose veins stages / exercises for varicose veins | desc:Varicose"
"DRSK","clHa8DUSW3k","Eat This to IMPROVE your Leg STRENGTH!","Leg Pain","medium","yes","tag:Leg Pain Relief"
"DRSK","clHa8DUSW3k","Eat This to IMPROVE your Leg STRENGTH!","Leg Cramps","medium","yes","tag:Top 3 Foods to Prevent Leg Cramps in Seniors: Strengthen Your Legs! | SHI HENG Yİ WISDOM / Top 3 Foods to Prevent Leg Cramps in Seniors: Strengthen Your Legs! | / Leg Cramps"
"DRSK","clHa8DUSW3k","Eat This to IMPROVE your Leg STRENGTH!","Muscle Weakness","medium","yes","tag:muscle weakness"
"DRSK","clHa8DUSW3k","Eat This to IMPROVE your Leg STRENGTH!","Varicose Veins","low","no","desc:Varicose"
"DRSK","pmuvlI2660Y","Forget the Gym: This Works Better for Blood Pressure","High Blood Pressure","high","yes","title:Blood Pressure | tag:lower blood pressure / how to lower blood pressure / blood pressure | desc:blood pressure"
"DRSK","pmuvlI2660Y","Forget the Gym: This Works Better for Blood Pressure","Low Blood Pressure","medium","yes","tag:low blood pressure in 5 minutes"
"DRSK","pmuvlI2660Y","Forget the Gym: This Works Better for Blood Pressure","Varicose Veins","low","no","desc:Varicose"
"DRSK","NxvQz3vQUMo","BLOCKED Arteries can cause these warning signs!","Diabetes","low","no","tag:diabetes complications"
"DRSK","NxvQz3vQUMo","BLOCKED Arteries can cause these warning signs!","Fatigue","low","no","desc:tired"
"DRSK","NxvQz3vQUMo","BLOCKED Arteries can cause these warning signs!","Low Energy","low","no","desc:tired"
"DRSK","NxvQz3vQUMo","BLOCKED Arteries can cause these warning signs!","Leg Pain","medium","yes","tag:leg pain"
"DRSK","NxvQz3vQUMo","BLOCKED Arteries can cause these warning signs!","Poor Circulation","high","yes","title:BLOCKED Arter | tag:leg artery blockage symptoms / peripheral artery disease / peripheral arterial disease"
"DRSK","NxvQz3vQUMo","BLOCKED Arteries can cause these warning signs!","Varicose Veins","low","no","tag:Vein laser"
"DRSK","nikhtrkbF-Y","DEATH starts in your LEGS! Eat these 6 FOODS now","Osteoporosis","medium","yes","tag:5 foods to strengthen bones and joints / how to increase bone strength"
"DRSK","nikhtrkbF-Y","DEATH starts in your LEGS! Eat these 6 FOODS now","Muscle Weakness","low","no","tag:strength training"
"DRSK","nikhtrkbF-Y","DEATH starts in your LEGS! Eat these 6 FOODS now","Varicose Veins","low","no","desc:Varicose"
"DRSK","f9rhHqocJck","The Lifeline Your Dialysis Doctor Won't Explain","Varicose Veins","low","no","desc:Varicose"
"DRSK","8wT5VQDjXYo","WARNING Signs in Your FEET You Shouldn't Ignore!","Leg Pain","medium","yes","tag:causes of leg pain"
"DRSK","8wT5VQDjXYo","WARNING Signs in Your FEET You Shouldn't Ignore!","Foot Pain","medium","yes","tag:foot pain / relieve foot pain / plantar fasciitis exercises"
"DRSK","8wT5VQDjXYo","WARNING Signs in Your FEET You Shouldn't Ignore!","Plantar Fasciitis","medium","yes","tag:plantar fasciitis exercises / plantar fasciitis treatment"
"DRSK","8wT5VQDjXYo","WARNING Signs in Your FEET You Shouldn't Ignore!","Poor Circulation","medium","yes","tag:improve circulation in feet / poor blood circulation symptoms / improve leg circulation"
"DRSK","8wT5VQDjXYo","WARNING Signs in Your FEET You Shouldn't Ignore!","Varicose Veins","medium","yes","tag:best doctor for varicose veins | desc:Varicose"
"DRSK","8wT5VQDjXYo","WARNING Signs in Your FEET You Shouldn't Ignore!","Numbness or Tingling","low","no","tag:peripheral neuropathy"
"DRSK","tGJklwgLiKA","Say BYE to LEG PAIN! Do this Now!","Fatigue","low","no","desc:tired"
"DRSK","tGJklwgLiKA","Say BYE to LEG PAIN! Do this Now!","Low Energy","low","no","desc:tired"
"DRSK","tGJklwgLiKA","Say BYE to LEG PAIN! Do this Now!","Leg Pain","high","yes","title:LEG PAIN | tag:leg pain / causes of leg pain"
"DRSK","tGJklwgLiKA","Say BYE to LEG PAIN! Do this Now!","Poor Circulation","medium","yes","tag:artery blockages / leg circulation exercises / peripheral artery disease"
"DRSK","tGJklwgLiKA","Say BYE to LEG PAIN! Do this Now!","Varicose Veins","medium","yes","tag:Varicose veins / chronic venous insufficiency / best treatment for varicose veins | desc:Varicose"
"DRSK","tGJklwgLiKA","Say BYE to LEG PAIN! Do this Now!","Edema","low","no","tag:leg swelling"
"DRSK","tGJklwgLiKA","Say BYE to LEG PAIN! Do this Now!","Swelling","medium","yes","tag:leg swelling"
"DRSK","c3DwKzJWkBg","The Future of Vascular Surgery Is Here!","Poor Circulation","medium","yes","tag:peripheral artery disease / peripheral arterial disease / peripheral vascular disease"
"DRSK","c3DwKzJWkBg","The Future of Vascular Surgery Is Here!","Varicose Veins","medium","yes","tag:best doctor for varicose veins"
"DRSK","dfcwbPV1ycY","Want to Clear Artery Blockages Fast? Try These Medicines Now","Chest Pain","medium","yes","tag:medicines to prevent heart attack / 3 tablets to prevent heart attack / medicine to prevent heart attack"
"DRSK","dfcwbPV1ycY","Want to Clear Artery Blockages Fast? Try These Medicines Now","Poor Circulation","high","yes","title:Artery | tag:coronary artery disease"
"DRSK","dfcwbPV1ycY","Want to Clear Artery Blockages Fast? Try These Medicines Now","Varicose Veins","low","no","desc:Varicose"
"DRSK","dfcwbPV1ycY","Want to Clear Artery Blockages Fast? Try These Medicines Now","Weight Loss","low","no","tag:cardiovascular disease"
"DRSK","knBnKOg_4HY","What Happens if You Ignore Varicose Veins While PREGNANT","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / best doctor for varicose veins | desc:Varicose"
"DRSK","knBnKOg_4HY","What Happens if You Ignore Varicose Veins While PREGNANT","Pregnancy Discomfort","high","yes","title:PREGNAN | desc:pregnan"
"DRSK","xFmc8OwNkFY","What's REALLY Happening to Your Circulation When You Exercise","Poor Circulation","high","yes","title:Circulation | tag:improve blood circulation in legs / blood circulation / leg blood circulation"
"DRSK","xFmc8OwNkFY","What's REALLY Happening to Your Circulation When You Exercise","Varicose Veins","low","no","desc:Varicose"
"DRSK","xFmc8OwNkFY","What's REALLY Happening to Your Circulation When You Exercise","Edema","low","no","tag:exercises for foot swelling"
"DRSK","xFmc8OwNkFY","What's REALLY Happening to Your Circulation When You Exercise","Swelling","medium","yes","tag:exercises for foot swelling"
"DRSK","KrJS9CYYfpw","Why is BLOOD Collected from VEINS and not Arteries?","Poor Circulation","high","yes","title:Arteries | tag:poor blood circulation symptoms / improve leg circulation and blood flow / peripheral vascular disease | desc:arteries"
"DRSK","KrJS9CYYfpw","Why is BLOOD Collected from VEINS and not Arteries?","Varicose Veins","medium","yes","tag:varicose vein removal / vein doctor"
"DRSK","KrJS9CYYfpw","Why is BLOOD Collected from VEINS and not Arteries?","Weight Loss","low","no","tag:cardiovascular system"
"DRSK","yr3m6NhhXFo","The ONLY Exercises You NEED to IMPROVE Leg Circulation!","Foot Pain","medium","yes","tag:foot pain"
"DRSK","yr3m6NhhXFo","The ONLY Exercises You NEED to IMPROVE Leg Circulation!","Poor Circulation","high","yes","title:Circulation | tag:improve leg circulation / improve circulation in legs / poor circulation | desc:circulation"
"DRSK","yr3m6NhhXFo","The ONLY Exercises You NEED to IMPROVE Leg Circulation!","Varicose Veins","medium","yes","tag:Varicose veins / best doctor for varicose veins / venous insufficiency | desc:Varicose"
"DRSK","yr3m6NhhXFo","The ONLY Exercises You NEED to IMPROVE Leg Circulation!","Edema","low","no","tag:swollen legs | desc:edema"
"DRSK","yr3m6NhhXFo","The ONLY Exercises You NEED to IMPROVE Leg Circulation!","Swelling","low","no","tag:swollen legs | desc:edema"
"DRSK","0w45MT3yM9s","Top Nutritionist Reveals BEST Foods to Eat for a Healthier 2025! Ft PRACHI SHAH","High Cholesterol","low","no","tag:reduce cholesterol"
"DRSK","0w45MT3yM9s","Top Nutritionist Reveals BEST Foods to Eat for a Healthier 2025! Ft PRACHI SHAH","Chest Pain","low","no","tag:reduce heart attack risk"
"DRSK","0w45MT3yM9s","Top Nutritionist Reveals BEST Foods to Eat for a Healthier 2025! Ft PRACHI SHAH","Poor Circulation","medium","yes","tag:circulation food item / foods that increase blood flow / foods to boost circulation"
"DRSK","0w45MT3yM9s","Top Nutritionist Reveals BEST Foods to Eat for a Healthier 2025! Ft PRACHI SHAH","Varicose Veins","low","no","desc:Varicose"
"DRSK","0w45MT3yM9s","Top Nutritionist Reveals BEST Foods to Eat for a Healthier 2025! Ft PRACHI SHAH","Healthy Eating","high","yes","title:Nutrition | tag:healthy diet / Nutritionist | desc:Nutrition"
"DRSK","0w45MT3yM9s","Top Nutritionist Reveals BEST Foods to Eat for a Healthier 2025! Ft PRACHI SHAH","Inflammation","low","no","tag:anti-inflammatory food"
"DRSK","v6kJBo6mkt8","Want to IMPROVE Circulation? Vascular Surgeon Reveals!","Poor Circulation","high","yes","title:Circulation | tag:improve leg circulation and blood flow / improve leg circulation / poor circulation | desc:Circulation"
"DRSK","v6kJBo6mkt8","Want to IMPROVE Circulation? Vascular Surgeon Reveals!","Varicose Veins","medium","yes","tag:Varicose veins | desc:Varicose"
"DRSK","AYGgbdEm6Rw","High TRIGLYCERIDES: Watch out for these 7 Signs!","High Cholesterol","high","yes","title:TRIGLYCERID | tag:cholesterol / high triglycerides / high cholesterol symptoms"
"DRSK","AYGgbdEm6Rw","High TRIGLYCERIDES: Watch out for these 7 Signs!","Chest Pain","low","no","desc:heart attack"
"DRSK","AYGgbdEm6Rw","High TRIGLYCERIDES: Watch out for these 7 Signs!","Poor Circulation","medium","yes","tag:poor blood circulation symptoms / signs of peripheral artery disease / how to clean arteries | desc:artery"
"DRSK","AYGgbdEm6Rw","High TRIGLYCERIDES: Watch out for these 7 Signs!","Varicose Veins","low","no","desc:Varicose"
"DRSK","AYGgbdEm6Rw","High TRIGLYCERIDES: Watch out for these 7 Signs!","Overweight","low","no","tag:belly fat"
"DRSK","AYGgbdEm6Rw","High TRIGLYCERIDES: Watch out for these 7 Signs!","Weight Loss","low","no","tag:belly fat"
"DRSK","AYGgbdEm6Rw","High TRIGLYCERIDES: Watch out for these 7 Signs!","Belly Fat","low","no","tag:belly fat"
"DRSK","AYGgbdEm6Rw","High TRIGLYCERIDES: Watch out for these 7 Signs!","Insulin Resistance","low","no","tag:insulin resistance"
"DRSK","Imn85fatrnY","Physio & Health Podcast: Which are The Best Exercises?","Poor Circulation","medium","yes","tag:peripheral artery disease in legs / how to improve circulation in legs / healthy blood circulation"
"DRSK","Imn85fatrnY","Physio & Health Podcast: Which are The Best Exercises?","Varicose Veins","medium","yes","tag:yoga for varicose / venous insufficiency treatment / tips for varicose veins | desc:Varicose"
"DRSK","Imn85fatrnY","Physio & Health Podcast: Which are The Best Exercises?","Edema","low","no","tag:swollen legs"
"DRSK","Imn85fatrnY","Physio & Health Podcast: Which are The Best Exercises?","Swelling","low","no","tag:swollen legs"
"DRSK","xpkl87jZn6c","Varicose Veins EXPOSED The Hidden Dangers You Shouldn't Ignore","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / varicose veins treatment | desc:Varicose"
"DRSK","fndIYC9c1Eo","BLOOD CLOT Warning Signs You Shouldn't Ignore","Leg Pain","medium","yes","tag:leg pain"
"DRSK","fndIYC9c1Eo","BLOOD CLOT Warning Signs You Shouldn't Ignore","Poor Circulation","high","yes","title:BLOOD CLOT | tag:signs of a blood clot / symptoms of a blood clot / 7 signs of a blood clot | desc:Blood clot"
"DRSK","fndIYC9c1Eo","BLOOD CLOT Warning Signs You Shouldn't Ignore","Varicose Veins","low","no","desc:Varicose"
"DRSK","qZ2HwDwp-hQ","These VITAMINS help treat BLOOD CLOTS!","Poor Circulation","high","yes","title:BLOOD CLOT | tag:Vitamins to dissolve blood clots / vitamins for blood clots / clear blood clots | desc:Blood clot"
"DRSK","qZ2HwDwp-hQ","These VITAMINS help treat BLOOD CLOTS!","Varicose Veins","low","no","desc:Varicose"
"DRSK","eundV0RS5VA","Vascular Surgery Myths EXPOSED Don't Believe the Lies","Poor Circulation","low","no","tag:vascular health / vascular disease | desc:blood vessel"
"DRSK","eundV0RS5VA","Vascular Surgery Myths EXPOSED Don't Believe the Lies","Varicose Veins","medium","yes","tag:Varicose veins / Vein laser / best stockings for varicose veins | desc:Varicose"
"DRSK","oRSuCcfL9Oo","Is POOR Circulation Secretly RUINING Your Health","Poor Circulation","high","yes","title:Circulation | tag:vascular health / poor circulation / poor circulation in legs and feet"
"DRSK","oRSuCcfL9Oo","Is POOR Circulation Secretly RUINING Your Health","Varicose Veins","medium","yes","tag:Varicose veins / venous insufficiency / vein treatment | desc:Varicose"
"DRSK","oRSuCcfL9Oo","Is POOR Circulation Secretly RUINING Your Health","Edema","low","no","tag:swollen legs & feet"
"DRSK","oRSuCcfL9Oo","Is POOR Circulation Secretly RUINING Your Health","Swelling","low","no","tag:swollen legs & feet"
"DRSK","sRfGtmLpcCE","Your Hands Are Telling You Something�Are You Listening?","Arthritis","medium","yes","tag:hand arthritis exercises"
"DRSK","sRfGtmLpcCE","Your Hands Are Telling You Something�Are You Listening?","Carpal Tunnel","medium","yes","tag:carpal tunnel syndrome / carpal tunnel exercises / carpal tunnel syndrome exercises"
"DRSK","sRfGtmLpcCE","Your Hands Are Telling You Something�Are You Listening?","Varicose Veins","low","no","desc:Varicose"
"DRSK","sRfGtmLpcCE","Your Hands Are Telling You Something�Are You Listening?","Numbness or Tingling","low","no","desc:tingling"
"DRSK","yFeFBZOZdFs","Your Arteries Are Probably Clogged Right Now","Poor Circulation","high","yes","title:Arteries | tag:foot circulation / poor circulation / peripheral vascular disease"
"DRSK","yFeFBZOZdFs","Your Arteries Are Probably Clogged Right Now","Varicose Veins","medium","yes","tag:Varicose veins / venous insufficiency in legs | desc:Varicose"
"DRSK","TXoJBPaDWZM","3 Huge Mistakes You're Making with VARICOSE VEINS Cream Treatments","Varicose Veins","high","yes","title:VARICOSE | tag:Varicose veins / Vein laser / varicose veins | desc:Varicose"
"DRSK","TXoJBPaDWZM","3 Huge Mistakes You're Making with VARICOSE VEINS Cream Treatments","Hearing Loss","low","no","desc:hearing"
"DRSK","Ek9za1UfLaY","Varicose Veins Getting Serious? Here's What You Need to Know","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / vein doctor | desc:Varicose"
"DRSK","Lwx6hT8edx0","Artery Blockage Symptoms Everyone Gets Wrong","Poor Circulation","high","yes","title:Artery | desc:Blood Clot"
"DRSK","Lwx6hT8edx0","Artery Blockage Symptoms Everyone Gets Wrong","Varicose Veins","medium","yes","tag:Varicose veins / Vein laser | desc:Varicose"
"DRSK","XeYOsoZsr7Y","The TOP 3 Circulation Secrets You Need to Know Now","Poor Circulation","high","yes","title:Circulation | tag:arteries / arteries vs veins / similarities between arteries and veins | desc:arteries"
"DRSK","XeYOsoZsr7Y","The TOP 3 Circulation Secrets You Need to Know Now","Varicose Veins","low","no","desc:Varicose"
"DRSK","XeYOsoZsr7Y","The TOP 3 Circulation Secrets You Need to Know Now","Weight Loss","low","no","tag:cardiovascular system"
"DRSK","zOtmxRL-xcM","REVERSE Insulin Resistance FAST with These Simple Steps","Diabetes","low","no","tag:does insulin resistance cause type 2 diabetes"
"DRSK","zOtmxRL-xcM","REVERSE Insulin Resistance FAST with These Simple Steps","Varicose Veins","low","no","desc:Varicose"
"DRSK","zOtmxRL-xcM","REVERSE Insulin Resistance FAST with These Simple Steps","Overweight","low","no","tag:insulin resistance weight loss"
"DRSK","zOtmxRL-xcM","REVERSE Insulin Resistance FAST with These Simple Steps","Weight Loss","low","no","tag:insulin resistance weight loss"
"DRSK","zOtmxRL-xcM","REVERSE Insulin Resistance FAST with These Simple Steps","Blood Sugar","low","no","tag:glucose regulation / glucose regulation in the body | desc:blood sugar"
"DRSK","zOtmxRL-xcM","REVERSE Insulin Resistance FAST with These Simple Steps","Insulin Resistance","high","yes","title:Insulin Resist | tag:insulin resistance / insulin resistance diet / insulin resistance symptoms | desc:Insulin"
"DRSK","PXfsgs1BN6g","WANT to Stay YOUNGER? DO these 6 ANTI-AGING Exercises!","Varicose Veins","low","no","desc:Varicose"
"DRSK","5xPGQOmbCEg","Stockings Are The SECRET to Controlling Varicose Veins","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / compression stockings / compression socks for varicose veins | desc:Varicose"
"DRSK","5xPGQOmbCEg","Stockings Are The SECRET to Controlling Varicose Veins","Edema","medium","yes","tag:compression socks for swelling / compression socks for leg swelling | desc:swollen"
"DRSK","5xPGQOmbCEg","Stockings Are The SECRET to Controlling Varicose Veins","Swelling","medium","yes","tag:compression socks for swelling / compression socks for leg swelling | desc:swollen"
"DRSK","5xPGQOmbCEg","Stockings Are The SECRET to Controlling Varicose Veins","Pregnancy Discomfort","low","no","tag:compression socks for pregnancy"
"DRSK","OelJxWygO0I","Is Poor VEIN Health Actually Hurting Your Body?","High Blood Pressure","low","no","tag:venous hypertension"
"DRSK","OelJxWygO0I","Is Poor VEIN Health Actually Hurting Your Body?","Fatigue","low","no","desc:tired"
"DRSK","OelJxWygO0I","Is Poor VEIN Health Actually Hurting Your Body?","Low Energy","low","no","desc:tired"
"DRSK","OelJxWygO0I","Is Poor VEIN Health Actually Hurting Your Body?","Varicose Veins","medium","yes","tag:Varicose veins / chronic venous insufficiency / venous insufficiency"
"DRSK","OelJxWygO0I","Is Poor VEIN Health Actually Hurting Your Body?","Edema","medium","yes","tag:swollen legs / leg swelling / oedema | desc:swelling"
"DRSK","OelJxWygO0I","Is Poor VEIN Health Actually Hurting Your Body?","Swelling","medium","yes","tag:swollen legs / leg swelling / oedema | desc:swelling"
"DRSK","BUHcnoL9Luk","Can BLOCKED ARTERIES Really Be Opened Up By Expert Doctors?","High Cholesterol","low","no","tag:Clear Blocked Arteries in 14 Days With Just 1 Glass Daily | Best Home Remedy For Cholesterol Plaque"
"DRSK","BUHcnoL9Luk","Can BLOCKED ARTERIES Really Be Opened Up By Expert Doctors?","Poor Circulation","high","yes","title:BLOCKED ARTER | tag:Clear Blocked Arteries in 14 Days With Just 1 Glass Daily | Best Home Remedy For Cholesterol Plaque / Clean Clogged Arteries"
"DRSK","BUHcnoL9Luk","Can BLOCKED ARTERIES Really Be Opened Up By Expert Doctors?","Varicose Veins","low","no","desc:Varicose"
"DRSK","91YUMwBQiVY","Skincare for Varicose Veins: Stop Ignoring These Warning Signs!","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / varicose veins | desc:Varicose"
"DRSK","91YUMwBQiVY","Skincare for Varicose Veins: Stop Ignoring These Warning Signs!","Eczema","medium","yes","tag:varicose veins eczema treatment / varicose eczema"
"DRSK","91YUMwBQiVY","Skincare for Varicose Veins: Stop Ignoring These Warning Signs!","Dry Skin","high","yes","title:Skincare | desc:skin care"
"DRSK","91YUMwBQiVY","Skincare for Varicose Veins: Stop Ignoring These Warning Signs!","Itching","medium","yes","tag:varicose itching / itchy varicose veins"
"DRSK","uKLn-GKyjRQ","Are You on the PATH to Pre Diabetes and Don't Even Know It?","Diabetes","high","yes","title:Diabet | tag:What is Pre-Diabetes? / what is pre-diabetes? / diabetes | desc:diabet"
"DRSK","uKLn-GKyjRQ","Are You on the PATH to Pre Diabetes and Don't Even Know It?","Varicose Veins","low","no","desc:Varicose"
"DRSK","uKLn-GKyjRQ","Are You on the PATH to Pre Diabetes and Don't Even Know It?","Sugar","low","no","tag:prediabetes fasting blood sugar"
"DRSK","uKLn-GKyjRQ","Are You on the PATH to Pre Diabetes and Don't Even Know It?","Blood Sugar","low","no","tag:prediabetes fasting blood sugar"
"DRSK","uKLn-GKyjRQ","Are You on the PATH to Pre Diabetes and Don't Even Know It?","Insulin Resistance","low","no","tag:insulin resistance"
"DRSK","E77QGUxrLX4","7 EASY TO DO CHAIR EXERCISES to Get You Moving","Varicose Veins","low","no","desc:Varicose"
"DRSK","E77QGUxrLX4","7 EASY TO DO CHAIR EXERCISES to Get You Moving","Beginner Workout","low","no","tag:Low Impact Workout"
"DRSK","v4o2vjK3Yrk","Seniors Who EXERCISE REGULARLY Live a LONGER and HAPPIER Life","Muscle Weakness","low","no","tag:sarcopenia exercises"
"DRSK","v4o2vjK3Yrk","Seniors Who EXERCISE REGULARLY Live a LONGER and HAPPIER Life","Varicose Veins","low","no","desc:Varicose"
"DRSK","K9DqyPEy3LY","Wound & Ulcer Healing: Expert Tips from Dr. Sumit Kapadia","Varicose Veins","medium","yes","tag:Varicose veins / Vein laser / vein doctor | desc:Varicose"
"DRSK","3tWIbb05BEs","BEWARE: These foods can clog your arteries!","High Cholesterol","low","no","tag:cholesterol"
"DRSK","3tWIbb05BEs","BEWARE: These foods can clog your arteries!","Chest Pain","low","no","tag:heart attack"
"DRSK","3tWIbb05BEs","BEWARE: These foods can clog your arteries!","Poor Circulation","high","yes","title:arteries | tag:blocked arteries / artery blockage / blocked artery in heart symptoms"
"DRSK","3tWIbb05BEs","BEWARE: These foods can clog your arteries!","Varicose Veins","low","no","desc:Varicose"
"DRSK","-I2dgRTzK4A","Will Varicose Veins Reoccur After Treatment?","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / varicose veins remedy | desc:Varicose"
"DRSK","CE1qNvk19O8","Your Meals Are Blocking Your Arteries Right Now","Chest Pain","medium","yes","tag:stop heart attack / reduce heart attack risk"
"DRSK","CE1qNvk19O8","Your Meals Are Blocking Your Arteries Right Now","Poor Circulation","high","yes","title:Arteries | tag:blood clotting / healthy arteries / how to clean arteries"
"DRSK","CE1qNvk19O8","Your Meals Are Blocking Your Arteries Right Now","Varicose Veins","low","no","desc:Varicose"
"DRSK","S1Er-1vqSbA","Diabetes is Silently Blocking Your Blood Vessels - Here's Why","Diabetes","high","yes","title:Diabet | tag:how to beat diabetes / diabetes and poor circulation / why do diabetics have poor circulation | desc:Diabet"
"DRSK","S1Er-1vqSbA","Diabetes is Silently Blocking Your Blood Vessels - Here's Why","Poor Circulation","high","yes","title:Blood Vessel | tag:diabetes and poor circulation / why do diabetics have poor circulation / how to improve circulation"
"DRSK","S1Er-1vqSbA","Diabetes is Silently Blocking Your Blood Vessels - Here's Why","Varicose Veins","low","no","desc:Varicose"
"DRSK","S1Er-1vqSbA","Diabetes is Silently Blocking Your Blood Vessels - Here's Why","Insulin Resistance","low","no","tag:insulin resistance"
"DRSK","ImcCFpLdHFg","Can Removing VARICOSE VEINS Really Improve Your Health?","Varicose Veins","high","yes","title:VARICOSE | tag:Varicose veins / Vein laser / chronic venous insufficiency | desc:Varicose"
"DRSK","L33mcnWgcGc","Leg Ulcers Don't Heal? Here's What Your Doctor Should Check","Poor Circulation","low","no","desc:circulation"
"DRSK","L33mcnWgcGc","Leg Ulcers Don't Heal? Here's What Your Doctor Should Check","Frequent Infections","low","no","tag:is a leg ulcer caused by an infection"
"DRSK","yU_mTo__1EQ","IMPROVE Your Varicose Veins FAST With These Simple Tricks!","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / varicose veins / what causes varicose veins | desc:Varicose"
"DRSK","h8-r5-qiwJc","Which Varicose Vein Treatments Actually Work?","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / natural cures for varicose veins / varicose veins | desc:Varicose"
"DRSK","TDOYHaz-WN8","Top VASCULAR SURGEON Reveals Drinks That Help CLEAR Blocked Arteries","Poor Circulation","high","yes","title:Blocked Arter | tag:improve circulation / vascular health / 1 drink to Increase Blood Flow In Legs | desc:circulation"
"DRSK","TDOYHaz-WN8","Top VASCULAR SURGEON Reveals Drinks That Help CLEAR Blocked Arteries","Varicose Veins","low","no","desc:Varicose"
"DRSK","ZrIJrPJNjfo","Top Doctor Reveals EXERCISE Myths That Are Killing Your Circulation!","Chest Pain","low","no","desc:heart attack"
"DRSK","ZrIJrPJNjfo","Top Doctor Reveals EXERCISE Myths That Are Killing Your Circulation!","Poor Circulation","high","yes","title:Circulation | tag:exercises to improve your circulation / circulation exercises / exercises to increase circulation"
"DRSK","ZrIJrPJNjfo","Top Doctor Reveals EXERCISE Myths That Are Killing Your Circulation!","Varicose Veins","low","no","desc:Varicose"
"DRSK","Fr_BGETk6OI","Foods That Clear Blocked Arteries vs Foods That Clog Them","Poor Circulation","high","yes","title:Blocked Arter | tag:blood flow / improve circulation / peripheral artery disease"
"DRSK","Fr_BGETk6OI","Foods That Clear Blocked Arteries vs Foods That Clog Them","Varicose Veins","low","no","desc:Varicose"
"DRSK","bjMZbaa8F4U","The BEST Fruits to CLEAN Your Blood Vessels","Chest Pain","low","no","tag:prevent heart attack"
"DRSK","bjMZbaa8F4U","The BEST Fruits to CLEAN Your Blood Vessels","Poor Circulation","high","yes","title:Blood Vessel | tag:clean arteries / unclog arteries / unclog arteries naturally | desc:artery"
"DRSK","bjMZbaa8F4U","The BEST Fruits to CLEAN Your Blood Vessels","Varicose Veins","low","no","desc:Varicose"
"DRSK","v2zFeOLjcFU","Say GOODBYE to POOR CIRCULATON with this VITAMIN!","Poor Circulation","medium","yes","tag:Leg Circulation / Vitamins for Blood Flow / Boost Circulation | desc:circulation"
"DRSK","v2zFeOLjcFU","Say GOODBYE to POOR CIRCULATON with this VITAMIN!","Varicose Veins","low","no","desc:Varicose"
"DRSK","tU_Tu_YQcCI","The 2025 Sugar Revolution That's Changing Everything!","Varicose Veins","low","no","desc:Varicose"
"DRSK","tU_Tu_YQcCI","The 2025 Sugar Revolution That's Changing Everything!","Sugar","high","yes","title:Sugar | tag:artificial sweeteners / sugar substitutes / dangers of artificial sweeteners | desc:SUGAR"
"DRSK","22m5RAPIw0I","Is Calcium REALLY Causing Your Blocked Arteries?","Calcium Deficiency","high","yes","title:Calcium | tag:coronary artery calcium score / reverse calcium in arteries / calcium in arteries treatment"
"DRSK","22m5RAPIw0I","Is Calcium REALLY Causing Your Blocked Arteries?","Poor Circulation","high","yes","title:Blocked Arter | tag:how to prevent artery plaque buildup / causes of coronary artery disease / coronary artery disease | desc:arteries"
"DRSK","22m5RAPIw0I","Is Calcium REALLY Causing Your Blocked Arteries?","Varicose Veins","low","no","desc:Varicose"
"DRSK","b9kCwsVQVr0","Your Cholesterol Report Decoded | Dr. Sumit Kapadia","High Cholesterol","high","yes","title:Cholesterol | tag:cholesterol / cholesterol report / cholesterol explained"
"DRSK","b9kCwsVQVr0","Your Cholesterol Report Decoded | Dr. Sumit Kapadia","Varicose Veins","low","no","desc:Varicose"
"DRSK","b9kCwsVQVr0","Your Cholesterol Report Decoded | Dr. Sumit Kapadia","Weight Loss","low","no","tag:cardiovascular health"
"DRSK","jfK6OFg1Vnk","7 Simple LEG EXERCISES To Shrink Varicose Veins FAST At Home","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / varicose veins / varicose vein | desc:Varicose"
"DRSK","jfK6OFg1Vnk","7 Simple LEG EXERCISES To Shrink Varicose Veins FAST At Home","Edema","low","no","tag:swelling in varicose veins"
"DRSK","jfK6OFg1Vnk","7 Simple LEG EXERCISES To Shrink Varicose Veins FAST At Home","Swelling","medium","yes","tag:swelling in varicose veins"
"DRSK","fb6UxHIx0L8","9 Shocking Signs You Have BLOCKED ARTERIES!","Heart Palpitations","low","no","tag:improve heart rate"
"DRSK","fb6UxHIx0L8","9 Shocking Signs You Have BLOCKED ARTERIES!","Chest Pain","medium","yes","tag:angina / stop chest pain / stop heart attack"
"DRSK","fb6UxHIx0L8","9 Shocking Signs You Have BLOCKED ARTERIES!","Poor Circulation","high","yes","title:BLOCKED ARTER | tag:blood clotting / healthy arteries / how to clean arteries"
"DRSK","fb6UxHIx0L8","9 Shocking Signs You Have BLOCKED ARTERIES!","Varicose Veins","low","no","desc:Varicose"
"DRSK","fb6UxHIx0L8","9 Shocking Signs You Have BLOCKED ARTERIES!","Weight Loss","low","no","desc:cardio"
"DRSK","LtJ-5jc9xnY","Vascular Surgeon Debunks Common MYTHS about Vascular Diseases","Chest Pain","low","no","tag:heart attack | desc:Heart Attack"
"DRSK","LtJ-5jc9xnY","Vascular Surgeon Debunks Common MYTHS about Vascular Diseases","Poor Circulation","high","yes","title:Vascular Disease | tag:peripheral vascular disease / peripheral artery disease / peripheral artery disease in legs hindi | desc:Artery"
"DRSK","LtJ-5jc9xnY","Vascular Surgeon Debunks Common MYTHS about Vascular Diseases","Varicose Veins","low","no","desc:Varicose"
"DRSK","LtJ-5jc9xnY","Vascular Surgeon Debunks Common MYTHS about Vascular Diseases","Overweight","low","no","desc:overweight"
"DRSK","WXRqqiaoR7w","Say Goodbye to Painful Legs with These Simple Stocking Hacks!","Poor Circulation","low","no","desc:DVT"
"DRSK","WXRqqiaoR7w","Say Goodbye to Painful Legs with These Simple Stocking Hacks!","Varicose Veins","medium","yes","tag:Varicose veins / Vein laser / compression stockings | desc:Varicose"
"DRSK","WXRqqiaoR7w","Say Goodbye to Painful Legs with These Simple Stocking Hacks!","Edema","medium","yes","tag:swollen feet / swollen ankles / how to treat swollen feet | desc:leg swell"
"DRSK","WXRqqiaoR7w","Say Goodbye to Painful Legs with These Simple Stocking Hacks!","Swelling","medium","yes","tag:swollen feet / swollen ankles / how to treat swollen feet | desc:leg swell"
"DRSK","eHICO6K2aa8","Vascular Surgeon Reveals 7 Circulation Hacks That Actually Work","Poor Circulation","high","yes","title:Circulation | tag:how to instantly improve leg circulation / how to instantly improve leg blood flow / how to improve circulation in legs"
"DRSK","eHICO6K2aa8","Vascular Surgeon Reveals 7 Circulation Hacks That Actually Work","Varicose Veins","low","no","desc:Varicose"
"DRSK","INy73C0prMU","Varicose Vein EXPERT Answers YOUR Burning Questions!","Fatigue","low","no","desc:tired"
"DRSK","INy73C0prMU","Varicose Vein EXPERT Answers YOUR Burning Questions!","Low Energy","low","no","desc:tired"
"DRSK","INy73C0prMU","Varicose Vein EXPERT Answers YOUR Burning Questions!","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / varicose veins treatment | desc:Varicose"
"DRSK","eyarfjC53wo","Want to Lower Your Cholesterol? Watch This Now!","High Cholesterol","high","yes","title:Cholesterol | tag:cholesterol myths / cholesterol and heart health / LDL cholesterol facts | desc:Cholesterol"
"DRSK","eyarfjC53wo","Want to Lower Your Cholesterol? Watch This Now!","Weight Loss","low","no","tag:cardiovascular health / cardiovascular health tips"
"DRSK","WP35WSRVVtQ","Varicose Veins Getting Worse? Your Diet Might Be the Problem","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / varicose veins natural treatment | desc:Varicose"
"DRSK","4as_UFMoGPg","STOP Wasting Money on Varicose Vein Remedies That Don't Work!","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / how to cure varicose veins problem / natural cures for varicose veins | desc:Varicose"
"DRSK","4as_UFMoGPg","STOP Wasting Money on Varicose Vein Remedies That Don't Work!","Healthy Eating","low","no","tag:varicose vein recipes"
"DRSK","oSD75s8_R0s","Want to Say Goodbye to Leg Pain & Swelling? Watch This Now!","Leg Pain","high","yes","title:Leg Pain | tag:leg pain / what causes leg pain | desc:leg pain"
"DRSK","oSD75s8_R0s","Want to Say Goodbye to Leg Pain & Swelling? Watch This Now!","Foot Pain","medium","yes","tag:foot pain | desc:foot pain"
"DRSK","oSD75s8_R0s","Want to Say Goodbye to Leg Pain & Swelling? Watch This Now!","Poor Circulation","medium","yes","tag:improve circulation in legs / boost circulation / peripheral vascular disease"
"DRSK","oSD75s8_R0s","Want to Say Goodbye to Leg Pain & Swelling? Watch This Now!","Varicose Veins","medium","yes","tag:Varicose veins | desc:Varicose"
"DRSK","oSD75s8_R0s","Want to Say Goodbye to Leg Pain & Swelling? Watch This Now!","Edema","high","yes","title:Swelling | tag:leg swelling / leg swelling remedies / swollen legs and feet | desc:swollen"
"DRSK","oSD75s8_R0s","Want to Say Goodbye to Leg Pain & Swelling? Watch This Now!","Swelling","high","yes","title:Swelling | tag:leg swelling / leg swelling remedies / swollen legs and feet | desc:swollen"
"DRSK","ZCDEWyNvJcw","Varicose Veins EXPERT Shares Top Care Secrets After Treatment (GUJARATI)","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / before and after varicose veins | desc:varicose"
"DRSK","wTTwt2YmX_E","Poor Circulation? Here's What Your Body Is Telling You","Poor Circulation","high","yes","title:Circulation | tag:circulation / poor leg circulation / low blood flow in legs | desc:circulation"
"DRSK","wTTwt2YmX_E","Poor Circulation? Here's What Your Body Is Telling You","Varicose Veins","medium","yes","tag:Varicose veins | desc:Varicose"
"DRSK","DruXa1Ubur4","AVM, Hemangioma, or Vascular Malformation? Here's the Difference","Varicose Veins","medium","yes","tag:Varicose veins / Vein laser"
"DRSK","QLIsNrkJhfU","What's Really Causing Your Leg Swelling?","Poor Circulation","low","no","desc:vascular problem"
"DRSK","QLIsNrkJhfU","What's Really Causing Your Leg Swelling?","Varicose Veins","medium","yes","tag:Varicose veins / chronic venous insufficiency | desc:Varicose"
"DRSK","QLIsNrkJhfU","What's Really Causing Your Leg Swelling?","Edema","high","yes","title:Leg Swell | tag:leg swelling / leg swelling causes / vitamins for leg swelling | desc:leg swell"
"DRSK","QLIsNrkJhfU","What's Really Causing Your Leg Swelling?","Swelling","high","yes","title:Leg Swell | tag:leg swelling / leg swelling causes / vitamins for leg swelling | desc:leg swell"
"DRSK","8x6erRzRglI","Compression Bandages vs. Stockings: Which One Do You Need?","Varicose Veins","medium","yes","tag:Varicose veins / varicose veins treatment / varicose veins treatment in hindi | desc:Varicose"
"DRSK","9HKqAi0iQsM","Top Vascular Surgeon Shares SIMPLE but EFFECTIVE Health Tips","Varicose Veins","medium","yes","tag:Varicose veins / Vein laser / best doctor for varicose veins | desc:Varicose"
"DRSK","grnsnPle9Z8","Peripheral Arterial Disease Expert Shares Lifesaving Tips You Need Now (Hindi)","Poor Circulation","high","yes","title:Peripheral Arter | tag:peripheral artery disease / peripheral artery disease in legs / peripheral vascular disease | desc:Peripheral Arter"
"DRSK","grnsnPle9Z8","Peripheral Arterial Disease Expert Shares Lifesaving Tips You Need Now (Hindi)","Varicose Veins","low","no","desc:Varicose"
"DRSK","cdjoQAkkLag","CASTOR OIL for Varicose Veins? All you wanted to know!","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / natural remedy for varicose | desc:Varicose"
"DRSK","2GIC3DNcrgY","7 Shocking Varicose Vein Myths BUSTED by Top Vein Specialist","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / varicose vein doctor | desc:Varicose"
"DRSK","W8G-TgGmpAM","Want the BEST Surgery Outcome for vascular problems? Watch This Now","Diabetes","low","no","tag:diabetic foot"
"DRSK","W8G-TgGmpAM","Want the BEST Surgery Outcome for vascular problems? Watch This Now","Poor Circulation","high","yes","title:vascular problem | tag:peripheral vascular disease / peripheral artery disease | desc:Vascular disease"
"DRSK","W8G-TgGmpAM","Want the BEST Surgery Outcome for vascular problems? Watch This Now","Varicose Veins","medium","yes","tag:Varicose veins"
"DRSK","r1AZtJC7Ahk","Best Ways to Prevent Atherosclerosis and Clogged Arteries NOW!","Chest Pain","low","no","tag:what causes heart attack?"
"DRSK","r1AZtJC7Ahk","Best Ways to Prevent Atherosclerosis and Clogged Arteries NOW!","Poor Circulation","high","yes","title:Arteries | tag:artery blockage / artery blockage risk factors / blocked arteries"
"DRSK","r1AZtJC7Ahk","Best Ways to Prevent Atherosclerosis and Clogged Arteries NOW!","Varicose Veins","low","no","desc:Varicose"
"DRSK","Ax4vnvEa9ZQ","Why Your Arteries Get Clogged (and How to Avoid It)","Poor Circulation","high","yes","title:Arteries | tag:naturally dissolve blood clots! / blocked arteries / clogged arteries | desc:arteries"
"DRSK","Ax4vnvEa9ZQ","Why Your Arteries Get Clogged (and How to Avoid It)","Varicose Veins","medium","yes","tag:Varicose veins | desc:Varicose"
"DRSK","Ax4vnvEa9ZQ","Why Your Arteries Get Clogged (and How to Avoid It)","Inflammation","medium","yes","tag:what causes inflammation in arteries"
"DRSK","Nv4hcHyO4lg","Vascular Surgeon EXPOSES the Shocking Truth About Sugar","Diabetes","low","no","tag:diabetes | desc:Diabet"
"DRSK","Nv4hcHyO4lg","Vascular Surgeon EXPOSES the Shocking Truth About Sugar","Poor Circulation","medium","yes","tag:artery blockage / blocked arteries / clogged arteries | desc:arteries"
"DRSK","Nv4hcHyO4lg","Vascular Surgeon EXPOSES the Shocking Truth About Sugar","Varicose Veins","medium","yes","tag:Varicose veins"
"DRSK","Nv4hcHyO4lg","Vascular Surgeon EXPOSES the Shocking Truth About Sugar","Weight Loss","low","no","tag:atherosclerotic cardiovascular disease | desc:cardio"
"DRSK","Nv4hcHyO4lg","Vascular Surgeon EXPOSES the Shocking Truth About Sugar","Sugar","high","yes","title:Sugar | tag:high blood sugar / high blood sugar treatment | desc:sugar"
"DRSK","Nv4hcHyO4lg","Vascular Surgeon EXPOSES the Shocking Truth About Sugar","Blood Sugar","low","no","tag:high blood sugar / high blood sugar treatment"
"DRSK","w-bSkru7YLA","Quick & Easy Exercises for FOOT PAIN Relief!","Leg Pain","medium","yes","tag:causes of leg pain"
"DRSK","w-bSkru7YLA","Quick & Easy Exercises for FOOT PAIN Relief!","Foot Pain","high","yes","title:FOOT PAIN | tag:foot pain / foot pain relief / foot pain massage | desc:foot pain"
"DRSK","w-bSkru7YLA","Quick & Easy Exercises for FOOT PAIN Relief!","Plantar Fasciitis","medium","yes","tag:plantar fasciitis"
"DRSK","w-bSkru7YLA","Quick & Easy Exercises for FOOT PAIN Relief!","Poor Circulation","medium","yes","tag:foot circulation / peripheral arterial disease / improve circulation in feet"
"DRSK","w-bSkru7YLA","Quick & Easy Exercises for FOOT PAIN Relief!","Varicose Veins","medium","yes","tag:Varicose veins / Vein laser | desc:Varicose"
"DRSK","w-bSkru7YLA","Quick & Easy Exercises for FOOT PAIN Relief!","Beginner Workout","low","no","desc:no equipment"
"DRSK","QdUUi57b58o","Doctor Reacts:  Do Herbal Treatments Actually Work for Varicose Veins?","Varicose Veins","high","yes","title:Varicose | tag:Natural cure for varicose veins / Varicose veins / Vein laser | desc:Varicose"
"DRSK","ZM8Db1VZkWg","The Real Difference Between Fruit Sugar and Processed Sugar Revealed!","Diabetes","low","no","tag:fruits good for diabetes"
"DRSK","ZM8Db1VZkWg","The Real Difference Between Fruit Sugar and Processed Sugar Revealed!","Varicose Veins","medium","yes","tag:Varicose veins | desc:Varicose"
"DRSK","ZM8Db1VZkWg","The Real Difference Between Fruit Sugar and Processed Sugar Revealed!","Sugar","high","yes","title:Sugar | tag:fruit sugar vs processed sugar / fruit sugar vs refined sugar / fruits good for sugar patients"
"DRSK","ZM8Db1VZkWg","The Real Difference Between Fruit Sugar and Processed Sugar Revealed!","Blood Sugar","low","no","tag:sugar spike / sugar spikes and crashes"
"DRSK","8KeqFA758Lc","OVERCOME Varicose Veins: Expert Advice by Vascular Surgeon","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / varicose vein treatment | desc:Varicose"
"DRSK","ytkeI-ONYy8","What is VASCULAR SURGERY? Insights from a Renowned Vascular Surgeon","Leg Pain","medium","yes","tag:leg pain"
"DRSK","ytkeI-ONYy8","What is VASCULAR SURGERY? Insights from a Renowned Vascular Surgeon","Poor Circulation","low","no","tag:peripheral artery disease in legs hindi / peripheral vascular disease"
"DRSK","ytkeI-ONYy8","What is VASCULAR SURGERY? Insights from a Renowned Vascular Surgeon","Varicose Veins","medium","yes","tag:Varicose veins / Vein laser | desc:Varicose"
"DRSK","9wASzgRFxgw","DIY Wound Care: HOW TO Properly Dress Stitched Wounds and Ulcers at Home!","Diabetes","low","no","tag:diabetes ulcer treatment"
"DRSK","9wASzgRFxgw","DIY Wound Care: HOW TO Properly Dress Stitched Wounds and Ulcers at Home!","Varicose Veins","medium","yes","tag:Varicose veins / Vein laser | desc:Varicose"
"DRSK","9wASzgRFxgw","DIY Wound Care: HOW TO Properly Dress Stitched Wounds and Ulcers at Home!","Frequent Infections","low","no","tag:wound infection treatment"
"DRSK","eQyCc_S9y4s","Microplastics in the Body | How to AVOID and ELIMINATE Them!","Varicose Veins","medium","yes","tag:Varicose veins / Vein laser"
"DRSK","CvO3sA14J-E","The Surprising Link: MICROPLASTICS in Your Blood and Vascular Health.","Poor Circulation","high","yes","title:Vascular Health | tag:artery blockage | desc:artery"
"DRSK","B6ceT6b7hMM","The BIG Mistake Everyone Makes When Drinking Water","Poor Circulation","low","no","tag:bad blood circulation in legs"
"DRSK","B6ceT6b7hMM","The BIG Mistake Everyone Makes When Drinking Water","Varicose Veins","low","no","desc:Varicose"
"DRSK","OrTm1ELOV2c","Fight INFLAMMATION Naturally with These Powerful Foods","Varicose Veins","medium","yes","tag:Varicose veins | desc:Varicose"
"DRSK","OrTm1ELOV2c","Fight INFLAMMATION Naturally with These Powerful Foods","Inflammation","high","yes","title:INFLAMMAT | tag:inflammation / inflammatory disease / foods that fight inflammation | desc:inflammat"
"DRSK","IhHTMs2IA-U","How SUGAR is Making You SICK!","Diabetes","low","no","desc:diabet"
"DRSK","IhHTMs2IA-U","How SUGAR is Making You SICK!","Poor Circulation","medium","yes","tag:peripheral artery disease in legs / clogged artery symptoms / blocked arteries"
"DRSK","IhHTMs2IA-U","How SUGAR is Making You SICK!","Varicose Veins","medium","yes","tag:Varicose veins | desc:Varicose"
"DRSK","IhHTMs2IA-U","How SUGAR is Making You SICK!","Sugar","high","yes","title:SUGAR | tag:sugar harmful effects / sugar deadly poison / why is sugar harmful | desc:Sugar"
"DRSK","gxCCuBTB3MI","Amazing Leg Ulcer HEALING Results with NEGATIVE PRESSURE WOUND THERAPY!","Poor Circulation","low","no","desc:vascular problem"
"DRSK","gxCCuBTB3MI","Amazing Leg Ulcer HEALING Results with NEGATIVE PRESSURE WOUND THERAPY!","Varicose Veins","medium","yes","tag:Varicose veins / Vein laser"
"DRSK","oQuyYql7EBo","Varicose Veins: 11 Proven Treatments From Natural to Surgical","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / Varicose veins treatment | desc:Varicose"
"DRSK","AFErBYSfCuk","Do These Medicines Really CURE Artery Blockages? A Vascular Surgeon's perspective!","Chest Pain","low","no","tag:heart attacks"
"DRSK","AFErBYSfCuk","Do These Medicines Really CURE Artery Blockages? A Vascular Surgeon's perspective!","Poor Circulation","high","yes","title:Artery | tag:medicines for artery blockages / artery blockage treatment / peripheral artery disease | desc:artery"
"DRSK","AFErBYSfCuk","Do These Medicines Really CURE Artery Blockages? A Vascular Surgeon's perspective!","Varicose Veins","low","no","desc:Varicose"
"DRSK","ZXbLnyOcdyk","7 Foods that MIGHT Unclog Your Blocked Arteries","High Cholesterol","medium","yes","tag:natural remedies to reduce cholesterol / how to lower bad cholesterol"
"DRSK","ZXbLnyOcdyk","7 Foods that MIGHT Unclog Your Blocked Arteries","Chest Pain","medium","yes","tag:clean your arteries prevent heart attack / heart attack | desc:heart attack"
"DRSK","ZXbLnyOcdyk","7 Foods that MIGHT Unclog Your Blocked Arteries","Poor Circulation","high","yes","title:Blocked Arter | tag:clean your arteries prevent heart attack / clean arteries / blogged arteries | desc:arteries"
"DRSK","ZXbLnyOcdyk","7 Foods that MIGHT Unclog Your Blocked Arteries","Varicose Veins","low","no","desc:Varicose"
"DRSK","5G9bRVKNd4s","Modern Methods to remove BLOOD CLOTS! #vascularsurgeon","Poor Circulation","high","yes","title:BLOOD CLOT | tag:blood clots remedies / blood clot removal / bad blood circulation in legs"
"DRSK","5G9bRVKNd4s","Modern Methods to remove BLOOD CLOTS! #vascularsurgeon","Varicose Veins","low","no","desc:Varicose"
"DRSK","2Gd1pJyrb74","The Shocking Truth About YOGA and Varicose Veins Relief!","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / yoga for varicose veins | desc:Varicose"
"DRSK","omwfpJFHCGw","Varicose Veins: From STAGES to SOLUTIONS: Expert Guidance by Vascular Surgeon!","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / varicose veins treatment | desc:Varicose"
"DRSK","gm0an1nc5xM","Is Your Diabetes Attacking Your Feet? Check These Signs Now","Diabetes","high","yes","title:Diabet | tag:diabetic foot / diabetic foot care / diabetes | desc:DIABET"
"DRSK","gm0an1nc5xM","Is Your Diabetes Attacking Your Feet? Check These Signs Now","Leg Pain","medium","yes","tag:leg pain"
"DRSK","gm0an1nc5xM","Is Your Diabetes Attacking Your Feet? Check These Signs Now","Numbness or Tingling","low","no","tag:diabetic neuropathy | desc:neuropath"
"DRSK","hNSMkps6_W8","Speedy Surgery Recovery Secrets from TOP Vascular Surgeon","Poor Circulation","low","no","tag:peripheral artery bypass surgery | desc:peripheral arter"
"DRSK","LamE8QAQrgk","5 FATAL Warning Signs For People With Varicose Veins!","Poor Circulation","low","no","tag:blood clots in legs / dvt"
"DRSK","LamE8QAQrgk","5 FATAL Warning Signs For People With Varicose Veins!","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / varicose vein complications | desc:Varicose"
"DRSK","KWV99KEQ5kw","What Causes Varicose Veins in Legs? (SECRETS Revealed)","Poor Circulation","low","no","desc:DVT"
"DRSK","KWV99KEQ5kw","What Causes Varicose Veins in Legs? (SECRETS Revealed)","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / what causes varicose veins | desc:Varicose"
"DRSK","8f_pBHdkwd4","STOP Making These Mistakes with Compression Socks!","Varicose Veins","medium","yes","tag:Varicose veins / Vein laser / compression stockings | desc:Varicose"
"DRSK","dyhimoSq95o","QUIT Eating These Foods - 90% Of Blood Circulation Problems Would Be Solved","Fatigue","low","no","desc:tired"
"DRSK","dyhimoSq95o","QUIT Eating These Foods - 90% Of Blood Circulation Problems Would Be Solved","Low Energy","low","no","desc:tired"
"DRSK","dyhimoSq95o","QUIT Eating These Foods - 90% Of Blood Circulation Problems Would Be Solved","Leg Pain","low","no","desc:Leg pain"
"DRSK","dyhimoSq95o","QUIT Eating These Foods - 90% Of Blood Circulation Problems Would Be Solved","Joint Stiffness","low","no","desc:stiffness"
"DRSK","dyhimoSq95o","QUIT Eating These Foods - 90% Of Blood Circulation Problems Would Be Solved","Poor Circulation","high","yes","title:Circulation | tag:blood clots in legs / foods that help circulation / food for circulation"
"DRSK","dyhimoSq95o","QUIT Eating These Foods - 90% Of Blood Circulation Problems Would Be Solved","Varicose Veins","low","no","desc:Varicose"
"DRSK","dyhimoSq95o","QUIT Eating These Foods - 90% Of Blood Circulation Problems Would Be Solved","Edema","low","no","desc:swelling"
"DRSK","dyhimoSq95o","QUIT Eating These Foods - 90% Of Blood Circulation Problems Would Be Solved","Swelling","low","no","desc:swelling"
"DRSK","bOhszcN66Ts","Do Alternative Therapies For Varicose Veins ACTUALLY Work? SHOCKING TRUTH","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / vein laser | desc:Varicose"
"DRSK","lZvbzNiY_bE","Stay Alert: Common Signs of Deep Vein Thrombosis (DVT)","Leg Pain","low","no","desc:calf pain"
"DRSK","lZvbzNiY_bE","Stay Alert: Common Signs of Deep Vein Thrombosis (DVT)","Poor Circulation","high","yes","title:DVT | tag:dissolve blood clots / blood clot dissolve / dvt | desc:DVT"
"DRSK","lZvbzNiY_bE","Stay Alert: Common Signs of Deep Vein Thrombosis (DVT)","Edema","low","no","desc:leg swell"
"DRSK","lZvbzNiY_bE","Stay Alert: Common Signs of Deep Vein Thrombosis (DVT)","Swelling","low","no","desc:leg swell"
"DRSK","lZvbzNiY_bE","Stay Alert: Common Signs of Deep Vein Thrombosis (DVT)","Shortness of Breath","low","no","desc:breathless"
"DRSK","lZvbzNiY_bE","Stay Alert: Common Signs of Deep Vein Thrombosis (DVT)","Chronic Cough","low","no","desc:cough"
"DRSK","HJ7bDcCZ7Js","7 Exercises for Better Blood Flow: Recommended by a Vascular Surgeon.","Poor Circulation","high","yes","title:Blood Flow | tag:poor circulation / increase circulation / leg circulation | desc:circulation"
"DRSK","HJ7bDcCZ7Js","7 Exercises for Better Blood Flow: Recommended by a Vascular Surgeon.","Varicose Veins","medium","yes","tag:Varicose veins / exercises for varicose veins | desc:Varicose"
"DRSK","j65MgQ6nMoo","5 WARNING Signs of Blood Clot: SPOT Them Before It's Too Late!","Chest Pain","low","no","desc:heart attack"
"DRSK","j65MgQ6nMoo","5 WARNING Signs of Blood Clot: SPOT Them Before It's Too Late!","Poor Circulation","high","yes","title:Blood Clot | tag:dvt / dvt treatment / Blood Clot in leg | desc:blood clot"
"DRSK","tiE_c4cp4xw","Eat These Foods To LOWER Bad Cholesterol Naturally!","High Cholesterol","high","yes","title:Cholesterol | tag:cholesterol food / bad cholesterol removal / ldl cholesterol foods | desc:cholesterol"
"DRSK","tiE_c4cp4xw","Eat These Foods To LOWER Bad Cholesterol Naturally!","Varicose Veins","low","no","desc:Varicose"
"DRSK","0G6BsrZuwbQ","Dialysis fistula       ?","Varicose Veins","low","no","desc:Varicose"
"DRSK","qSWXMgTMoP4","Don't Miss Out: How Leg Clots Can Cause Lung Troubles! DVT & PE Explained","Poor Circulation","high","yes","title:DVT | tag:blood clot in leg / dvt treatment / dvt | desc:DVT"
"DRSK","0CUUilHucn0","DON'T IGNORE! Top 5 Warning signs of Dangerous BLOOD CLOTS!","Leg Pain","low","no","desc:leg pain"
"DRSK","0CUUilHucn0","DON'T IGNORE! Top 5 Warning signs of Dangerous BLOOD CLOTS!","Poor Circulation","high","yes","title:BLOOD CLOT | tag:blood clots in legs / are blood clots dangerous / dvt | desc:blood clot"
"DRSK","0CUUilHucn0","DON'T IGNORE! Top 5 Warning signs of Dangerous BLOOD CLOTS!","Varicose Veins","medium","yes","tag:interventional radiology varicose veins"
"DRSK","eXKq7iiHySg","Dont Believe These LIES About Varicose Veins!","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / Myths about varicose veins | desc:varicose"
"DRSK","KLHJtZ3y3d8","9 Superfoods That Can Melt CLOTS (NATURALLY)","Poor Circulation","medium","yes","tag:8 Powerful Foods That Naturally Dissolve Blood Clots / blood clots / Dissolve Blood Clots | desc:Blood Clot"
"DRSK","KLHJtZ3y3d8","9 Superfoods That Can Melt CLOTS (NATURALLY)","Varicose Veins","low","no","desc:Varicose"
"DRSK","KLHJtZ3y3d8","9 Superfoods That Can Melt CLOTS (NATURALLY)","Healthy Eating","high","yes","title:Superfood | desc:Superfood"
"DRSK","d3-yGAoTPdo","WARNING Varicose Vein Mistakes That Could Drain Your Bank Account!","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / Varicose Vein Surgery | desc:Varicose"
"DRSK","4i-hEvJBRZo","WARNING: 7 Signs of Poor Leg Blood Circulation!","Poor Circulation","high","yes","title:Circulation | tag:Poor Circulation / Poor Blood Circulation / Poor Circulation Symptoms | desc:circulation"
"DRSK","4i-hEvJBRZo","WARNING: 7 Signs of Poor Leg Blood Circulation!","Edema","low","no","desc:swelling"
"DRSK","4i-hEvJBRZo","WARNING: 7 Signs of Poor Leg Blood Circulation!","Swelling","low","no","desc:swelling"
"DRSK","4i-hEvJBRZo","WARNING: 7 Signs of Poor Leg Blood Circulation!","Healthy Eating","low","no","tag:Nutrition"
"DRSK","m8p97uNN1pI","GANGRENE Kya Hai?    ,    ! Vascular Surgeon Dr Sumit Kapadia","Diabetes","medium","yes","tag:GANGRENE DIABETIC FOOT / diabetic / diabetic foot"
"DRSK","m8p97uNN1pI","GANGRENE Kya Hai?    ,    ! Vascular Surgeon Dr Sumit Kapadia","Poor Circulation","low","no","tag:peripheral artery disease / peripheral artery disease in legs"
"DRSK","m8p97uNN1pI","GANGRENE Kya Hai?    ,    ! Vascular Surgeon Dr Sumit Kapadia","Varicose Veins","low","no","desc:Varicose"
"DRSK","Ig36Jw8PwYM","Get Rid of Varicose Veins WITHOUT Surgery in 2024!","Fatigue","low","no","desc:tired"
"DRSK","Ig36Jw8PwYM","Get Rid of Varicose Veins WITHOUT Surgery in 2024!","Low Energy","low","no","desc:tired"
"DRSK","Ig36Jw8PwYM","Get Rid of Varicose Veins WITHOUT Surgery in 2024!","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / varicose vein treatment | desc:Varicose"
"DRSK","D_rMLa1J__M","Go GANGRENE Go: Step by Step Treatment of Peripheral Arterial Disease","Diabetes","low","no","desc:diabet"
"DRSK","D_rMLa1J__M","Go GANGRENE Go: Step by Step Treatment of Peripheral Arterial Disease","Poor Circulation","high","yes","title:Peripheral Arter | tag:peripheral artery disease / peripheral vascular disease / peripheral arterial disease | desc:peripheral arter"
"DRSK","PeHBql7dcLQ","Shocking: Are You Missing These 9 Leg-Circulation SUPERFOODS?","Poor Circulation","high","yes","title:Circulation | tag:leg circulation / improve leg circulation / foods to boost circulation | desc:circulation"
"DRSK","PeHBql7dcLQ","Shocking: Are You Missing These 9 Leg-Circulation SUPERFOODS?","Varicose Veins","low","no","desc:Varicose"
"DRSK","PeHBql7dcLQ","Shocking: Are You Missing These 9 Leg-Circulation SUPERFOODS?","Healthy Eating","high","yes","title:SUPERFOOD"
"DRSK","4YVadh0SFaw","LASER treatment of varicose veins: STEP by STEP","Varicose Veins","high","yes","title:varicose | tag:Varicose veins / Vein laser / varicose laser treatment | desc:Varicose"
"DRSK","NBuSXDmPP_0","Top Vascular Specialist Reveals Leg Circulation Secrets","Poor Circulation","high","yes","title:Circulation | tag:circulation in legs how to improve / leg circulation exercises / leg circulation massage | desc:circulation"
"DRSK","NBuSXDmPP_0","Top Vascular Specialist Reveals Leg Circulation Secrets","Varicose Veins","low","no","desc:Varicose"
"DRSK","1DPd-a4H6hA","Carotid Endarterectomy for STROKE Prevention!","Poor Circulation","low","no","tag:carotid artery / artery blockage symptoms | desc:artery"
"DRSK","XCwCtpyF90g","BLOOD CLOTS & DVT Exposed: Your Complete Guide","Poor Circulation","high","yes","title:BLOOD CLOT | tag:blood clots / dvt / blood clot | desc:blood clot"
"DRSK","XCwCtpyF90g","BLOOD CLOTS & DVT Exposed: Your Complete Guide","Varicose Veins","low","no","desc:Varicose"
"DRSK","BNYEzuI3D10","HEART ATTACK in Young Indians: Are you at RISK Too?","Diabetes","low","no","tag:diabetes"
"DRSK","BNYEzuI3D10","HEART ATTACK in Young Indians: Are you at RISK Too?","High Cholesterol","low","no","tag:cholesterol"
"DRSK","BNYEzuI3D10","HEART ATTACK in Young Indians: Are you at RISK Too?","Stress","low","no","tag:stress heart attack | desc:stress"
"DRSK","BNYEzuI3D10","HEART ATTACK in Young Indians: Are you at RISK Too?","Chest Pain","high","yes","title:HEART ATTACK | tag:heart attack young / young heart attack / stress heart attack | desc:heart attack"
"DRSK","BNYEzuI3D10","HEART ATTACK in Young Indians: Are you at RISK Too?","Poor Circulation","medium","yes","tag:peripheral vascular disease / peripheral artery disease / peripheral artery disease treatment"
"DRSK","jy-MtRGHIh4","VARICOSE VEINS Expert Shares Top Compression Socks Secrets","Varicose Veins","high","yes","title:VARICOSE | tag:Varicose veins / Vein laser / varicose stockings | desc:Varicose"
"DRSK","nBIzSjmGpvg","TOP 10 Diabetic Foot DANGER Facts You Need to Know!","Diabetes","high","yes","title:Diabet | tag:diabetic foot care / diabetic foot examination / diabetic foot ulcer | desc:Diabet"
"DRSK","tvAzAAZHDZg","Ultimate Guide: VENASEAL vs Varicose Veins LASER!","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / glue therapy for varicose veins | desc:Varicose"
"DRSK","2qlSnmCiKOE","Can VARICOSE VEINS cause PROBLEMS? #veincare","Varicose Veins","high","yes","title:VARICOSE | tag:Varicose veins / Vein laser / complications of varicose veins | desc:varicose"
"DRSK","s20hNlPO7Vw","Diabetic FOOT Care: Top Do's & Don'ts.","Diabetes","high","yes","title:Diabet | tag:diabetes / diabetic foot / diabetic foot care | desc:diabet"
"DRSK","s20hNlPO7Vw","Diabetic FOOT Care: Top Do's & Don'ts.","Varicose Veins","low","no","desc:Varicose"
"DRSK","aXLKuELpAGQ","The BEST VARICOSE VEINS Treatments and Trends of 2024!","Varicose Veins","high","yes","title:VARICOSE | tag:Varicose veins / Vein laser / varicose veins treatment | desc:Varicose"
"DRSK","LrdcOFXWRQg","Cure for GANGRENE: New Non-Surgical Treatment Details #vascularexpert","High Blood Pressure","low","no","tag:blood pressure"
"DRSK","LrdcOFXWRQg","Cure for GANGRENE: New Non-Surgical Treatment Details #vascularexpert","Leg Pain","medium","yes","tag:calf pain / leg pain"
"DRSK","LrdcOFXWRQg","Cure for GANGRENE: New Non-Surgical Treatment Details #vascularexpert","Poor Circulation","medium","yes","tag:peripheral vascular disease / Atherosclerotic Peripheral Artery Disease / Peripheral Vascular Disease | desc:peripheral arter"
"DRSK","LrdcOFXWRQg","Cure for GANGRENE: New Non-Surgical Treatment Details #vascularexpert","Varicose Veins","low","no","tag:Vein laser | desc:Varicose"
"DRSK","LrdcOFXWRQg","Cure for GANGRENE: New Non-Surgical Treatment Details #vascularexpert","Weight Loss","low","no","tag:cardiovascular diseases"
"DRSK","ua32Ju3IuWQ","The FASTEST Way to RECOVER from VARICOSE VEIN Surgery","Varicose Veins","high","yes","title:VARICOSE | tag:Varicose veins / Vein laser / varicose veins | desc:Varicose"
"DRSK","1exdyrxcJ80","The BEST Way to CONTROL Varicose Veins At Home Naturally","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / varicose veins | desc:Varicose"
"DRSK","rHbPtE6aM5M","Warning Signs That You Have Peripheral Arterial Disease (PAD WARNING SIGNS) #pad","Leg Pain","low","no","desc:leg pain"
"DRSK","rHbPtE6aM5M","Warning Signs That You Have Peripheral Arterial Disease (PAD WARNING SIGNS) #pad","Poor Circulation","high","yes","title:Peripheral Arter | tag:peripheral artery disease / peripheral arterial disease / peripheral vascular disease"
"DRSK","rHbPtE6aM5M","Warning Signs That You Have Peripheral Arterial Disease (PAD WARNING SIGNS) #pad","Varicose Veins","low","no","desc:Varicose"
"DRSK","T4TC-DOzVs8","10 tips to INSTANTLY improve leg circulation & Blood flow #legpain","Fatigue","low","no","desc:Tired"
"DRSK","T4TC-DOzVs8","10 tips to INSTANTLY improve leg circulation & Blood flow #legpain","Low Energy","low","no","desc:Tired"
"DRSK","T4TC-DOzVs8","10 tips to INSTANTLY improve leg circulation & Blood flow #legpain","Leg Pain","low","no","desc:leg pain"
"DRSK","T4TC-DOzVs8","10 tips to INSTANTLY improve leg circulation & Blood flow #legpain","Poor Circulation","high","yes","title:circulation | tag:poor blood circulation / signs of poor blood circulation / symptoms of poor blood circulation"
"DRSK","T4TC-DOzVs8","10 tips to INSTANTLY improve leg circulation & Blood flow #legpain","Varicose Veins","low","no","desc:Varicose"
"DRSK","T4TC-DOzVs8","10 tips to INSTANTLY improve leg circulation & Blood flow #legpain","Edema","low","no","desc:swollen"
"DRSK","T4TC-DOzVs8","10 tips to INSTANTLY improve leg circulation & Blood flow #legpain","Swelling","low","no","desc:swollen"
"DRSK","2teo-xiQKc0","Revolutionary Varicose Veins Treatment Changes the Game in 2024","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / glue therapy for varicose veins | desc:Varicose"
"DRSK","hT1ptHV8ing","Hyperbaric Oxygen for Enhanced Circulation! HBOT","Diabetes","low","no","tag:diabetic foot"
"DRSK","hT1ptHV8ing","Hyperbaric Oxygen for Enhanced Circulation! HBOT","Sports Injury","medium","yes","tag:sports injury treatment"
"DRSK","hT1ptHV8ing","Hyperbaric Oxygen for Enhanced Circulation! HBOT","Poor Circulation","high","yes","title:Circulation | desc:circulation"
"DRSK","CiSy5QTpJx0","RESTORING leg circulation. What is Vascular Specialist?","Poor Circulation","high","yes","title:circulation | tag:peripheral artery disease / peripheral artery disease treatment / peripheral artery disease in hindi | desc:vascular problem"
"DRSK","CiSy5QTpJx0","RESTORING leg circulation. What is Vascular Specialist?","Varicose Veins","low","no","desc:Varicose"
"DRSK","Yrs9KzrQTZM","3 Critical Mistakes to Avoid When Treating Varicose Veins","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins / Vein laser / varicose veins treatment | desc:Varicose"
"DRSK","om_A6g4ZpkY","What's the Easiest Way to Wear Varicose Vein Stockings?","Varicose Veins","high","yes","title:Varicose | tag:how to wear compression stockings / compression stockings / varicose vein stockings | desc:Varicose"
"DRSK","MiYIXNvaYd8","Mastering Vascular Health: All you Need to Know About Peripheral Arterial Disease (PAD) Gujarati","Leg Pain","medium","yes","tag:Leg pain"
"DRSK","MiYIXNvaYd8","Mastering Vascular Health: All you Need to Know About Peripheral Arterial Disease (PAD) Gujarati","Poor Circulation","high","yes","title:Vascular Health | tag:Peripheral Arterial Disease / Peripheral vascular disease | desc:Peripheral Arter"
"DRSK","UWQ1l4fioYQ","Interview of Dr Sumit kapadia about Varicose Veins and Peripheral Arterial Disease  PAD","Poor Circulation","high","yes","title:Peripheral Arter | tag:Peripheral Arterial Disease | desc:vascular disease"
"DRSK","UWQ1l4fioYQ","Interview of Dr Sumit kapadia about Varicose Veins and Peripheral Arterial Disease  PAD","Varicose Veins","high","yes","title:Varicose | tag:Varicose veins | desc:Varicose"
"AYUSH","nWDzklFZTnU","Uttana Padasana","Back Pain","medium-tradition","yes","tradition:Uttana Padasana"
"AYUSH","WEfqpI2zGhQ","Ardhahalasana","Back Pain","medium-tradition","yes","tradition:Ardhahalasana"
"AYUSH","hpPHP-y89Ok","Makarasana","Insomnia","medium-tradition","yes","tradition:Makarasana"
"AYUSH","hpPHP-y89Ok","Makarasana","Sleep","medium-tradition","yes","tradition:Makarasana"
"AYUSH","hpPHP-y89Ok","Makarasana","Stress","medium-tradition","yes","tradition:Makarasana"
"AYUSH","92mrObVpQtw","YOGA FOR  TRUNK MOVEMENT","Back Pain","medium-tradition","yes","tradition:TRUNK MOVEMENT"
"AYUSH","92mrObVpQtw","YOGA FOR  TRUNK MOVEMENT","Joint Stiffness","high","yes","title:TRUNK MOVEMENT | tradition:TRUNK MOVEMENT"
"AYUSH","2Plst9PTWvQ","YOGA FOR SHOLDER MOVEMENT","Shoulder Pain","medium-tradition","yes","tradition:SHOLDER MOVEMENT"
"AYUSH","2Plst9PTWvQ","YOGA FOR SHOLDER MOVEMENT","Joint Stiffness","medium-tradition","yes","tradition:SHOLDER MOVEMENT"
"AYUSH","WydEHzslOhE","YOGA FOR NECK MOVEMENT","Neck Pain","high","yes","title:NECK MOVEMENT | tradition:NECK MOVEMENT"
"AYUSH","WydEHzslOhE","YOGA FOR NECK MOVEMENT","Joint Stiffness","high","yes","title:NECK MOVEMENT | tradition:NECK MOVEMENT"
"AYUSH","t-EaQcADr1o","YOGA FOR KNEE MOVEMENT","Knee Pain","high","yes","title:KNEE MOVEMENT | tradition:KNEE MOVEMENT"
"AYUSH","t-EaQcADr1o","YOGA FOR KNEE MOVEMENT","Joint Stiffness","high","yes","title:KNEE MOVEMENT | tradition:KNEE MOVEMENT"
"AYUSH","Tpgi4Y3hgYo","VAKRASANA   ENGLISH 19","Indigestion","medium-tradition","yes","tradition:VAKRASANA"
"AYUSH","Tpgi4Y3hgYo","VAKRASANA   ENGLISH 19","Constipation","medium-tradition","yes","tradition:VAKRASANA"
"AYUSH","cyW_gQLnOuU","TRIKONASANA   ENGLISH 15","Poor Posture","medium-tradition","yes","tradition:TRIKON"
"AYUSH","byksElYt_zU","PADHASTASANA   ENGLISH 7","Constipation","medium-tradition","yes","tradition:PADHASTASANA"
"AYUSH","97kzExeOMRs","ARDHA CHAKRASANA | ENGLISH","Back Pain","medium-tradition","yes","tradition:ARDHA CHAKRASANA"
"AYUSH","97kzExeOMRs","ARDHA CHAKRASANA | ENGLISH","Poor Posture","medium-tradition","yes","tradition:ARDHA CHAKRASANA"
"AYUSH","hR2ewXJIZSo","BHRAMARI PRANAYAMA | ENGLISH","Stress","medium-tradition","yes","tradition:BHRAMARI"
"AYUSH","hR2ewXJIZSo","BHRAMARI PRANAYAMA | ENGLISH","Anxiety","medium-tradition","yes","tradition:BHRAMARI"
"AYUSH","mg9DwM8LIOk","BHUJANGASANA | ENGLISH","Back Pain","medium-tradition","yes","tradition:BHUJANG"
"AYUSH","vlMaBtm_UCA","NADISHODHANA PRANAYAMA | ENGLISH","Stress","medium-tradition","yes","tradition:NADISHO"
"AYUSH","vlMaBtm_UCA","NADISHODHANA PRANAYAMA | ENGLISH","Anxiety","medium-tradition","yes","tradition:NADISHO"
"AYUSH","9ZpfX9aipgI","PAVANAMUKTASANA | ENGLISH","Indigestion","high","yes","title:PAVANAMUKT | tradition:PAVANAMUKT"
"AYUSH","9ZpfX9aipgI","PAVANAMUKTASANA | ENGLISH","Constipation","high","yes","title:PAVANAMUKT | tradition:PAVANAMUKT"
"AYUSH","9ZpfX9aipgI","PAVANAMUKTASANA | ENGLISH","Bloating","high","yes","title:PAVANAMUKT | tradition:PAVANAMUKT"
"AYUSH","nRwkgZZ55_A","SETUBANDHASANA | ENGLISH","Back Pain","medium-tradition","yes","tradition:SETUBANDH"
"AYUSH","QXSMDkkkJII","SHALABHASANA ENGLISH","Back Pain","medium-tradition","yes","tradition:SHALABHASANA"
"AYUSH","WjLzm-seYbM","SHAVASANA | ENGLISH","Insomnia","medium-tradition","yes","tradition:SHAVASANA"
"AYUSH","WjLzm-seYbM","SHAVASANA | ENGLISH","Sleep","medium-tradition","yes","tradition:SHAVASANA"
"AYUSH","WjLzm-seYbM","SHAVASANA | ENGLISH","Stress","medium-tradition","yes","tradition:SHAVASANA"
"AYUSH","yqhZfUXgVbk","SHEETALI PRANAYAMA | ENGLISH","Stress","medium-tradition","yes","tradition:SHEETALI"
"AYUSH","dccBihALY7Y","TADASANA | ENGLISH","Poor Posture","high","yes","title:TADASANA | tradition:TADASANA"
"AYUSH","21LKk5CwMQE","USHTRASANA | ENGLISH","Back Pain","medium-tradition","yes","tradition:USHTRASANA"
"AYUSH","JeM9RBHSbQw","VAJRASANA | ENGLISH","Indigestion","high","yes","title:VAJRASANA | tradition:VAJRASANA"
"AYUSH","1aFD-QtL4X8","VRIKSHASANA | ENGLISH","Balance Issues","high","yes","title:VRIKSHASANA | tradition:VRIKSH"
"AYUSH","ydOqPn8cghA","Dhyan","Stress","medium-tradition","yes","tradition:Dhyan"
"CUR","OrMzeb1IGXw","Lunge progression for you! Good for almost any age :)","Knee Pain","low","no","tag:knee stability"
"CUR","OrMzeb1IGXw","Lunge progression for you! Good for almost any age :)","Hip Pain","low","no","tag:hip mobility"
"CUR","OrMzeb1IGXw","Lunge progression for you! Good for almost any age :)","Muscle Weakness","low","no","tag:strength training"
"CUR","OrMzeb1IGXw","Lunge progression for you! Good for almost any age :)","Balance Issues","low","no","tag:balance exercises"
"CUR","OrMzeb1IGXw","Lunge progression for you! Good for almost any age :)","Sports Injury","low","no","tag:injury prevention"
"CUR","OrMzeb1IGXw","Lunge progression for you! Good for almost any age :)","Beginner Workout","low","no","tag:beginner lunge / fitness for beginners"
"CUR","nj_vpVTii28","Great Seated Marching Exercise","Beginner Workout","low","no","tag:leg exercises for beginners"
"CUR","bYsgk9SrJ48","How to Do Band Pull Aparts: A Guide from Physical Therapists","Back Pain","low","no","desc:upper back"
"CUR","bYsgk9SrJ48","How to Do Band Pull Aparts: A Guide from Physical Therapists","Poor Posture","low","no","desc:posture"
"CUR","GbSC02oU3To","How to Do a Dead Bug: A Guide from Physical Therapists","Weak Core","high","yes","title:Dead Bug | tag:dead bug | desc:dead bug"
"CUR","DsuQQMzFU-4","How to Do the Happy Baby Pose: A Guide from Physical Therapists","Stress","low","no","desc:relax"
"CUR","DsuQQMzFU-4","How to Do the Happy Baby Pose: A Guide from Physical Therapists","Back Pain","low","no","desc:lower back"
"CUR","Fds75EgxR_Y","Walking Workout 🔥 10 Minute Walk at Home - LISS Cardio | Low Intensity Steady State Cardio","Weight Loss","high","yes","title:LISS | desc:LISS"
"CUR","Fds75EgxR_Y","Walking Workout 🔥 10 Minute Walk at Home - LISS Cardio | Low Intensity Steady State Cardio","Beginner Workout","low","no","tag:low impact walk | desc:beginner"
"CUR","Z9MYzZRs_38","CAN’T do Surya Namaskars? TRY THIS! | Saurabh Bothra Yoga","Overweight","low","no","tag:surya namaskar asanas for weight loss"
"CUR","Z9MYzZRs_38","CAN’T do Surya Namaskars? TRY THIS! | Saurabh Bothra Yoga","Weight Loss","low","no","tag:surya namaskar asanas for weight loss"
"CUR","Z9MYzZRs_38","CAN’T do Surya Namaskars? TRY THIS! | Saurabh Bothra Yoga","Beginner Workout","low","no","tag:suryanamaskar asan for beginners"
"CUR","0bBOgmc45Cs","My New Favorite Vagus Nerve Exercise for Anxiety or Trauma Recovery - The Voo Breath or Foghorn","Anxiety","high","yes","title:Vagus | tag:anxiety / social anxiety / vagus nerve"
"CUR","0bBOgmc45Cs","My New Favorite Vagus Nerve Exercise for Anxiety or Trauma Recovery - The Voo Breath or Foghorn","Depression","medium","yes","tag:mental health / depression | desc:Mental Health"
"CUR","1Nmazl2nGe8","Sphinx Pose // Back Pain Physiotherapy Exercises","Stress","low","no","desc:Relax"
"CUR","1Nmazl2nGe8","Sphinx Pose // Back Pain Physiotherapy Exercises","Back Pain","high","yes","title:Sphinx Pose | tag:#spine | desc:lumbar"
"CUR","1Nmazl2nGe8","Sphinx Pose // Back Pain Physiotherapy Exercises","Sciatica","medium","yes","tag:#sciatica"
"CUR","1Nmazl2nGe8","Sphinx Pose // Back Pain Physiotherapy Exercises","Poor Posture","low","no","tag:#posture"
"CUR","1Nmazl2nGe8","Sphinx Pose // Back Pain Physiotherapy Exercises","Sports Injury","low","no","tag:#rehab"
"CUR","ykYAgrJ__-o","Walk to Lower Blood sugar levels","Diabetes","low","no","tag:diabetes exercise"
"CUR","ykYAgrJ__-o","Walk to Lower Blood sugar levels","Fatigue","low","no","desc:energy level"
"CUR","ykYAgrJ__-o","Walk to Lower Blood sugar levels","Low Energy","low","no","desc:energy level"
"CUR","ykYAgrJ__-o","Walk to Lower Blood sugar levels","Poor Circulation","low","no","desc:circulation"
"CUR","ykYAgrJ__-o","Walk to Lower Blood sugar levels","Sugar","high","yes","title:sugar | tag:walk to lower blood sugar / how to lower blood sugar / high blood sugar | desc:Sugar"
"CUR","ykYAgrJ__-o","Walk to Lower Blood sugar levels","Blood Sugar","high","yes","title:Blood sugar | tag:walk to lower blood sugar / how to lower blood sugar / high blood sugar | desc:Blood Sugar"
"CUR","ykYAgrJ__-o","Walk to Lower Blood sugar levels","Beginner Workout","low","no","tag:gentle walking workout"
"CUR","cWTZ8Am1Ee0","How to Do a Wall Sit Exercise | 30 Seconds | MedBridge","Muscle Weakness","high","yes","title:Wall Sit | tag:wall sit / Wall Sit Exercise / Strength Training | desc:wall sit"
"CUR","TsGgGJAhY9Y","Exercises For Constipation, IBS Bloating, And Abdominal Pain","Irritability","low","no","tag:irritable bowel syndrome"
"CUR","TsGgGJAhY9Y","Exercises For Constipation, IBS Bloating, And Abdominal Pain","Sports Injury","low","no","tag:rehab and revive"
"CUR","TsGgGJAhY9Y","Exercises For Constipation, IBS Bloating, And Abdominal Pain","Indigestion","medium","yes","tag:digestion yoga / yoga for digestion"
"CUR","TsGgGJAhY9Y","Exercises For Constipation, IBS Bloating, And Abdominal Pain","Constipation","high","yes","title:Constipation | tag:constipation exercises | desc:constipation"
"CUR","TsGgGJAhY9Y","Exercises For Constipation, IBS Bloating, And Abdominal Pain","Bloating","high","yes","title:Bloat | tag:workout for bloating / abdominal pain | desc:bloat"
"CUR","TsGgGJAhY9Y","Exercises For Constipation, IBS Bloating, And Abdominal Pain","Irritable Bowel Syndrome","high","yes","title:IBS | tag:irritable bowel syndrome | desc:IBS"
"CUR","TsGgGJAhY9Y","Exercises For Constipation, IBS Bloating, And Abdominal Pain","Gut Health","low","no","tag:gut health"
"CUR","SdjLqIKLaII","5-Minute Seated Shadow Boxing For Pulmonary Rehab","Sports Injury","high","yes","title:Rehab | desc:Rehab"
"CUR","SdjLqIKLaII","5-Minute Seated Shadow Boxing For Pulmonary Rehab","Shortness of Breath","high","yes","title:Pulmonary Rehab | desc:Pulmonary Rehab"
"CUR","SdjLqIKLaII","5-Minute Seated Shadow Boxing For Pulmonary Rehab","Beginner Workout","low","no","desc:beginner"
"CUR","wD3jQJ-dGnY","Pendulum Exercises Done Correctly!","Shoulder Pain","high","yes","title:Pendulum | tag:Pendulum exercises / pendulum exercise after shoulder surgery / pendulum exercises for shoulder | desc:Pendulum"
"CUR","o4J7V_qRuPI","Heel Drops Exercise to Strengthen Bone","Neck Pain","low","no","desc:neck"
"CUR","o4J7V_qRuPI","Heel Drops Exercise to Strengthen Bone","Foot Pain","low","no","tag:plantar fasciitis"
"CUR","o4J7V_qRuPI","Heel Drops Exercise to Strengthen Bone","Osteoporosis","high","yes","title:Heel Drop | tag:heel drops exercise strengthen bone / heel drops exercise / heel drops exercise osteoporosis | desc:heel drop"
"CUR","o4J7V_qRuPI","Heel Drops Exercise to Strengthen Bone","Plantar Fasciitis","medium","yes","tag:plantar fasciitis"
"CUR","rto2xsfqWx8","How to Do：DOWNWARD FACING DOG ON THE WALL","Back Pain","low","no","desc:spine"
"CUR","B9uY01NoqBg","Doorway Stretch","Knee Pain","low","no","desc:knee"
"CUR","e353-KuHhKc","Reduce Anxiety & Improve Sleep With Progressive Muscle Relaxation + Giveaway!","Insomnia","low","no","tag:how to fall asleep"
"CUR","e353-KuHhKc","Reduce Anxiety & Improve Sleep With Progressive Muscle Relaxation + Giveaway!","Sleep","medium","yes","tag:how to fall asleep"
"CUR","e353-KuHhKc","Reduce Anxiety & Improve Sleep With Progressive Muscle Relaxation + Giveaway!","Stress","high","yes","title:Relaxation | tag:progressive muscle relaxation / guided relaxation / relaxation technique | desc:Relaxation"
"CUR","e353-KuHhKc","Reduce Anxiety & Improve Sleep With Progressive Muscle Relaxation + Giveaway!","Anxiety","high","yes","title:Anxiety | desc:Anxiety"
"CUR","1UU4VvklQ44","How to Perform Wall Angel for Tight Upper Back","Back Pain","high","yes","title:Upper Back | tag:upper back pain relief / back pain | desc:upper back"
"CUR","1UU4VvklQ44","How to Perform Wall Angel for Tight Upper Back","Shoulder Pain","low","no","tag:shoulder exercises"
"CUR","1UU4VvklQ44","How to Perform Wall Angel for Tight Upper Back","Poor Posture","high","yes","title:Wall Angel | tag:wall angels / poor posture / improve posture | desc:wall angel"
"CUR","k1eqBkQQP3g","Basic YOGA positions - The PLANK POSE (KUMBHAKASANA)","Poor Posture","low","no","desc:posture"
"CUR","k1eqBkQQP3g","Basic YOGA positions - The PLANK POSE (KUMBHAKASANA)","Weak Core","high","yes","title:PLANK | tag:plank pose in yoga / yoga plank pose / yoga planking"
"CUR","k1eqBkQQP3g","Basic YOGA positions - The PLANK POSE (KUMBHAKASANA)","Overweight","low","no","tag:yoga lose weight"
"CUR","k1eqBkQQP3g","Basic YOGA positions - The PLANK POSE (KUMBHAKASANA)","Weight Loss","low","no","tag:yoga lose weight"
"CUR","k1eqBkQQP3g","Basic YOGA positions - The PLANK POSE (KUMBHAKASANA)","Belly Fat","low","no","tag:abdomen and waist yoga"
"CUR","k1eqBkQQP3g","Basic YOGA positions - The PLANK POSE (KUMBHAKASANA)","Beginner Workout","low","no","tag:beginners yoga | desc:beginner"
"CUR","UkXW1tKJyqc","Pedal Exerciser - Chair Cardio Workout","Poor Circulation","low","no","desc:circulation"
"CUR","UkXW1tKJyqc","Pedal Exerciser - Chair Cardio Workout","Weight Loss","high","yes","title:Cardio | tag:seated cardio workout | desc:cardio"
"CUR","UkXW1tKJyqc","Pedal Exerciser - Chair Cardio Workout","Beginner Workout","low","no","desc:low impact"
"CUR","p5MNNosenJc","The Dumbbell Farmers Carry","Muscle Weakness","high","yes","title:Farmers Carry | tag:The Dumbbell Farmer Carry / farmer carry"
"CUR","6NrITJ2EKa4","Salamba  Bhujangasana (Sphinx Pose) Benefits  by Yogi Sandeep - Siddhi Yoga","Back Pain","high","yes","title:Sphinx Pose | tag:Sphinx Pose Benefits / Sphinx Pose Contraindications / How to Do Sphinx Pose | tradition:Bhujang | desc:Sphinx Pose"
"CUR","6NrITJ2EKa4","Salamba  Bhujangasana (Sphinx Pose) Benefits  by Yogi Sandeep - Siddhi Yoga","Beginner Workout","low","no","tag:Yoga for beginners"
"CUR","9vecqcKGucU","Carolyn Cowan The power of Sufi grind","Stress","low","no","desc:relax"
"CUR","9vecqcKGucU","Carolyn Cowan The power of Sufi grind","Anxiety","medium","yes","tag:releasing anxiety | desc:anxiety"
"CUR","9vecqcKGucU","Carolyn Cowan The power of Sufi grind","Poor Posture","low","no","desc:posture"
"CUR","LSkyinhmA8k","How To Do A Resistance Band Row","Muscle Weakness","high","yes","title:Resistance Band | desc:Resistance Band"
"CUR","LSkyinhmA8k","How To Do A Resistance Band Row","Overweight","low","no","tag:weight loss"
"CUR","LSkyinhmA8k","How To Do A Resistance Band Row","Weight Loss","low","no","tag:weight loss"
"CUR","SWXIx5Sy4Qw","Utkatasana (Chair Pose) Benefits, How to Do & Contraindications by Yogi Sandeep - Siddhi Yoga","Back Pain","medium","yes","tag:Poses for Your Lower Back / Poses for Your Spine"
"CUR","SWXIx5Sy4Qw","Utkatasana (Chair Pose) Benefits, How to Do & Contraindications by Yogi Sandeep - Siddhi Yoga","Beginner Workout","low","no","tag:yoga for beginners"
"CUR","T8sgVyF4Ux4","Paschimottanasana | Seated Forward Bend Yoga Pose | Steps | Benefits | Yogic Fitness","Back Pain","low","no","desc:lower back"
"CUR","T8sgVyF4Ux4","Paschimottanasana | Seated Forward Bend Yoga Pose | Steps | Benefits | Yogic Fitness","Beginner Workout","low","no","tag:yoga for beginners / forward bend for beginners"
"CUR","t4Zz6-aG8Iw","90 90 Hip Stretch (Best Hip Mobility Exercise!)","Hip Pain","high","yes","title:90 90 | tag:hip stretch / 90 90 / 90/90 | desc:90 90"
"CUR","8wddPSIEpvE","Qigong for Vitality: Opening the Door of Life","Fatigue","high","yes","title:Vitality"
"CUR","8wddPSIEpvE","Qigong for Vitality: Opening the Door of Life","Low Energy","high","yes","title:Vitality"
"CUR","51EqCa6ZGCw","Ardha Matsyendrasana | The Half Fish Pose | Steps | Benefits | Yogic Fitness","Back Pain","low","no","desc:Spinal"
"CUR","51EqCa6ZGCw","Ardha Matsyendrasana | The Half Fish Pose | Steps | Benefits | Yogic Fitness","Indigestion","medium-tradition","yes","tradition:Ardha Matsyendrasana"
"CUR","51EqCa6ZGCw","Ardha Matsyendrasana | The Half Fish Pose | Steps | Benefits | Yogic Fitness","Constipation","medium-tradition","yes","tradition:Ardha Matsyendrasana"
"CUR","XwN3hXN4ZZE","Scapular Wall Slide Stretch","Poor Posture","high","yes","title:Scapular"
"CUR","XwN3hXN4ZZE","Scapular Wall Slide Stretch","Weight Loss","low","no","tag:cardio"
"CUR","YTVZUMuEKPA","Ankle Alphabet - Ask Doctor Jo","Sprain","high","yes","title:Ankle Alphabet | tag:ankle alphabet / ankle sprain | desc:ankle alphabet"
"CUR","Xpy1Ge847eI","Convergence & Divergence","Sports Injury","low","no","tag:rehabilitation"
"CUR","Xpy1Ge847eI","Convergence & Divergence","Eye Strain","high","yes","title:Convergence | desc:Convergence"
"CUR","DzSU2FiFKTM","What Exactly is Foam Rolling and Why Should I Roll?","Sports Injury","low","no","tag:Injury Prevention"
"CUR","DzSU2FiFKTM","What Exactly is Foam Rolling and Why Should I Roll?","Recovery Fatigue","high","yes","title:Foam Roll | tag:Foam Rolling"
"CUR","7kpJ0QlRss4","Pursed Lip Breathing","Stress","low","no","tag:stress breathing / calm breath"
"CUR","7kpJ0QlRss4","Pursed Lip Breathing","Asthma","medium","yes","tag:asthma"
"CUR","7kpJ0QlRss4","Pursed Lip Breathing","Shortness of Breath","high","yes","title:Pursed Lip | tag:pursed lip breathing / breathing exercises / shortness of breath | desc:pursed lip"
"CUR","2GkoI6VOxZM","Yoga Pose: Bridge - With a Block","Stress","low","no","desc:stress"
"CUR","2GkoI6VOxZM","Yoga Pose: Bridge - With a Block","Back Pain","low","no","desc:spine"
"CUR","2GkoI6VOxZM","Yoga Pose: Bridge - With a Block","Neck Pain","low","no","desc:neck"
"CUR","2GkoI6VOxZM","Yoga Pose: Bridge - With a Block","Poor Posture","low","no","tag:yoga posture"
"CUR","2GkoI6VOxZM","Yoga Pose: Bridge - With a Block","Beginner Workout","low","no","tag:beginners yoga"
"CUR","vsQugiJgZZE","Clam Shells (single step) Exercise for Hips","Hip Pain","high","yes","title:Clam Shell | tag:hip exercises / clam shells / clam shell exercise | desc:Clam Shell"
"CUR","dQqApCGd5Ss","How to Do Step-Ups","Muscle Weakness","high","yes","title:Step-Ups | desc:Step-ups"
```
