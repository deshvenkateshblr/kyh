## File: `shared\icons.js`

```js
/* shared/icons.js -- inline SVG icons for the summary page.
   Kept in a plain .js file so HTML formatters cannot reflow the strings. */
window.KYH_ICONS = {
  aboutYou: "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><circle cx=\"12\" cy=\"8\" r=\"3.5\"/><path d=\"M5 20c1.5-3.5 4-5 7-5s5.5 1.5 7 5\"/></svg>",
  diagnostics: "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2\"/><rect x=\"9\" y=\"3\" width=\"6\" height=\"4\" rx=\"1\"/></svg>",
  routine: "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3.5 2\"/></svg>",
  diet: "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/></svg>",
  rsDiagnostics: "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M9 3h6M10 3v6.2L4.8 18a2 2 0 0 0 1.7 3h11a2 2 0 0 0 1.7-3L14 9.2V3\"/><path d=\"M7.5 15h9\"/></svg>",
  rsRoutine: "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3.5 2\"/></svg>",
  rsDiet: "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M20 4C10 4 4 9 4 15c0 3 2 5 5 5 6 0 11-6 11-16z\"/><path d=\"M4 21c3-6 7-9 12-11\"/></svg>",
  doctor: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2\"/><rect x=\"9\" y=\"3\" width=\"6\" height=\"4\" rx=\"1\"/><path d=\"M9 14h6M12 11v6\"/></svg>",
  ai: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M12 2l2.4 7.4H22l-6 4.6 2.3 7.4L12 17.3 5.7 21.4 8 14 2 9.4h7.6z\"/></svg>",
  learn: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M4 19.5A2.5 2.5 0 0 1 6.5 17H20\"/><path d=\"M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z\"/></svg>",
  snap: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/></svg>"
};

```

---

## File: `shared\insights.js`

