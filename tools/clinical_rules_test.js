/* Deterministic unit tests for KYH clinical rules.
 * Runs the real production functions directly in Node's vm module (no browser needed):
 *   node tools/clinical_rules_test.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('  ok   ' + name);
  } catch (err) {
    failed++;
    console.error('  FAIL ' + name + ' -> ' + err.message);
  }
}

// ---------- Build isolated browser-like sandbox loading real files ----------
function makeDomStub() {
  const noop = () => {};
  const stubEl = () => ({
    innerHTML: '',
    textContent: '',
    style: {},
    classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
    setAttribute: noop,
    getAttribute: () => null,
    appendChild: noop,
    addEventListener: noop,
    querySelector: () => null,
    querySelectorAll: () => [],
    onclick: null
  });
  return {
    getElementById: () => stubEl(),
    querySelector: () => stubEl(),
    querySelectorAll: () => [],
    createElement: () => stubEl(),
    addEventListener: noop
  };
}

function loadContext() {
  const ctx = {
    console,
    Math,
    Date,
    Set,
    Map,
    Array,
    Object,
    Number,
    String,
    Boolean,
    RegExp,
    JSON,
    isNaN,
    isFinite,
    parseInt,
    parseFloat,
    encodeURIComponent,
    decodeURIComponent,
    setTimeout,
    clearTimeout,
    location: { hash: '', href: 'http://localhost/', search: '', pathname: '/diagnostics.html' },
    navigator: { userAgent: 'node' },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    sessionStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    document: makeDomStub(),
    renderHeader: noop,
    renderFooter: noop,
    persistState: noop,
    state: { profile: { age: 40, sex: 'Male', symptoms: [] }, vitals: {}, diagnostics: {}, routine: {}, exercises: {}, diet: {} }
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);

  vm.runInContext(read('shared/utils.js'), ctx, { filename: 'shared/utils.js' });
  vm.runInContext(read('shared/insights.js'), ctx, { filename: 'shared/insights.js' });
  vm.runInContext(read('shared/data.diagnostics.js'), ctx, { filename: 'shared/data.diagnostics.js' });
  vm.runInContext(read('shared/data.exercises.js'), ctx, { filename: 'shared/data.exercises.js' });

  // Extract clinical ranking block from diagnostics.html (before UI rendering code).
  const diagHtml = read('diagnostics.html');
  const inlineScripts = [...diagHtml.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)]
    .map(m => m[1])
    .filter(s => s.trim());
  const script = inlineScripts[0];
  if (!script) throw new Error('Could not find inline script in diagnostics.html');
  const start = script.indexOf('const SYMPTOM_TO_TESTS = {};');
  const end = script.indexOf('let currentTop = [];');
  if (start < 0 || end < 0) throw new Error('Could not slice ranking functions from diagnostics.html');
  vm.runInContext(script.slice(start, end), ctx, { filename: 'diagnostics.html#ranking' });

  // Export diagnostics consts/helpers onto ctx explicitly (vm const/let are lexical).
  vm.runInContext(`
    window.__DIAG_API = {
      SYMPTOM_TO_TESTS,
      getPriorityRiskTests,
      selectBaseline,
      dedupeFamilies,
      vagueOnly,
      excludedVagueOnly,
      buildRecommendations,
      isExcluded,
      BASELINE_LAST,
      BASELINE_SCREENING,
      BASELINE_ALTERNATIVES,
      OVERLAP_FAMILIES,
      NONSPECIFIC_SYMPTOMS,
      EXCLUDE_FOR_VAGUE,
      SECOND_LINE_FOR_VAGUE,
      MAX_RESERVED,
      DAY_TYPES,
      EXERCISE_LEVELS,
      estimateTdeeFromDayType,
      BURN_LOW_KCAL,
      BURN_HIGH_KCAL,
      MIN_INTAKE_KCAL,
      estimateTargetCalories,
      intakeFactorFromBody,
      restingKcalPerDay,
      ageRelevancyMatch,
      genderMatch,
      GROUP_ORDER
    };
  `, ctx);

  // Extract movement-plan.js ranking/balance/red-flag helpers without running DOM init.
  const mp = read('shared/movement-plan.js');
  const mpStart = mp.indexOf('const ACUTE_EXERCISE_RED_FLAGS =');
  const mpEnd = mp.indexOf('function renderResultsStage()');
  if (mpStart < 0 || mpEnd < 0) throw new Error('Could not slice movement-plan.js helpers');
  vm.runInContext(`
    var profile = { age: 40, sex: 'Female', symptoms: [] };
    function assignGroup(e) { return (e.profile || 'Low Risk').split(';')[0].trim(); }
    ${mp.slice(mpStart, mpEnd)}
    window.__MP_API = {
      ACUTE_EXERCISE_RED_FLAGS,
      isStrengthEx,
      isAerobicEx,
      isBalanceEx,
      ensureBalance,
      setProfile: function(p) { profile = p; }
    };
  `, ctx, { filename: 'shared/movement-plan.js#helpers' });

  return ctx;
}

function noop() {}

const ctx = loadContext();
const D = ctx.__DIAG_API;
const MP = ctx.__MP_API;
const DIAG = ctx.DIAG;
const EXERCISES = ctx.EXERCISES;
const diagByName = Object.fromEntries(DIAG.map(d => [d.test, d]));
const exByName = Object.fromEntries(EXERCISES.map(e => [e.exercise, e]));
const ALL_CATS = D.GROUP_ORDER.slice();
const priorityNames = p => D.getPriorityRiskTests(p).map(x => x.test);
const eligibleDiag = (p, traits = []) => DIAG.filter(d =>
  D.genderMatch(d.gender, p.sex) &&
  D.ageRelevancyMatch(d.age, p.age) &&
  !D.isExcluded(d, traits)
);

// =====================================================================
console.log('\nDiagnostics: age & sex boundaries');

test('age 34 vs 35 triggers Lipid Profile + HbA1c pin', () => {
  assert(!priorityNames({ age: 34, sex: 'Male', symptoms: [] }).includes('Lipid Profile'));
  assert(!priorityNames({ age: 34, sex: 'Male', symptoms: [] }).includes('HbA1c'));
  assert(priorityNames({ age: 35, sex: 'Male', symptoms: [] }).includes('Lipid Profile'));
  assert(priorityNames({ age: 35, sex: 'Male', symptoms: [] }).includes('HbA1c'));
});

test('PSA is gated strictly to men aged 55-69', () => {
  assert(!priorityNames({ age: 54, sex: 'Male', symptoms: [] }).includes('PSA'));
  assert(priorityNames({ age: 55, sex: 'Male', symptoms: [] }).includes('PSA'));
  assert(priorityNames({ age: 69, sex: 'Male', symptoms: [] }).includes('PSA'));
  assert(!priorityNames({ age: 70, sex: 'Male', symptoms: [] }).includes('PSA'));
  assert(!priorityNames({ age: 60, sex: 'Female', symptoms: [] }).includes('PSA'));
});

test('PSA is also gated to 55-69 inside selectBaseline backfill', () => {
  const m52 = eligibleDiag({ age: 52, sex: 'Male' });
  const m60 = eligibleDiag({ age: 60, sex: 'Male' });
  const m72 = eligibleDiag({ age: 72, sex: 'Male' });
  const b52 = D.selectBaseline(m52, ALL_CATS, 30, new Set(), { age: 52, sex: 'Male' }).map(x => x.test);
  const b60 = D.selectBaseline(m60, ALL_CATS, 30, new Set(), { age: 60, sex: 'Male' }).map(x => x.test);
  const b72 = D.selectBaseline(m72, ALL_CATS, 30, new Set(), { age: 72, sex: 'Male' }).map(x => x.test);
  assert(!b52.includes('PSA'), 'age 52 should not get PSA in backfill');
  assert(b60.includes('PSA'), 'age 60 should allow PSA in backfill');
  assert(!b72.includes('PSA'), 'age 72 should not get PSA in backfill');
});

test('Pap Smear (Female 21+) and Mammography (Female 40+)', () => {
  assert(!priorityNames({ age: 20, sex: 'Female', symptoms: [] }).includes('Pap Smear'));
  assert(priorityNames({ age: 21, sex: 'Female', symptoms: [] }).includes('Pap Smear'));
  assert(!priorityNames({ age: 25, sex: 'Male', symptoms: [] }).includes('Pap Smear'));
  assert(!priorityNames({ age: 39, sex: 'Female', symptoms: [] }).includes('Mammography'));
  assert(priorityNames({ age: 40, sex: 'Female', symptoms: [] }).includes('Mammography'));
});

test('FIT Test (45+), bone tests (50+), B12 (60+ or veg diet)', () => {
  assert(!priorityNames({ age: 44, sex: 'Male', symptoms: [] }).includes('FIT Test'));
  assert(priorityNames({ age: 45, sex: 'Male', symptoms: [] }).includes('FIT Test'));
  assert(!priorityNames({ age: 49, sex: 'Male', symptoms: [] }).includes('Calcium Test'));
  assert(priorityNames({ age: 50, sex: 'Male', symptoms: [] }).includes('Calcium Test'));
  assert(priorityNames({ age: 50, sex: 'Male', symptoms: [] }).includes('Vitamin D'));
  assert(!priorityNames({ age: 59, sex: 'Male', symptoms: [] }).includes('Vitamin B12'));
  assert(priorityNames({ age: 60, sex: 'Male', symptoms: [] }).includes('Vitamin B12'));
  assert(priorityNames({ age: 30, sex: 'Female', dietType: 'Vegetarian', symptoms: [] }).includes('Vitamin B12'));
  assert(priorityNames({ age: 30, sex: 'Female', dietType: 'Vegan', symptoms: [] }).includes('Iron Studies'));
  assert(priorityNames({ age: 42, sex: 'Female', reproStatus: 'Perimenopausal', symptoms: [] }).includes('Calcium Test'));
});

// =====================================================================
console.log('\nDiagnostics: cardiometabolic condition splitting');

test('High Cholesterol alone pins Lipid Profile + HbA1c, NOT ECG or kidney markers', () => {
  const names = priorityNames({ age: 32, sex: 'Male', symptoms: ['High Cholesterol'] });
  assert(names.includes('Lipid Profile'));
  assert(names.includes('HbA1c'));
  assert(!names.includes('ECG'));
  assert(!names.includes('Kidney Function Tests'));
  assert(!names.includes('Microalbuminuria'));
});

test('Pre-diabetes pins KFT but not Microalbuminuria or ECG', () => {
  const names = priorityNames({ age: 32, sex: 'Male', symptoms: ['Pre-diabetes'] });
  assert(names.includes('Lipid Profile'));
  assert(names.includes('HbA1c'));
  assert(names.includes('Kidney Function Tests'));
  assert(!names.includes('Microalbuminuria'));
  assert(!names.includes('ECG'));
});

test('Diabetes pins Lipid Profile, HbA1c, KFT, Microalbuminuria (not ECG)', () => {
  const names = priorityNames({ age: 32, sex: 'Male', symptoms: ['Diabetes'] });
  assert(names.includes('Lipid Profile'));
  assert(names.includes('HbA1c'));
  assert(names.includes('Kidney Function Tests'));
  assert(names.includes('Microalbuminuria'));
  assert(!names.includes('ECG'));
});

test('Hypertension pins all 5 core tests and MAX_RESERVED >= 5', () => {
  const names = priorityNames({ age: 45, sex: 'Male', symptoms: ['Hypertension'] });
  assert(D.MAX_RESERVED >= 5, 'MAX_RESERVED should be >= 5');
  ['Lipid Profile', 'HbA1c', 'ECG', 'Kidney Function Tests', 'Microalbuminuria'].forEach(t => {
    assert(names.includes(t), 'Hypertension should pin ' + t);
  });
  const recs = D.buildRecommendations(eligibleDiag({ age: 45, sex: 'Male' }), ALL_CATS, ['Hypertension'], { age: 45, sex: 'Male', symptoms: ['Hypertension'] }).map(x => x.test);
  ['Lipid Profile', 'HbA1c', 'ECG', 'Kidney Function Tests', 'Microalbuminuria'].forEach(t => {
    assert(recs.includes(t), 'Top-10 for 45M with Hypertension should include ' + t + ' (got: ' + recs.join(', ') + ')');
  });
});

// =====================================================================
console.log('\nDiagnostics: baseline allowlist, overlaps & vague symptoms');

test('BASELINE_SCREENING excludes discouraged/specialist tests and includes HIV/Hep B/C', () => {
  ['Cortisol', 'DHEA-S', 'ECG', 'Thyroid Function Test', 'Cognitive Screening',
   'Urinalysis', 'Skin Cancer Screening', 'Vitamin D', 'Vitamin B12'].forEach(t => {
    assert(!D.BASELINE_SCREENING.has(t), t + ' must not be in BASELINE_SCREENING');
  });
  ['HIV Test', 'Hepatitis B Surface Antigen', 'Hepatitis C Antibody'].forEach(t => {
    assert(D.BASELINE_SCREENING.has(t), t + ' must be in BASELINE_SCREENING');
  });
  ['Cortisol', 'DHEA-S', 'CBC', 'Liver Function Tests'].forEach(t => {
    assert(D.BASELINE_LAST.includes(t), t + ' should be in BASELINE_LAST');
  });
});

test('selectBaseline enforces mutual exclusions (Colonoscopy/FIT, BMP/KFT, BMP/Fasting Glucose)', () => {
  const m = eligibleDiag({ age: 50, sex: 'Female' });
  const base = D.selectBaseline(m, ALL_CATS, 30, new Set(), { age: 50, sex: 'Female' }).map(x => x.test);
  assert(!(base.includes('Colonoscopy') && base.includes('FIT Test')), 'Colonoscopy and FIT Test must not both appear');
  assert(!(base.includes('Basic Metabolic Panel') && base.includes('Kidney Function Tests')), 'BMP and KFT must not both appear');
  assert(!(base.includes('Basic Metabolic Panel') && base.includes('Fasting Glucose')), 'BMP and Fasting Glucose must not both appear');
});

test('OVERLAP_FAMILIES deduplicates correctly and keeps Microalbuminuria separate', () => {
  D.OVERLAP_FAMILIES.forEach(fam => {
    assert(!fam.includes('Microalbuminuria'), 'Microalbuminuria must remain outside overlap families');
    const input = fam.map(test => ({ test }));
    assert.strictEqual(D.dedupeFamilies(input).length, 1, 'family should collapse to 1: ' + fam.join(', '));
  });
});

test('EXCLUDE_FOR_VAGUE drops invasive/imaging tests on vague-only symptoms, keeps when paired', () => {
  ['Bone Marrow Biopsy', 'CT Angiography', 'CT Scan Abdomen', 'MRI Brain', 'PET Scan'].forEach(test => {
    assert.strictEqual(D.excludedVagueOnly({ test, viaSymptoms: ['Fatigue'] }), true, test + ' excluded for Fatigue');
    assert.strictEqual(D.excludedVagueOnly({ test, viaSymptoms: ['Fatigue', 'Brain Fog'] }), true, test + ' excluded for Fatigue + Brain Fog');
    assert.strictEqual(D.excludedVagueOnly({ test, viaSymptoms: ['Fatigue', 'Shortness of Breath'] }), false, test + ' kept when paired with specific symptom');
  });
});

test('SECOND_LINE_FOR_VAGUE down-ranks endocrine/cardiac/trace tests on vague-only symptoms', () => {
  ['Cortisol', 'DHEA-S', 'Testosterone', 'Troponin', 'Holter Monitor', 'Magnesium', 'Zinc', 'Copper'].forEach(test => {
    assert.strictEqual(D.vagueOnly({ test, viaSymptoms: ['Low Energy'] }), true, test + ' down-ranked on Low Energy');
    assert.strictEqual(D.vagueOnly({ test, viaSymptoms: ['Low Energy', 'Heart Palpitations'] }), false, test + ' not down-ranked with specific symptom');
  });
});

test('isExcluded filters out HbA1c for pregnancy', () => {
  assert.strictEqual(D.isExcluded(diagByName['HbA1c'], ['Currently pregnant']), true);
  assert.strictEqual(D.isExcluded(diagByName['HbA1c'], []), false);
});

// =====================================================================
console.log('\nEnergy, PAL, intake floors & activity bands');

test('DAY_TYPES PAL values and 2.40 cap', () => {
  assert.strictEqual(D.DAY_TYPES.find(d => d.key === 'sit').pal, 1.30);
  assert.strictEqual(D.DAY_TYPES.find(d => d.key === 'light').pal, 1.50);
  assert.strictEqual(D.DAY_TYPES.find(d => d.key === 'feet').pal, 1.70);
  assert.strictEqual(D.DAY_TYPES.find(d => d.key === 'hard').pal, 2.05);
  const res = D.estimateTdeeFromDayType('hard', '5+', { age: 35, sex: 'Male', heightCm: 175, weightKg: 75 });
  assert(res.pal <= 2.40, 'PAL must be capped at 2.40');
});

test('Intake floors, maintenance fallback, deficit cap & under-18 guard', () => {
  assert.strictEqual(D.MIN_INTAKE_KCAL.Female, 1200);
  assert.strictEqual(D.MIN_INTAKE_KCAL.Male, 1500);
  const high = D.estimateTargetCalories(3200, { age: 40, sex: 'Male', bmi: 34, whtr: 0.6 });
  assert(high.cal >= 2700, 'deficit cap on 3200 burn should keep target >= 2700, got ' + high.cal);
  const low = D.estimateTargetCalories(1100, { age: 70, sex: 'Female', bmi: 20, whtr: 0.45 });
  assert.strictEqual(low.cal, 1100);
  assert.strictEqual(low.lowBurn, true);
  assert.strictEqual(D.intakeFactorFromBody({ age: 16, sex: 'Male', bmi: 29, whtr: 0.55 }), 1.0);
  assert.strictEqual(D.intakeFactorFromBody({ age: 30, sex: 'Female', bmi: 17.0, whtr: 0.42 }), 1.05);
});

test('activityBandFromBurn uses size-neutral PAL bands', () => {
  const petiteActive = ctx.KYHInsights.activityBandFromBurn(1750, { age: 30, sex: 'Female', heightCm: 155, weightKg: 52 });
  assert.strictEqual(petiteActive.id, 'Lightly active');
  const tallSed = ctx.KYHInsights.activityBandFromBurn(2450, { age: 30, sex: 'Male', heightCm: 188, weightKg: 100 });
  assert.strictEqual(tallSed.id, 'Sedentary');
});

// =====================================================================
console.log('\nExercises, balance guard & red flags');

test('Renamed exercises & updated symptom tags', () => {
  assert(exByName['Brisk Steady-State Walk']);
  assert(!exByName['Low-Intensity Steady State Walk']);
  assert(exByName['Shadow Boxing (Seated or Standing)']);
  assert(!exByName['Shadow Boxing / Light Sparring (Seated or Standing)']);
  assert(exByName['Resistance Band Rows'].symptoms.includes('Fatty Liver'));
  assert(exByName['Chair Squats'].symptoms.includes('Memory Loss'));
  assert(exByName['Chair Squats'].symptoms.includes('Cognitive Decline'));
  ["Farmer's Walk (Loaded Carries)", 'Shadow Boxing (Seated or Standing)', 'Static Lunge (Split Squat Hold)'].forEach(nm => {
    assert(!exByName[nm].contraindications.includes('Senior Citizen'), nm + ' must not have Senior Citizen contraindication');
  });
});

test('ensureBalance guarantees 2 strength + 2 aerobic (18-64) and +1 balance (65+)', () => {
  const stretchOnly = EXERCISES.filter(e => !MP.isStrengthEx(e) && !MP.isAerobicEx(e) && !MP.isBalanceEx(e)).slice(0, 10);
  MP.setProfile({ age: 40, sex: 'Female', symptoms: [] });
  const adultOut = MP.ensureBalance(stretchOnly, EXERCISES, []);
  assert(adultOut.filter(MP.isStrengthEx).length >= 2, 'adults need >=2 strength');
  assert(adultOut.filter(MP.isAerobicEx).length >= 2, 'adults need >=2 aerobic');

  MP.setProfile({ age: 68, sex: 'Male', symptoms: [] });
  const seniorOut = MP.ensureBalance(stretchOnly, EXERCISES, []);
  assert(seniorOut.filter(MP.isStrengthEx).length >= 2, 'seniors need >=2 strength');
  assert(seniorOut.filter(MP.isAerobicEx).length >= 2, 'seniors need >=2 aerobic');
  assert(seniorOut.filter(MP.isBalanceEx).length >= 1, 'seniors need >=1 balance/mobility');
});

test('Red-flag sets cover acute cardiac/systemic warnings', () => {
  ['Chest Pain', 'Fainting / Passing Out', 'Blood in Stool', 'Palpable Lump'].forEach(s => {
    assert(ctx.RED_FLAG_SYMPTOMS.has(s), 'RED_FLAG_SYMPTOMS missing ' + s);
  });
  ['Chest Pain', 'Fever', 'Fainting / Passing Out', 'Shortness of Breath at Rest', 'Sudden Severe Dizziness'].forEach(s => {
    assert(MP.ACUTE_EXERCISE_RED_FLAGS.has(s), 'ACUTE_EXERCISE_RED_FLAGS missing ' + s);
  });
});

// =====================================================================
console.log('\nDiagnostic catalog wording & prep sanity');

test('CBC copy does not claim iron measurement; variable-prep tests defer to clinician/lab', () => {
  assert(!/iron/i.test(diagByName['CBC'].extended_info), 'CBC should not claim to check iron');
  ['Lipid Profile', 'Liver Function Tests', 'Kidney Function Tests', 'Vitamin B12'].forEach(t => {
    assert(/clinician or lab/i.test(diagByName[t].prep), t + ' prep should defer to clinician or lab');
  });
  assert(/skin testing/i.test(diagByName['Allergy Panel'].prep) && /blood/i.test(diagByName['Allergy Panel'].prep));
});

// =====================================================================
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