```js
/* ============================================================
   shared/insights.js
   KYH — turns session state into actionable insights.
   Every major user input should appear in at least one insight's
   `sources` array (or intentionally only as a constraint).

   Depends on: utils.js  (bmiTag, whtrTag, activeCategories, fmtNum)
   Optional:   data.diet.js not required at insight time
   ============================================================ */

const KYH_BRAND_BLURB =
    'I recently completed a health self-assessment through KYH (Know Your Health), ' +
    'an AI-first app that surfaces diagnostic tests, daily routine adjustments, and diet guidance ' +
    'based on my health profile, symptoms, and other inputs. Treat the following as self-reported findings, not a diagnosis.';

(function (global) {
  'use strict';

  /* ----- Same MET factors as routine.html recalculateLedger ----- */
  const MET = {
    sleep: 0.9,
    desk: 1.2,
    idle: 1.0,
    standing: 2.0,
    walking: 3.0,
    exercise: 6.0,
    yoga: 2.5,
    other: 1.5
  };

  /** Prefer recomputing from the 24-hour ledger; else stored TDEE. Weekly extras are ignored here. */
  function estimateDailyBurn(routine, weightKg, profile) {
    if (!routine) return 0;

    const list = routine.activities || [];
    if (list.length && typeof estimateTdeeFromActivities === 'function') {
      return estimateTdeeFromActivities(list, weightKg || 70, undefined, profile);
    }

    const stored = Number(routine.estimatedCalories);
    if (!isNaN(stored) && stored > 0) return Math.round(stored);
    return 0;
  }
  /**
   * Burn band: lower than average / typical / higher than average.
   * Cut-offs and their (limited) basis are documented at BURN_LOW_KCAL in shared/utils.js.
   * The band shapes insight wording, the Doctor Brief label, and small water/protein bumps.
   * It does not choose diet rows and does not set the diet target.
   */
  function activityBandFromBurn(kcal) {
    if (kcal == null || isNaN(kcal)) return null;
    const hi = typeof BURN_HIGH_KCAL !== 'undefined' ? BURN_HIGH_KCAL : 2400;
    const lo = typeof BURN_LOW_KCAL !== 'undefined' ? BURN_LOW_KCAL : 1800;
    if (kcal > hi) return { id: 'Active', label: 'higher than average (Active)', lo: hi + 1, hi: null };
    if (kcal < lo) return { id: 'Sedentary', label: 'lower than average (Sedentary)', lo: null, hi: lo - 1 };
    return { id: 'Moderate', label: 'in a typical daily range (Moderate)', lo, hi };
  }

  function insight(partial) {
    return Object.assign({
      id: '',
      domain: 'body',
      tone: 'watch', // good | watch | act
      title: '',
      detail: '',
      next: '',
      sources: [],
      priority: 50 // lower = show earlier within tone; act sorted by this
    }, partial);
  }

  function gapHours(actual, ideal) {
    if (actual == null || ideal == null || isNaN(actual) || isNaN(ideal)) return null;
    return actual - ideal;
  }

  /* ============================================================
     Domain builders
     ============================================================ */

  function insightsBody(profile) {
    const out = [];
    if (!profile || !profile.sex) return out;

    if (profile.bmi != null) {
      const [label] = bmiTag(profile.bmi, profile);
      const bmi = profile.bmi;
      const kind = bmiClass(bmi, profile);
      if (kind === 'under') {
        out.push(insight({
          id: 'bmi', domain: 'body', tone: 'act', priority: 20,
          title: 'Body mass is below the usual healthy range',
          detail: `BMI ${bmi.toFixed(1)} is classed as ${label}. Height and weight together point to underweight for most adults.`,
          next: 'Prioritise protein-rich meals and light strength work. If weight loss was unintentional, raise it with a clinician.',
          sources: ['heightCm', 'weightKg', 'bmi']
        }));
      } else if (kind === 'normal') {
        out.push(insight({
          id: 'bmi', domain: 'body', tone: 'good', priority: 40,
          title: 'Body mass is in a healthy range',
          detail: `BMI ${bmi.toFixed(1)} sits in the ${label}. That is a solid baseline for long-term metabolic health.`,
          next: 'Maintain with steady protein intake and some resistance work each week.',
          sources: ['heightCm', 'weightKg', 'bmi']
        }));
      } else if (kind === 'over') {
        out.push(insight({
          id: 'bmi', domain: 'body', tone: 'watch', priority: 25,
          title: 'Body mass is above the healthy range',
          detail: `BMI ${bmi.toFixed(1)} is in the ${label}. Small, sustained changes matter more than aggressive cuts.`,
          next: 'Favour a modest calorie gap, daily walking, and protein at meals. Pair this with waist-to-height below.',
          sources: ['heightCm', 'weightKg', 'bmi']
        }));
      } else {
        out.push(insight({
          id: 'bmi', domain: 'body', tone: 'act', priority: 15,
          title: 'Body mass is in a range that raises metabolic risk',
          detail: `BMI ${bmi.toFixed(1)} is classed as ${label}. This increases the value of screening and structured lifestyle support.`,
          next: 'Discuss metabolic labs and a realistic weight plan with a clinician; start with walking and protein-forward meals.',
          sources: ['heightCm', 'weightKg', 'bmi']
        }));
      }
    }

    const whtr = profile.whtr != null
      ? profile.whtr
      : (profile.waistCm && profile.heightCm ? profile.waistCm / profile.heightCm : null);
    if (whtr != null) {
      const [label] = whtrTag(whtr);
      if (whtr < 0.4) {
        out.push(insight({
          id: 'whtr', domain: 'body', tone: 'watch', priority: 35,
          title: 'Waist-to-height is on the low side',
          detail: `Ratio ${whtr.toFixed(2)} (${label}). Confirm this lines up with BMI and overall energy intake.`,
          next: 'If you feel well and BMI is stable, maintain. If under-eating or unintentional loss, address fuel intake.',
          sources: ['waistCm', 'heightCm', 'whtr']
        }));
      } else if (whtr < 0.5) {
        out.push(insight({
          id: 'whtr', domain: 'body', tone: 'good', priority: 40,
          title: 'Central body fat looks in a healthy band',
          detail: `Waist-to-height ${whtr.toFixed(2)} is in the ${label} (under 0.5 is the usual goal).`,
          next: 'Keep waist-friendly habits: daily movement and limiting sugary drinks and ultra-processed snacks.',
          sources: ['waistCm', 'heightCm', 'whtr']
        }));
      } else if (whtr < 0.6) {
        out.push(insight({
          id: 'whtr', domain: 'body', tone: 'watch', priority: 18,
          title: 'Central adiposity is elevated',
          detail: `Waist-to-height ${whtr.toFixed(2)} (${label}). Belly-carried fat can raise metabolic risk even when BMI looks acceptable.`,
          next: 'Add a 10–15 minute walk after your largest meal and trim sugary drinks; consider metabolic screening if not recent.',
          sources: ['waistCm', 'heightCm', 'whtr']
        }));
      } else {
        out.push(insight({
          id: 'whtr', domain: 'body', tone: 'act', priority: 12,
          title: 'Central adiposity is in a higher-risk range',
          detail: `Waist-to-height ${whtr.toFixed(2)} (${label}). This is one of the stronger lifestyle signals for metabolic and heart risk.`,
          next: 'Prioritise post-meal walks, sleep, and cutting sugary drinks. Ask your clinician about glucose and lipids.',
          sources: ['waistCm', 'heightCm', 'whtr']
        }));
      }
    }

    const smoke = normalizeLifestyle(profile.smoking);
    const drink = normalizeLifestyle(profile.alcohol);

    if (smoke === 'Never') {
      out.push(insight({
        id: 'smoking', domain: 'lifestyle', tone: 'good', priority: 55,
        title: 'No smoking reported',
        detail: 'Staying smoke-free is one of the highest-impact choices for heart and lung health.',
        next: 'Protect this — avoid second-hand smoke where you can.',
        sources: ['smoking']
      }));
    } else if (smoke === 'Former') {
      out.push(insight({
        id: 'smoking', domain: 'lifestyle', tone: 'watch', priority: 28,
        title: 'Past smoking still matters for heart screening',
        detail: 'You reported being a former smoker. Residual cardiovascular risk stays relevant even after quitting.',
        next: 'Keep smoke-free; mention this history when discussing lipids and blood pressure.',
        sources: ['smoking']
      }));
    } else if (isCurrentUse(smoke)) {
      out.push(insight({
        id: 'smoking', domain: 'lifestyle', tone: 'act', priority: 10,
        title: 'Smoking is raising cardiovascular risk',
        detail: `You reported smoking: ${lifestyleLabel('smoking', smoke)}. This stacks with age and family history when prioritising heart screening.`,
        next: 'Cutting down or quitting is higher leverage than almost any other single change — ask for support options.',
        sources: ['smoking']
      }));
    }

    if (drink === 'Never') {
      out.push(insight({
        id: 'alcohol', domain: 'lifestyle', tone: 'good', priority: 55,
        title: 'No alcohol reported',
        detail: 'Staying alcohol-free supports sleep quality, liver load, blood pressure, and calorie control.',
        next: 'Protect this — there is no need to add alcohol for “heart health” or social default.',
        sources: ['alcohol']
      }));
    } else if (drink === 'Former') {
      out.push(insight({
        id: 'alcohol', domain: 'lifestyle', tone: 'watch', priority: 40,
        title: 'Past alcohol use is noted',
        detail: 'You reported being a former drinker. Current intake is not adding load; history can still inform liver and sleep conversations.',
        next: 'Keep it off the table if that is working; mention past use if liver tests or sleep are on the agenda.',
        sources: ['alcohol']
      }));
    } else if (drink === 'Occasional' || drink === '1-2x/week') {
      out.push(insight({
        id: 'alcohol', domain: 'lifestyle', tone: 'good', priority: 60,
        title: 'Alcohol intake looks limited',
        detail: `Reported pattern: ${lifestyleLabel('alcohol', drink)}. Lower frequency is easier on sleep and recovery.`,
        next: 'Keep it occasional; avoid drinking close to bedtime if sleep is a goal.',
        sources: ['alcohol']
      }));
    } else if (isHeavyAlcohol(drink)) {
      out.push(insight({
        id: 'alcohol', domain: 'lifestyle', tone: 'watch', priority: 22,
        title: 'Alcohol frequency may be working against recovery',
        detail: `Reported pattern: ${lifestyleLabel('alcohol', drink)}. More frequent intake can blunt sleep quality, raise blood pressure, and add hidden calories.`,
        next: 'Try alcohol-free weeknights first; note energy and sleep after two weeks.',
        sources: ['alcohol']
      }));
    }

    if (profile.famMetabolic) {
      out.push(insight({
        id: 'fam-metabolic', domain: 'body', tone: 'act', priority: 16,
        title: 'Family history of metabolic conditions',
        detail: 'Diabetes or related conditions in immediate family raise the value of preventive screening even if you feel fine.',
        next: 'Mention this at your next visit and ask which glucose-related tests fit your age and profile.',
        sources: ['famMetabolic']
      }));
    }
    if (profile.famCardio) {
      out.push(insight({
        id: 'fam-cardio', domain: 'body', tone: 'act', priority: 16,
        title: 'Family history of heart disease or hypertension',
        detail: 'Immediate family history increases the payoff from blood pressure checks and lipid screening.',
        next: 'Bring this up with your clinician alongside any chest, breath, or blood-pressure symptoms.',
        sources: ['famCardio']
      }));
    }

    if (profile.sex === 'Female') {
      if (profile.pcos) {
        out.push(insight({
          id: 'pcos', domain: 'body', tone: 'watch', priority: 20,
          title: 'PCOS is part of your metabolic context',
          detail: 'PCOS often overlaps with insulin sensitivity, cycle health, and central weight patterns.',
          next: 'Favour strength work, protein, and steady meal timing; coordinate labs with your clinician.',
          sources: ['pcos', 'reproStatus']
        }));
      }
      if (profile.reproStatus === 'Perimenopausal' || profile.reproStatus === 'Post-menopausal') {
        out.push(insight({
          id: 'repro', domain: 'body', tone: 'watch', priority: 24,
          title: 'Menopause transition raises cardio-metabolic vigilance',
          detail: `Status: ${esc(profile.reproStatus)}. This stage often shifts fat distribution, sleep, and heart risk.`,
          next: 'Protect strength training and protein; discuss bone and heart screening cadence with your clinician.',
          sources: ['reproStatus']
        }));
      } else if (profile.reproStatus) {
        out.push(insight({
          id: 'repro', domain: 'body', tone: 'good', priority: 65,
          title: 'Reproductive status noted for tailored screening',
          detail: `Recorded as ${esc(profile.reproStatus)}. Recommendations stay aligned with female-specific pathways where relevant.`,
          next: 'Update this if your cycle or pregnancy status changes.',
          sources: ['reproStatus']
        }));
      }
    }

    if (profile.age != null && profile.age >= 40) {
      out.push(insight({
        id: 'age-40', domain: 'body', tone: 'watch', priority: 30,
        title: 'Age supports a proactive screening stance',
        detail: `At ${esc(profile.age)}, baseline cardiovascular and metabolic checks are more valuable even without symptoms.`,
        next: 'Use your diagnostics list as a conversation starter at the next visit.',
        sources: ['age', 'sex']
      }));
    }

    return out;
  }

  function insightsVitals(vitals, profile) {
    const out = [];
    if (!vitals) return out;

    if (vitals.fastingSugarUnknown) {
      out.push(insight({
        id: 'sugar-unknown', domain: 'vitals', tone: 'watch', priority: 28,
        title: 'Fasting sugar has not been recorded',
        detail: 'Without a recent fasting glucose, metabolic risk is inferred from body measures and family history only.',
        next: 'A simple fasting glucose (or HbA1c via clinician) is a high-value baseline test.',
        sources: ['fastingSugar', 'fastingSugarUnknown']
      }));
    } else if (vitals.fastingSugar != null) {
      const s = Number(vitals.fastingSugar);
      if (s >= 126) {
        out.push(insight({
          id: 'sugar-high', domain: 'vitals', tone: 'act', priority: 8,
          title: 'Fasting sugar is in a concerning range',
          detail: `${s} mg/dL on self-report is above common fasting thresholds used in screening.`,
          next: 'Confirm with a clinician promptly — do not rely on this app reading alone.',
          sources: ['fastingSugar']
        }));
      } else if (s >= 100) {
        out.push(insight({
          id: 'sugar-mid', domain: 'vitals', tone: 'watch', priority: 14,
          title: 'Fasting sugar is in a grey zone',
          detail: `${s} mg/dL may indicate impaired fasting glucose depending on lab context.`,
          next: 'Discuss confirmation testing and lifestyle levers (walking after meals, sleep, fewer sugary drinks).',
          sources: ['fastingSugar']
        }));
      } else if (s > 0) {
        out.push(insight({
          id: 'sugar-ok', domain: 'vitals', tone: 'good', priority: 45,
          title: 'Fasting sugar looks in a common healthy band',
          detail: `${s} mg/dL is below typical impaired-fasting thresholds (confirm with your lab’s range).`,
          next: 'Recheck on the cadence your clinician suggests, especially with family metabolic history.',
          sources: ['fastingSugar']
        }));
      }
    }

    if (vitals.restingHRUnknown) {
      out.push(insight({
        id: 'hr-unknown', domain: 'vitals', tone: 'watch', priority: 50,
        title: 'Resting heart rate not recorded',
        detail: 'Resting HR is a simple fitness and recovery signal you can capture at home.',
        next: 'Measure once after sitting quietly for 5 minutes, a few mornings in a row.',
        sources: ['restingHR', 'restingHRUnknown']
      }));
    } else if (vitals.restingHR != null) {
      const hr = Number(vitals.restingHR);
      if (hr >= 90) {
        out.push(insight({
          id: 'hr-high', domain: 'vitals', tone: 'watch', priority: 20,
          title: 'Resting heart rate is on the high side',
          detail: `${hr} bpm at rest can reflect low aerobic fitness, stress, caffeine, or insufficient sleep.`,
          next: 'Improve sleep consistency and easy daily walking; see a clinician if this is new or with symptoms.',
          sources: ['restingHR']
        }));
      } else if (hr > 0 && hr < 50) {
        out.push(insight({
          id: 'hr-low', domain: 'vitals', tone: 'watch', priority: 32,
          title: 'Resting heart rate is quite low',
          detail: `${hr} bpm can be normal in trained people, but warrants a check if you feel dizzy or unusually fatigued.`,
          next: 'Mention it at your next visit if symptomatic or if you are not highly trained.',
          sources: ['restingHR']
        }));
      } else if (hr > 0) {
        out.push(insight({
          id: 'hr-ok', domain: 'vitals', tone: 'good', priority: 50,
          title: 'Resting heart rate looks reasonable',
          detail: `${hr} bpm is within a common resting range for adults.`,
          next: 'Track it occasionally as fitness and sleep improve.',
          sources: ['restingHR']
        }));
      }
    }

    return out;
  }

  function insightsSymptoms(profile) {
    const out = [];
    const list = (profile && profile.symptoms) || [];
    if (!list.length) {
      out.push(insight({
        id: 'symptoms-none', domain: 'symptoms', tone: 'good', priority: 70,
        title: 'No current symptoms logged',
        detail: 'Recommendations lean on your risk profile, routine, and diet rather than acute complaints.',
        next: 'Add symptoms later if something new appears — the plan will retarget.',
        sources: ['symptoms']
      }));
      return out;
    }

    const clusters = {
      energy: ['Fatigue', 'Low Energy', 'Insomnia', 'Burnout', 'Restlessness'],
      metabolic: ['Obesity', 'Overweight', 'Diabetes', 'Sugar Cravings', 'Excessive Thirst'],
      gut: ['Bloating', 'Constipation', 'Indigestion', 'Acid Reflux', 'Irritable Bowel Syndrome'],
      pain: ['Back Pain', 'Neck Pain', 'Knee Pain', 'Shoulder Pain', 'Joint Stiffness', 'Leg Pain', 'Leg Cramps'],
      mood: ['Anxiety', 'Stress', 'Depression', 'Mood Swings', 'Irritability'],
      menopause: ['Menopause Symptoms', 'Hot Flashes', 'Night Sweats']
    };
    const hit = [];
    Object.keys(clusters).forEach(k => {
      const m = clusters[k].filter(s => list.includes(s));
      if (m.length) hit.push({ k, m });
    });

    const pattern = hit.length
      ? hit.map(h => h.k).join(', ')
      : 'mixed';
    const examples = list.slice(0, 6).join(', ') + (list.length > 6 ? '…' : '');

    out.push(insight({
      id: 'symptoms-pattern', domain: 'symptoms', tone: 'watch', priority: 19,
      title: 'Symptom pattern shapes your priorities',
      detail: `${list.length} symptom${list.length > 1 ? 's' : ''} logged; pattern leans toward ${pattern}. Examples: ${examples}.`,
      next: 'Use this pattern as context for diagnostics, movement, and nutrient focus — not as a self-diagnosis.',
      sources: ['symptoms']
    }));

    return out;
  }

  function insightsDiagnostics(diagnostics) {
    const out = [];
    const top = (diagnostics && diagnostics.topTests) || [];
    const answers = (diagnostics && diagnostics.answers) || {};
    if (!top.length) {
      out.push(insight({
        id: 'diag-none', domain: 'diagnostics', tone: 'watch', priority: 40,
        title: 'Diagnostics step not completed',
        detail: 'No prioritised test list is stored for this session.',
        next: 'Revisit Diagnostics if you want a symptom- and risk-matched shortlist.',
        sources: ['diagnostics']
      }));
      return out;
    }

    const bySym = top.filter(t => t.bySymptom).length;
    const onTrackInRange = [];
    const onTrackFlagged = [];
    const onTrackUnsure = [];
    const notLogged = [];
    const setAside = [];

    top.forEach(t => {
      const name = t.test || t.name;
      const a = answers[name];
      if (a && a.decision === 'skip') {
        setAside.push(name);                     // the person chose not to pursue it
      } else if (a && a.done === true) {
        if (a.resultStatus === 'Within range') onTrackInRange.push(name);
        else if (a.resultStatus === 'Flagged \u2014 needs attention') onTrackFlagged.push(name);
        else onTrackUnsure.push(name); // done, but "Not sure" or unspecified
      } else {
        notLogged.push(name); // not done, unanswered, or explicit "no"
      }
    });
    const belowTarget = notLogged; // kept for the existing `next` phrasing below

    const doneParts = [];
    if (onTrackInRange.length) doneParts.push(`within range: ${onTrackInRange.join(', ')}`);
    if (onTrackFlagged.length) doneParts.push(`flagged for follow-up: ${onTrackFlagged.join(', ')}`);
    if (onTrackUnsure.length) doneParts.push(`done, result unclear: ${onTrackUnsure.join(', ')}`);
    const doneSummary = doneParts.length ? doneParts.join('; ') : 'none';

    out.push(insight({
      id: 'diag-coverage', domain: 'diagnostics', tone: onTrackFlagged.length ? 'watch' : (notLogged.length ? 'watch' : 'good'), priority: 14,
      title: 'Screening coverage from your prioritised list',
      detail: `${top.length} tests matched your profile${bySym ? ` (${bySym} symptom-linked)` : ''}. ` +
        `Marked already done — ${doneSummary}. ` +
        `Not yet logged: ${notLogged.length ? notLogged.slice(0, 6).join(', ') + (notLogged.length > 6 ? '…' : '') : 'none'}.` +
        (setAside.length ? ` Set aside by you: ${setAside.join(', ')}.` : ''),
      next: onTrackFlagged.length
        ? `Flagged results worth discussing first: ${onTrackFlagged.join(', ')}.`
        : (belowTarget.length
          ? `Worth reviewing at your next visit, if useful: ${belowTarget.slice(0, 5).join(', ')}.`
          : 'Keep results filed and recheck on the interval your clinician suggests.'),
      sources: ['diagnostics.topTests', 'diagnostics.answers']
    }));

    return out;
  }

    /* Map activity ids → buckets for sleep / sitting / movement insights */
  const ACTIVITY_TO_BUCKET = {
    act_011: 'sleep',          // Sleeping
    act_012: 'idle',           // Watching TV / Lying Down
    act_017: 'idle',           // Sitting (Idle / Relaxing)
    act_013: 'idle',           // Passenger
    act_015: 'desk',           // Office Work
    act_018: 'desk',           // Reading / Studying
    act_022: 'standing',       // Standing desk
    act_027: 'standing',       // On your feet at work
    act_028: 'other',          // Physical work
    act_014: 'other',          // Driving
    act_002: 'other',          // Cooking
    act_004: 'other',
    act_023: 'other',
    act_005: 'other',
    act_016: 'other',
    act_101: 'walking',
    act_026: 'walking',
    act_025: 'walking',
    act_102: 'walking',
    act_103: 'walking',
    act_501: 'walking',
    act_211: 'other',          // Meditation
    act_212: 'other',          // Social / Community (if you added it)
    act_203: 'yoga',
    act_208: 'yoga',
    act_210: 'yoga',
    act_209: 'yoga',
    act_412: 'exercise',
    act_206: 'exercise',
    act_401: 'exercise',
    act_405: 'exercise',
    act_403: 'exercise',
    act_406: 'exercise',
    act_404: 'exercise',
    act_207: 'exercise',
    act_301: 'exercise',
    act_303: 'exercise',
    act_311: 'exercise',
    act_305: 'exercise',
    act_307: 'exercise',
    act_314: 'exercise',
    act_309: 'exercise'
  };

  /** Daily hours by bucket from routine.activities (daily items only). */
  function hoursByBucket(activities) {
    const act = {
      sleep: 0, desk: 0, idle: 0, standing: 0,
      walking: 0, exercise: 0, yoga: 0, other: 0
    };
    if (!Array.isArray(activities)) return act;

    activities.forEach(sa => {
      if (sa.freq && sa.freq !== 'daily') return; // weekly extras don't fill the 24h ledger
      const hrs = (Number(sa.hours) || 0) + ((Number(sa.mins) || 0) / 60);
      if (hrs <= 0) return;
      const bucket = ACTIVITY_TO_BUCKET[sa.id] || 'other';
      act[bucket] += hrs;
    });
    return act;
  }

  function insightsRoutine(routine, profile) {
    const out = [];
    const habits = (routine && routine.habits) || {};
    // Placeholder week the person never confirmed: do not present it as their own.
    const assumedWeek = !!(routine && routine.activitiesConfirmed === false);
    const hasActivities = !assumedWeek && !!(routine && Array.isArray(routine.activities) && routine.activities.length);
    const hasBurn = routine && routine.estimatedCalories != null && !isNaN(Number(routine.estimatedCalories));
    const hasHabits =
      habits.steps != null ||
      habits.sun != null ||
      habits.dinner != null ||
      habits.postMealWalk === true ||
      habits.postMealWalk === false;

    if (assumedWeek) {
      out.push(insight({
        id: 'routine-assumed', domain: 'routine', tone: 'watch', priority: 41,
        title: 'Your typical week was not entered',
        detail: 'The routine step still holds the example week we pre-fill, so sleep, sitting and activity insights are left out rather than guessed.',
        next: 'Go back to Routine, adjust the activities to match your week and tick "This matches my typical week".',
        sources: ['routine']
      }));
    }
    if (!routine || (!hasActivities && !hasBurn && !hasHabits)) {
      out.push(insight({
        id: 'routine-none', domain: 'routine', tone: 'watch', priority: 42,
        title: 'Daily routine not logged',
        detail: 'Without logged activities or daily signals, burn and movement insights stay approximate.',
        next: 'Visit Routine for sleep, sitting, burn, and habit insights.',
        sources: ['routine']
      }));
      return out;
    }

    // Hours derived from activities[] (daily items only)
    const act = hasActivities ? hoursByBucket(routine.activities) : {
      sleep: 0, desk: 0, idle: 0, standing: 0,
      walking: 0, exercise: 0, yoga: 0, other: 0
    };

    // ----- 1) Calorie burn -----
    const burn = estimateDailyBurn(routine, profile && profile.weightKg, profile);

    // Neutral, informational only: no band judgement, no thresholds, no nudge.
    // Movement advice comes from the hours-based sleep/sitting/movement insights below.
    if (burn && !assumedWeek) {
      out.push(insight({
        id: 'calorie-burn', domain: 'routine', tone: 'good',
        priority: 16,
        title: 'Your estimated daily energy use',
        detail: `Roughly ~${burn.toLocaleString()} kcal a day, based on your routine, age and ${bodySizeAssumed(profile) ? 'a typical body size (you have not added your height and weight)' : 'body size'}. This is an estimate, not a target.`,
        next: '',
        sources: ['routine.estimatedCalories', 'routine.activities', 'weightKg']
      }));
    }

    // ----- 2) Sleep / sitting / movement from activities -----
    if (hasActivities) {
      if (act.sleep > 0) {
        if (act.sleep < 6.5) {
          out.push(insight({
            id: 'sleep', domain: 'routine', tone: 'act', priority: 11,
            title: 'Sleep looks short',
            detail: `About ${act.sleep.toFixed(1)}h of sleep logged. Under ~7h is linked to hunger, glucose, and recovery issues for many adults.`,
            next: 'Protect a fixed wind-down and consistent wake time before adding harder workouts.',
            sources: ['routine.activities']
          }));
        } else if (act.sleep <= 9) {
          out.push(insight({
            id: 'sleep', domain: 'routine', tone: 'good', priority: 48,
            title: 'Sleep duration looks reasonable',
            detail: `${act.sleep.toFixed(1)}h logged — in a common adult target band.`,
            next: 'Keep the schedule steady, especially on weeknights.',
            sources: ['routine.activities']
          }));
        } else {
          out.push(insight({
            id: 'sleep-long', domain: 'routine', tone: 'watch', priority: 36,
            title: 'Sleep is on the long side',
            detail: `${act.sleep.toFixed(1)}h logged. Sometimes this is recovery; sometimes low mood or unrefreshing sleep.`,
            next: 'If daytime energy is still low, mention sleep quality to a clinician.',
            sources: ['routine.activities']
          }));
        }
      }

      const sit = act.desk + act.idle;
      if (sit >= 10) {
        out.push(insight({
          id: 'sitting', domain: 'routine', tone: 'watch', priority: 22,
          title: 'Sitting time is high',
          detail: `Desk + idle ≈ ${sit.toFixed(1)}h. Long sitting stacks with waist and glucose risk.`,
          next: 'Break up long blocks with 2–3 minute stands or short walks each hour.',
          sources: ['routine.activities']
        }));
      } else if (sit > 0) {
        out.push(insight({
          id: 'sitting-ok', domain: 'routine', tone: 'good', priority: 58,
          title: 'Sitting load looks manageable',
          detail: `Combined desk and idle time ~${sit.toFixed(1)}h.`,
          next: 'Keep movement snacks on heavy desk days.',
          sources: ['routine.activities']
        }));
      }

      const weeklyExtras = hasActivities
        ? (routine.activities || []).filter(sa => sa.freq && sa.freq !== 'daily')
        : [];
      const weeklyNames = weeklyExtras.map(sa => {
        const defs = (typeof window !== 'undefined' && window.ACTIVITIES) || [];
        const def = defs.find(a => a.id === sa.id);
        return def ? def.name : sa.id;
      });

      // Weekly activities: an approximate burn per week so the picture of the person's week is clear.
      // Indicative only; it is never added to the daily figure.
      const weeklyPriced = weeklyExtras.filter(sa => Number(sa.perWeek) > 0).map(sa => {
        const defs = (typeof window !== 'undefined' && window.ACTIVITIES) || [];
        const def = defs.find(a => a.id === sa.id);
        const b = typeof weeklyActivityBurn === 'function' ? weeklyActivityBurn(sa, profile, defs) : null;
        const mins = (Number(sa.hours) || 0) * 60 + (Number(sa.mins) || 0);
        const len = mins >= 60 ? (mins / 60) + ' h' : mins + ' min';
        return { text: (def ? def.name : sa.id) + ' ' + sa.perWeek + ' \u00d7 ' + len, week: b ? b.week : null };
      });
      if (weeklyPriced.length && weeklyPriced.every(w => w.week != null) && typeof approxKcal === 'function') {
        const total = weeklyPriced.reduce((t, w) => t + w.week, 0);
        out.push(insight({
          id: 'weekly-burn', domain: 'routine', tone: 'good', priority: 47,
          title: 'Your weekly activities',
          detail: `${weeklyPriced.map(w => w.text).join(', ')}: roughly ${approxKcal(total).toLocaleString()} kcal a week in all. A rough guide to how active your week is; it is not part of your daily energy figure.`,
          next: '',
          sources: ['routine.activities', 'weightKg']
        }));
      }

      const move = act.exercise + act.yoga;
      if (move < 0.3 && !weeklyExtras.length) {
        out.push(insight({
          id: 'exercise-gap', domain: 'routine', tone: 'watch', priority: 19,
          title: 'Little structured movement logged',
          detail: `Exercise + yoga ≈ ${move.toFixed(1)}h in your daily activities, and no weekly extras noted.`,
          next: 'Start with two short sessions you can repeat weekly; use your personalised movement list.',
          sources: ['routine.activities']
        }));
      } else if (weeklyExtras.length && move < 0.3) {
        out.push(insight({
          id: 'exercise-weekly', domain: 'routine', tone: 'good', priority: 46,
          title: 'Structured movement is on your weekly list',
          detail: `Noted: ${weeklyNames.join(', ')}. These are not folded into daily calorie burn; they still count as practice you already have.`,
          next: 'Keep those sessions consistent; add a little daily walking on non-training days.',
          sources: ['routine.activities']
        }));
      } else {
        out.push(insight({
          id: 'exercise-ok', domain: 'routine', tone: 'good', priority: 46,
          title: 'Some structured movement is in your day',
          detail: `Exercise + yoga ≈ ${move.toFixed(1)}h.`,
          next: 'Bias one session toward strength if most of your time is pure cardio or yoga.',
          sources: ['routine.activities']
        }));
      }
    }

    // ----- 3) Habits (steps / sun / dinner / post-meal walk only) -----
    if (habits.steps != null) {
      if (habits.steps < 5000) {
        out.push(insight({
          id: 'steps-low', domain: 'routine', tone: 'act', priority: 21,
          title: 'Step count is low',
          detail: `${Number(habits.steps).toLocaleString()} steps/day is well under common 7–8k+ targets.`,
          next: 'Anchor one daily walk (even 15 minutes after a meal).',
          sources: ['routine.habits.steps']
        }));
      } else if (habits.steps < 8000) {
        out.push(insight({
          id: 'steps-mid', domain: 'routine', tone: 'watch', priority: 34,
          title: 'Steps are moderate — room to rise',
          detail: `${Number(habits.steps).toLocaleString()} steps/day. Nudging toward 8,000+ helps waist and glucose control.`,
          next: 'Add a short post-meal loop on the days you already move least.',
          sources: ['routine.habits.steps']
        }));
      } else {
        out.push(insight({
          id: 'steps-ok', domain: 'routine', tone: 'good', priority: 52,
          title: 'Daily steps look solid',
          detail: `${Number(habits.steps).toLocaleString()} steps/day supports the Active / Moderate side of your energy picture.`,
          next: 'Keep a floor on rest days so the average does not collapse.',
          sources: ['routine.habits.steps']
        }));
      }
    }

    if (habits.sun != null) {
      if (habits.sun < 15) {
        out.push(insight({
          id: 'sun', domain: 'routine', tone: 'watch', priority: 38,
          title: 'Daylight exposure is limited',
          detail: `${habits.sun} minutes of sunlight noted; outdoor light helps circadian rhythm and mood.`,
          next: 'Aim for a brief morning or lunchtime outdoor break most days.',
          sources: ['routine.habits.sun']
        }));
      } else {
        out.push(insight({
          id: 'sun-ok', domain: 'routine', tone: 'good', priority: 62,
          title: 'You are getting some daily daylight',
          detail: `About ${habits.sun} minutes of sunlight exposure logged.`,
          next: 'Keep it earlier in the day when possible.',
          sources: ['routine.habits.sun']
        }));
      }
    }

    if (habits.dinner != null) {
      if (habits.dinner < 1.5) {
        out.push(insight({
          id: 'dinner-gap', domain: 'routine', tone: 'watch', priority: 33,
          title: 'Dinner is close to bedtime',
          detail: `${habits.dinner}h between dinner and sleep can worsen reflux and sleep depth for some people.`,
          next: 'Shift the last large meal earlier by 30–60 minutes when you can.',
          sources: ['routine.habits.dinner']
        }));
      } else {
        out.push(insight({
          id: 'dinner-ok', domain: 'routine', tone: 'good', priority: 64,
          title: 'Dinner-to-sleep gap looks reasonable',
          detail: `${habits.dinner}h buffer before sleep.`,
          next: 'Keep heavy/spicy meals earlier on training days too.',
          sources: ['routine.habits.dinner']
        }));
      }
    }

    if (habits.postMealWalk === true) {
      out.push(insight({
        id: 'post-meal-walk', domain: 'routine', tone: 'good', priority: 47,
        title: 'Post-meal walking is already a habit',
        detail: 'A short walk after the largest meal is one of the highest-ROI glucose habits.',
        next: 'Keep it — especially on higher-carb evenings.',
        sources: ['routine.habits.postMealWalk']
      }));
    } else if (habits.postMealWalk === false) {
      out.push(insight({
        id: 'post-meal-walk-no', domain: 'routine', tone: 'watch', priority: 23,
        title: 'No regular post-meal walk yet',
        detail: 'Adding 10+ minutes after your largest meal improves post-meal glucose and digestion for many people.',
        next: 'Attach it to one meal you never skip.',
        sources: ['routine.habits.postMealWalk']
      }));
    }

    // ----- Casual nudge for silently-skipped fields -----
    if (hasActivities) {
      const missing = [];
      if (act.sleep === 0)                   missing.push('sleep');
      if (act.desk === 0 && act.idle === 0)  missing.push('sitting time');
      if (habits.steps == null)              missing.push('daily steps');
      if (habits.sun == null)                missing.push('sunlight');
      if (habits.dinner == null)             missing.push('meal timing');

      if (missing.length >= 2) {
        const examples = missing.slice(0, 2).join(' and ');
        out.push(insight({
          id: 'routine-partial', domain: 'routine', tone: 'watch', priority: 70,
          title: 'A few routine fields look empty',
          detail: `Looks like ${examples} weren't filled in — adding those would round out the picture a bit more.`,
          next: 'Head back to the Routine step to fill in the gaps.',
          sources: ['routine']
        }));
      }
    }

    return out;
  }

  function insightsMovement(routine, exercises) {
    const out = [];
    const list = (routine && routine.recommendedExercises)
      || (exercises && exercises.topExercises) || [];
    if (!list.length) return out;

    const answers = (exercises && exercises.answers) || {};
    const n = list.length;

    // Bucket each exercise by its answer state
    const practicingYes  = [];  // answered Yes  → good (sustain)
    const practicingNo   = [];  // answered No   → watch
    const unanswered     = [];  // no answer at all

    list.forEach(ex => {
      const name = ex.exercise || ex;
      const ans  = answers[name];
      if (!ans)                      unanswered.push(ex);
      else if (ans.practicing)       practicingYes.push(ex);
      else                           practicingNo.push(ex);
    });

    const yesCount  = practicingYes.length;
    const noCount   = practicingNo.length;
    const skipCount = unanswered.length;

    // ----- 1) Summary card (always present) -----
    const names        = list.map(ex => ex.exercise || ex);
    const yesNames     = practicingYes.map(ex => ex.exercise || ex);
    const noNames      = practicingNo.map(ex => ex.exercise || ex);

    if (yesCount === 0 && skipCount === n) {
      // Nobody answered anything — generic plan card
      out.push(insight({
        id: 'move-plan', domain: 'movement', tone: 'watch', priority: 29,
        title: 'You have a personalised movement list — not started yet',
        detail: `${n} recommended exercise${n > 1 ? 's' : ''} matched to symptoms and routine, none marked as practicing: ${names.slice(0, 6).join(', ')}${names.length > 6 ? '…' : ''}.`,
        next: 'Pick one or two low-equipment moves and schedule them on fixed days.',
        sources: ['routine.recommendedExercises', 'exercises']
      }));
    } else if (yesCount === n) {
      out.push(insight({
        id: 'move-all', domain: 'movement', tone: 'good', priority: 36,
        title: 'You are practicing your full recommended set',
        detail: `All ${n} listed movements marked as in use: ${names.slice(0, 6).join(', ')}${names.length > 6 ? '…' : ''}.`,
        next: 'Stay consistent; progress range or control before adding intensity.',
        sources: ['routine.recommendedExercises']
      }));
    } else {
      out.push(insight({
        id: 'move-partial', domain: 'movement', tone: yesCount > 0 ? 'good' : 'watch', priority: 41,
        title: yesCount > 0
          ? `You are already practicing ${yesCount} of ${n} recommended moves`
          : 'None of your recommended exercises are marked as in practice',
        detail: yesCount > 0
          ? `Practicing: ${yesNames.join(', ')}.${noNames.length ? ` Not yet: ${noNames.slice(0, 5).join(', ')}${noNames.length > 5 ? '…' : ''}.` : ''}`
          : `${n} exercises recommended; mark which you are doing to personalise insights.`,
        next: yesCount > 0
          ? 'Add one more from the list once the current ones feel automatic.'
          : 'Pick one or two and mark them as practicing on the Exercises page.',
        sources: ['routine.recommendedExercises', 'exercises.answers']
      }));
    }

    // ----- 2) Per-exercise granular insights (capped at 3 each) -----

    // Good (sustain) — each exercise marked Yes
    practicingYes.slice(0, 3).forEach(ex => {
      const name = ex.exercise || ex;
      const freq = (answers[name] && answers[name].frequency) || null;
      out.push(insight({
        id: 'ex-ok-' + name.replace(/\W+/g, '-').toLowerCase(),
        domain: 'movement', tone: 'good', priority: 44,
        title: `${name} is part of your routine`,
        detail: freq
          ? `Marked as currently practicing at ${freq}.`
          : 'Marked as currently practicing.',
        next: 'Maintain consistency; note if intensity, form, or duration needs a tweak.',
        sources: ['exercises.answers']
      }));
    });

    // Watch — each exercise explicitly marked No
    practicingNo.slice(0, 3).forEach(ex => {
      const name = ex.exercise || ex;
      const bySymptom = ex.bySymptom;
      out.push(insight({
        id: 'ex-no-' + name.replace(/\W+/g, '-').toLowerCase(),
        domain: 'movement', tone: 'watch', priority: 30,
        title: `${name} not yet in practice`,
        detail: bySymptom
          ? `Recommended based on your symptoms and profile — not yet started.`
          : `Part of your personalised movement baseline — not yet started.`,
        next: `Try ${name} once a week first; add frequency once it feels manageable.`,
        sources: ['exercises.answers']
      }));
    });

    // ----- 3) Nudge if too many exercises were left unanswered -----
    // Only fire when the user *has* started answering but left more than half blank.
    // When nobody answered at all, move-plan already covers the "not started" message.
    const answerThreshold = Math.ceil(n / 2);
    const answeredCount   = yesCount + noCount;
    if (n > 0 && answeredCount > 0 && answeredCount < answerThreshold) {
      out.push(insight({
        id: 'move-intake-nudge', domain: 'movement', tone: 'watch', priority: 68,
        title: 'Exercise practicing answers not filled in',
        detail: `${skipCount} of your ${n} recommended exercises have no "Currently practicing?" answer — those would show up under Act and Sustain here.`,
        next: 'Head back to Exercises and mark Yes or No for each recommended move.',
        sources: ['exercises.answers', 'exercises.topExercises']
      }));
    }

    return out;
  }

  function insightsDiet(diet, routine, profile) {
    const out = [];
    profile = profile || {};
    // Dietary & cuisine preference now live on the Profile step, so they're
    // always known even if the user hasn't been through the Diet step yet.
    // Fall back to the profile value so we don't wrongly claim "not
    // completed" for the one part that's actually already captured.
    const effDiet = Object.assign({}, diet, {
      type: (diet && diet.type) || profile.dietType || null,
      cuisine: (diet && diet.cuisine) || profile.cuisine || null
    });
    diet = effDiet;
    // The deeper nutrient/calorie analysis genuinely does require the Diet
    // step (it needs the food-quality matrix + intake answers), so gate on
    // `target` (only set once that step is completed) rather than on
    // `type`, which is now available from Profile alone.
    if (!diet.target) {
      out.push(insight({
        id: 'diet-none', domain: 'diet', tone: 'watch', priority: 43,
        title: 'Diet preferences not completed',
        detail: diet.type
          ? `Preference on file: ${esc(diet.type)}${diet.cuisine ? ' · ' + esc(diet.cuisine) : ''}. Calorie target, macros, and nutrient priorities become available once the Diet step is completed.`
          : 'Calorie target, macros, and nutrient priorities become available once the Diet step is completed.',
        next: 'Visit Diet for energy and nutrient insights.',
        sources: ['diet', 'profile.dietType', 'profile.cuisine']
      }));
      return out;
    }

    const target = diet.target || {};
    const burn = routine && routine.estimatedCalories != null
      ? Number(routine.estimatedCalories)
      : null;
    const targetCal = target.cal != null ? parseInt(target.cal, 10) : null;

    // 1) Calorie target (lead)
    if (targetCal) {
      let detail = `Suggested intake about ${targetCal.toLocaleString()} kcal/day`;
      if (target.note) detail += ` — ${target.note}`;
      if (burn) {
        const diff = targetCal - burn;
        if (Math.abs(diff) <= 200) detail += `. Aligns with estimated burn (~${burn.toLocaleString()} kcal).`;
        else if (diff < 0) detail += `. About ${Math.abs(diff).toLocaleString()} kcal under estimated burn (~${burn.toLocaleString()}).`;
        else detail += `. About ${diff.toLocaleString()} kcal above estimated burn (~${burn.toLocaleString()}).`;
      }
      out.push(insight({
        id: 'cal-target', domain: 'diet', tone: 'watch', priority: 8,
        title: 'Calorie guide for your profile',
        detail,
        next: 'Treat this as a guide; adjust with hunger, energy, and clinician advice if you are on a medical diet.',
        sources: ['diet.target.cal', 'routine.estimatedCalories']
      }));
    }


    // 2) Top micro / nutrient priorities
    const priorities = diet.priorities || [];
    if (priorities.length) {
      const top = priorities.slice(0, 3);
      const names = top.map(p => p.nutrient);
      const limits = top.filter(p => p.direction === 'limit').map(p => p.nutrient);
      out.push(insight({
        id: 'nutrient-top', domain: 'diet', tone: 'act', priority: 7,
        title: 'Nutrient adjustments to prioritise',
        detail: `Highest ranked: ${names.join(', ')}.` +
          (limits.length ? ` Actively limit: ${limits.join(', ')}.` : '') +
          ` Ranking used symptoms, risk profile, and food-quality gaps.`,
        next: `For two weeks, focus mainly on ${names[0]} before spreading attention.`,
        sources: ['diet.priorities']
      }));
    }

    // 3) Harmful food quality only (problems)
    const freq = diet.frequency || {};
    if (['Daily', '3-5x/Wk', 'Most days'].includes(freq.sugary_drinks)) {
      out.push(insight({
        id: 'fq-sugary', domain: 'diet', tone: 'act', priority: 11,
        title: 'Sugary drinks are frequent',
        detail: `You have these ${freq.sugary_drinks === 'Most days' ? 'most days' : 'often'}. Fast lever for waist, triglycerides, and energy crashes.`,
        next: 'Replace the most frequent sugary drink with water, soda water, or unsweetened tea.',
        sources: ['diet.frequency.sugary_drinks']
      }));
    }
    if (['Daily', '3-5x/Wk', 'Most days'].includes(freq.fried_ultraprocessed)) {
      out.push(insight({
        id: 'fq-upf', domain: 'diet', tone: 'act', priority: 11,
        title: 'Fried / ultra-processed foods are frequent',
        detail: `You have these ${freq.fried_ultraprocessed === 'Most days' ? 'most days' : 'often'}.`,
        next: 'Swap one default fried or packaged item per day for a home-cooked option.',
        sources: ['diet.frequency.fried_ultraprocessed']
      }));
    }
    ['fruits', 'leafy_greens', 'legumes', 'nuts_seeds'].forEach(id => {
      const labels = {
        fruits: 'Fruits', leafy_greens: 'Leafy greens',
        legumes: 'Legumes', nuts_seeds: 'Nuts & seeds'
      };
      const f = freq[id];
      if (f === 'Rarely' || f === '1-2x/Wk' || f === 'Sometimes') {
        out.push(insight({
          id: 'fq-low-' + id, domain: 'diet', tone: f === 'Rarely' ? 'act' : 'watch', priority: 18,
          title: `${labels[id]} intake is infrequent`,
          detail: f === 'Sometimes' ? 'Not something you have most days.' : `Marked “${f}”.`,
          next: `Raise ${labels[id].toLowerCase()} toward several times per week with foods you already like.`,
          sources: ['diet.frequency.' + id]
        }));
      }
    });

    // 4) Thin sustains (max ~3)
    const sustains = [];
    if (freq.sugary_drinks === 'Rarely' && freq.fried_ultraprocessed === 'Rarely') {
      sustains.push(insight({
        id: 'fq-protect', domain: 'diet', tone: 'good', priority: 50,
        title: 'Sugary drinks and ultra-processed foods are rare',
        detail: 'Protective pattern for metabolic and calorie control.',
        next: 'Keep this boundary on busy days.',
        sources: ['diet.frequency']
      }));
    }
    const protectiveOk = ['fruits', 'leafy_greens', 'legumes', 'nuts_seeds'].filter(id =>
      freq[id] === 'Daily' || freq[id] === '3-5x/Wk'
    );
    if (protectiveOk.length >= 3) {
      sustains.push(insight({
        id: 'fq-protective-ok', domain: 'diet', tone: 'good', priority: 52,
        title: 'Core protective foods appear regularly',
        detail: 'Fruits, greens, legumes, and/or nuts are in a solid weekly rhythm.',
        next: 'Keep variety so the habit stays easy.',
        sources: ['diet.frequency']
      }));
    }

    sustains.slice(0, 3).forEach(s => out.push(s));

    // ----- Casual nudge for skipped food frequency fields -----
    const FQ_LABELS = {
      sugary_drinks: 'sugary drinks', fried_ultraprocessed: 'fried / processed foods',
      fruits: 'fruit intake', leafy_greens: 'leafy greens', legumes: 'legumes', nuts_seeds: 'nuts & seeds'
    };
    const missingFq = Object.keys(FQ_LABELS).filter(k => freq[k] == null);
    if (missingFq.length >= 2) {
      const examples = missingFq.slice(0, 2).map(k => FQ_LABELS[k]).join(' and ');
      out.push(insight({
        id: 'diet-partial', domain: 'diet', tone: 'watch', priority: 70,
        title: 'A couple of food frequency fields look empty',
        detail: `Looks like ${examples} weren't filled in — those would sharpen the diet picture a bit.`,
        next: 'Head back to the Diet step to fill in the gaps.',
        sources: ['diet.frequency']
      }));
    }

    // 5) Nutrient intake self-assessment (yes / partial / no per nutrient on the Diet page)
    //    "optimize" nutrients: yes → sustain, partial → watch, no → act
    //    "limit"    nutrients: yes → sustain (keeping it in check), no → act (not limiting it)
    const intake = diet.intake || {};
    const rankedPriorities = diet.priorities || [];

    const intakeGap     = [];  // meeting = 'no'      → act
    const intakePartial = [];  // meeting = 'partial'  → watch  (optimize only)
    const intakeMet     = [];  // meeting = 'yes'      → good (sustain)

    rankedPriorities.forEach(p => {
      const ans = (intake[p.nutrient] || {}).meeting;
      if (!ans) return;
      const isLimit = p.direction === 'limit';
      if (ans === 'yes')                       intakeMet.push({ ...p, isLimit });
      else if (ans === 'partial' && !isLimit)  intakePartial.push({ ...p, isLimit });
      else if (ans === 'no')                   intakeGap.push({ ...p, isLimit });
    });

    // Act — not meeting (capped at top 3 by existing priority rank)
    intakeGap.slice(0, 3).forEach(p => {
      out.push(insight({
        id: 'intake-gap-' + p.nutrient.replace(/\W+/g, '-').toLowerCase(),
        domain: 'diet', tone: 'act', priority: 13,
        title: p.isLimit
          ? `${p.nutrient} intake needs to come down`
          : `${p.nutrient} intake is below target`,
        detail: p.isLimit
          ? `You reported not keeping ${p.nutrient} limited — it is flagged as a priority to reduce for your profile.`
          : `You reported not meeting your ${p.nutrient} target — it is ranked as a priority nutrient for your profile.`,
        next: p.isLimit
          ? 'Cut back on the most frequent sources first; check the Diet page for what to reduce.'
          : `Add ${p.nutrient}-rich foods daily; use the examples on the Diet page as a guide.`,
        sources: ['diet.intake', 'diet.priorities']
      }));
    });

    // Watch — partially meeting (capped at top 3)
    intakePartial.slice(0, 3).forEach(p => {
      out.push(insight({
        id: 'intake-partial-' + p.nutrient.replace(/\W+/g, '-').toLowerCase(),
        domain: 'diet', tone: 'watch', priority: 20,
        title: `${p.nutrient} intake is only partially met`,
        detail: `You reported partially meeting your ${p.nutrient} target — ranked as a priority nutrient for your profile.`,
        next: `Aim for a consistent daily source of ${p.nutrient}; variety helps more than quantity alone.`,
        sources: ['diet.intake', 'diet.priorities']
      }));
    });

    // Good (sustain) — meeting target or keeping limit (capped at top 3)
    intakeMet.slice(0, 3).forEach(p => {
      out.push(insight({
        id: 'intake-ok-' + p.nutrient.replace(/\W+/g, '-').toLowerCase(),
        domain: 'diet', tone: 'good', priority: 53,
        title: p.isLimit
          ? `${p.nutrient} is being kept in check`
          : `${p.nutrient} intake looks on track`,
        detail: p.isLimit
          ? `You reported keeping ${p.nutrient} limited — a protective habit for your profile.`
          : `You reported meeting your ${p.nutrient} target — solid for your profile.`,
        next: 'Keep it consistent; vary your sources to avoid palate fatigue.',
        sources: ['diet.intake', 'diet.priorities']
      }));
    });

    // Nudge when the user has a prioritised nutrient list but hasn't answered
    // enough intake questions. Fire for both "none answered" and "partially answered".
    const answeredCount = intakeGap.length + intakePartial.length + intakeMet.length;
    const threshold = Math.ceil(rankedPriorities.length / 2);
    if (rankedPriorities.length > 0 && answeredCount < threshold) {
      const unanswered = rankedPriorities.length - answeredCount;
      const noneAnswered = answeredCount === 0;
      out.push(insight({
        id: 'diet-intake-nudge', domain: 'diet', tone: 'watch', priority: 68,
        title: noneAnswered
          ? 'You have a prioritised nutrient list — intake not marked yet'
          : 'Nutrient intake answers only partially filled in',
        detail: noneAnswered
          ? `${rankedPriorities.length} nutrients ranked for your profile, but none have been marked for whether you are meeting the target — this drives what shows up under Act and Sustain.`
          : `${unanswered} of your ${rankedPriorities.length} priority nutrients still have no intake answer.`,
        next: 'Head back to the Diet step and answer "Are you meeting this?" for each nutrient.',
        sources: ['diet.intake', 'diet.priorities']
      }));
    }

    return out;
  }

  /* ============================================================
     Public API
     ============================================================ */

  function buildInsights(state) {
    state = state || {};
    const profile = state.profile || {};
    const list = []
      .concat(insightsBody(profile))
      .concat(insightsVitals(state.vitals, profile))
      .concat(insightsSymptoms(profile))
      .concat(insightsDiagnostics(state.diagnostics))
      .concat(insightsRoutine(state.routine, profile))
      .concat(insightsMovement(state.routine, state.exercises))
      .concat(insightsDiet(state.diet, state.routine, profile));

    // Cross-domain dedup: suppress 'routine-partial' when 'move-plan' is already present.
    // Both nudge the user to go back and fill things in; showing them back-to-back in the
    // same Watch block feels repetitive. move-plan is more specific so it wins.
    const hasMovePlan = list.some(i => i.id === 'move-plan');
    const filtered = hasMovePlan ? list.filter(i => i.id !== 'routine-partial') : list;

    const toneOrder = { act: 0, watch: 1, good: 2 };
    filtered.sort((a, b) => {
      const t = toneOrder[a.tone] - toneOrder[b.tone];
      if (t !== 0) return t;
      return (a.priority || 50) - (b.priority || 50);
    });
    return filtered;
  }

  function groupInsights(insights) {
    return {
      act: insights.filter(i => i.tone === 'act'),
      watch: insights.filter(i => i.tone === 'watch'),
      good: insights.filter(i => i.tone === 'good')
    };
  }

  /* ============================================================
     Human-facing prose summaries (Executive Summary + per-section)
     Same tagged/prioritised insight data as above, composed into
     plain, descriptive sentences -- "review this", not "do this".
     The full Act/Watch/Sustain detail stays intact underneath (in the
     collapsible section cards, and in the AI prompt / doctor brief) --
     this is a softer, human-facing lens on the same data, never a
     second source of truth.
     ============================================================ */

  const SHORT_LABEL = {
    bmi: 'BMI', whtr: 'waist-to-height ratio', smoking: 'smoking status',
    alcohol: 'alcohol habits', 'fam-metabolic': 'family history', 'fam-cardio': 'family history',
    pcos: 'PCOS status', repro: 'reproductive status', 'age-40': 'age-related screening',
    'sugar-high': 'fasting sugar', 'sugar-mid': 'fasting sugar', 'sugar-ok': 'fasting sugar', 'sugar-unknown': 'fasting sugar',
    'hr-high': 'resting heart rate', 'hr-low': 'resting heart rate', 'hr-ok': 'resting heart rate', 'hr-unknown': 'resting heart rate',
    sleep: 'sleep', 'sleep-long': 'sleep', sitting: 'sitting time', 'sitting-ok': 'sitting time',
    'exercise-gap': 'exercise', 'exercise-weekly': 'exercise', 'weekly-burn': 'exercise', 'exercise-ok': 'exercise',
    'steps-low': 'daily steps', 'steps-mid': 'daily steps', 'steps-ok': 'daily steps',
    sun: 'daylight exposure', 'sun-ok': 'daylight exposure',
    'dinner-gap': 'meal timing', 'dinner-ok': 'meal timing',
    'post-meal-walk': 'post-meal walks', 'post-meal-walk-no': 'post-meal walks',
    'calorie-burn': 'calorie burn', 'move-plan': 'movement plan', 'move-partial': 'movement plan', 'move-all': 'movement plan',
    'cal-target': 'calorie target', 'nutrient-top': 'nutrient priorities',
    'fq-sugary': 'added sugar intake', 'fq-upf': 'processed food intake',
    'fq-low-fruits': 'fruit intake', 'fq-low-leafy_greens': 'leafy greens intake',
    'fq-low-legumes': 'legume intake', 'fq-low-nuts_seeds': 'nuts & seeds intake',
    'fq-protect': 'protective foods', 'fq-protective-ok': 'protective foods',
    'routine-partial': 'a few routine gaps', 'diet-partial': 'a few diet gaps'
  };

  function shortLabel(i) {
    // Drop qualifiers like " · India" so labels read as plain phrases.
    return SHORT_LABEL[i.id] || (i.title || '').replace(/\s*[\u00b7\u2022]\s*[^\u00b7\u2022]*$/, '').toLowerCase();
  }

  function joinNatural(items) {
    const list = [...new Set(items)].filter(Boolean);
    if (!list.length) return '';
    if (list.length === 1) return list[0];
    if (list.length === 2) return list.join(' and ');
    return list.slice(0, -1).join(', ') + ', and ' + list[list.length - 1];
  }

  /** One prose sentence describing a domain's tone mix -- status, not instruction. */
  function domainStatusSentence(items, opener, allGoodPhrase, mixedPhrase, max) {
    if (!items || !items.length) return '';
    const good = items.filter(i => i.tone === 'good');
    const notGood = items.filter(i => i.tone !== 'good');
    if (!notGood.length) {
      const names = joinNatural(good.slice(0, max || 3).map(shortLabel));
      return names ? `${opener} ${allGoodPhrase} ${names}.` : '';
    }
    const names = joinNatural(notGood.slice(0, max || 3).map(shortLabel));
    return names ? `${opener} ${mixedPhrase} ${names}.` : '';
  }

  /**
   * Plain-language digest for the top of Summary. Descriptive, not
   * imperative -- states what's true and lets the person decide what to
   * do with it. Expands exactly one test (the system's own top-ranked
   * pick, using the same ranking already shown in Diagnostics) so the
   * app is narrating a judgment the person can already see, not making
   * a second, hidden one just for this paragraph.
   */
  function buildExecutiveSummary(state, insights) {
    state = state || {};
    const profile = state.profile || {};
    const byDomain = d => insights.filter(i => i.domain === d);
    const body = byDomain('body').concat(byDomain('lifestyle'));
    const routine = byDomain('routine').concat(byDomain('movement'));
    const diet = byDomain('diet');

    const parts = [];

    // 1. Basics
    const basics = domainStatusSentence(
      body, 'Your basics look', 'solid —', 'mostly steady, with a few things to note:'
    );
    if (basics) parts.push(basics);

    // 2. Worth reviewing -- symptoms + one expanded test (the system's own top pick)
    const symptoms = profile.symptoms || [];
    const topTests = (state.diagnostics && state.diagnostics.topTests) || [];
    if (symptoms.length) {
      const symNames = joinNatural(symptoms.slice(0, 3).map(s => String(s).toLowerCase()));
      if (topTests.length) {
        const top = topTests[0];
        const DIAG = (typeof window !== 'undefined' && window.DIAG) || [];
        const entry = DIAG.find(d => d.test === top.test);
        let sentence = `Worth reviewing: ${symNames} connect${symptoms.length === 1 ? 's' : ''} to a few tests that could add useful context — not because anything here is flagged as urgent, just information worth having on hand.`;
        if (entry && entry.extended_info) {
          sentence += ` One example is the ${top.test}. ${entry.extended_info}`;
        }
        parts.push(sentence);
      } else {
        parts.push(`Worth reviewing: ${symNames} ${symptoms.length === 1 ? 'is' : 'are'} logged as context — revisit Diagnostics for a matched test list.`);
      }
    } else if (topTests.length) {
      parts.push('No symptoms logged, so the test list below reflects your risk-profile baseline rather than anything specific.');
    }

    // 3. Routine + diet status -- reuse the already-written "step not
    // completed" detail directly rather than templating its title, same
    // as summarizeSection does, so it doesn't turn into a broken sentence.
    const routineSentence = (routine.length === 1 && /-none$/.test(routine[0].id))
      ? routine[0].detail
      : domainStatusSentence(routine, 'Your routine', 'looks steady across', 'has room to improve on');
    const dietSentence = (diet.length === 1 && /-none$/.test(diet[0].id))
      ? diet[0].detail
      : domainStatusSentence(diet, 'Your diet', 'looks well-aligned on', 'has a few gaps in');
    const combined = [routineSentence, dietSentence].filter(Boolean).join(' ');
    if (combined) parts.push(combined);

    // 4. Closing
    parts.push('The full picture — tests, routine, and diet — is below to look through on your own, or bring into a conversation with a doctor or AI.');

    return parts.join(' ');
  }

  /** Short prose line for a Routine/Diet section header -- status, not a to-do count. */
  function summarizeSection(items) {
    if (!items || !items.length) return '';
    if (items.length === 1 && /-none$/.test(items[0].id)) return items[0].detail;
    const notGood = items.filter(i => i.tone !== 'good');
    if (!notGood.length) {
      return `Looks steady — ${joinNatural(items.slice(0, 3).map(shortLabel))} all check out.`;
    }
    return `Worth a look: ${joinNatural(notGood.slice(0, 3).map(shortLabel))}.`;
  }

  /**
   * Diagnostics section header line, deliberately NOT tone/count-based --
   * "how many tests are open" is exactly the framing this whole layer
   * exists to avoid. Always reads as an invitation to review, regardless
   * of how many tests are on the list.
   */
  function summarizeDiagnosticsSection(items) {
    if (!items || !items.length) return '';
    if (items.length === 1 && /-none$/.test(items[0].id)) return items[0].detail;
    return "Review below for tests that could be useful context, based on what you've told us — nothing here is a must-do list.";
  }

  /**
   * "About You" section header line -- combines the merged Profile +
   * Symptoms card's two domain pairs (body/lifestyle, symptoms/vitals)
   * into one short preview line, same status-sentence pattern as the
   * Executive Summary uses, plus the symptom pattern reused verbatim
   * from its own already-well-toned detail text.
   */
  function summarizeAboutYou(items) {
    if (!items || !items.length) return '';
    const body = items.filter(i => i.domain === 'body' || i.domain === 'lifestyle');
    const symptomsVitals = items.filter(i => i.domain === 'symptoms' || i.domain === 'vitals');

    const parts = [];
    const basics = domainStatusSentence(
      body, 'Your basics look', 'solid —', 'mostly steady, with a few things to note:'
    );
    if (basics) parts.push(basics);

    const symptomInsight = symptomsVitals.find(i => i.id === 'symptoms-pattern' || i.id === 'symptoms-none');
    if (symptomInsight) parts.push(symptomInsight.detail);

    return parts.join(' ');
  }

  /**
   * Role-scoped section of the AI prompt. Shared context (age, sex, diet
   * preference, symptoms) lives once at the top of the full prompt, not
   * repeated per role -- each section here carries only its own findings.
   */
  function buildRoleSection(role, insights) {
    const items = insights.filter(i => role.domains.includes(i.domain));
    if (!items.length) return null;

    const b = groupInsights(items);
    const lines = [];
    lines.push('────────────────────────────────────');
    lines.push(role.label.toUpperCase());
    lines.push(role.preamble);
    lines.push('');

    function bucket(title, arr) {
      if (!arr.length) return;
      lines.push(title);
      arr.forEach(i => {
        lines.push(`- ${i.title}: ${i.detail}`);
        if (i.next) lines.push(`  → Suggested next step: ${i.next}`);
      });
      lines.push('');
    }
    bucket('ACT ON NEXT', b.act);
    bucket('WATCH', b.watch);
    bucket('STRENGTHS TO PROTECT', b.good.slice(0, 6));

    lines.push('Please help me with:');
    role.asks.forEach((a, idx) => lines.push(`${idx + 1}. ${a}`));

    return { key: role.key, label: role.label, text: lines.join('\n') };
  }

  const AI_PROMPT_ROLES = [
    {
      key: 'lab',
      label: 'For a lab / diagnostics review',
      domains: ['diagnostics', 'vitals', 'body', 'lifestyle'],
      preamble: 'Acting as a knowledgeable lab-results reviewer — not a replacement for my doctor — help me understand the following, using my risk profile as context:',
      asks: [
        'Which of these matter most to bring up at my next visit',
        'What each flagged test or marker might indicate, in plain language',
        "What's likely fine to leave for routine screening"
      ]
    },
    {
      key: 'physio',
      label: 'For a movement / physio review',
      domains: ['routine', 'movement'],
      preamble: 'Acting as a knowledgeable exercise and movement coach — not a replacement for my doctor or a physiotherapist — help me understand the following:',
      asks: [
        'The 1–2 highest-leverage changes to make first',
        'Whether anything here suggests I should ease in carefully',
        "What's already working and worth protecting"
      ]
    },
    {
      key: 'diet',
      label: 'For a dietician review',
      domains: ['diet'],
      preamble: 'Acting as a knowledgeable nutrition reviewer — not a replacement for a registered dietitian — help me understand the following:',
      asks: [
        'Practical swaps that fit how I already eat',
        'Whether my calorie and macro targets make sense',
        'Any nutrient gaps worth prioritising first'
      ]
    }
  ];

  /**
   * Insight-first AI prompt, split into three role-scoped sections (lab,
   * physio, dietician) sharing one context header instead of repeating
   * it three times. Returns { full, sections } -- callers that want the
   * whole thing use `.full`; callers that want a single role's text (a
   * "copy just this section" affordance) use `.sections[i].text`.
   */
  function buildInsightAIPrompt(state, insights) {
    insights = insights || buildInsights(state);
    const p = (state && state.profile) || {};
    const diet = Object.assign({}, state && state.diet, {
      type: (state && state.diet && state.diet.type) || p.dietType || null,
      cuisine: (state && state.diet && state.diet.cuisine) || p.cuisine || null
    });
    const symptoms = p.symptoms || [];

    const header = [];
    header.push(KYH_BRAND_BLURB);
    header.push('');
    header.push('Please prioritise a practical 30-day plan and what to discuss with a clinician.');
    header.push('');
    header.push(`Context: ${p.sex || '—'}, age ${p.age || '—'}. Diet preference: ${diet.type || '—'}${diet.cuisine ? ' (' + diet.cuisine + ')' : ''}.`);
    header.push(symptoms.length ? `Symptoms logged: ${symptoms.join(', ')}.` : 'No symptoms logged.');

    const sections = AI_PROMPT_ROLES
      .map(role => buildRoleSection(role, insights))
      .filter(Boolean);

    const headerText = header.join('\n');
    const sectionsWithContext = sections.map(s => ({
      key: s.key,
      label: s.label,
      text: s.text,
      // Standalone, copy-ready prompt for just this one role -- still
      // carries the shared context, so it's useful on its own.
      withContext: [headerText, '', s.text].join('\n')
    }));

    const full = [headerText, '', sections.map(s => s.text).join('\n\n')].join('\n');

    return { full, header: headerText, sections: sectionsWithContext };
  }

  /** Doctor brief bullets from act + watch only. */
  function buildInsightDoctorPrep(insights) {
    insights = insights || [];
    const items = [];
    groupInsights(insights).act.concat(groupInsights(insights).watch).forEach(i => {
      items.push(`${i.title} — ${i.next || i.detail}`);
    });
    if (!items.length) {
      items.push('Bring your symptom list and any recent lab reports.');
      items.push('Ask which screening tests fit your age and risk profile.');
    }
    return items.slice(0, 12);
  }

  global.KYHInsights = {
    buildInsights,
    groupInsights,
    buildInsightAIPrompt,
    buildInsightDoctorPrep,
    buildExecutiveSummary,
    summarizeSection,
    summarizeDiagnosticsSection,
    summarizeAboutYou,
    estimateDailyBurn,
    activityBandFromBurn,
    MET
  };

  // Convenience globals for page scripts
  global.buildInsights = buildInsights;
  global.groupInsights = groupInsights;
  global.buildInsightAIPrompt = buildInsightAIPrompt;
  global.buildInsightDoctorPrep = buildInsightDoctorPrep;
  global.buildExecutiveSummary = buildExecutiveSummary;
  global.summarizeSection = summarizeSection;
  global.summarizeDiagnosticsSection = summarizeDiagnosticsSection;
  global.summarizeAboutYou = summarizeAboutYou;

})(typeof window !== 'undefined' ? window : globalThis);
```

---

## File: `shared\movement-plan.js`

```js
/* Movement plan: the ranked exercise shortlist, mounted inside the Routine page.
   mountMovementPlan(root, state, onNext) draws into `root`; onNext(exercises) is called with the
   answers when the person continues. Needs shared/data.exercises.js and shared/utils.js. */
(function () {
window.mountMovementPlan = function (root, state, onNext) {
const profile = state.profile;
const main = root;

const FREQ_OPTIONS = [
  'Daily',
  '3–5× / week',
  '1–2× / week',
  'Occasionally',
  'Not yet'
];

/* ---- symptom → exercises index (single source of truth) ---- */
const SYMPTOM_TO_EXERCISES = {};
(window.EXERCISES || []).forEach(ex => {
  (ex.symptoms || []).forEach(s => {
    (SYMPTOM_TO_EXERCISES[s] = SYMPTOM_TO_EXERCISES[s] || []).push(ex.exercise);
  });
});

function isContraindicated(ex, userSymptoms) {
  if (!ex.contraindications || !ex.contraindications.length) return false;
  const flags = userSymptoms.concat(window.derivedFlags(profile));   // derived flags such as Senior Citizen
  return ex.contraindications.some(c => flags.includes(c));
}

function assignGroup(ex) {
  const p = (ex.profile || '').trim();
  const order = profile.sex !== 'Female'
    ? GROUP_ORDER.filter(g => g !== 'Female Specific')
    : GROUP_ORDER;
  return order.find(g => p === g || p.includes(g.split(' ')[0])) || 'Low Risk';
}

/* ---- baseline (category-driven) selection ---- */
function selectBaseline(matches, limit, exclude) {
  const groups = {};
  matches.forEach(ex => {
    if (exclude.has(ex.exercise)) return;
    const g = assignGroup(ex);
    (groups[g] = groups[g] || []).push(ex);
  });
  Object.keys(groups).forEach(g =>
    groups[g].sort((a, b) => a.exercise.localeCompare(b.exercise))
  );

  const present = [
    ...GROUP_ORDER.filter(g => groups[g] && groups[g].length),
    ...Object.keys(groups).filter(g => !GROUP_ORDER.includes(g))
  ];

  const out = [];
  let idx = 0;
  while (out.length < limit && present.some(g => groups[g] && groups[g].length)) {
    const g = present[idx % present.length];
    if (groups[g] && groups[g].length) {
      const item = groups[g].shift();
      out.push(Object.assign({
        group: g,
        viaSymptoms: [],
        bySymptom: false
      }, item));
    }
    idx++;
  }
  return out;
}

/* ---- symptom-driven selection (highest priority) ---- */
function selectFromSymptoms(matches, selectedSymptomsArr) {
  const byName = {};
  matches.forEach(ex => { byName[ex.exercise] = ex; });

  const out = [];
  const seen = new Set();

  selectedSymptomsArr.forEach(sym => {
    (SYMPTOM_TO_EXERCISES[sym] || []).forEach(name => {
      const ex = byName[name];
      if (!ex) return;                       // filtered out already
      if (seen.has(name)) {
        const existing = out.find(t => t.exercise === name);
        if (existing && !existing.viaSymptoms.includes(sym)) {
          existing.viaSymptoms.push(sym);
        }
        return;
      }
      seen.add(name);
      out.push(Object.assign({
        group: assignGroup(ex),
        viaSymptoms: [sym],
        bySymptom: true
      }, ex));
    });
  });
  return out;
}

function buildRecommendations(matches, selectedSymptomsArr) {
  const symptomEx = selectFromSymptoms(matches, selectedSymptomsArr)
    .sort((a, b) =>
      b.viaSymptoms.length - a.viaSymptoms.length ||
      a.exercise.localeCompare(b.exercise)
    )
    .slice(0, 10);

  const excluded = new Set(symptomEx.map(e => e.exercise));
  const combined = symptomEx.slice();

  if (combined.length < 10) {
    selectBaseline(matches, 10 - combined.length, excluded)
      .forEach(e => combined.push(e));
  }
  return ensureBalance(combined, matches, selectedSymptomsArr);
}

/* Balance guard (NEEDS PHYSICIAN / TRAINER REVIEW): adults should see at least
   2 strength and 1 aerobic option when any are eligible (not contraindicated),
   so the list is not all breathwork and stretches. Swaps out the lowest-ranked
   items that are neither. */
const isStrengthEx = e => /strength|squat|bridge|plank|carry/i.test(e.movement_type || '') || /push-up|squat|row|step-up|lunge|calf raise/i.test(e.exercise);
const isAerobicEx  = e => /cardio/i.test(e.movement_type || '') || /walk|stroll|swimming|pedaling|marching/i.test(e.exercise);
function ensureBalance(list, matches, symptoms) {
  const out = list.slice();
  const have = new Set(out.map(e => e.exercise));
  const rank = (a, b) => (b.symptoms || []).filter(x => symptoms.includes(x)).length -
                         (a.symptoms || []).filter(x => symptoms.includes(x)).length ||
                         a.exercise.localeCompare(b.exercise);
  function top(pred, n) {
    const protectedNames = new Set(out.filter(e => isStrengthEx(e) || isAerobicEx(e)).map(e => e.exercise));
    const cands = matches.filter(e => pred(e) && !have.has(e.exercise)).sort(rank);
    let added = 0;
    for (const c of cands) {
      if (added >= n) break;
      const idx = out.map(e => e.exercise).reverse().findIndex(nm => !protectedNames.has(nm));
      if (idx < 0) break;
      const at = out.length - 1 - idx;
      have.delete(out[at].exercise);
      out.splice(at, 1);
      out.push(Object.assign({group: assignGroup(c), viaSymptoms: [], bySymptom: false}, c));
      have.add(c.exercise);
      added++;
    }
  }
  top(isStrengthEx, Math.max(0, 2 - out.filter(isStrengthEx).length));
  top(isAerobicEx,  Math.max(0, 1 - out.filter(isAerobicEx).length));
  return out;
}

function renderResultsStage() {
  const symptoms = profile.symptoms || [];
  const userSymptoms = symptoms;

  // 1. Gender + age filter
  // 2. Hard exclude any exercise whose contraindications intersect user symptoms
  const matches = (window.EXERCISES || []).filter(ex =>
    genderMatch(ex.gender, profile.sex) &&
    ageRelevancyMatch(ex.age, profile.age) &&
    !isContraindicated(ex, userSymptoms)
  );

  const top10 = buildRecommendations(matches, symptoms);
  const prevAnswers = (state.exercises && state.exercises.answers) || {};

  let cardsHtml = '';
  top10.forEach((ex, i) => {
    const watchFor = (ex.symptoms && ex.symptoms.length)
      ? ex.symptoms.slice(0, 4).join(', ')
      : (NO_SYMPTOM_FALLBACK[ex.group] || 'general movement baseline');

    const prev = prevAnswers[ex.exercise] || {};
    const doingYes = prev.practicing === true;
    const doingNo  = prev.practicing === false;

    // one tap: a frequency means "I already do it"; "Not yet" means "no"
    const picked = doingNo ? 'Not yet' : (doingYes ? (prev.frequency || '') : '');
    const freqRadios = FREQ_OPTIONS.map((f, k) => {
      const id = f === 'Not yet' ? `prac-${i}-no` : `prac-${i}-f${k}`;
      return `<input type="radio" name="prac-${i}" id="${id}" value="${esc(f)}" ${picked === f ? 'checked' : ''}><label for="${id}">${esc(f)}</label>`;
    }).join('');

    const originTag = ex.bySymptom
      ? `<span class="tag ok">For: ${esc(ex.viaSymptoms.join(', '))}</span>`
      : '';

    const shownContra = (ex.contraindications || []).filter(c => !window.DERIVED_FLAGS.has(c));   // derived flags are not conditions to print
    const contraNote = shownContra.length
      ? `<div class="contra">Avoid if you have: ${esc(shownContra.join(', '))}</div>`
      : '';

const intensityChip = `<span class="meta-chip">${esc(ex.intensity || '—')} intensity</span>`;
    const equip = (ex.equipment || '').trim();
    const equipmentChip = (equip && equip.toLowerCase() !== 'none')
      ? `<span class="meta-chip">${esc(equip)}</span>`
      : '';   // hide when None
    const profileLabel = profile.sex !== 'Female'
      ? (ex.profile || '').split(';').map(s => s.trim()).filter(s => s !== 'Female Specific').join('; ')
      : (ex.profile || '');
    const profileChip = profileLabel
      ? `<span class="meta-chip">${esc(profileLabel)}</span>`
      : '';
  const moveChip = ex.movement_type 
      ? `<span class="meta-chip" style="color: var(--teal); border-color: var(--teal); font-weight: 600;">${esc(ex.movement_type)}</span>` 
      : '';

    // Create the button only if a URL exists
    const videoBtn = ex.video_url 
      ? `<button class="demo-toggle-btn" data-index="${i}" data-url="${esc(ex.video_url)}" data-target="video-wrap-${i}" aria-expanded="false">
           <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
           View Details
         </button>`
      : '';
      
    // Video container target
    const videoContainer = ex.video_url
      ? `<div id="video-wrap-${i}" class="demo-video-container" style="display: none;"></div>`
      : '';


    const extendedText = ex.extended_info || ex.note;
    
    // Traditional (Sanskrit/Indian) name, shown under the title so it is visible without opening the demo
    const akaLine = (ex.aka && ex.aka.trim())
      ? `<div class="ex-aka">${esc(ex.aka)}</div>`
      : '';
    
    

    cardsHtml += `
    <div class="test-card" data-exercise="${esc(ex.exercise)}">
      <div class="head">
        <div style="flex:1; min-width:0;">
          <!-- Title Row -->
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;">
            <div class="name">${i + 1}. ${esc(ex.exercise)}</div>
            ${videoBtn}
          </div>
          ${akaLine}

          <!-- Standard Info Block (Hidden during Demo mode) -->
          <div id="standard-info-${i}">
            <div class="test-desc">${esc(ex.note)}</div>
            <div class="meta-row">
                ${originTag}
                ${intensityChip}
                ${equipmentChip}
            </div>
            ${contraNote}
          </div>

          <!-- Extended Info Block (Visible only during Demo mode) -->
          <div id="extended-info-${i}" style="display: none; margin-top: 10px; margin-bottom: 12px; font-size: 13.5px; line-height: 1.6; color: var(--ink-soft);">
            <div>${esc(extendedText)}</div>
          </div>
          
          <!-- Lazy-Loaded Video Embed -->
          ${videoContainer}
        </div>
      </div>
      <div class="answers">
        <span class="intake-label" style="margin:0;">How often do you do this?</span>
        <div class="radio-pair decide-row">${freqRadios}</div>
      </div>
    </div>`;
   
    });

    main.innerHTML = `
  <div class="section-head">
    <h2>Your matched exercises</h2>
  </div>
  <p class="lede">Chosen for your age, sex and profile${symptoms.length ? ', and the symptoms you added' : ''}. Say how often you already do each one, or skip any you like.</p>
  <div class="tp-bar">
    <div id="mp-pills" class="tp-pills" aria-label="Jump to an exercise"></div>
    <div class="tp-meta"><span id="mp-range"></span><span id="mp-answer-counter"></span></div>
  </div>
  <div id="mp-cards">${cardsHtml}</div>
  <div class="page-footer-nav">
    <button type="button" class="btn secondary" id="mp-prev" style="display:none;">&larr; Previous 2</button>
    <button type="button" class="btn" id="mp-next">Next 2 &rarr;</button>
    <button class="btn" id="mp-continue-btn" style="display:none;">Continue to Diet &rarr;</button>
  </div>
  <p class="tp-skip"><a href="#" id="mp-skip">Skip the rest and go to Diet &rarr;</a></p>`;
      // Wire up Video Demo Accordions with Content Swap
      document.querySelectorAll('.demo-toggle-btn').forEach(btn => {
      btn.addEventListener('click', function() {
      const idx = this.getAttribute('data-index');
      const targetId = this.getAttribute('data-target');
      const rawUrl = this.getAttribute('data-url');
      const container = document.getElementById(targetId);
      const standardBlock = document.getElementById('standard-info-' + idx);
      const extendedBlock = document.getElementById('extended-info-' + idx);
      const isExpanded = this.getAttribute('aria-expanded') === 'true';

      if (isExpanded) {
      // Return to standard view
      this.setAttribute('aria-expanded', 'false');
      this.innerHTML = `<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" stroke="none">
        <polygon points="5 3 19 12 5 21 5 3"></polygon>
      </svg> View Details`;

      container.style.display = 'none';
      container.innerHTML = '';

      extendedBlock.style.display = 'none';
      standardBlock.style.display = 'block';
      } else {
      // Switch to Demo view: swap content and inject player
      this.setAttribute('aria-expanded', 'true');
      this.innerHTML = `✕ Close Details`;

      standardBlock.style.display = 'none';
      extendedBlock.style.display = 'block';
      container.style.display = 'block';

      let embedUrl = rawUrl;
      if (rawUrl.includes('watch?v=')) {
      const videoId = rawUrl.split('watch?v=')[1].split('&')[0];
      embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`;
      }

      container.innerHTML = `
      <div class="demo-video-wrapper">
        <iframe src="${embedUrl}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen=""></iframe>
      </div>`;
      }
      });
      });

      // Answers are optional. Two exercises are shown at a time; every card stays in the page so counts and saving are unchanged.
      const cardEls = [...root.querySelectorAll('.test-card')];
      const PER = 2, pages = Math.max(1, Math.ceil(cardEls.length / PER));
      let page = 0;
      const picked = c => { const r = c.querySelector('input[type=radio]:checked'); return r ? r.value : ''; };
      function updateCounter() {
        const n = cardEls.filter(c => picked(c)).length;
        const el = document.getElementById('mp-answer-counter');
        if (el) el.textContent = n === cardEls.length ? '' : `${n} of ${cardEls.length} answered (optional)`;
      }
      function paintPills() {
        document.getElementById('mp-pills').innerHTML = cardEls.map((c, i) => {
          const v = picked(c);
          const cls = v ? (v === 'Not yet' ? ' skip' : ' done') : '';
          const cur = Math.floor(i / PER) === page;
          return `<button type="button" class="tp-pill${cls}${cur ? ' cur' : ''}" data-i="${i}" aria-label="Exercise ${i + 1}: ${esc(c.dataset.exercise)}">${i + 1}</button>`;
        }).join('');
      }
      function showPage(n, jump) {
        page = Math.max(0, Math.min(pages - 1, n));
        cardEls.forEach((c, i) => { c.style.display = Math.floor(i / PER) === page ? '' : 'none'; });
        const from = page * PER + 1, to = Math.min(cardEls.length, from + PER - 1);
        document.getElementById('mp-range').textContent = `Exercises ${from}${to > from ? '\u2013' + to : ''} of ${cardEls.length}`;
        const last = page === pages - 1;
        document.getElementById('mp-prev').style.display = page === 0 ? 'none' : '';
        document.getElementById('mp-next').style.display = last ? 'none' : '';
        document.getElementById('mp-continue-btn').style.display = last ? '' : 'none';
        document.getElementById('mp-skip').parentElement.style.display = last ? 'none' : '';
        paintPills();
        if (jump) document.getElementById('mp-range').scrollIntoView({ block: 'start', behavior: 'smooth' });
      }
      document.getElementById('mp-pills').addEventListener('click', e => { const b = e.target.closest('.tp-pill'); if (b) showPage(Math.floor(Number(b.dataset.i) / PER), true); });
      document.getElementById('mp-next').addEventListener('click', () => showPage(page + 1, true));
      document.getElementById('mp-prev').addEventListener('click', () => showPage(page - 1, true));
      document.getElementById('mp-skip').addEventListener('click', e => { e.preventDefault(); proceedToNext(); });
      root.querySelector('#mp-cards').addEventListener('change', e => { if (e.target.type === 'radio') { updateCounter(); paintPills(); } });
      updateCounter();
      showPage(0, false);

      function proceedToNext() {
      const answers = {};
      root.querySelectorAll('.test-card').forEach((card, i) => {
      const name = card.dataset.exercise;
      const v = picked(card);
      if (v) {
        const yes = v !== 'Not yet';
        answers[name] = { practicing: yes, frequency: yes ? v : null };
      }
      });
      const exercises = {
      topExercises: top10.map(e => ({
      exercise: e.exercise,
      group: e.group,
      bySymptom: e.bySymptom,
      viaSymptoms: e.viaSymptoms,
      intensity: e.intensity,
      equipment: e.equipment,
      videoTag: e.videoTag || null
      })),
      answers
      };
      onNext(exercises);
      }

      document.getElementById('mp-continue-btn').addEventListener('click', proceedToNext);
}


if (!profile) {
  main.innerHTML = `<div class="empty-state">We need your profile first. <a href="profile.html">Go back and fill it in &rarr;</a></div>`;
} else {
  renderResultsStage();
}
};
})();

```

---

## File: `shared\screenings.js`

```js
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

```

---

## File: `shared\statusbar.js`

```js
/* One-line fixed bar along the bottom of every page: version, Refresh, Feedback.
   Self-contained (injects its own style) so it also works on pages that do not load styles.css.
   The version people see is the release number in the VERSION file (1.0, 1.1, ...), which tools/stamp.py
   writes into APP_VERSION below. The build id on this script's own address (?v=...) is kept as a tooltip
   and in the feedback email, so a report can be traced to the exact files.
   Feedback opens an email to info@vividnova.com with only the version and page name in it:
   nothing the person entered is ever added to the message. */
(function () {
  if (window.__kyhStatusBar) return;
  window.__kyhStatusBar = true;

  var FEEDBACK_TO = 'info@vividnova.com';

  var APP_VERSION = '3.0';

  function build() {
    var me = document.currentScript || document.querySelector('script[src*="statusbar.js"]');
    var m = me && /[?&]v=([^&#]+)/.exec(me.getAttribute('src') || '');
    return m ? m[1] : 'dev';
  }
  var B = build();
  var V = APP_VERSION;

  function pageName() {
    var f = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '');
    return f || 'index';
  }

  var css = [
    '#kyh-statusbar{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;height:32px;box-sizing:border-box;',
    'display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 16px;',
    'background:#fff;border-top:1px solid #d7ddd2;color:#5a665e;white-space:nowrap;overflow:hidden;',
    'font:11px/1 ui-monospace,"SF Mono","Cascadia Mono","Roboto Mono",Menlo,Consolas,monospace;letter-spacing:.04em}',
    '#kyh-statusbar .kyh-sb-v{overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1 1 auto}',
    '#kyh-statusbar .kyh-sb-actions{display:flex;align-items:center;gap:16px;flex:none}',
    '#kyh-statusbar a,#kyh-statusbar button{font:inherit;letter-spacing:inherit;text-transform:uppercase;color:#1b7164;',
    'background:none;border:0;padding:6px 2px;margin:0;cursor:pointer;text-decoration:none}',
    '#kyh-statusbar a:hover,#kyh-statusbar button:hover{text-decoration:underline}',
    '#kyh-statusbar a:focus-visible,#kyh-statusbar button:focus-visible{outline:2px solid #1b7164;outline-offset:1px}',
    'body.kyh-has-statusbar{padding-bottom:32px}',
    '@media (max-width:420px){#kyh-statusbar{padding:0 10px;gap:8px}#kyh-statusbar .kyh-sb-actions{gap:12px}}',
    '@media print{#kyh-statusbar{display:none!important}body.kyh-has-statusbar{padding-bottom:0}}'
  ].join('');

  function mount() {
    if (document.getElementById('kyh-statusbar')) return;
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    var subject = 'KYH feedback (v' + V + ')';
    var body = 'Hi,\n\n[Write your feedback here. Please do not include personal health details.]\n\n' +
               '---\nVersion: ' + V + ' (build ' + B + ')\nPage: ' + pageName();
    var mailto = 'mailto:' + FEEDBACK_TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

    var bar = document.createElement('div');
    bar.id = 'kyh-statusbar';
    bar.setAttribute('role', 'contentinfo');
    bar.innerHTML =
      '<span class="kyh-sb-v" title="Build ' + B.replace(/[<>&"]/g, '') + '">KYH &middot; v' + V.replace(/[<>&"]/g, '') + '</span>' +
      '<span class="kyh-sb-actions">' +
        '<button type="button" id="kyh-sb-refresh" title="Reload this page with the latest version. Your answers are kept.">Refresh</button>' +
        '<a id="kyh-sb-feedback" href="' + mailto + '">Feedback</a>' +
      '</span>';
    document.body.appendChild(bar);
    document.body.classList.add('kyh-has-statusbar');

    document.getElementById('kyh-sb-refresh').addEventListener('click', function () {
      // Answers live in this tab's session storage, so a reload keeps them. A reload also fetches
      // the page again, which picks up a newer build id and with it the newest scripts.
      location.reload();
    });
  }

  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount);
})();

```

---

## File: `shared\styles.css`

```css
/* --- High-Visibility Alert Banner --- */
.alert-banner:not(:empty) {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: #fef2f2; /* Soft red background */
  color: #991b1b;            /* High-contrast dark red text */
  border: 1px solid #fca5a5; /* Distinct red border */
  padding: 12px 16px;
  border-radius: 6px;
  margin-top: 12px;
  margin-bottom: 24px;
  font-weight: 500;
  font-size: 0.95rem;
}

/* Optional: Adds a warning icon using pure CSS */
.alert-banner:not(:empty)::before {
  content: "⚠️"; 
  font-size: 1.1rem;
}

:root {
  --ink: #182620;
  --ink-soft: #3d4a44;
  --paper: #eef1ea;
  --panel: #ffffff;
  --line: #d7ddd2;
  --muted: #5a665e;
  --teal: #1b7164;
  --teal-soft: #e3f0ec;
  --amber: #c97a2b;
  --amber-text: #8f5412;
  --amber-soft: #f7e9d8;
  --rose: #a8503f;
  --rose-soft: #f3e2dd;
  --mono: ui-monospace, "SF Mono", "Cascadia Mono", "Roboto Mono", Menlo, Consolas, monospace;
  --serif: Georgia, "Iowan Old Style", "Palatino Linotype", "URW Palladio L", P052, serif;
  --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, "Helvetica Neue", Arial, sans-serif;
}

* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }

body {
  background: var(--paper);
  color: var(--ink);
  font-family: var(--sans);
  -webkit-font-smoothing: antialiased;
  background-image: linear-gradient(var(--line) 1px, transparent 1px);
  background-size: 100% 32px;
  background-attachment: local;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

a { color: inherit; }
::selection { background: var(--teal); color: #fff; }

/* ---------- Modern 3-Section Masthead ---------- */
.masthead {
  border-bottom: 2px solid var(--ink);
  padding: 18px clamp(16px, 4vw, 48px);
  background:
    radial-gradient(ellipse 500px 300px at 5% -40%, rgba(31,122,108,0.08), transparent 60%),
    radial-gradient(ellipse 450px 320px at 95% 140%, rgba(201,122,43,0.09), transparent 60%),
    var(--paper);
}

.masthead-inner {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 40px;                     /* breathing room */
}

/* Logo */
.brand-logo {
  line-height: 0;
}
.brand-mark {
  height: 48px;
  width: auto;
  display: block;
}

/* 2. Caption – larger + more letter spacing */
.brand-caption {
  font-family: var(--serif);
  font-size: 30px;                 /* significantly larger */
  font-weight: 400;
  font-style: italic;
  color: var(--ink);
  letter-spacing: 0.04em;          /* more open character spacing */
  text-align: center;
  line-height: 1.25;
  justify-self: center;
}

/* 3. Progress Map – much more compact */
.map-route {
  display: flex;
  align-items: center;
  gap: 2px;
  justify-content: flex-end;
}

.map-stop {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  min-width: 38px;          /* significantly tighter */
}

.map-pin {
  width: 24px;              /* smaller pins */
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid var(--ink);
  background: var(--panel);
}

.map-stop .label {
  font-family: var(--mono);
  font-size: 7.5px;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: var(--muted);
}

.map-line {
  width: 8px;               /* shorter connecting lines */
  height: 1.5px;
  background: var(--line);
  margin-bottom: 10px;
  flex-shrink: 0;
}

/* States */
.map-stop.active .map-pin {
  background: var(--teal);
  border-color: var(--teal);
  color: #fff;
}
.map-stop.active .label {
  color: var(--ink);
  font-weight: 600;
}
.map-stop.done .map-pin {
  border-color: var(--teal);
  color: var(--teal);
  background: var(--teal-soft);
}
.map-stop.done .label {
  color: var(--teal);
}
.map-stop.dest.active .map-pin {
  background: var(--ink);
  border-color: var(--ink);
  color: var(--paper);
}

/* ---------- Mobile ---------- */
@media (max-width: 768px) {
  .masthead {
    padding: 14px 16px 16px;
  }

  .masthead-inner {
    grid-template-columns: 1fr;
    gap: 12px;
    justify-items: center;
  }

  .brand-logo { order: 1; }
  .brand-caption {
    order: 2;
    font-size: 20px;
  }
  .map-route {
    order: 3;
    width: 100%;
    justify-content: space-between;
  }

  .brand-mark {
    height: 42px;
  }

  .map-stop {
    min-width: 46px;
  }
  .map-pin {
    width: 28px;
    height: 28px;
  }
  .map-line {
    width: 10px;
  }
}
/* ============================================================
   Core Layout
   ============================================================ */
main {
  flex: 1;
  max-width: 920px;
  margin: 0 auto;
  padding: 36px clamp(16px, 4vw, 48px) 60px;
  width: 100%;
}

.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 22px;
  border-bottom: 1px solid var(--line);
  padding-bottom: 10px;
}
.section-head h2 {
  font-family: var(--serif);
  font-weight: 400;
  font-size: 26px;
  margin: 0;
}
.section-sub {
  font-family: var(--mono);
  font-size: 11.5px;
  color: var(--muted);
}

.lede {
  font-size: 15.5px;
  line-height: 1.65;
  color: var(--ink-soft);
  max-width: 640px;
}

footer {
  border-top: 2px solid var(--ink);
  padding: 18px clamp(16px, 4vw, 48px);
  font-family: var(--mono);
  font-size: 10.5px;
  color: var(--muted);
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.empty-state {
  font-family: var(--mono);
  font-size: 13px;
  color: var(--muted);
  border: 1px dashed var(--line);
  padding: 28px;
  text-align: center;
}

/* ============================================================
   Forms
   ============================================================ */
.field { margin-bottom: 0; }

.intake-label {
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: .14em;
  text-transform: uppercase;
  color: var(--muted);
  display: block;
  margin-bottom: 6px;
}

.field select,
.field input[type=number],
.field input[type=text] {
  width: 100%;
  font-family: var(--mono);
  font-size: 14px;
  padding: 9px 8px;
  border: 1px solid var(--ink);
  background: var(--panel);
  color: var(--ink);
  border-radius: 0;
  appearance: none;
  -webkit-appearance: none;
}

.field select {
  background-image: linear-gradient(45deg, transparent 50%, var(--ink) 50%),
                    linear-gradient(135deg, var(--ink) 50%, transparent 50%);
  background-position: calc(100% - 16px) 15px, calc(100% - 11px) 15px;
  background-size: 5px 5px, 5px 5px;
  background-repeat: no-repeat;
}

.field select:focus,
.field input:focus {
  outline: 2px solid var(--teal);
  outline-offset: 1px;
}

.field-row {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 16px 18px;
  align-items: end;
}

.unit-pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.unit-toggle {
  display: inline-flex;
  border: 1px solid var(--ink);
  font-family: var(--mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: .06em;
  overflow: hidden;
}
.unit-toggle button {
  background: var(--panel);
  border: none;
  padding: 7px 12px;
  cursor: pointer;
  color: var(--muted);
}
.unit-toggle button.active {
  background: var(--ink);
  color: var(--paper);
}
.unit-toggle.small { font-size: 9.5px; }
.unit-toggle.small button { padding: 4px 9px; }

.check-field {
  display: flex;
  align-items: center;
  gap: 8px;
}
.check-field input {
  width: 16px;
  height: 16px;
  accent-color: var(--teal);
  flex-shrink: 0;
}
.check-field label {
  font-size: 12.5px;
  color: var(--ink-soft);
  line-height: 1.3;
}

.btn {
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: .1em;
  text-transform: uppercase;
  background: var(--ink);
  color: var(--paper);
  border: 1px solid var(--ink);
  padding: 12px 22px;
  cursor: pointer;
  transition: background .15s ease, color .15s ease;
  text-decoration: none;
  display: inline-block;
}
.btn:hover {
  background: var(--teal);
  border-color: var(--teal);
}
.btn.secondary {
  background: transparent;
  color: var(--ink);
}
.btn.secondary:hover {
  background: var(--ink);
  color: var(--paper);
}
.btn:disabled {
  opacity: .4;
  cursor: not-allowed;
}

.page-footer-nav {
  margin-top: 34px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  border-top: 1px solid var(--line);
  padding-top: 22px;
}

.validation-msg {
  font-family: var(--mono);
  font-size: 11.5px;
  color: var(--rose);
  min-height: 1em;
}

/* ============================================================
   Stats / Badges / Gauges
   ============================================================ */
.stat-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 1px;
  background: var(--line);
  border: 1px solid var(--ink);
  margin-bottom: 26px;
}
.stat-card {
  background: var(--panel);
  padding: 16px 14px;
}
.stat-card .k {
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: .1em;
  text-transform: uppercase;
  color: var(--muted);
}
.stat-card .v {
  font-family: var(--mono);
  font-size: 22px;
  font-weight: 600;
  margin-top: 4px;
}
.stat-card .u {
  font-family: var(--mono);
  font-size: 11px;
  color: var(--muted);
}
.stat-card.hero {
  background: var(--ink);
  color: var(--paper);
}
.stat-card.hero .k { color: #9fb0a8; }
.stat-card.hero .v { font-size: 30px; color: #fff; }
.stat-card.hero .u { color: #b9c6bf; }
.stat-card.flag .v { color: var(--rose); }
.stat-card.good .v { color: var(--teal); }

.badge-row {
  display: flex;
  gap: 16px;
  margin: 6px 0 26px;
  flex-wrap: wrap;
}
.badge {
  display: flex;
  align-items: center;
  gap: 13px;
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 100px;
  padding: 8px 20px 8px 8px;
}
.badge-ring {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: 3.5px solid var(--teal);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--mono);
  font-weight: 700;
  font-size: 14px;
  color: var(--teal);
}
.badge-ring.amber { border-color: var(--amber); color: var(--amber-text); }
.badge-ring.rose { border-color: var(--rose); color: var(--rose); }
.badge-text {
  font-family: var(--mono);
  font-size: 11px;
  color: var(--ink-soft);
  line-height: 1.35;
}
.badge-text b {
  display: block;
  font-size: 9.5px;
  text-transform: uppercase;
  letter-spacing: .07em;
  color: var(--muted);
  font-weight: 400;
  margin-bottom: 2px;
}

.gauge-block { margin-bottom: 16px; }
.gauge-label {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
  font-family: var(--mono);
  font-size: 11.5px;
  color: var(--ink-soft);
  margin-bottom: 6px;
}
.gauge-label .range-val {
  color: var(--teal);
  font-weight: 600;
  white-space: nowrap;
}
.gauge-track {
  position: relative;
  height: 16px;
  background: repeating-linear-gradient(90deg, var(--line), var(--line) 1px, transparent 1px, transparent calc(100%/10));
  border: 1px solid var(--ink);
}
.gauge-band {
  position: absolute;
  top: 0; bottom: 0;
  background: var(--teal-soft);
  border-left: 2px solid var(--teal);
  border-right: 2px solid var(--teal);
}
.gauge-marker {
  position: absolute;
  top: -6px;
  width: 0; height: 0;
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-top: 9px solid var(--amber);
  transform: translateX(-50%);
}
.gauge-marker.bad { border-top-color: var(--rose); }
.gauge-scale {
  display: flex;
  justify-content: space-between;
  font-family: var(--mono);
  font-size: 9.5px;
  color: var(--muted);
  margin-top: 3px;
}

/* ============================================================
   Cards, Tags, Notes
   ============================================================ */
.cat-title {
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: .14em;
  text-transform: uppercase;
  color: var(--teal);
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 26px 0 12px;
}
.cat-title:first-child { margin-top: 0; }
.cat-title::after {
  content: "";
  flex: 1;
  height: 1px;
  background: var(--line);
}

.test-card {
  border: 1px solid var(--line);
  border-left: 3px solid var(--teal);
  background: var(--panel);
  padding: 14px 16px;
  margin-bottom: 10px;
  transition: border-left-color .2s, background .2s;
}

/* Soft-gate: visual nudge for unanswered cards */
@keyframes card-nudge-pulse {
  0%   { background: var(--panel); border-left-color: var(--teal); }
  15%  { background: var(--amber-soft); border-left-color: var(--amber); }
  70%  { background: var(--amber-soft); border-left-color: var(--amber); }
  100% { background: var(--panel); border-left-color: var(--teal); }
}
.card-needs-answer {
  animation: card-nudge-pulse 2.2s ease forwards;
  outline: 2px solid var(--amber);
  outline-offset: -2px;
}
.test-card .head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: baseline;
  flex-wrap: wrap;
}
.test-card .name { font-weight: 600; font-size: 14.5px; }
.test-card .test-desc { font-size: 12.5px; color: var(--ink-soft); margin-top: 3px; }
.test-card .symptom { font-size: 12.5px; color: var(--muted); margin-top: 2px; }
.test-card .symptom b { color: var(--ink-soft); font-weight: 600; }
.test-card .answers {
  display: flex;
  gap: 14px;
  margin-top: 12px;
  flex-wrap: wrap;
  align-items: center;
}

.tag {
  font-family: var(--mono);
  font-size: 9.5px;
  letter-spacing: .06em;
  text-transform: uppercase;
  padding: 3px 7px;
  border: 1px solid var(--line);
  color: var(--muted);
}
.tag.due { border-color: var(--rose); color: var(--rose); }
.tag.ok { border-color: var(--teal); color: var(--teal); }

.note-block {
  margin-top: 22px;
  border-left: 3px solid var(--amber);
  background: var(--amber-soft);
  padding: 14px 16px;
  font-size: 13.5px;
  color: #5a3d1c;
}
.note-block .k {
  font-family: var(--mono);
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: .1em;
  color: var(--amber-text);
  display: block;
  margin-bottom: 4px;
}
.note-block.teal {
  border-left-color: var(--teal);
  background: var(--teal-soft);
  color: #123f37;
}
.note-block.teal .k { color: var(--teal); }

.radio-pair {
  display: flex;
  gap: 4px;
  font-family: var(--mono);
  font-size: 11px;
}
.radio-pair label {
  border: 1px solid var(--line);
  padding: 6px 11px;
  cursor: pointer;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: .04em;
}
.radio-pair input { display: none; }
.radio-pair input:checked + label {
  background: var(--ink);
  color: var(--paper);
  border-color: var(--ink);
}

/* ============================================================
   Symptoms
   ============================================================ */
.symptom-search-full {
  width: 100%;
  margin-bottom: 24px;
}
.symptom-search-full input {
  width: 100%;
  padding: 14px 16px;
  font-size: 15px;
}

.symptom-split-layout {
  display: grid;
  gap: 24px;
  align-items: start;
  grid-template-columns: 1fr;
}

.cat-sidebar {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 6px;
}

.cat-side-btn {
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: .04em;
  text-transform: uppercase;
  padding: 10px 14px;
  border: 1px solid var(--line);
  background: var(--panel);
  color: var(--ink-soft);
  cursor: pointer;
  text-align: left;
  transition: all 0.15s ease;
}
.cat-side-btn:hover { border-color: var(--teal); }
.cat-side-btn.active {
  background: var(--ink);
  color: var(--paper);
  border-color: var(--ink);
  font-weight: 600;
}

.browse-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 30px;
  min-height: 40px;
}

.browse-chip {
  font-family: var(--mono);
  font-size: 11.5px;
  padding: 8px 13px;
  border: 1px solid var(--line);
  background: var(--panel);
  color: var(--ink);
  cursor: pointer;
  transition: border-color .15s ease;
  text-align: left;
}
.browse-chip:hover { border-color: var(--teal); }
.browse-chip.selected {
  background: var(--teal-soft);
  border-color: var(--teal);
  color: #123f37;
}
.browse-chip.selected::before {
  content: "✓ ";
  color: var(--teal);
}

.chips-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--ink);
  color: var(--paper);
  font-family: var(--mono);
  font-size: 11.5px;
  padding: 6px 6px 6px 12px;
  border: 1px solid var(--ink);
}
.chip .chip-x {
  background: transparent;
  border: none;
  color: var(--paper);
  cursor: pointer;
  font-size: 15px;
  line-height: 1;
  padding: 2px 6px;
  opacity: .75;
}
.chip .chip-x:hover { opacity: 1; }

.symptom-empty-hint {
  font-family: var(--mono);
  font-size: 11px;
  color: var(--muted);
  margin-top: 8px;
}

@media (min-width: 720px) {
  .symptom-split-layout {
    grid-template-columns: 240px 1fr;
  }
  .cat-sidebar {
    flex-direction: column;
    flex-wrap: nowrap;
    position: sticky;
    top: 16px;
  }
}

/* ============================================================
   Routine Ledger
   ============================================================ */
.ledger-container {
  border: 1px solid var(--ink);
  margin-bottom: 24px;
}

.ledger-top-bar {
  position: sticky;
  top: 0;
  background: var(--ink);
  color: var(--paper);
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 10;
}
.ledger-top-bar h3 {
  font-family: var(--serif);
  font-weight: 400;
  font-size: 18px;
  margin: 0;
}
.hour-counter {
  font-family: var(--mono);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: .05em;
}

.ledger-group-head {
  background: var(--paper);
  padding: 8px 16px;
  font-family: var(--mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: .1em;
  color: var(--teal);
  border-bottom: 1px solid var(--line);
}

.ledger-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 70px;
  gap: 16px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--line);
  background: var(--panel);
  align-items: center;
}
.ledger-row:last-child { border-bottom: none; }
.ledger-row.total-row { background: var(--teal-soft); }

.ledger-label {
  font-size: 14.5px;
  font-weight: 600;
}
.ledger-sub {
  display: block;
  font-size: 11.5px;
  color: var(--muted);
  font-weight: 400;
  margin-top: 2px;
}

.hour-input {
  width: 100%;
  padding: 10px;
  font-family: var(--mono);
  font-size: 14px;
  border: 1px solid var(--line);
  background: var(--panel);
  color: var(--ink);
  text-align: right;
  border-radius: 0;
}
.hour-input:focus {
  outline: 2px solid var(--teal);
  outline-offset: -1px;
}
.hour-input[readonly] {
  background: transparent;
  border-color: transparent;
  font-weight: 600;
}

.stock-ticker {
  font-family: var(--mono);
  font-size: 13px;
  font-weight: 600;
  text-align: right;
  white-space: nowrap;
}

.routine-section-title {
  font-family: var(--serif);
  font-size: 20px;
  margin: 36px 0 16px;
  padding-bottom: 8px;
  border-bottom: 2px solid var(--ink);
}

.habit-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}
.habit-card {
  background: var(--panel);
  border: 1px solid var(--line);
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.habit-card .k {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 4px;
}
.habit-card .sub {
  font-size: 11.5px;
  color: var(--muted);
  margin-bottom: 12px;
  line-height: 1.4;
}
.habit-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}
.habit-input-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}
.habit-input-wrap input[type="number"] {
  width: 95px;
  padding: 8px;
  font-family: var(--mono);
  font-size: 13.5px;
  border: 1px solid var(--ink);
  text-align: center;
}
.habit-input-wrap .unit {
  font-family: var(--mono);
  font-size: 11px;
  color: var(--muted);
  white-space: nowrap;
}
.habit-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}
.habit-toggle input {
  width: 18px;
  height: 18px;
  accent-color: var(--teal);
}

.weekly-thumb {
  font-size: 18px;
  opacity: 0;
  transition: opacity 0.2s ease, transform 0.2s ease;
  transform: scale(0.8);
}
.weekly-thumb.active {
  opacity: 1;
  transform: scale(1);
}

@media (max-width: 600px) {
  .ledger-row {
    grid-template-columns: 1fr 1fr 60px;
    grid-template-areas:
      "label label label"
      "actual ideal diff";
    gap: 8px 16px;
  }
  .ledger-label { grid-area: label; margin-bottom: 4px; }
  .col-actual { grid-area: actual; }
  .col-ideal { grid-area: ideal; }
  .col-diff { grid-area: diff; align-self: end; padding-bottom: 10px; }

  .col-actual::before,
  .col-ideal::before {
    display: block;
    font-family: var(--mono);
    font-size: 9px;
    color: var(--muted);
    margin-bottom: 4px;
  }
  .col-actual::before { content: "ACTUAL (h)"; }
  .col-ideal::before { content: "IDEAL (h)"; }
}

/* ============================================================
   Diet / Food Quality Matrix
   ============================================================ */
.fq-matrix-wrapper {
  width: 100%;
  border: 1px solid var(--line);
  background: var(--panel);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 36px;
}

.fq-matrix {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 13px;
}

.fq-matrix th,
.fq-matrix td {
  border: 1px solid var(--line);
  padding: 12px 8px;
  text-align: center;
  vertical-align: middle;
}

.fq-matrix thead th {
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 600;
  background: var(--paper);
  color: var(--ink-soft);
  line-height: 1.3;
}

.fq-matrix thead th:first-child {
  width: 110px;
  text-align: left;
  padding-left: 14px;
  background: var(--panel);
}

.fq-matrix tbody th {
  font-family: var(--mono);
  font-size: 12px;
  text-align: left;
  padding-left: 14px;
  background: var(--panel);
  white-space: nowrap;
}

.fq-matrix input[type="radio"] {
  appearance: none;
  -webkit-appearance: none;
  width: 16px;
  height: 16px;
  border: 1.5px solid var(--muted);
  border-radius: 50%;
  cursor: pointer;
  position: relative;
  background: var(--panel);
  display: inline-block;
}
.fq-matrix input[type="radio"]:checked {
  border-color: var(--teal);
  background: var(--teal);
}
.fq-matrix input[type="radio"]:checked::after {
  content: "";
  position: absolute;
  top: 3px;
  left: 3px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: white;
}
.fq-matrix td:has(input:checked) {
  background: var(--teal-soft);
}

/* ============================================================
   Videos / Next Steps
   ============================================================ */
.video-source-title {
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: .1em;
  text-transform: uppercase;
  color: var(--ink-soft);
  margin: 20px 0 12px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.video-source-title::after {
  content: "";
  flex: 1;
  height: 1px;
  background: var(--line);
}

.video-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 14px;
  margin-bottom: 8px;
}

.video-card {
  border: 1px solid var(--line);
  background: var(--panel);
  text-decoration: none;
  color: inherit;
  display: block;
  transition: border-color .15s ease;
}
.video-card:hover { border-color: var(--teal); }
.video-card:hover .video-title { color: var(--teal); }

.video-thumb-wrap {
  position: relative;
  aspect-ratio: 16/9;
  overflow: hidden;
  background: var(--ink);
}
.video-thumb-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.video-duration {
  position: absolute;
  bottom: 6px;
  right: 6px;
  background: rgba(20,25,22,.82);
  color: #fff;
  font-family: var(--mono);
  font-size: 9.5px;
  padding: 2px 5px;
}
.video-title {
  font-size: 12.5px;
  font-weight: 600;
  padding: 10px 12px 6px;
  line-height: 1.35;
}
.video-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  padding: 0 12px 12px;
}

/* ============================================================
   Home / Hero
   ============================================================ */
.hero-section h1 {
  font-family: var(--serif);
  font-weight: 400;
  font-size: clamp(38px, 6vw, 64px);
  line-height: 1.05;
  margin: 0 0 20px;
  letter-spacing: -0.01em;
}
.hero-section h1 em {
  font-style: italic;
  color: var(--teal);
}
.hero-lede {
  font-size: 17px;
  line-height: 1.7;
  color: var(--ink-soft);
  max-width: 620px;
  margin-bottom: 36px;
}

.start-cta {
  text-align: center;
  padding: 20px 0 10px;
}
.start-cta .btn {
  font-size: 14px;
  padding: 18px 40px;
}
.start-cta p {
  font-family: var(--mono);
  font-size: 11px;
  color: var(--muted);
  margin-top: 14px;
}

/* ============================================================
   Print
   ============================================================ */
.print-only { display: none; }
@media print {
  body > *:not(.print-only) { display: none !important; }
  .print-only { display: block !important; padding: 24px; }
  body { background: #fff; }
}
/* ===== Home Hero – tighter & more refined ===== */
.hero-section {
  padding: 48px clamp(16px, 4vw, 48px) 40px;
  text-align: center;
}

.hero-question {
  text-align: center;
  margin: 0 0 12px;
}

.hero-question h1 {
  font-family: var(--serif);
  font-weight: 400;
  font-size: clamp(42px, 7vw, 62px);
  line-height: 1.05;
  margin: 0 0 8px;
  letter-spacing: -0.025em;
}

.hero-question .sub {
  font-family: var(--serif);
  font-style: italic;
  font-size: clamp(18px, 2.8vw, 22px);
  color: var(--ink-soft);
  margin: 0;
}

.hero-summary {
  text-align: center;
  max-width: 540px;
  margin: 0 auto 40px;
  font-size: 16.5px;
  line-height: 1.6;
  color: var(--ink-soft);
}

/* ===== Start Button – more premium ===== */
.start-wrap {
  text-align: center;
  margin-top: 8px;
}

.start-wrap .btn {
  font-size: 14px;
  padding: 16px 52px;
  letter-spacing: 0.12em;
}

.start-wrap p {
  font-family: var(--mono);
  font-size: 12px;
  color: var(--muted);
  margin-top: 14px;
}

.outcome-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 48px;
}

.outcome-card {
  background: var(--panel);
  border: 1px solid var(--ink);
  padding: 22px 20px 24px;
  display: flex;
  flex-direction: column;
  transition: border-color 0.2s ease, transform 0.2s ease;
  /* Remove the fixed min-height from here */
}

.outcome-card:hover {
  border-color: var(--teal);
  transform: translateY(-2px);
}

.outcome-card .verb {
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--teal);
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 7px;
}

.outcome-card h3 {
  font-family: var(--serif);
  font-weight: 400;
  font-size: 18px;
  margin: 0 0 10px;
  line-height: 1.3;
}

.outcome-card p {
  font-size: 13.5px;
  line-height: 1.55;
  color: var(--ink-soft);
  margin: 0;
  flex-grow: 1;
}

/* Responsive */
@media (max-width: 900px) {
  .outcome-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 520px) {
  .outcome-grid {
    grid-template-columns: 1fr;
  }
}
/* ============================================================
   Diagnostics – improve Recency / Result Status / Notes only
   ============================================================ */

.recency-select,
.result-row select {
  font-family: var(--mono) !important;
  font-size: 13px !important;
  background-color: var(--paper) !important;
  border: 1px solid var(--line) !important;
  color: var(--ink) !important;
  padding: 8px 28px 8px 10px !important;
  min-width: 180px;
}

.result-note-input {
  font-family: var(--mono) !important;
  font-size: 13px !important;
  background-color: var(--paper) !important;
  border: 1px solid var(--line) !important;
  color: var(--ink) !important;
  padding: 8px 10px !important;
}

/* ---- Food Quality: mobile stack ---- */
.fq-mobile-only { display: none; }
.fq-desktop-only { display: block; }

.fq-mobile-list {
  border: 1px solid var(--line);
  background: var(--panel);
  border-radius: 4px;
  overflow: hidden;
}

.fq-mobile-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--line);
}
.fq-mobile-row:last-child { border-bottom: none; }

.fq-mobile-label {
  font-family: var(--mono);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink);
  line-height: 1.35;
}

.fq-mobile-select {
  width: 100%;
  font-family: var(--mono);
  font-size: 14px;
  padding: 10px 12px;
  border: 1px solid var(--ink);
  background: var(--panel);
  color: var(--ink);
  border-radius: 0;
  appearance: none;
  -webkit-appearance: none;
  background-image:
    linear-gradient(45deg, transparent 50%, var(--ink) 50%),
    linear-gradient(135deg, var(--ink) 50%, transparent 50%);
  background-position: calc(100% - 16px) 16px, calc(100% - 11px) 16px;
  background-size: 5px 5px, 5px 5px;
  background-repeat: no-repeat;
}
.fq-mobile-select:focus {
  outline: 2px solid var(--teal);
  outline-offset: 1px;
}

@media (max-width: 720px) {
  .fq-desktop-only { display: none !important; }
  .fq-mobile-only  { display: block !important; }
}


/* Tooltip Container */
.info-tooltip-wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
    color: var(--muted);
    cursor: help;
    margin-left: 6px;
    vertical-align: middle;
}
.info-tooltip-wrap:hover,
.info-tooltip-wrap:focus {
    color: var(--teal);
    outline: none;
}
  
/* Tooltip Content Box */
.info-tooltip-content {
    visibility: hidden;
    opacity: 0;
    position: absolute;
    bottom: 130%; /* Position above the icon */
    left: 50%;
    transform: translateX(-50%);
    width: max-content;
    max-width: 240px;
    background: var(--ink);
    color: var(--paper);
    padding: 10px 14px;
    border-radius: 4px;
    font-family: var(--sans);
    font-size: 12.5px;
    line-height: 1.45;
    font-weight: 400;
    z-index: 100;
    transition: opacity 0.2s ease, visibility 0.2s ease;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    white-space: normal;
    text-transform: none;
    letter-spacing: normal;
}
  
/* Tooltip Arrow */
.info-tooltip-content::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    margin-left: -6px;
    border-width: 6px;
    border-style: solid;
    border-color: var(--ink) transparent transparent transparent;
}
  
/* Show on Hover (Desktop) or Focus/Tap (Mobile) */
.info-tooltip-wrap:hover .info-tooltip-content,
.info-tooltip-wrap:focus .info-tooltip-content {
    visibility: visible;
    opacity: 1;
}

/* --- Inline Video Demo Accordion --- */
.demo-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: .06em;
  text-transform: uppercase;
  color: var(--teal);
  background: var(--teal-soft);
  border: 1px solid var(--teal);
  padding: 4px 10px;
  border-radius: 100px;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}
.demo-toggle-btn:hover {
  background: var(--teal);
  color: var(--paper);
}
.demo-video-container {
  margin-top: 18px;
  margin-bottom: 12px;
  animation: fadeIn 0.3s ease;
}
.demo-video-wrapper {
  width: 100%;
  max-width: 380px; /* Limits the player to a compact size */
  aspect-ratio: 16 / 9; /* Modern, clean way to lock the ratio */
  overflow: hidden; 
  border-radius: 4px; 
  border: 1px solid var(--line);
  background: var(--ink);
}

.demo-video-wrapper iframe {
  width: 100%; 
  height: 100%;
  border: none;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-4px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Touch targets: on phones/tablets give small controls a thumb-sized hit area (desktop unchanged) */
@media (pointer: coarse), (max-width: 640px) {
  .unit-toggle button { min-height: 40px; min-width: 44px; }
  .demo-toggle-btn { min-height: 40px; padding: 8px 14px; }
  .conf-hr, .conf-min { min-height: 40px; }
}

/* ---- Learning-resource videos: play in place via youtube-nocookie (same approach as the Exercises page).
   Nothing is requested from YouTube's player until the person presses play. ---- */
.video-play {
  position: absolute; inset: 0; width: 100%; height: 100%;
  padding: 0; margin: 0; border: 0; background: transparent; cursor: pointer; display: block;
}
.video-play:focus-visible { outline: 3px solid var(--teal); outline-offset: -3px; }
.video-playicon {
  position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  width: 44px; height: 44px; border-radius: 50%;
  background: rgba(20,25,22,.72); color: #fff; font-size: 18px; line-height: 44px; text-align: center; padding-left: 3px; box-sizing: border-box;
  transition: background .15s ease;
}
.video-play:hover .video-playicon { background: var(--teal); }
.video-thumb-wrap iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; display: block; }
.video-ext { display: inline-block; font-size: 11.5px; color: var(--teal); padding: 0 12px 12px; text-decoration: none; }
.video-ext:hover { text-decoration: underline; }

/* ---------- Routine questions (reuses chips, test-card and radio-pair) ---------- */
.rt-q { display:flex; gap:10px 14px; align-items:center; flex-wrap:wrap; margin-top:12px; }
.rt-q .radio-pair { flex-wrap:wrap; }
.rt-q .radio-pair input { display:block; position:absolute; opacity:0; width:1px; height:1px; }
.rt-q .radio-pair label { padding:10px 12px; min-height:40px; display:inline-flex; align-items:center; }
.rt-q .radio-pair input:focus-visible + label { outline:2px solid var(--teal); outline-offset:1px; }
.browse-chip { min-height:40px; }
.rt-hint { font-size:13px; color:var(--muted); line-height:1.55; margin:6px 0 4px; }
.rt-table { width:100%; border-collapse:collapse; margin-top:12px; font-size:13px; }
.rt-table th, .rt-table td { text-align:left; padding:6px 8px; border-bottom:1px solid var(--line); }
.rt-table th:nth-child(n+2), .rt-table td:nth-child(n+2) { text-align:right; font-family:var(--mono); }
.rt-table th { font-family:var(--mono); font-size:11px; letter-spacing:.06em; text-transform:uppercase; color:var(--muted); font-weight:400; }
.rt-table .tot td { font-weight:700; border-bottom:0; }
/* The energy and hours strip stays at the top of the screen while the day is described, so the effect of each choice shows at once. */
#rt-sum { position:sticky; top:0; z-index:20; margin:0 0 12px; box-shadow:0 8px 16px -10px rgba(0,0,0,.35); }
#rt-sum .stat-card { padding:11px 16px; }
#rt-sum .stat-card.hero .v { font-size:28px; line-height:1.1; margin-top:2px; }
#rt-sum .stat-card .v { line-height:1.1; margin-top:2px; }
@media (max-width:768px) {
  #rt-sum { grid-template-columns:1.25fr 1fr; }
  #rt-sum .stat-card { padding:8px 12px; }
  #rt-sum .stat-card .k { font-size:9px; letter-spacing:.06em; }
  #rt-sum .stat-card.hero .v { font-size:24px; }
  #rt-sum .stat-card .v { font-size:20px; }
  #rt-sum .stat-card .u { font-size:10px; }
}
#rt-secs .browse-grid { margin-bottom: 14px; }
#rt-secs .cat-title { margin-top: 26px; }

/* Visually hidden, still read by screen readers and search engines */
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}

/* Touch targets (all screens): small controls get at least a 32 px hit area without changing how they look */
.unit-toggle button { min-height: 32px; min-width: 32px; }
.check-field { display: flex; align-items: center; min-height: 32px; }
.check-field label { display: inline-flex; align-items: center; min-height: 32px; cursor: pointer; }
#kyh-start-over, .empty-state a { display: inline-block; padding: 10px 4px; margin: -10px -4px; }

/* two-at-a-time pager (tests, exercises, diet) */
.tp-bar { margin:6px 0 14px; }
.tp-chip { background:none; border:1px dashed var(--amber, #c9822b); color:#7a4a12; border-radius:12px; padding:3px 10px; font:12px var(--mono, monospace); cursor:pointer; }
.result-row select, .result-row input { width:100%; max-width:100%; box-sizing:border-box; }
.decide-row { display:flex; flex-wrap:wrap; gap:6px; }
.decide-extra { margin:10px 0 0; }
.decide-note { font-size:12.5px; color:var(--muted); }
#review-bucket .rv-row { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; padding:10px 0; border-top:1px solid var(--line); }
#review-bucket .rv-name { font-size:14.5px; font-weight:600; }
#review-bucket .rv-btns { display:flex; flex-wrap:wrap; gap:6px; }
#review-bucket .rv-btns button { background:#fff; border:1px solid var(--line); padding:7px 10px; font:12px var(--mono, monospace); cursor:pointer; }
.tp-meta { display:flex; justify-content:space-between; gap:12px; margin-top:10px; font:12px var(--mono, monospace); color:var(--muted); }
.tp-skip { text-align:center; margin:14px 0 4px; font-size:13px; }

/* small chips on exercise cards, and the fold-away sections */
.meta-row { display:flex; flex-wrap:wrap; gap:6px; margin:8px 0 2px; align-items:center; }
.meta-chip { font:11px var(--mono, monospace); letter-spacing:.03em; color:var(--muted); border:1px solid var(--line); padding:2px 8px; border-radius:10px; background:#fff; }
details.more-detail > summary, details.rt-fine > summary { list-style:none; }
details.more-detail > summary::-webkit-details-marker, details.rt-fine > summary::-webkit-details-marker { display:none; }
details.more-detail > summary::before, details.rt-fine > summary::before { content:'\25B8'; display:inline-block; margin-right:8px; transition:transform .15s; }
details.more-detail[open] > summary::before, details.rt-fine[open] > summary::before { transform:rotate(90deg); }
.fq-group { margin:0 0 22px; }
.fq-title { font:600 12px var(--mono, monospace); letter-spacing:.06em; text-transform:uppercase; color:var(--teal); margin:0 0 2px; }
.fq-q { font-size:15px; margin:0 0 10px; }

/* "Did you know?" fact card (shared/facts.js): same look as the test cards and buttons */
.fact-wrap { max-width: 920px; margin: -24px auto 0; padding: 0 clamp(16px, 4vw, 48px) 40px; width: 100%; box-sizing: border-box; }
.fact-card { border: 1px solid var(--line); border-left: 3px solid var(--teal); background: var(--panel); padding: 14px 16px; }
.fact-kicker { font: 11px var(--mono); letter-spacing: .1em; text-transform: uppercase; color: var(--teal); margin-bottom: 4px; }
.fact-head { margin: 0 0 4px; font-family: var(--sans); font-size: 14.5px; font-weight: 600; color: var(--ink); }
.fact-card .fact-body { margin: 0 0 6px; font-size: 13.5px; line-height: 1.5; color: var(--ink-soft); }
.fact-src { margin: 0 0 10px; font: 11.5px var(--mono); color: var(--muted); line-height: 1.5; }
.fact-src a { color: var(--teal); }
.fact-actions { display: flex; gap: 8px; flex-wrap: wrap; }
.fact-actions .btn { padding: 9px 16px; font-size: 11.5px; }

.ex-aka { font-size: 12.5px; font-style: italic; color: var(--muted); margin: 2px 0 4px; }

/* Progress bar: one segment per item, clickable, also separates the sections */
.tp-pills { display:flex; gap:2px; padding:6px 0; border-top:1px solid var(--line); border-bottom:1px solid var(--line); }
.tp-pill { flex:1 1 0; min-width:0; height:22px; padding:0; border:0; background:none; font-size:0; cursor:pointer; position:relative; }
.tp-pill::after { content:''; position:absolute; left:0; right:0; top:8px; height:6px; background:#d9ddd5; border-radius:2px; }
.tp-pill.done::after { background:var(--teal); }
.tp-pill.later::after { background:repeating-linear-gradient(90deg, var(--amber, #c9822b) 0 3px, transparent 3px 5px); }
.tp-pill.skip::after { background:#eceee9; }
.tp-pill.cur::after { top:5px; height:12px; box-shadow:0 0 0 1px var(--ink, #1f2a24); }
.tp-pill:focus-visible { outline:2px solid var(--ink, #1f2a24); outline-offset:1px; }
/* compact "Make this list better" prompt */
.refine-panel { padding:10px 14px; }
.refine-panel .refine-row { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px 14px; }
.refine-panel .refine-row p { margin:2px 0 0; font-size:13.5px; line-height:1.45; }
.refine-panel .refine-row .btn { padding:8px 14px; font-size:11.5px; }

/* Narrow screens and large text: nothing may be wider than the window (iPhone Safari shrinks the whole page otherwise) */
@media (max-width: 640px) {
  .info-tooltip-content { position: fixed; left: 16px; right: 16px; bottom: 44px; transform: none; width: auto; max-width: none; }
  .info-tooltip-content::after { display: none; }
}
.radio-pair { flex-wrap: wrap; }
.refine-back { background:none; border:0; padding:6px 2px; cursor:pointer; font:inherit; font-size:13px; color:var(--muted); text-decoration:underline; }
.fq-title { margin-bottom:6px; }

/* Checks by age: one table, an image per age group */
.scr-wrap { max-width: 920px; margin: 0 auto; padding: 8px clamp(16px, 4vw, 48px) 32px; width: 100%; box-sizing: border-box; }
.scr-card { border: 1px solid var(--line); border-left: 3px solid var(--teal); background: var(--panel); padding: 18px clamp(14px, 3vw, 22px); }
.scr-title { margin: 2px 0 6px; font-family: var(--serif); font-size: 22px; font-weight: 600; color: var(--ink); }
.scr-lead { margin: 0 0 14px; font-size: 14.5px; line-height: 1.55; color: var(--ink-soft); }
.scr-table { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line); }
.scr-row { display: grid; grid-template-columns: 190px 1fr; gap: 14px; padding: 14px 8px; border-bottom: 1px solid var(--line); }
.scr-row.is-you { background: var(--teal-soft); }
.scr-who { display: flex; gap: 12px; align-items: center; }
.scr-art svg { width: 56px; height: 56px; display: block; }
.scr-age { font-family: var(--serif); font-size: 19px; font-weight: 600; color: var(--ink); }
.scr-sub { font-size: 12.5px; color: var(--muted); }
.scr-you { font: 10px var(--mono); letter-spacing: .08em; text-transform: uppercase; background: var(--teal); color: #fff; padding: 2px 6px; border-radius: 3px; vertical-align: middle; }
.scr-items { list-style: none; margin: 0; padding: 0; display: grid; gap: 7px; align-content: start; }
.scr-items li { display: flex; flex-wrap: wrap; gap: 4px 8px; align-items: baseline; font-size: 13.5px; line-height: 1.45; }
.scr-name { font-weight: 600; color: var(--ink); }
.scr-when { color: var(--ink-soft); }
.scr-tag { font: 10px var(--mono); letter-spacing: .05em; text-transform: uppercase; padding: 1px 6px; border-radius: 3px; background: var(--line); color: var(--ink-soft); }
.scr-women { background: var(--rose-soft); color: var(--rose); }
.scr-men { background: var(--amber-soft); color: var(--amber-text); }
.scr-smokers { background: var(--amber-soft); color: var(--amber-text); }
.scr-foot { margin: 12px 0 0; font-size: 12px; line-height: 1.5; color: var(--muted); }
.scr-foot a { color: var(--teal); }
@media (max-width: 640px) { .scr-row { grid-template-columns: 1fr; gap: 10px; } }
@media print { .scr-wrap { display: none; } }

```

---

## File: `shared\summary-page.js`

```js
/* summary-page.js -- page logic for summary.html (moved out of the HTML so editors/formatters
   that reflow HTML cannot corrupt it). Depends on the shared/*.js files loaded before it. */
const state = loadState() || {};
const profile = state.profile || {};
renderHeader('great', "KYH \u2014 You're ready");
renderFooter({ disclaimer: true });
const main = document.getElementById('main-content');
let cachedInsights = [];

const STEP_DEFS = [
  { id: 'about-you', title: 'About you', domains: ['body','lifestyle','symptoms','vitals'],
    icon: KYH_ICONS.aboutYou },
  { id: 'diagnostics', title: 'Diagnostics', domains: ['diagnostics'],
    icon: KYH_ICONS.diagnostics },
  { id: 'routine', title: 'Daily routine & movement', domains: ['routine','movement'],
    icon: KYH_ICONS.routine },
  { id: 'diet', title: 'Diet & nutrients', domains: ['diet'],
    icon: KYH_ICONS.diet }
];

const KYH_REPORT_HEADER = 'KYH \u2014 Know Your Health\nSelf-assessment findings (browser-only; not a medical diagnosis)\nKYH surfaces diagnostic tests, daily routine adjustments, and diet guidance from profile, symptoms, and other inputs.\n\n';

function insightCardHtml(i) {
  return '<div class="insight-card tone-' + esc(i.tone) + '">'
    + '<div class="insight-title">' + esc(i.title) + '</div>'
    + '<div class="insight-detail">' + esc(i.detail) + '</div>'
    + (i.next ? '<div class="insight-next"><b>What next</b>' + esc(i.next) + '</div>' : '')
    + '</div>';
}
function toneBucket(items) {
  return { act: items.filter(i => i.tone==='act'), watch: items.filter(i => i.tone==='watch'), good: items.filter(i => i.tone==='good') };
}
function toneGroupHtml(label, cls, items) {
  if (!items.length) return '';
  return '<div class="tone-group"><div class="tone-label ' + cls + '">' + label + '</div>' + items.map(insightCardHtml).join('') + '</div>';
}
const PROSE_STEPS = new Set(['about-you','diagnostics','routine','diet']);
function stepSummaryLine(step, items) {
  if (step.id==='about-you') return summarizeAboutYou(items);
  if (step.id==='diagnostics') return summarizeDiagnosticsSection(items);
  return summarizeSection(items);
}
function stepCardHtml(step, items, pfx) {
  const count = items.length;
  const detailsId = pfx + 'step-details-' + step.id;
  let headBody;
  if (!count) {
    headBody = '<div class="step-meta">No insights from this step yet</div>';
  } else if (PROSE_STEPS.has(step.id)) {
    const line = stepSummaryLine(step, items) || (count + ' insight' + (count>1?'s':'') + ' from this step.');
    headBody = '<div class="step-summary">' + esc(line) + '</div>';
  } else {
    const b = toneBucket(items);
    headBody = '<div class="step-meta">' + esc(b.act.length+' act \u00b7 '+b.watch.length+' watch \u00b7 '+b.good.length+' sustain') + '</div>';
  }
  const detailBody = count
    ? toneGroupHtml('Act','act',toneBucket(items).act) + toneGroupHtml('Watch','watch',toneBucket(items).watch) + toneGroupHtml('Sustain','good',toneBucket(items).good)
    : '<p class="step-empty">No insights from this step yet</p>';
  return '<div class="step-card" id="' + pfx + 'step-' + step.id + '">'
    + '<div class="step-card-head"><div class="step-icon" aria-hidden="true">' + step.icon + '</div>'
    + '<div style="flex:1;"><h2 class="step-title">' + esc(step.title) + '</h2>' + headBody + '</div></div>'
    + '<button type="button" class="step-toggle no-print" data-target="' + detailsId + '" aria-expanded="false">Show details &#8595;</button>'
    + '<div class="step-details" id="' + detailsId + '" hidden>' + detailBody + '</div></div>';
}
function insightsByStep(insights) {
  return STEP_DEFS.map(step => ({ step, items: insights.filter(i => step.domains.includes(i.domain)) }));
}

function formatAllFindingsText() {
  const p = profile;
  let t = KYH_REPORT_HEADER + (p.sex||'') + ' \u00b7 age ' + (p.age||'\u2014') + '\nGenerated ' + (new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}) + ', ' + new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})) + '\n\n';
  insightsByStep(cachedInsights).forEach(({step,items}) => {
    t += '=== ' + step.title.toUpperCase() + ' ===\n';
    if (!items.length) { t += '(No insights)\n\n'; return; }
    const b = toneBucket(items);
    [['ACT',b.act],['WATCH',b.watch],['SUSTAIN',b.good]].forEach(([label,list]) => {
      if (!list.length) return;
      t += '\n' + label + '\n';
      list.forEach((i,n) => { t += (n+1)+'. '+i.title+'\n '+i.detail+'\n'; if(i.next) t+=' \u2192 '+i.next+'\n'; });
    });
    t += '\n';
  });
  return t;
}

function fillPrintDocument() {
  const el = document.getElementById('print-document');
  const insEl = document.getElementById('insights');
  if (!el) return;
  let html = '<h1 style="font-family:Georgia,serif;font-weight:400;">KYH \u2014 Health findings</h1>'
    + '<p style="color:#555;font-size:13px;">' + esc(profile.sex||'') + ' \u00b7 age ' + esc(String(profile.age||'\u2014')) + '<br>' + esc((new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}) + ', ' + new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}))) + '<br>Self-assessment \u2014 not a medical diagnosis</p>';
  insightsByStep(cachedInsights).forEach(({step,items}) => {
    html += '<h2>' + esc(step.title) + '</h2>';
    if (!items.length) { html += '<p style="color:#666;">No insights from this step.</p>'; return; }
    const b = toneBucket(items);
    [['Act',b.act],['Watch',b.watch],['Sustain',b.good]].forEach(([label,list]) => {
      if (!list.length) return;
      html += '<h3 style="font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:#666;">' + label + '</h3>';
      list.forEach(i => {
        html += '<div style="margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid #ddd;"><div style="font-weight:600;">' + esc(i.title) + '</div><div style="font-size:13px;margin-top:4px;">' + esc(i.detail) + '</div>' + (i.next?'<div style="font-size:13px;margin-top:4px;"><b>What next:</b> '+esc(i.next)+'</div>':'') + '</div>';
      });
    });
  });
  el.innerHTML = html;
  if (insEl) {
    insEl.innerHTML = '<div class="cat-title">Review your insights</div>' + insightsByStep(cachedInsights).map(({step,items}) => stepCardHtml(step,items,'print-')).join('');
  }
}
function downloadText(filename, text) {
  const blob = new Blob([text], {type:'text/plain;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url; a.download=filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* --- Video helpers: matching lives in shared/videomatch.js --- */
function fmtDur(sec) { if(!sec&&sec!==0) return ''; const m=Math.floor(sec/60),s=String(sec%60).padStart(2,'0'); return m+':'+s; }
function videoCardHtml(v) {
  const th = (v._matched&&v._matched.length) ? v._matched.slice(0,3).map(t=>'<span class="tag ok">'+esc(t)+'</span>').join('') : '<span class="tag">Popular</span>';
  return '<div class="video-card">'
    + '<div class="video-thumb-wrap"><button type="button" class="video-play" data-vid="'+esc(v.id)+'" aria-label="Play video: '+esc(v.title)+'">'
    + '<img src="'+esc(v.thumbnail)+'" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src=\'https://i.ytimg.com/vi/'+esc(v.id)+'/hqdefault.jpg\';">'
    + '<span class="video-playicon" aria-hidden="true">&#9654;</span>'
    + '<span class="video-duration">'+fmtDur(v.duration)+'</span></button></div>'
    + '<div class="video-title">'+esc(v.title)+'</div><div class="video-tags">'+th+'</div>'
    + '<a class="video-ext" href="'+esc(v.url)+'" target="_blank" rel="noopener">Open on YouTube &#8599;</a></div>';
}
function videoSourceBlockHtml(title, vids, pfx) {
  if (!vids.length) return '';
  const top=vids.slice(0,3), rest=vids.slice(3);
  return '<div class="video-source-title">'+title+'</div>'
    + '<div class="video-grid">'+top.map(videoCardHtml).join('')+'</div>'
    + (rest.length ? '<div class="video-grid" id="'+pfx+'-extra" style="display:none;margin-top:12px;">'+rest.map(videoCardHtml).join('')+'</div>'
      + '<button type="button" class="btn secondary" id="'+pfx+'-more-btn" data-count="'+rest.length+'" style="margin-bottom:16px;">Show '+rest.length+' more &#8595;</button>' : '');
}

/* --- Wire helpers --- */
function wireStepToggles() {
  document.querySelectorAll('.step-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = document.getElementById(btn.dataset.target); if(!t) return;
      const hidden = t.hasAttribute('hidden');
      if (hidden) { t.removeAttribute('hidden'); btn.textContent='Hide details \u2191'; btn.setAttribute('aria-expanded','true'); }
      else { t.setAttribute('hidden',''); btn.textContent='Show details \u2193'; btn.setAttribute('aria-expanded','false'); }
    });
  });
}
function wireExportActions() {
  const sv = document.getElementById('btn-save-findings');
  const pr = document.getElementById('btn-print-findings');
  if (sv) sv.addEventListener('click', () => { downloadText('KYH-findings-'+new Date().toISOString().slice(0,10)+'.txt', formatAllFindingsText()); });
  // "Print doctor brief" is the main finish: it uses the same print path as the brief panel
  if (pr) pr.addEventListener('click', () => {
    const pb = document.getElementById('btn-print-brief');
    if (pb) { pb.click(); return; }
    clearPrintMode(); fillPrintDocument(); window.print();
  });
  // Sharing the app (never answers): discovery is the point
  const sh = document.getElementById('btn-share-kyh');
  if (sh) sh.addEventListener('click', () => {
    const link = (window.FACTS_SHARE_BASE || 'https://vividnova.com/kyh/') + '?ref=finish';
    const text = 'I used KYH to get ready for my doctor visit: a starter list of tests and a one-page brief of questions. Free and private, nothing leaves the browser.';
    if (window.KYH_SHARE) window.KYH_SHARE({ title: 'KYH: Know Your Health', text: text, url: link }, sh);
    else if (!window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + link), '_blank')) alert('Copy this link to share: ' + link);
  });
}
function wireVideoShowMore() {
  document.querySelectorAll('[id$="-more-btn"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const pfx = btn.id.replace(/-more-btn$/, '');
      const ex = document.getElementById(pfx + '-extra');
      if (!ex) return;
      const showing = ex.style.display !== 'none';
      ex.style.display = showing ? 'none' : 'grid';
      btn.textContent = showing ? 'Show ' + btn.dataset.count + ' more \u2193' : 'Show fewer \u2191';
    });
  });
}
function wireAIPrompt(opts) {
  const sel = document.getElementById('ai-prompt-select');
  const disp = document.getElementById('ai-prompt-display');
  function render() { if(sel&&disp) disp.textContent = opts[sel.value]||''; }
  if (sel) { sel.addEventListener('change', render); render(); }
  const cp = document.getElementById('copy-prompt-btn');
  if (cp) cp.addEventListener('click', () => {
    const text = opts[sel?sel.value:'all']||'';
    navigator.clipboard.writeText(text).then(() => { cp.textContent='Copied \u2713'; setTimeout(()=>{ cp.textContent='Copy this prompt'; },2000); });
  });
}
function wireOutcomeCards() {
  const cards  = document.querySelectorAll('.outcome-card[data-panel]');
  const panels = document.querySelectorAll('.outcome-panel');
  function closeAll() {
    cards.forEach(c => { c.classList.remove('is-active'); c.setAttribute('aria-expanded','false'); });
    panels.forEach(p => p.classList.remove('is-open'));
  }
  cards.forEach(card => {
    card.addEventListener('click', () => {
      const panel = document.getElementById(card.dataset.panel);
      if (!panel) return;
      const isOpen = panel.classList.contains('is-open');
      closeAll();
      if (!isOpen) {
        card.classList.add('is-active');
        card.setAttribute('aria-expanded','true');
        panel.classList.add('is-open');
        setTimeout(() => panel.scrollIntoView({behavior:'smooth',block:'nearest'}), 50);
      }
    });
  });
}

/* --- Your insights: running summary + AI guidance --- */
const RS_SECTIONS = [
  { id: 'diag', title: 'Diagnostics', sub: 'Includes profile, symptom and vitals signals',
    domains: ['diagnostics','vitals','body','lifestyle','symptoms'],
    icon: KYH_ICONS.rsDiagnostics },
  { id: 'routine', title: 'Daily routine', sub: 'Sleep, sitting, movement and exercise',
    domains: ['routine','movement'],
    icon: KYH_ICONS.rsRoutine },
  { id: 'diet', title: 'Diet', sub: 'Calories, nutrients and food patterns',
    domains: ['diet'],
    icon: KYH_ICONS.rsDiet }
];
const RS_MAX = 5;
// "Go back and fill this in" nudges are about the app, not the person's health -- they stay in the full detail, not the ranked summary.
const RS_SKIP = new Set(['diag-none','routine-none','routine-partial','move-intake-nudge','diet-none','diet-partial','diet-intake-nudge']);
function runningSummaryHtml(insights) {
  const body = RS_SECTIONS.map(sec => {
    // buildInsights already orders by tone (act, then watch) and priority.
    const items = insights.filter(i => sec.domains.includes(i.domain) && (i.tone === 'act' || i.tone === 'watch') && !RS_SKIP.has(i.id));
    const shown = items.slice(0, RS_MAX);
    let inner;
    if (!shown.length) {
      inner = '<p class="rs-empty">Nothing stands out here right now. The full detail below still lists what is going well.</p>';
    } else {
      inner = '<ol class="rs-list">' + shown.map((i, n) =>
        '<li class="rs-item"><span class="rs-num">' + (n + 1) + '</span><div>'
        + '<div class="rs-title">' + esc(i.title) + '<span class="rs-pri ' + (i.tone === 'act' ? 'high' : 'mid') + '">' + (i.tone === 'act' ? 'Higher priority' : 'Worth watching') + '</span></div>'
        + '<div class="rs-detail">' + esc(i.detail) + '</div>'
        + (i.next ? '<div class="rs-idea"><b>One option</b>' + esc(i.next) + '</div>' : '')
        + '</div></li>').join('') + '</ol>'
        + (items.length > RS_MAX ? '<p class="rs-more">+ ' + (items.length - RS_MAX) + ' more in the full detail below</p>' : '');
    }
    return '<div class="rs-section"><div class="rs-head"><div class="rs-ic" aria-hidden="true">' + sec.icon + '</div>'
      + '<div><h3>' + esc(sec.title) + '</h3><div class="rs-sub">' + esc(sec.sub) + '</div></div></div>' + inner + '</div>';
  }).join('');
  return '<p class="rs-intro">A running summary of what your answers point to, ordered within each area. These are observations to think about and discuss, not instructions.</p>' + body;
}
function aiGuideHtml() {
  return '<div class="ai-guide"><h3>Using the AI prompts</h3>'
    + '<p class="lede2">One way to go about it, if you decide to use an AI assistant alongside your doctor.</p>'
    + '<ol>'
    + '<li><b>Consider a private session first.</b> An incognito or private browser window, or the temporary / incognito chat option many assistants offer, typically keeps the conversation out of your regular history. Settings differ between tools, so it is worth checking how yours handles saved chats.</li>'
    + '<li><b>Pick the prompt closest to your question.</b> Diagnostics, movement and diet each have their own, or you can use the combined one (see <em>AI action prompt</em> above).</li>'
    + '<li><b>Keep identifying details out.</b> The prompts include age, sex, symptoms and findings, but no name or contact details. You may prefer to keep it that way when you add follow-up questions.</li>'
    + '<li><b>Treat answers as things to check.</b> Assistants can be wrong or overconfident. Anything that stands out is a good candidate to raise with your doctor rather than act on alone.</li>'
    + '<li><b>Bring the useful bits to your visit.</b> The one-page <em>Doctor brief</em> is a handy place to collect your questions.</li>'
    + '</ol></div>';
}

/* --- Doctor brief preview scaling + printing --- */
let briefZoomed = false;
function fitBriefPreview() {
  const wrap = document.getElementById('db-preview-wrap');
  const scaler = document.getElementById('db-preview-scaler');
  const sheet = scaler && scaler.querySelector('.db-sheet');
  const zbtn = document.getElementById('btn-zoom-brief');
  if (!wrap || !sheet) return;
  scaler.style.transform = 'none';
  const avail = wrap.clientWidth - 24;
  const natW = sheet.offsetWidth, natH = sheet.offsetHeight;
  if (!natW || avail <= 0) return;
  const fit = Math.min(1, avail / natW);
  // On a phone the whole sheet shrinks too far to read, so offer a full-size view that scrolls sideways.
  const small = fit < 0.7;
  if (zbtn) { zbtn.style.display = small ? 'inline-block' : 'none'; zbtn.textContent = briefZoomed ? 'Fit to screen' : 'Enlarge to read'; }
  const k = (small && briefZoomed) ? 1 : fit;
  wrap.classList.toggle('zoomed', small && briefZoomed);
  scaler.style.transform = 'scale(' + k + ')';
  scaler.style.width = natW + 'px';
  wrap.style.height = Math.ceil(natH * k + 24) + 'px';
}
function clearPrintMode() { document.body.removeAttribute('data-print'); }
function printDoctorBrief() {
  document.body.setAttribute('data-print', 'brief');
  // Desktop fires afterprint; some mobile browsers don't, so the next touch on the page also resets it.
  window.addEventListener('afterprint', clearPrintMode, { once: true });
  document.addEventListener('pointerdown', clearPrintMode, { once: true });
  window.print();
}

/* --- Main render --- */
function render() {
  if (!profile.sex) {
    main.innerHTML = '<div class="empty-state">No profile found. <a href="profile.html">Start here \u2192</a></div>';
    return;
  }
  try { cachedInsights = typeof buildInsights==='function' ? (buildInsights(state)||[]) : []; }
  catch(e) { console.error(e); cachedInsights=[]; }

  fillPrintDocument();

  const byStep = insightsByStep(cachedInsights);
  const total  = cachedInsights.length;

  const aiPrompt = typeof buildInsightAIPrompt==='function' ? buildInsightAIPrompt(state,cachedInsights) : {full:'',header:'',sections:[]};
  const {symptomTags,contextTags} = deriveInterestTags(state);
  const pickedSources = VIDEO_SOURCES.map(src => ({
    ...src,
    pfx: src.pfx + '-sum',
    vids: pickTopVideos(window[src.globalVar], symptomTags, contextTags, 9),
  }));

  const AI_OPTS = {all: aiPrompt.full};
  aiPrompt.sections.forEach(s => { AI_OPTS[s.key]=s.withContext; });

  const iconDoctor = KYH_ICONS.doctor;
  const iconAI     = KYH_ICONS.ai;
  const iconLearn  = KYH_ICONS.learn;
  const iconSnap   = KYH_ICONS.snap;
  const chevron    = '<span class="card-chevron">&#8964;</span>';
  const execSummary = total ? buildExecutiveSummary(state, cachedInsights) : '';

  const doctorPanel = '<p style="font-size:14px;margin:0 0 12px;">A one-page sheet to print and take with you. It lists questions to ask, not conclusions. Choose <b>A4</b> in the print dialog (or save as PDF).</p>'
    + '<div class="db-input"><label for="db-history">Past visits, hospital stays, medicines, allergies &mdash; anything your doctor should know</label>'
    + '<textarea id="db-history" rows="6" maxlength="600" placeholder="e.g. Jan 2024: admitted 2 days for dengue. On thyroxine 50 mcg since 2022. Allergic to penicillin. Last saw Dr. Rao (physician) in June."></textarea>'
    + '<div class="db-input-meta"><span>Optional. Printed on your brief exactly as typed. Kept in this browser only and not used in the AI prompts.</span><span id="db-history-count">0 / 600</span></div></div>'
    + '<button type="button" class="db-zoom-btn" id="btn-zoom-brief">Enlarge to read</button>'
    + '<div class="db-preview-wrap" id="db-preview-wrap"><div class="db-preview-scaler" id="db-preview-scaler"><div id="db-preview"></div></div></div>'
    + '<button type="button" class="btn" id="btn-print-brief" style="margin:0 0 4px;">Print doctor brief</button>';

  const aiPanel = '<p style="font-size:14px;margin:0 0 6px;">Three ready-to-copy prompts, or all together &mdash; pick the conversation you want to have.</p>'
    + '<p style="font-size:12.5px;color:var(--muted);margin:0 0 16px;">Tip: consider a private / incognito session first. More on this under <em>Your insights</em>.</p>'
    + '<div class="field" style="max-width:440px;margin-bottom:16px;"><label class="intake-label" for="ai-prompt-select">Choose a prompt</label>'
    + '<select id="ai-prompt-select"><option value="all">All three together, with shared context</option>'
    + aiPrompt.sections.map(s=>'<option value="'+esc(s.key)+'">'+esc(s.label)+'</option>').join('')
    + '</select></div><div class="prompt-box" id="ai-prompt-display" tabindex="0" role="region" aria-label="AI prompt text"></div>'
    + '<button type="button" class="btn" id="copy-prompt-btn" style="margin:0 0 4px;" aria-live="polite">Copy this prompt</button>';

  const learnPanel = pickedSources.some(s => s.vids.length)
    ? '<p style="font-size:14px;margin:0 0 4px;">Ranked by relevance to your symptoms and risk profile.</p>'
      + '<p style="font-size:12.5px;color:var(--muted);margin:0 0 14px;">These are third-party videos from independent creators, shown for general education. They are not made or endorsed by KYH and are not a substitute for your doctor\'s advice. Video pictures are loaded from YouTube, so YouTube can see which videos are shown here; KYH itself does not.</p>'
      + pickedSources.map(s => videoSourceBlockHtml(s.label, s.vids, s.pfx)).join('')
    : '<p class="lede" style="color:var(--muted);">No videos in our library match your answers yet.</p>';

  const insightsPanel = runningSummaryHtml(cachedInsights) + aiGuideHtml()
    + '<div class="detail-divider">Full detail by step</div>'
    + byStep.map(({step,items}) => stepCardHtml(step,items,'panel-')).join('');

  main.innerHTML =
    '<div class="summary-hero no-print">'
    + '<h1>You took the first step toward <em>great</em>.</h1>'
    + '<p class="sub">Your private health picture is ready. Nothing left this browser.</p></div>'
    + (execSummary
      ? '<div class="note-block teal exec-summary no-print" style="margin-bottom:28px;">'+esc(execSummary)+'</div>'
      : '<p class="lede no-print" style="margin-bottom:28px;">Choose how you want to use what you built.</p>')
    + '<div class="outcome-grid action-grid no-print" style="margin-bottom:12px;">'
    + '<button class="outcome-card" data-panel="panel-doctor" aria-expanded="false"><div class="icon-lg">'+iconDoctor+'</div><div class="verb">Consult</div><h3 role="heading" aria-level="2">Doctor brief</h3><p>A printable one-page sheet of tests, exercises and diet questions for your visit.</p>'+chevron+'</button>'
    + '<button class="outcome-card" data-panel="panel-ai" aria-expanded="false"><div class="icon-lg">'+iconAI+'</div><div class="verb">Plan</div><h3 role="heading" aria-level="2">AI action prompt</h3><p>Copy an insight-based prompt into ChatGPT, Claude, or any assistant.</p>'+chevron+'</button>'
    + '<button class="outcome-card" data-panel="panel-learn" aria-expanded="false"><div class="icon-lg">'+iconLearn+'</div><div class="verb">Learn</div><h3 role="heading" aria-level="2">Learning resources</h3><p>Videos matched to your symptoms, routine, and diet signals.</p>'+chevron+'</button>'
    + '<button class="outcome-card" data-panel="panel-insights" aria-expanded="false"><div class="icon-lg">'+iconSnap+'</div><div class="verb">Review</div><h3 role="heading" aria-level="2">Your insights</h3><p>A prioritised summary of diagnostics, routine and diet, plus tips for using the AI prompts.</p>'+chevron+'</button>'
    + '</div>'
    + '<div class="outcome-panels no-print">'
    + '<div class="outcome-panel" id="panel-doctor"><div class="panel-inner">'+doctorPanel+'</div></div>'
    + '<div class="outcome-panel" id="panel-ai"><div class="panel-inner">'+aiPanel+'</div></div>'
    + '<div class="outcome-panel" id="panel-learn"><div class="panel-inner">'+learnPanel+'</div></div>'
    + '<div class="outcome-panel" id="panel-insights"><div class="panel-inner">'+insightsPanel+'</div></div>'
    + '</div>'
    + '<div class="note-block teal no-print" style="margin-bottom:28px;"><span class="k">Your data, your call</span> Your answers stay in this browser and are not uploaded anywhere. Saving or printing is optional and makes a copy that you control.</div>'
    + '<div class="page-footer-nav no-print"><a href="diet.html" class="btn secondary">&larr; Back</a>'
    + '<div style="display:flex;flex-wrap:wrap;gap:10px;">'
    + '<button type="button" class="btn secondary" id="btn-save-findings">Save findings</button>'
    + '<button type="button" class="btn secondary" id="btn-share-kyh">Share KYH</button>'
    + '<button type="button" class="btn" id="btn-print-findings">Print doctor brief</button></div></div>';

  wireOutcomeCards();
  // The Doctor Brief is the main deliverable: show it open, no extra click.
  (function () { const c = document.querySelector('.outcome-card[data-panel="panel-doctor"]'), pn = document.getElementById('panel-doctor'); if (c && pn) { c.classList.add('is-active'); c.setAttribute('aria-expanded', 'true'); pn.classList.add('is-open'); } })();
  wireAIPrompt(AI_OPTS);
  wireVideoShowMore();
  wireStepToggles();
  wireExportActions();

  if (window.KYHDoctorBrief) {
    KYHDoctorBrief.mountDoctorBrief(document.getElementById('db-preview'), state);
    KYHDoctorBrief.mountDoctorBrief(document.getElementById('db-print-root'), state);
  }
  const hist = document.getElementById('db-history');
  if (hist && window.KYHDoctorBrief) {
    const counter = document.getElementById('db-history-count');
    const max = KYHDoctorBrief.HISTORY_MAX;
    hist.value = KYHDoctorBrief.getHistory();
    const paint = () => { counter.textContent = hist.value.length + ' / ' + max; };
    paint();
    let t = null;
    hist.addEventListener('input', () => {
      paint();
      KYHDoctorBrief.setHistory(hist.value);
      clearTimeout(t);
      t = setTimeout(() => {
        KYHDoctorBrief.mountDoctorBrief(document.getElementById('db-preview'), state);
        KYHDoctorBrief.mountDoctorBrief(document.getElementById('db-print-root'), state);
        fitBriefPreview();
      }, 150);
    });
  }
  const zb = document.getElementById('btn-zoom-brief');
  if (zb) zb.addEventListener('click', () => { briefZoomed = !briefZoomed; fitBriefPreview(); });
  const pb = document.getElementById('btn-print-brief');
  if (pb) pb.addEventListener('click', printDoctorBrief);
  fitBriefPreview();
  window.addEventListener('resize', fitBriefPreview);
  document.querySelectorAll('.outcome-card[data-panel="panel-doctor"]').forEach(c => c.addEventListener('click', () => setTimeout(fitBriefPreview, 60)));
}

render();

```

---

## File: `shared\utils.js`

```js
/* ============================================================
   KYH (Know Your Health) — shared utilities used by every page.
   Handles: cross-page state, unit conversion, range parsing,
   dataset matching, and the reference-range gauge component.
   ============================================================ */

const STATE_KEY = 'chart_state_v1';
const REMEMBER_KEY = 'kyh_remember_v1';
const URL_PAYLOAD_MAX = 1800; // stay safely under common proxy limits

/* ---------- Clinical Routing Constants ---------- */
const GROUP_ORDER = [
  'Cardiometabolic', 
  'Cardiovascular', 
  'Metabolic', 
  'Female Specific', 
  'Age Specific', 
  'Low Risk'
];

const NO_SYMPTOM_FALLBACK = {
  'Cardiometabolic': 'no specific symptom — cardiometabolic baseline',
  'Cardiovascular': 'no specific symptom — cardiovascular baseline',
  'Metabolic': 'no specific symptom — metabolic baseline',
  'Female Specific': 'no specific symptom — female biomechanical baseline',
  'Age Specific': 'no specific symptom — longevity and balance baseline',
  'Low Risk': 'no specific symptom — general baseline'
};

/* ---------- Cross-page state ----------
   Default: sessionStorage only (cleared when the tab/window closes).
   Nothing is kept after the tab closes unless the person saves a .kyh file (Save, shared/vault.js).
   An older "remember on this device" copy in localStorage is read once, then removed (purgeLegacyRemember).
   State also travels as a base64 payload between pages as a backup
   (for file:// multi-page testing, or when storage is blocked).

   PRIVACY: that payload lives in the URL #fragment (#d=...), never in the
   query string. Browsers do not send the fragment to the server or in the
   Referer header, so health data cannot reach server logs, proxies or
   third parties. Once the state is safely in sessionStorage the fragment is
   removed from the address bar (see scrubStateFromUrl). Legacy ?d= links
   are still read, then removed, so old bookmarks keep working. */

/* Read a value from the #fragment (#k=v&k2=v2); fall back to the legacy query string. */
function getUrlParam(key) {
  const parts = location.hash.replace(/^#/, '').split('&');
  for (const part of parts) {
    if (part.indexOf(key + '=') === 0) {
      try { return decodeURIComponent(part.slice(key.length + 1)); } catch (e) { return null; }
    }
  }
  return new URLSearchParams(location.search).get(key);
}

/* Remove the state payload from the address bar once it is stored safely.
   If storage is unavailable the URL is the only copy, so leave it alone. */
function scrubStateFromUrl() {
  if (!(window.history && history.replaceState)) return;
  if (!location.hash && !location.search) return;
  try {
    if (sessionStorage.getItem(STATE_KEY) === null) return;
  } catch (e) { return; }
  try {
    const q = new URLSearchParams(location.search);
    q.delete('d');
    const newSearch = q.toString() ? '?' + q.toString() : '';
    const keep = location.hash.replace(/^#/, '').split('&').filter(p => p && p.indexOf('d=') !== 0);
    const newHash = keep.length ? '#' + keep.join('&') : '';
    if (newSearch === location.search && newHash === location.hash) return;
    history.replaceState(history.state, '', location.pathname + newSearch + newHash);
  } catch (e) { /* ignore: cosmetic only */ }
}

function isRememberEnabled() {
  try {
    return localStorage.getItem(REMEMBER_KEY) === '1';
  } catch (e) {
    return false;
  }
}

/* The "Remember my progress" option is gone (Save/Open replaced it). Remove any copy an earlier visit left on this device. */
function purgeLegacyRemember() {
  try {
    const h = localStorage.getItem('kyh_brief_history_v1');                       // keep Doctor Brief notes for this tab
    if (h != null && sessionStorage.getItem('kyh_brief_history_v1') == null) sessionStorage.setItem('kyh_brief_history_v1', h);
  } catch (e) { /* ignore */ }
  try {
    localStorage.removeItem(REMEMBER_KEY); localStorage.removeItem(STATE_KEY); localStorage.removeItem('kyh_brief_history_v1');
  } catch (e) { /* ignore */ }
}

/* Defence in depth for state arriving via a link (#d= / ?d=): the link is
   untrusted input. Keep only known top-level keys, drop prototype-polluting
   keys, cap size/depth, and strip < > from every string so it can never be
   turned into markup even if some page forgets to escape it. */
const STATE_ALLOWED_KEYS = ['acknowledgedLimitations','profile','vitals','diagnostics','routine','exercises','diet'];
// Active-care symptoms the app does not take (About page scope). Kept out of the picker and out of incoming state.
window.RED_FLAG_SYMPTOMS = new Set(['Chest Pain', 'Fainting / Passing Out', 'Blood in Stool', 'Palpable Lump']);

/* Derived flags: pseudo-symptoms worked out from the profile. They are never shown in the
   symptom picker and never stored in profile.symptoms (so they stay out of links, the Doctor
   Brief and symptom matching). Data files can name them in `contraindications`, and
   derivedFlags(profile) is the place to widen the check when exercises, tests or diet items
   specific to older adults are added.
   NEEDS PHYSICIAN REVIEW: SENIOR_AGE is a placeholder cut-off (India's legal senior-citizen
   age is 60; many clinical guidelines use 65). */
window.SENIOR_AGE = 65;
window.SENIOR_FLAG = 'Senior Citizen';
window.DERIVED_FLAGS = new Set([window.SENIOR_FLAG]);
window.derivedFlags = function (profile) {
  const flags = [];
  const age = Number(profile && profile.age);
  if (age >= window.SENIOR_AGE) flags.push(window.SENIOR_FLAG);
  return flags;
};

function sanitizeIncomingState(input) {
  const BAD = { '__proto__': 1, 'constructor': 1, 'prototype': 1 };
  function clean(v, depth) {
    if (depth > 8) return undefined;
    if (typeof v === 'string') return v.slice(0, 500).replace(/[<>]/g, '');
    if (typeof v === 'number') return isFinite(v) ? v : undefined;
    if (typeof v === 'boolean' || v === null) return v;
    if (Array.isArray(v)) return v.slice(0, 300).map(x => clean(x, depth + 1)).filter(x => x !== undefined);
    if (typeof v === 'object') {
      const out = {};
      Object.keys(v).slice(0, 300).forEach(k => {
        if (BAD[k]) return;
        const c = clean(v[k], depth + 1);
        if (c !== undefined) out[k.slice(0, 80).replace(/[<>]/g, '')] = c;
      });
      return out;
    }
    return undefined;
  }
  const out = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) return out;
  STATE_ALLOWED_KEYS.forEach(k => { if (k in input) { const c = clean(input[k], 0); if (c !== undefined) out[k] = c; } });
  if (out.profile && Array.isArray(out.profile.symptoms)) out.profile.symptoms = out.profile.symptoms.filter(x => !window.RED_FLAG_SYMPTOMS.has(x));
  return out;
}

function loadState() {
  let fromUrl = null;
  const payload = getUrlParam('d');
  if (payload) {
    try {
      const binary = atob(payload);
      const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
      const json = new TextDecoder().decode(bytes);
      fromUrl = sanitizeIncomingState(JSON.parse(json));
    } catch (e) { /* ignore malformed payloads */ }
  }

  let fromSession = null;
  let fromLocal = null;
  try {
    const raw = sessionStorage.getItem(STATE_KEY);
    if (raw) fromSession = JSON.parse(raw);
  } catch (e) { /* storage unavailable */ }

  try {
    if (isRememberEnabled()) {
      const raw = localStorage.getItem(STATE_KEY);
      if (raw) fromLocal = JSON.parse(raw);
    }
  } catch (e) { /* ignore */ }

  // Merge: local (resume) < session < URL (latest navigation wins)
  const state = Object.assign({}, fromLocal || {}, fromSession || {}, fromUrl || {});
  // Scope guard: adults only, and not while pregnant. Any step page reached with
  // such a profile (stale storage, edited link) goes back to Profile, which shows the pause.
  const sp = state.profile || {};
  const outOfScope = (Number(sp.age) > 0 && Number(sp.age) < 18) || sp.reproStatus === 'Currently pregnant';
  if (outOfScope && !/(profile|index|about|not-ready)\.html$|\/$/.test(location.pathname)) {
    location.replace('profile.html');
  }
  persistState(state);
  purgeLegacyRemember();       // anything remembered earlier is now in this tab's session; the file is the way to keep it
  scrubStateFromUrl();
  return state;
}

function persistState(state) {
  try {
    sessionStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch (e) { /* ignore */ }
}

function encodeStateParam(state) {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach(b => { binary += String.fromCharCode(b); });
  return encodeURIComponent(btoa(binary));
}

function goTo(url, state) {
  persistState(state);

  const isFile = location.protocol === 'file:';
  let href = url;

  try {
    const payload = encodeStateParam(state);
    // Carry the payload in the #fragment (never sent to the server), not the
    // query string. On https only when it is still small; on file:// always,
    // so multi-page local testing still works.
    if (isFile || payload.length <= URL_PAYLOAD_MAX) {
      href = url + (url.includes('#') ? '&' : '#') + 'd=' + payload;
    }
  } catch (e) {
    // encoding failed → navigate without the payload
  }

  location.href = href;
}

/* ---------- Unit conversion ---------- */
const CM_PER_IN = 2.54;
const KG_PER_LB = 0.45359237;

function cmToFtIn(cm) {
  const totalIn = cm / CM_PER_IN;
  let ft = Math.floor(totalIn / 12);
  let inch = Math.round((totalIn - ft * 12) * 10) / 10;
  if (inch >= 12) { ft += 1; inch -= 12; }
  return { ft, inch };
}
function ftInToCm(ft, inch) { return (Number(ft || 0) * 12 + Number(inch || 0)) * CM_PER_IN; }
function cmToInFlat(cm) { return cm / CM_PER_IN; }
function inFlatToCm(inch) { return inch * CM_PER_IN; }
function kgToLb(kg) { return kg / KG_PER_LB; }
function lbToKg(lb) { return lb * KG_PER_LB; }

/* ---------- Range parsing (drives the diet/routine/diagnostics matching) ---------- */
function parseRange(str) {
  if (!str) return [-Infinity, Infinity];
  let s = String(str).trim();
  if (s.toLowerCase() === 'all') return [-Infinity, Infinity];
  s = s.replace(/cm/gi, '').trim();
  if (s.startsWith('>=')) return [parseFloat(s.slice(2)), Infinity];
  if (s.startsWith('<=')) return [-Infinity, parseFloat(s.slice(2))];
  if (s.startsWith('>')) return [parseFloat(s.slice(1)), Infinity];
  if (s.startsWith('<')) return [-Infinity, parseFloat(s.slice(1))];
  if (s.endsWith('+')) return [parseFloat(s.slice(0, -1)), Infinity];
  if (s.includes('-')) {
    const parts = s.split('-');
    const lo = parseFloat(parts[0]);
    const hi = parseFloat(parts[1]);
    if (!isNaN(lo) && !isNaN(hi)) return [lo, hi];
  }
  const n = parseFloat(s);
  return isNaN(n) ? [-Infinity, Infinity] : [n, n];
}

function ageRelevancyMatch(str, age) {
  if (!str) return true;
  age = Number(age);
  if (isNaN(age)) return true;
  return String(str).split(';').some(tok => {
    const t = tok.trim();
    if (!t || t.toLowerCase() === 'all') return true;
    // Explicit inclusive operators
    if (t.startsWith('>=')) return age >= parseFloat(t.slice(2));
    if (t.startsWith('<=')) return age <= parseFloat(t.slice(2));
    // Bare > / < : treat as inclusive for screening thresholds
    // e.g. ">40" means age 40 and above (same clinical intent as ">=40")
    if (t.startsWith('>')) return age >= parseFloat(t.slice(1));
    if (t.startsWith('<')) return age <= parseFloat(t.slice(1));
    if (t.includes('-')) {
      const [a, b] = t.split('-').map(x => parseFloat(x));
      return age >= a && age <= b;
    }
    return age === parseFloat(t);
  });
}

function genderMatch(str, sex) {
  if (!str) return true;
  return str.toLowerCase() === 'all' || str.toLowerCase() === sex.toLowerCase();
}
function profileMatch(str, activeCats) {
  return str.split(';').map(s => s.trim()).some(t => activeCats.includes(t));
}

/* Nearest-match row picker — handles inconsistent/overlapping bucket labels
   in the diet & routine sheets by scoring on containment first, distance second. */
function pickBestRow(rows, sex, crit) {
  const candidates = rows.filter(r => r.sex.toLowerCase() === sex.toLowerCase());
  let best = null, bestContain = -1, bestDist = Infinity;
  for (const r of candidates) {
    let contain = 0, dist = 0;
    if (crit.age !== undefined) {
      const [lo, hi] = parseRange(r.age);
      if (crit.age >= lo && crit.age <= hi) contain++;
      else dist += Math.min(Math.abs(crit.age - lo), Math.abs(crit.age - hi)) / 5;
    }
    if (crit.bmi !== undefined) {
      const [lo, hi] = parseRange(r.bmi);
      if (crit.bmi >= lo && crit.bmi <= hi) contain++;
      else dist += Math.min(Math.abs(crit.bmi - lo), Math.abs(crit.bmi - hi)) / 3;
    }
    if (crit.waist !== undefined) {
      const [lo, hi] = parseRange(r.waist);
      if (crit.waist >= lo && crit.waist <= hi) contain++;
      else dist += Math.min(Math.abs(crit.waist - lo), Math.abs(crit.waist - hi)) / 10;
    }
    if (crit.activity !== undefined && r.activity !== undefined) {
      if (r.activity === crit.activity) contain++;
      else dist += 1.5;
    }
    if (contain > bestContain || (contain === bestContain && dist < bestDist)) {
      best = r; bestContain = contain; bestDist = dist;
    }
  }
  return best;
}

/* ---------- Derived profile metrics ---------- */
function computeBMI(weightKg, heightCm) { return weightKg / Math.pow(heightCm / 100, 2); }
function computeWHtR(waistCm, heightCm) { return waistCm / heightCm; }

/* Height and weight are optional on the profile. Without them, energy, calorie and water figures use a typical
   body size (70 kg, 168 cm). Every place that shows such a figure must say so, so nobody reads a typical-body
   number as their own. */
const TYPICAL_BODY_TEXT = 'a typical body size (70 kg, 168 cm)';
function bodySizeAssumed(profile) {
  return !(Number(profile && profile.weightKg) > 0 && Number(profile && profile.heightCm) > 0);
}
function bodySizeNoticeHtml(profile, returnPage) {
  if (!bodySizeAssumed(profile)) return '';
  return '<div class="note-block" style="margin-bottom:22px;font-size:13.5px;line-height:1.6;" role="note">' +
    '<span class="k">Typical body size used</span> ' +
    'Energy and calorie figures here use ' + TYPICAL_BODY_TEXT + ' because you have not added your height and weight. ' +
    '<a href="profile.html#refine&amp;next=' + (returnPage || 'diagnostics.html') + '">Add them</a> to make the numbers yours.</div>';
}

/** Default on: this app is built for India. Uncheck for generic WHO adult cutoffs. */
function usesIndiaCutoffs(profile) {
  if (profile && profile.adjustForIndia === false) return false;
  return true;
}

function bodyCutoffs(profile) {
  if (usesIndiaCutoffs(profile)) {
    return {
      bmiOver: 23,
      bmiObese: 27.5,
      waistMaleCm: 90,
      waistFemaleCm: 80
    };
  }
  return {
    bmiOver: 25,
    bmiObese: 30,
    waistMaleCm: 94,
    waistFemaleCm: 80
  };
}

function bmiClass(bmi, profile) {
  const n = Number(bmi);
  if (isNaN(n)) return null;
  const c = bodyCutoffs(profile);
  if (n < 18.5) return 'under';
  if (n < c.bmiOver) return 'normal';
  if (n < c.bmiObese) return 'over';
  return 'obese';
}

function bmiTag(bmi, profile) {
  const kind = bmiClass(bmi, profile);
  const india = usesIndiaCutoffs(profile);
  const suffix = india ? ' · India' : '';
  if (kind === 'under') return ['Underweight' + suffix, 'var(--amber)'];
  if (kind === 'normal') return ['Normal range' + suffix, 'var(--teal)'];
  if (kind === 'over') return ['Overweight' + suffix, 'var(--amber)'];
  return ['Obesity range' + suffix, 'var(--rose)'];
}
function whtrTag(r) {
  if (r < 0.4) return ['Low (verify BMI too)', 'var(--amber)'];
  if (r < 0.5) return ['Healthy range', 'var(--teal)'];
  if (r < 0.6) return ['Increased risk', 'var(--amber)'];
  return ['High risk', 'var(--rose)'];
}

/* Shared smoking & alcohol values (profile.html stores these exact strings).
   Older sessions may still have "Former smoker" or "Occasionally". */
const LIFESTYLE_VALUES = ['Never', 'Former', 'Occasional', '1-2x/week', '3-5x/week', 'Daily'];

function normalizeLifestyle(value) {
  if (value == null || value === '') return '';
  const s = String(value).trim().toLowerCase()
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, ' ');
  if (s === 'never') return 'Never';
  if (s.startsWith('former')) return 'Former';
  if (s.startsWith('occasional')) return 'Occasional';
  if (s.includes('1-2')) return '1-2x/week';
  if (s.includes('3-5')) return '3-5x/week';
  if (s === 'daily') return 'Daily';
  return String(value).trim();
}

function lifestyleLabel(kind, value) {
  const n = normalizeLifestyle(value);
  if (n === 'Former') return kind === 'smoking' ? 'Former smoker' : 'Former drinker';
  if (n === 'Occasional') return 'Occasional / social';
  if (n === '1-2x/week') return '1–2x / week';
  if (n === '3-5x/week') return '3–5x / week';
  return n || '';
}

function isCurrentUse(value) {
  const n = normalizeLifestyle(value);
  return n === 'Occasional' || n === '1-2x/week' || n === '3-5x/week' || n === 'Daily';
}

function isHeavyAlcohol(value) {
  const n = normalizeLifestyle(value);
  return n === '3-5x/week' || n === 'Daily';
}

function isSmokingRisk(value) {
  const n = normalizeLifestyle(value);
  return n === 'Former' || isCurrentUse(n);
}

// shared/utils.js — replace / extend activeCategories
function deriveRiskCategories(profile) {
  const cats = ['Low Risk'];
  const waistCm = Number(profile.waistCm) || 0;
  const heightCm = Number(profile.heightCm) || 0;
  const whtr = heightCm > 0 ? waistCm / heightCm : (Number(profile.whtr) || 0);
  const bmi = Number(profile.bmi) || 0;
  const age = Number(profile.age) || 0;

  const c = bodyCutoffs(profile);
  const centralObesity = whtr >= 0.5 ||
    (profile.sex === 'Female' ? waistCm > c.waistFemaleCm : waistCm > c.waistMaleCm);

  const heavyAlcohol = isHeavyAlcohol(profile.alcohol);
  const smokingRisk  = isSmokingRisk(profile.smoking);
  const postMenopausal = profile.reproStatus === 'Post-menopausal' ||
                         profile.reproStatus === 'Perimenopausal';
  const pcos = !!profile.pcos;

  const metabolic = bmi >= c.bmiOver || centralObesity || !!profile.famMetabolic ||
                    heavyAlcohol || pcos;
  const cardio    = age >= 40 || centralObesity || !!profile.famCardio ||
                    smokingRisk || postMenopausal;

  if (metabolic) cats.push('Metabolic');
  if (cardio)    cats.push('Cardiovascular');
  cats.push('Age Specific');
  if (profile.sex === 'Female') cats.push('Female Specific');
  if (metabolic && cardio) cats.push('Cardiometabolic');

  return { cats, metabolic, cardio, centralObesity, smokingRisk, heavyAlcohol, postMenopausal, pcos };
}

// Keep the old name as a thin alias so existing callers keep working
function activeCategories(profile) {
  return deriveRiskCategories(profile);
}


/* ---------- Formatting ---------- */
function fmtNum(n) { return (Math.round(n * 10) / 10).toString(); }

/* ---------- Gauge component ---------- */
function gaugeBlock(name, lo, hi, max, unit, markerVal) {
  if (hi === Infinity) hi = max;
  if (lo === -Infinity) lo = 0;
  const leftPct = Math.max(0, (lo / max) * 100);
  const widthPct = Math.max(1.5, ((hi - lo) / max) * 100);
  let markerHtml = '';
  if (markerVal !== undefined && markerVal !== null && !isNaN(markerVal)) {
    const mPct = Math.min(100, Math.max(0, (markerVal / max) * 100));
    const bad = markerVal < lo || markerVal > hi;
    markerHtml = `<div class="gauge-marker${bad ? ' bad' : ''}" style="left:${mPct}%;" title="Your value: ${fmtNum(markerVal)} ${unit}"></div>`;
  }
  const rangeText = fmtNum(lo) === fmtNum(hi) ? `${fmtNum(lo)} ${unit}` : `${fmtNum(lo)}&ndash;${fmtNum(hi)} ${unit}`;
  return `
  <div class="gauge-block">
    <div class="gauge-label">
      <span class="name">${name}</span>
      <span class="range-val">${rangeText}${markerVal !== undefined && markerVal !== null && !isNaN(markerVal) ? ` &middot; you: ${fmtNum(markerVal)} ${unit}` : ''}</span>
    </div>
    <div class="gauge-track">
      <div class="gauge-band" style="left:${leftPct}%; width:${widthPct}%;"></div>
      ${markerHtml}
    </div>
    <div class="gauge-scale"><span>0</span><span>${fmtNum(max)} ${unit}</span></div>
  </div>`;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ============================================================
   Modern header / progress map
   ============================================================ */
const HEADER_STEPS = [
  {
    id: 'fine',
    label: 'Profile',
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>`
  },
  {
    id: 'diagnostics',
    label: 'Tests',
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg>`
  },
  {
    id: 'routine',
    label: 'Routine',
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>`
  },
  {
    id: 'diet',
    label: 'Diet',
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>`
  },
  {
    id: 'great',
    label: 'Summary',
    icon: `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.4H22l-6 4.6 2.3 7.4L12 17.3 5.7 21.4 8 14 2 9.4h7.6z"/></svg>`
  }
];

function renderHeader(activeStep = 'fine', pageTitle = 'Know Your Health') {
  const target = document.getElementById('app-header');
  if (!target) {
    console.error('Header target #app-header not found');
    return;
  }

  const activeIndex = HEADER_STEPS.findIndex(s => s.id === activeStep);

  let stopsHtml = '';
  HEADER_STEPS.forEach((step, i) => {
    let cls = 'map-stop';
    if (i === activeIndex) cls += ' active';
    if (i < activeIndex) cls += ' done';
    if (step.id === 'great') cls += ' dest';

    stopsHtml += `
      <div class="${cls}">
        <div class="map-pin">${step.icon}</div>
        <div class="label">${step.label}</div>
      </div>
    `;

    if (i < HEADER_STEPS.length - 1) {
      stopsHtml += `<div class="map-line"></div>`;
    }
  });

  target.innerHTML = `
    <div class="masthead-inner">
      <div class="brand-logo">
        <a href="index.html">
          <img src="shared/assets/kyh_logo_final.png" alt="KYH" class="brand-mark">
        </a>
      </div>
      <div class="brand-caption"${Array.from(document.querySelectorAll('h1')).some(h => h.offsetParent !== null) ? '' : ' role="heading" aria-level="1"'}>${pageTitle}</div>
      <div class="map-route" aria-label="Progress through the five steps">
        ${stopsHtml}
      </div>
    </div>
  `;
  if (window.KYHVault) window.KYHVault.mount();   // Save / Open links (shared/vault.js)
}

/* One disclaimer is enough: it lives on the home page, the results pages and the printed Doctor Brief.
   Step pages keep a short privacy line and "Start over". Pass { disclaimer: true } on results pages. */
function renderFooter(opts) {
  const target = document.querySelector('footer') || document.getElementById('app-footer');
  if (!target) return;
  const showDisclaimer = !!(opts && opts.disclaimer);
  target.innerHTML = `
    <span>KYH &mdash; Know Your Health. Your answers stay in your browser and are never sent to KYH. Video pictures and playback come from YouTube.</span>
    <span>${showDisclaimer ? 'Not a substitute for professional medical advice. ' : ''}<a href="#" id="kyh-start-over">Start over</a></span>
  `;
  const so = document.getElementById('kyh-start-over');
  if (so) so.addEventListener('click', (e) => {
    e.preventDefault();
    if (!confirm('Start over? This clears your answers saved in this browser.')) return;
    try { sessionStorage.removeItem(STATE_KEY); sessionStorage.removeItem('kyh_brief_history_v1'); } catch (err) {}
    try { localStorage.removeItem(STATE_KEY); localStorage.removeItem('kyh_brief_history_v1'); } catch (err) {}
    location.href = 'index.html';
  });
}

/* Compendium of Physical Activities:
   kcal = MET × 3.5 × kg × min / 200  ≡  MET × kg × hours × 1.05 */
const MET_KCAL_FACTOR = 1.05;
const REST_OF_DAY_MET = 1.5; // assumed for any time of the day the person did not describe

function activitySessionKcal(met, weightKg, hours, mins) {
  const durationHours = (Number(hours) || 0) + ((Number(mins) || 0) / 60);
  return (Number(met) || 0) * (Number(weightKg) || 0) * durationHours * MET_KCAL_FACTOR;
}

/** Daily TDEE uses the 24-hour ledger only. Weekly extras are not averaged in. */
function activityDailyKcal(activity, met, weightKg) {
  if (activity && activity.freq && activity.freq !== 'daily') return 0;
  return activitySessionKcal(met, weightKg, activity && activity.hours, activity && activity.mins);
}

/** Resting energy per day (Mifflin-St Jeor), or 0 if the profile is incomplete. */
function restingKcalPerDay(profile) {
  const p = profile || {};
  const kg = Number(p.weightKg) || 0, cm = Number(p.heightCm) || 0, age = Number(p.age) || 0;
  if (!kg || !cm || !age) return 0;
  return 10 * kg + 6.25 * cm - 5 * age + (p.sex === 'Female' ? -161 : 5);
}

/* Daily energy use from the day's activities.
   Each activity's MET is a multiple of resting energy, so with a complete profile the
   day is priced from the person's own resting energy: kcal = MET-hours x resting / 24.
   (The flat 1.05 kcal/kg/h per MET assumes everyone rests at 3.5 ml/kg/min, which runs
   about 15% high for a typical adult.) Without a full profile it falls back to that flat rate.
   Time not described counts as light activity (REST_OF_DAY_MET). */
function estimateTdeeFromActivities(activities, weightKg, defs, profile) {
  defs = defs || (typeof window !== 'undefined' && window.ACTIVITIES) || [];
  const list = activities || [];
  let metHours = 0, loggedH = 0, flatKcal = 0;
  list.forEach(sa => {
    if (sa.freq && sa.freq !== 'daily') return;      // weekly extras are not in the daily figure
    const def = defs.find(a => a.id === sa.id);
    const met = def ? Number(def.met) : 1.5;
    const h = (Number(sa.hours) || 0) + (Number(sa.mins) || 0) / 60;
    metHours += met * h; loggedH += h;
    flatKcal += activitySessionKcal(met, weightKg, sa.hours, sa.mins);
  });
  if (list.length && loggedH < 24) {
    metHours += REST_OF_DAY_MET * (24 - loggedH);
    flatKcal += activitySessionKcal(REST_OF_DAY_MET, weightKg, 24 - loggedH, 0);
  }
  const rest = restingKcalPerDay(profile);
  return Math.round(rest > 0 ? rest / 24 * metHours : flatKcal);
}

/* Quick day-type estimate (the default on the Routine page): daily energy = resting energy x an activity
   factor chosen from two answers, a usual-day type and how often the person exercises on purpose.
   The factors sit inside the FAO/WHO/UNU "Human energy requirements" (2001/2004) activity-level bands
   (sedentary or light 1.40-1.69, moderately active 1.70-1.99, vigorous 2.00-2.40). The exact picks
   within each band are an editorial choice, NEEDS PHYSICIAN REVIEW, like the thresholds above.
   Cross-checked against the hour-by-hour builder for one example adult (45, male, 172 cm, 80 kg): the two
   agree within a few percent for light and on-your-feet days; sitting reads 6% higher here (the ledger's
   sleep and TV values sit below the published 1.40 floor); hard physical work was set to 2.05 because the
   ledger gave 2.19 and the vigorous band starts at 2.00.
   The range is the factor +/- 0.10: an honest width for a two-question estimate. */
const DAY_TYPES = [
  { key: 'sit',   title: 'Mostly sitting',               eg: 'Desk job, studying, driving, working from home', pal: 1.40 },
  { key: 'light', title: 'Light on my feet',             eg: 'Teaching, shop or counter work, home with errands and chores', pal: 1.55 },
  { key: 'feet',  title: 'On my feet most of the day',   eg: 'Nursing, kitchen work, minding children, housework all day', pal: 1.70 },
  { key: 'hard',  title: 'Physically hard work',         eg: 'Construction, farm labour, loading, delivery on foot or by bicycle', pal: 2.05 }
];
const EXERCISE_LEVELS = [
  { key: 'none', title: 'Rarely or never',      add: 0 },
  { key: '1-2',  title: '1 to 2 days a week',   add: 0.05 },
  { key: '3-4',  title: '3 to 4 days a week',   add: 0.10 },
  { key: '5+',   title: '5 or more days a week', add: 0.15 }
];
function estimateTdeeFromDayType(dayKey, exKey, profile) {
  const day = DAY_TYPES.find(d => d.key === dayKey), ex = EXERCISE_LEVELS.find(e => e.key === exKey);
  if (!day || !ex) return null;
  const assumed = typeof bodySizeAssumed === 'function' ? bodySizeAssumed(profile) : false;
  const p = Object.assign({}, profile, { weightKg: Number(profile && profile.weightKg) || 70, heightCm: Number(profile && profile.heightCm) || 168 });
  const rest = restingKcalPerDay(p);
  if (!rest) return null;
  const pal = day.pal + ex.add;
  return { kcal: Math.round(rest * pal), low: Math.round(rest * (pal - 0.10)), high: Math.round(rest * (pal + 0.10)), pal, bodyAssumed: assumed };
}

/* Weekly activities (gym, sports) are NOT part of the daily figure. This gives an indicative
   burn for them on their own, priced the same way as the daily total (MET x resting/24 x hours,
   or the flat rate when the profile is incomplete). It is the energy used while doing the activity
   (the resting share of that time is already inside the daily total), so it is shown as a guide to
   how active the week is and is never added to the daily figure.
   sa = { id, perWeek, hours, mins } (one session = hours + mins). Returns { session, week } or null. */
function weeklyActivityBurn(sa, profile, defs) {
  defs = defs || (typeof window !== 'undefined' && window.ACTIVITIES) || [];
  const def = defs.find(a => a.id === (sa && sa.id));
  const met = def ? Number(def.met) : 0;
  const h = (Number(sa && sa.hours) || 0) + (Number(sa && sa.mins) || 0) / 60;
  const perWeek = Number(sa && sa.perWeek) || 0;
  if (!(met > 0) || !(h > 0) || !(perWeek > 0)) return null;
  const rest = restingKcalPerDay(profile);
  const kg = Number(profile && profile.weightKg) || 0;
  if (!(rest > 0) && !(kg > 0)) return null;
  const session = rest > 0 ? rest / 24 * met * h : met * kg * h * MET_KCAL_FACTOR;
  return { session, week: session * perWeek };
}

/** Rounded for display so an estimate does not look precise: nearest 10 under 200, else nearest 50. */
function approxKcal(n) {
  n = Number(n) || 0;
  return n < 200 ? Math.round(n / 10) * 10 : Math.round(n / 50) * 50;
}

/* ---------- Daily-burn bands: what the cut-offs are, and are not ----------
   BURN_LOW_KCAL / BURN_HIGH_KCAL split estimated daily energy use into lower than average,
   typical and higher than average. Used for: the wording and ranking of the burn insight,
   the Doctor Brief label, a small water bump, and a small protein bump.
   BASIS: rule-of-thumb figures around the usual reference adult (about 2,000-2,200 kcal), +/-20%.
   There is NO published source for these exact numbers; they were set against the earlier,
   flat 1.05 kcal/kg/h burn method and have not been re-tuned for the current method, which
   runs about 15% lower. They ignore body size: a small adult with an ordinary day can read
   as "lower than average". They do NOT set the diet target (that is burn x intake factor, below).
   NEEDS PHYSICIAN REVIEW. The nearest published reference is the FAO/WHO/UNU "Human energy
   requirements" (2001/2004) physical activity level table (PAL = daily energy / resting energy:
   sedentary or light 1.40-1.69, active or moderately active 1.70-1.99, vigorous 2.00-2.40),
   which is size-neutral; moving to a ratio like that would be the better long-term basis. */
const BURN_LOW_KCAL = 1800;
const BURN_HIGH_KCAL = 2400;

/** Daily fluid target (litres) from weight; small bump if burn is higher. */
function estimateWaterLiters(profile, estimatedCalories) {
  const kg = Number(profile && profile.weightKg) || 70;
  let liters = kg * 0.033; // ~33 mL/kg

  const burn = Number(estimatedCalories) || 0;
  if (burn > BURN_HIGH_KCAL) liters += 0.4;      // cut-offs: see note at BURN_LOW_KCAL
  else if (burn > BURN_LOW_KCAL) liters += 0.2;

  liters = Math.max(1.5, Math.min(4.0, liters));
  return Math.round(liters * 10) / 10;
}

/**
 * Intake as a fraction of estimated daily burn.
 * Underweight: slight surplus; healthy: near maintenance;
 * overweight/obese: mild deficit (still conservative for a self-serve app).
 */
function intakeFactorFromBody(profile) {
  const bmi = Number(profile && profile.bmi);
  const whtr = Number(profile && profile.whtr);

  // Unknown BMI: default to maintenance (1.0) rather than a deficit --
  // recommending a calorie cut based on missing data isn't a safe default.
  if (!bmi || isNaN(bmi)) return 1.0;

  const c = bodyCutoffs(profile);
  let factor;
  if (bmi < 18.5) factor = 1.05;
  else if (bmi < c.bmiOver) factor = 0.98;
  else if (bmi < c.bmiObese) factor = 0.93;
  else factor = 0.90;

  // Central adiposity with "normal" BMI → gentle nudge down
  if (bmi >= 18.5 && bmi < c.bmiOver && !isNaN(whtr) && whtr >= 0.5) {
    factor = Math.min(factor, 0.95);
  }

  return factor;
}

/* Daily burn to use for diet targets. If the person has not confirmed their routine
   (placeholder data, or no routine at all) the number comes from age, sex, height and
   weight (Mifflin-St Jeor x 1.4, a light-activity day) and is flagged as assumed. */
function resolveDailyBurn(routine, profile) {
  const r = routine || {}, p = profile || {};
  const saved = Number(r.estimatedCalories) || 0;
  if (saved > 0 && r.activitiesConfirmed !== false) return { burn: Math.round(saved), assumed: false };
  const kg = Number(p.weightKg) || 70, cm = Number(p.heightCm) || 168, age = Number(p.age) || 35;
  const bmr = 10 * kg + 6.25 * cm - 5 * age + (p.sex === 'Female' ? -161 : 5);
  return { burn: Math.round(bmr * 1.4 / 10) * 10, assumed: true };
}

/* Intake floor. Unsupervised eating plans are generally advised not to go below 1,200 kcal a day
   for women or 1,500 for men (Harvard Health, "Calorie counting made easy"; same figures are in
   common NHS/NIH-style guidance). The floor never pushes the target above the person's estimated
   burn: if their burn is itself under the floor, the target is maintenance and the page asks them
   to talk to a doctor. Using one flat 1,200 for everyone is the alternative; change MIN_INTAKE_KCAL.
   NEEDS PHYSICIAN REVIEW. */
const MIN_INTAKE_KCAL = { Female: 1200, Male: 1500 };

function estimateTargetCalories(estimatedCalories, profile) {
  const burn = Number(estimatedCalories) || 2200;
  const factor = intakeFactorFromBody(profile);
  let cal = Math.round(burn * factor);
  const floorKcal = (profile && profile.sex === 'Female') ? MIN_INTAKE_KCAL.Female : MIN_INTAKE_KCAL.Male;
  let floored = false, lowBurn = false;
  if (cal < floorKcal) {
    if (burn < floorKcal) { cal = Math.round(burn); lowBurn = true; }   // maintenance, flag for a doctor
    else { cal = floorKcal; floored = true; }
  }
  return { cal, factor, burn: Math.round(burn), floored, lowBurn, floorKcal };
}

function proteinTargetGrams(profile, estimatedCalories) {
  const kg = Number(profile && profile.weightKg) || 70;
  const bmi = Number(profile && profile.bmi);
  let perKg = 1.2;
  if (!isNaN(bmi)) {
    const kind = bmiClass(bmi, profile);
    if (kind === 'under' || kind === 'over' || kind === 'obese') perKg = 1.5;
  }
  const burn = Number(estimatedCalories) || 0;
  if (burn > BURN_HIGH_KCAL) perKg = Math.min(perKg + 0.1, 1.6);   // cut-off: see note at BURN_LOW_KCAL
  const mid = Math.round(kg * perKg);
  return {
    min: Math.round(mid * 0.9),
    max: Math.round(mid * 1.1),
    mid,
    label: `~${Math.round(mid * 0.9)}–${Math.round(mid * 1.1)} g/day`
  };
}

function fibreTargetGrams(profile) {
  const g = (profile && profile.sex === 'Male') ? 30 : 25;
  return { grams: g, label: `~${g} g/day` };
}

/** Guide line for priority cards; null if no numeric target. */
function nutrientTargetLabel(nutrientName, profile, estimatedCalories) {
  const name = (nutrientName || '').toLowerCase();
  if (name === 'protein') {
    return proteinTargetGrams(profile, estimatedCalories).label;
  }
  if (name === 'fibre' || name === 'fiber' || name === 'dietary fiber') {
    return fibreTargetGrams(profile).label;
  }
  if (name === 'carbohydrates' || name === 'carbs') {
    return '~45–55% of calorie target';
  }
  if (name === 'fats' || name === 'healthy fats') {
    return '~25–35% of calorie target';
  }
  // micros / limit nutrients: no chip
  return null;
}

/* ---- In-place video player for Learning resources ----
   Clicking a card's play button swaps its thumbnail for a youtube-nocookie embed
   (the same approach the Exercises page uses). The embed is only created on click. */
document.addEventListener('click', function (e) {
  const btn = e.target.closest && e.target.closest('.video-play');
  if (!btn) return;
  const id = btn.getAttribute('data-vid') || '';
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;          // never embed an unexpected id
  const wrap = btn.parentElement;
  const iframe = document.createElement('iframe');
  iframe.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
  iframe.title = btn.getAttribute('aria-label') || 'Video';
  iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
  iframe.setAttribute('allowfullscreen', '');
  iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
  iframe.setAttribute('loading', 'lazy');
  wrap.replaceChildren(iframe);
});

```

---

## File: `shared\vault.js`

```js
/* KYH Save and Open: your answers in one small file you keep (.kyh), the same idea as KYF's Save Data and Open.
   - Save: one tap downloads the file. Nothing is asked first and nothing nags while you work.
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
    el.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:9999;max-width:520px;margin:0 auto;padding:12px 16px;border-radius:12px;background:#1b2a2a;color:#fff;font:600 13.5px/1.45 system-ui,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.3)';
    el.innerHTML = html + (withOpen ? ' <button type="button" id="kyh-vault-open2" style="margin-left:6px;background:none;border:0;color:#9ee0d3;font:700 13.5px system-ui;text-decoration:underline;padding:6px 2px;cursor:pointer">Open a file</button>' : '');
    document.body.appendChild(el);
    var b = el.querySelector('#kyh-vault-open2'); if (b) b.onclick = function () { el.remove(); pick(); };
    setTimeout(function () { el.remove(); }, 8000);
  }
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var isPhone = function () { return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent); };

  function buildFile() {
    var state = currentState();
    var history = null; try { history = readStore(HISTORY_KEY); } catch (e) { /* none */ }
    return { app: 'Know Your Health', fileType: FILE_TYPE, version: '1.0.0', savedAt: new Date().toISOString(), data: { state: state || {}, briefHistory: history || null } };
  }

  function save() {
    if (!hasAnswers(currentState())) { note('Nothing to save yet. Fill in a step first, then save.', true); return null; }
    var payload = buildFile();
    var name = 'kyh-' + new Date().toISOString().slice(0, 10) + EXT;
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: isPhone() ? 'application/octet-stream' : 'application/json' });   // generic type: iOS keeps the .kyh name
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    note('✓ Saved as <strong>' + esc(name) + '</strong>' + (isPhone() ? ', in Downloads' : '') + '. It holds your health answers, so keep it private.', true);
    return name;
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
    try {
      var r = parse(await file.text());
      if (r.error) return note(esc(r.error));
      await withUtils();
      var state = window.sanitizeIncomingState(r.state);
      if (!hasAnswers(state)) return note('That file has no answers in it, so nothing was changed.');
      if (hasAnswers(currentState()) && !confirm('Open this file? It replaces the answers in this browser now. (Save first if you want to keep them.)')) return;
      window.persistState(state);
      var h = typeof r.history === 'string' && r.history.length < 200000 ? r.history : null;
      try {
        if (h) sessionStorage.setItem(HISTORY_KEY, h);
        sessionStorage.setItem(NOTE_KEY, file.name || 'file');
      } catch (e) { /* ignore */ }
      var onHome = /(^|\/)(index\.html)?$/.test(location.pathname);
      if (onHome) location.href = 'profile.html'; else location.reload();
    } catch (e) { note('Could not open that file: ' + esc(e.message || e)); }
  }

  function pick() {
    var inp = document.getElementById('kyh-vault-file');
    if (!inp) {
      inp = document.createElement('input');
      inp.type = 'file'; inp.id = 'kyh-vault-file'; inp.hidden = true;   // no accept filter: iOS greys out unknown extensions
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
  window.KYHVault = { save: save, openFile: openFile, pick: pick, mount: mount, buildFile: buildFile, parse: parse };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();

```

---

## File: `shared\videomatch.js`

```js
/* Learning-resource matching, shared by Summary and Next Steps.
   A video is matched to the person through window.VIDEO_TOPICS (shared/data.videotopics.js), which is built from
   tools/video_topic_rules.js and can be reviewed in tools/video_topics_audit.csv.  Only videos that match at least
   one of the person's symptoms or profile-derived tags are returned; nothing is padded with "popular" filler. */

/* Tags the app derives from the profile and answers (in addition to the symptoms the person picked). */
function deriveInterestTags(st) {
  const p = (st && st.profile) || {};
  const symptomTags = [...(p.symptoms || [])];
  const ctx = new Set();
  if (p.reproStatus === 'Perimenopausal' || p.reproStatus === 'Post-menopausal') ctx.add('Menopause');
  if (p.pcos) ctx.add('PCOS');
  const kind = (typeof bmiClass === 'function') ? bmiClass(p.bmi, p) : '';
  if (kind === 'over' || kind === 'obese') ctx.add('Weight Loss');
  if ((p.whtr || 0) >= 0.5) ctx.add('Belly Fat');
  if (p.famMetabolic) { ctx.add('Blood Sugar'); ctx.add('Insulin Resistance'); }
  const freq = (st && st.diet && st.diet.frequency) || {};
  if (freq.sugary_drinks === 'Daily' || freq.sugary_drinks === '3-5x/Wk') ctx.add('Sugar');
  if (freq.fried_ultraprocessed === 'Daily' || freq.fried_ultraprocessed === '3-5x/Wk') ctx.add('Ultra-Processed Foods');
  if (freq.leafy_greens === 'Rarely' || freq.fruits === 'Rarely') ctx.add('Healthy Eating');
  // Routine-based tags only when the person confirmed their typical week (not the pre-filled example).
  const r = st && st.routine;
  if (r && r.activitiesConfirmed !== false && Array.isArray(r.activities) && r.activities.length) {
    const byId = {}; (window.ACTIVITIES || []).forEach(a => { byId[a.id] = a; });
    const hrs = a => (Number(a.hours) || 0) + (Number(a.mins) || 0) / 60;
    const sl = r.activities.find(a => a.id === 'act_011');
    if (sl && hrs(sl) < 6.5) ctx.add('Sleep');
    const EX = new Set(['Sports & Agility', 'Gym & Vigorous', 'Walking & Mobility', 'Mind & Body']);
    const eh = r.activities.reduce((s, a) => { const d = byId[a.id]; return (d && EX.has(d.category)) ? s + hrs(a) : s; }, 0);
    if (eh < 0.5) ctx.add('Beginner Workout');
  }
  return { symptomTags, contextTags: [...ctx] };
}

function scoreVideo(v, symptomTags, contextTags) {
  const topics = (window.VIDEO_TOPICS && window.VIDEO_TOPICS[v.id]) || [];
  const strength = {}; topics.forEach(t => { strength[t[0]] = Math.max(strength[t[0]] || 0, t[1]); });
  let score = 0; const matched = [];
  (symptomTags || []).forEach(t => { const s = strength[t] || 0; if (s) { score += s * 3; matched.push(t); } });
  (contextTags || []).forEach(t => { const s = strength[t] || 0; if (s) { score += s; if (!matched.includes(t)) matched.push(t); } });
  return { score, matched };
}

function pickTopVideos(list, symptomTags, contextTags, n) {
  return (list || [])
    .map(v => { const r = scoreVideo(v, symptomTags, contextTags); return Object.assign({}, v, { _score: r.score, _matched: r.matched }); })
    .filter(v => v._score > 0)
    .sort((a, b) => b._score - a._score || (b.view_count || 0) - (a.view_count || 0))
    .slice(0, n);
}

/* To add a source: add its data file to the pages, add an entry here, and re-run tools/build_video_topics.js. */
const VIDEO_SOURCES = [
  { globalVar: 'SB_VIDEOS',      label: 'Saurabh Bothra · Habuild Yoga',           pfx: 'sb' },
  { globalVar: 'NBS_VIDEOS',     label: 'Nourished by Science · Mario Kratz, PhD', pfx: 'nbs' },
  { globalVar: 'DRSUMIT_VIDEOS', label: 'Dr Sumit Kapadia',                             pfx: 'drsk' },
  { globalVar: 'AYUSH_VIDEOS',   label: 'National Institute of Yoga',                   pfx: 'ayush' },
  { globalVar: 'CURATED_VIDEOS', label: 'Curated · KYH Picks',                     pfx: 'curated' }
];

```
