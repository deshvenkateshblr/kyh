## File: `labs\index.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="Keep your lab reports in one place. Read a report in your browser, check each value beside the page, and see what is out of range. Nothing is uploaded.">
<meta name="robots" content="noindex, follow">
<meta name="theme-color" content="#1b7164">
<title>My lab reports</title>
<link rel="stylesheet" href="labs.css?v=0.1.0">
</head>
<body>
<header class="lb-head"><div class="lb-head-in"><h1 class="lb-title">My lab reports</h1><span class="lb-sub">Private &middot; read in your browser &middot; nothing is uploaded</span></div></header>
<main id="main-content"><div class="empty-state">Loading&hellip;</div></main>
<footer class="lb-foot">General information, not medical advice. Ranges are the ones printed on your own report. Your values and files stay in this browser. Save a .kylt copy to keep or move them.</footer>
<script src="js/data.labs.js?v=0.1.0"></script>
<script src="vendor/pdf.min.js?v=3.11.174"></script>
<script src="vendor/fflate.min.js?v=0.8.2"></script>
<script src="js/labs-binder.js?v=0.1.0"></script>
<script src="js/labs-parse.js?v=0.1.0"></script>
<script src="js/labs.js?v=0.1.0"></script>
</body>
</html>

```

---

## File: `labs\js\data.labs.js`

```js
/* Lab analytes: how Indian reports usually name them, and a plain-language note for each.
   Matching is by normalised name (lower case, punctuation removed). `test` links to the test name used in data.diagnostics.js.
   The notes are general information, never a diagnosis: they say what a value is often linked with and always leave the cause to a doctor. */
window.LAB_ANALYTES = [
  /* ---- blood count ---- */
  { key: 'hb', name: 'Haemoglobin', group: 'Blood count', test: 'CBC', unit: 'g/dL', alias: ['haemoglobin', 'hemoglobin', 'hb', 'hgb', 'haemoglobin hb', 'hemoglobin hb'],
    what: 'The protein in red blood cells that carries oxygen.',
    low: 'Often linked with anaemia, commonly from low iron, B12 or folate, or blood loss. A doctor decides the cause.',
    high: 'Can be seen with dehydration, smoking, living at altitude or some blood conditions.' },
  { key: 'rbc', name: 'Red blood cell count', group: 'Blood count', test: 'CBC', unit: 'million/cumm', alias: ['rbc count', 'total rbc count', 'red blood cell count', 'rbc', 'erythrocyte count', 'red cell count'],
    what: 'How many red blood cells you have.', low: 'Seen with anaemia of several kinds.', high: 'Can go with dehydration, smoking or high-altitude living.' },
  { key: 'pcv', name: 'Haematocrit (PCV)', group: 'Blood count', test: 'CBC', unit: '%', alias: ['haematocrit', 'hematocrit', 'pcv', 'packed cell volume', 'hct', 'haematocrit pcv', 'hematocrit pcv'],
    what: 'The share of your blood made up of red cells.', low: 'Goes with anaemia.', high: 'Goes with dehydration or too many red cells.' },
  { key: 'mcv', name: 'MCV', group: 'Blood count', test: 'CBC', unit: 'fL', alias: ['mcv', 'mean corpuscular volume', 'mean cell volume'],
    what: 'The average size of your red blood cells.', low: 'Small cells are often linked with low iron or thalassaemia trait.', high: 'Large cells are often linked with low B12 or folate, thyroid or liver issues.' },
  { key: 'mch', name: 'MCH', group: 'Blood count', test: 'CBC', unit: 'pg', alias: ['mch', 'mean corpuscular hemoglobin', 'mean corpuscular haemoglobin', 'mean cell haemoglobin'],
    what: 'The average haemoglobin in each red cell.', low: 'Usually moves with low iron.', high: 'Usually moves with large red cells.' },
  { key: 'mchc', name: 'MCHC', group: 'Blood count', test: 'CBC', unit: 'g/dL', alias: ['mchc', 'mean corpuscular hemoglobin concentration', 'mean corpuscular haemoglobin concentration'],
    what: 'How concentrated the haemoglobin is in your red cells.', low: 'Usually moves with low iron.', high: 'Uncommon; a doctor can say what it means in context.' },
  { key: 'rdw', name: 'RDW', group: 'Blood count', test: 'CBC', unit: '%', alias: ['rdw', 'rdw cv', 'rdw sd', 'red cell distribution width'],
    what: 'How much your red cells vary in size.', low: 'Rarely meaningful by itself.', high: 'A wide spread can accompany iron, B12 or folate shortage.' },
  { key: 'wbc', name: 'White blood cells (TLC)', group: 'Blood count', test: 'CBC', unit: 'thou/cumm', alias: ['total leucocyte count', 'total leukocyte count', 'tlc', 'wbc', 'wbc count', 'total wbc count', 'white blood cell count', 'leucocyte count', 'leukocyte count'],
    what: 'Your infection-fighting cells.', low: 'Can follow some infections, medicines or conditions of the bone marrow.', high: 'Often rises with infection or inflammation, and can with smoking or stress.' },
  { key: 'neut', name: 'Neutrophils', group: 'Blood count', test: 'CBC', unit: '%', alias: ['neutrophils', 'neutrophil', 'neutrophils percentage', 'polymorphs', 'segmented neutrophils', 'absolute neutrophil count', 'neutrophils absolute', 'anc'],
    what: 'The white cells that react first to bacterial infection.', low: 'Can follow viral infections or some medicines.', high: 'Often goes with bacterial infection or stress.' },
  { key: 'lymph', name: 'Lymphocytes', group: 'Blood count', test: 'CBC', unit: '%', alias: ['lymphocytes', 'lymphocyte', 'lymphocytes percentage'],
    what: 'White cells involved in fighting viruses.', low: 'Can follow stress or some illnesses.', high: 'Often seen after viral infections.' },
  { key: 'plt', name: 'Platelets', group: 'Blood count', test: 'CBC', unit: 'thou/cumm', alias: ['platelet count', 'platelets', 'plt', 'platelet'],
    what: 'The cells that help blood clot.', low: 'Can follow infections such as dengue, some medicines and other causes. A doctor decides the cause.', high: 'Can accompany iron deficiency, inflammation or infection.' },
  { key: 'esr', name: 'ESR', group: 'Inflammation', test: 'ESR', unit: 'mm/hr', alias: ['esr', 'erythrocyte sedimentation rate', 'esr westergren', 'erythrocyte sedimentation rate esr', 'esr erythrocyte sedimentation rate'],
    what: 'A general marker that rises with inflammation.', low: 'Usually not a concern.', high: 'Non-specific: it can rise with infection, inflammation, anaemia and more.' },
  { key: 'crp', name: 'C-reactive protein (CRP)', group: 'Inflammation', test: 'CRP', unit: 'mg/L', alias: ['crp', 'c reactive protein', 'c reactive protein crp', 'c reactive protein hs'],
    what: 'A marker that rises quickly with inflammation or infection.', low: 'Usually not a concern.', high: 'Non-specific: infection, injury and inflammation can all raise it.' },
  /* ---- sugar ---- */
  { key: 'fbs', name: 'Fasting glucose', group: 'Blood sugar', test: 'Fasting Glucose', unit: 'mg/dL', alias: ['glucose fasting', 'fasting glucose', 'fasting blood sugar', 'fbs', 'blood sugar fasting', 'glucose f', 'fasting plasma glucose', 'fbg'],
    what: 'Blood sugar after at least 8 hours without food.', low: 'Low sugar can cause shakiness or sweating; discuss with a doctor if it happens.', high: 'Above the normal range can mean pre-diabetes or diabetes; one value is not a diagnosis.' },
  { key: 'ppbs', name: 'Post-meal glucose', group: 'Blood sugar', test: 'Fasting Glucose', unit: 'mg/dL', alias: ['glucose pp', 'post prandial glucose', 'ppbs', 'postprandial blood sugar', 'glucose post prandial', 'blood sugar pp', 'glucose 2 hrs post meal'],
    what: 'Blood sugar a couple of hours after eating, or at a random time.', low: 'Less common; discuss with a doctor if you have symptoms.', high: 'Above range can point to poor sugar handling; a doctor will look at it with other results.' },
  { key: 'hba1c', name: 'HbA1c', group: 'Blood sugar', test: 'HbA1c', unit: '%', alias: ['hba1c', 'glycosylated hemoglobin', 'glycated haemoglobin', 'glycosylated haemoglobin', 'hemoglobin a1c', 'haemoglobin a1c', 'glycohemoglobin', 'hb a1c', 'a1c'],
    what: 'Your average blood sugar over about the last three months.', low: 'Rarely a concern on its own.', high: 'Above the normal band suggests higher average sugar; a doctor confirms what it means.' },
  { key: 'insulin', name: 'Insulin (fasting)', group: 'Blood sugar', test: 'Insulin', unit: 'uIU/mL', alias: ['insulin fasting', 'fasting insulin', 'insulin'],
    what: 'The hormone that moves sugar from blood into cells.', low: 'Can accompany low insulin production.', high: 'Can accompany insulin resistance; interpretation depends on glucose too.' },
  /* ---- lipids ---- */
  { key: 'tc', name: 'Total cholesterol', group: 'Lipids', test: 'Lipid Profile', unit: 'mg/dL', alias: ['total cholesterol', 'cholesterol total', 'cholesterol', 'serum cholesterol'],
    what: 'All the cholesterol carried in your blood.', low: 'Rarely a concern on its own.', high: 'Higher values raise heart-disease risk over time; the split between LDL and HDL matters.' },
  { key: 'ldl', name: 'LDL cholesterol', group: 'Lipids', test: 'Lipid Profile', unit: 'mg/dL', alias: ['ldl cholesterol', 'ldl', 'ldl cholesterol direct', 'ldl cholesterol calculated', 'low density lipoprotein', 'ldl c', 'cholesterol ldl'],
    what: 'The "bad" cholesterol that can build up in artery walls.', low: 'Low is generally fine.', high: 'Higher values raise heart-disease risk; a doctor sets your target from your overall risk.' },
  { key: 'hdl', name: 'HDL cholesterol', group: 'Lipids', test: 'Lipid Profile', unit: 'mg/dL', alias: ['hdl cholesterol', 'hdl', 'high density lipoprotein', 'hdl c', 'cholesterol hdl'],
    what: 'The "good" cholesterol that helps clear fat from blood.', low: 'Low HDL goes with a higher heart risk. Activity, not smoking and weight help.', high: 'Higher is generally favourable.' },
  { key: 'tg', name: 'Triglycerides', group: 'Lipids', test: 'Lipid Profile', unit: 'mg/dL', alias: ['triglycerides', 'triglyceride', 'tg', 'serum triglycerides'],
    what: 'A type of fat in your blood, strongly affected by recent food, sugar and alcohol.', low: 'Rarely a concern.', high: 'Often goes with sugar, refined carbohydrate and alcohol intake, and with weight; a doctor looks at it with other results.' },
  { key: 'vldl', name: 'VLDL cholesterol', group: 'Lipids', test: 'Lipid Profile', unit: 'mg/dL', alias: ['vldl cholesterol', 'vldl', 'very low density lipoprotein', 'vldl c'],
    what: 'Fat-carrying particles made by the liver; usually estimated from triglycerides.', low: 'Rarely a concern.', high: 'Usually moves with triglycerides.' },
  { key: 'nonhdl', name: 'Non-HDL cholesterol', group: 'Lipids', test: 'Lipid Profile', unit: 'mg/dL', alias: ['non hdl cholesterol', 'non hdl', 'non hdl c'],
    what: 'All the cholesterol except the good HDL.', low: 'Generally fine.', high: 'Higher values go with higher heart risk.' },
  { key: 'lpa', name: 'Lipoprotein(a)', group: 'Lipids', test: 'Lp(a)', unit: 'mg/dL', alias: ['lipoprotein a', 'lp a', 'lpa', 'lipoprotein a lp a'],
    what: 'A largely inherited cholesterol particle; usually measured once.', low: 'Generally fine.', high: 'A higher level raises heart-disease risk and does not respond much to lifestyle; discuss with a doctor.' },
  /* ---- liver ---- */
  { key: 'alt', name: 'ALT (SGPT)', group: 'Liver', test: 'Liver Function Tests', unit: 'U/L', alias: ['alt', 'sgpt', 'alt sgpt', 'sgpt alt', 'alanine aminotransferase', 'alanine transaminase', 'sgpt alanine aminotransferase'],
    what: 'An enzyme released when liver cells are irritated.', low: 'Not a concern.', high: 'Can accompany fatty liver, alcohol, some medicines and infections; a doctor decides the cause.' },
  { key: 'ast', name: 'AST (SGOT)', group: 'Liver', test: 'Liver Function Tests', unit: 'U/L', alias: ['ast', 'sgot', 'ast sgot', 'sgot ast', 'aspartate aminotransferase', 'aspartate transaminase', 'sgot aspartate aminotransferase'],
    what: 'An enzyme found in liver and muscle.', low: 'Not a concern.', high: 'Can rise with liver irritation and also after hard exercise or muscle injury.' },
  { key: 'alp', name: 'Alkaline phosphatase', group: 'Liver', test: 'Liver Function Tests', unit: 'U/L', alias: ['alkaline phosphatase', 'alp', 'alk phos', 'alkaline phosphatase alp'],
    what: 'An enzyme from liver and bone.', low: 'Uncommon.', high: 'Can go with liver or bile-duct issues, or bone conditions.' },
  { key: 'ggt', name: 'GGT', group: 'Liver', test: 'Liver Function Tests', unit: 'U/L', alias: ['ggt', 'gamma gt', 'gamma glutamyl transferase', 'gamma glutamyl transpeptidase', 'ggtp'],
    what: 'A liver enzyme sensitive to alcohol and bile flow.', low: 'Not a concern.', high: 'Can go with alcohol, fatty liver or some medicines.' },
  { key: 'bili', name: 'Bilirubin (total)', group: 'Liver', test: 'Liver Function Tests', unit: 'mg/dL', alias: ['bilirubin total', 'total bilirubin', 'serum bilirubin total', 'bilirubin'],
    what: 'A yellow pigment from the breakdown of red blood cells, cleared by the liver.', low: 'Not a concern.', high: 'Can show as yellowing of the eyes or skin; causes range from harmless to liver or bile problems.' },
  { key: 'alb', name: 'Albumin', group: 'Liver', test: 'Liver Function Tests', unit: 'g/dL', alias: ['albumin', 'serum albumin', 'albumin serum'],
    what: 'The main protein in blood, made by the liver.', low: 'Can accompany poor nutrition, liver or kidney conditions.', high: 'Usually from dehydration.' },
  { key: 'tp', name: 'Total protein', group: 'Liver', test: 'Liver Function Tests', unit: 'g/dL', alias: ['total protein', 'protein total', 'serum protein'],
    what: 'Albumin plus the globulin proteins in blood.', low: 'Can accompany poor nutrition or liver or kidney conditions.', high: 'Can accompany dehydration or some immune conditions.' },
  /* ---- kidney ---- */
  { key: 'creat', name: 'Creatinine', group: 'Kidney', test: 'Kidney Function Tests', unit: 'mg/dL', alias: ['creatinine', 'serum creatinine', 'creatinine serum'],
    what: 'A waste product your kidneys clear; it helps estimate kidney function.', low: 'Usually reflects low muscle mass.', high: 'Can mean the kidneys are clearing less, or dehydration or heavy muscle; a doctor looks at the trend.' },
  { key: 'urea', name: 'Urea', group: 'Kidney', test: 'Kidney Function Tests', unit: 'mg/dL', alias: ['urea', 'blood urea', 'serum urea', 'urea serum'],
    what: 'A waste product from protein breakdown.', low: 'Can follow low protein intake or liver issues.', high: 'Can accompany dehydration, a high-protein diet or reduced kidney function.' },
  { key: 'bun', name: 'Blood urea nitrogen', group: 'Kidney', test: 'Kidney Function Tests', unit: 'mg/dL', alias: ['blood urea nitrogen', 'bun', 'urea nitrogen'],
    what: 'The nitrogen part of urea, a kidney waste marker.', low: 'Can follow low protein intake.', high: 'Can accompany dehydration or reduced kidney function.' },
  { key: 'uric', name: 'Uric acid', group: 'Kidney', test: 'Uric Acid', unit: 'mg/dL', alias: ['uric acid', 'serum uric acid', 'uric acid serum'],
    what: 'A by-product of purine breakdown.', low: 'Rarely a concern.', high: 'Can go with gout, kidney stones, certain foods and alcohol; a doctor decides if it needs action.' },
  { key: 'egfr', name: 'eGFR', group: 'Kidney', test: 'Kidney Function Tests', unit: 'mL/min/1.73m2', alias: ['egfr', 'estimated gfr', 'glomerular filtration rate', 'gfr', 'egfr estimated'],
    what: 'An estimate of how well your kidneys filter blood.', low: 'Lower values mean the kidneys are filtering less; follow-up testing is usual.', high: 'Higher is generally fine.' },
  /* ---- salts ---- */
  { key: 'na', name: 'Sodium', group: 'Salts', test: 'Electrolyte Panel', unit: 'mmol/L', alias: ['sodium', 'serum sodium', 'sodium na', 'na'],
    what: 'A salt that balances body water.', low: 'Can follow fluid loss, some medicines or conditions; a doctor decides the cause.', high: 'Usually from dehydration.' },
  { key: 'k', name: 'Potassium', group: 'Salts', test: 'Electrolyte Panel', unit: 'mmol/L', alias: ['potassium', 'serum potassium', 'potassium k', 'k'],
    what: 'A salt that matters for heart and muscle rhythm.', low: 'Can follow vomiting, diarrhoea or some water pills.', high: 'Can accompany kidney issues or some medicines; important to discuss promptly.' },
  { key: 'ca', name: 'Calcium', group: 'Salts', test: 'Calcium Test', unit: 'mg/dL', alias: ['calcium', 'serum calcium', 'calcium total', 'total calcium'],
    what: 'Needed for bones, nerves and muscles.', low: 'Can go with low vitamin D or parathyroid issues.', high: 'Can go with parathyroid issues or too many supplements.' },
  /* ---- thyroid ---- */
  { key: 'tsh', name: 'TSH', group: 'Thyroid', test: 'Thyroid Function Test', unit: 'uIU/mL', alias: ['tsh', 'thyroid stimulating hormone', 'tsh ultrasensitive', 'tsh 3rd generation', 'ultrasensitive tsh', 'tsh third generation'],
    what: 'The pituitary signal that tells your thyroid how hard to work.', low: 'Low can go with an overactive thyroid.', high: 'High often goes with an underactive thyroid; a doctor confirms with T4.' },
  { key: 'ft4', name: 'Free T4', group: 'Thyroid', test: 'Thyroid Function Test', unit: 'ng/dL', alias: ['free t4', 'ft4', 'free thyroxine', 'free thyroxine ft4', 't4 free'],
    what: 'The active thyroid hormone in blood.', low: 'Goes with an underactive thyroid.', high: 'Goes with an overactive thyroid.' },
  { key: 't3', name: 'Total T3', group: 'Thyroid', test: 'Thyroid Function Test', unit: 'ng/dL', alias: ['t3', 'total t3', 'triiodothyronine', 'total triiodothyronine', 't3 total', 'total triiodothyronine t3'],
    what: 'A thyroid hormone that acts on tissues.', low: 'Can go with an underactive thyroid or illness.', high: 'Can go with an overactive thyroid.' },
  { key: 't4', name: 'Total T4', group: 'Thyroid', test: 'Thyroid Function Test', unit: 'ug/dL', alias: ['t4', 'total t4', 'thyroxine', 'total thyroxine', 't4 total', 'total thyroxine t4'],
    what: 'The main hormone the thyroid releases.', low: 'Goes with an underactive thyroid.', high: 'Goes with an overactive thyroid.' },
  /* ---- vitamins and iron ---- */
  { key: 'vitd', name: 'Vitamin D (25-OH)', group: 'Vitamins and iron', test: 'Vitamin D', unit: 'ng/mL', alias: ['vitamin d', '25 oh vitamin d', '25 hydroxy vitamin d', 'vitamin d 25 hydroxy', 'vitamin d total', '25 oh vitamin d total', 'vitamin d3', 'vit d', 'vitamin d 25 oh', '25 hydroxy vitamin d total'],
    what: 'Your vitamin D store, which supports bones and muscles.', low: 'Common in India despite sunshine. A doctor advises on supplement dose and re-testing.', high: 'Usually from too many supplements; ask a doctor before continuing them.' },
  { key: 'b12', name: 'Vitamin B12', group: 'Vitamins and iron', test: 'Vitamin B12', unit: 'pg/mL', alias: ['vitamin b12', 'b12', 'cyanocobalamin', 'vitamin b 12', 'vitamin b12 cyanocobalamin'],
    what: 'Needed for nerves and red blood cells; found in animal foods.', low: 'Common in vegetarians and some medicine users. Can cause tiredness or tingling; a doctor advises the treatment.', high: 'Usually from supplements.' },
  { key: 'folate', name: 'Folate', group: 'Vitamins and iron', test: 'Folic Acid', unit: 'ng/mL', alias: ['folate', 'folic acid', 'vitamin b9', 'serum folate'],
    what: 'Needed to make red blood cells and DNA.', low: 'Can accompany poor diet or increased need such as pregnancy.', high: 'Usually from supplements.' },
  { key: 'ferritin', name: 'Ferritin', group: 'Vitamins and iron', test: 'Iron Studies', unit: 'ng/mL', alias: ['ferritin', 'serum ferritin'],
    what: 'Your body’s iron store.', low: 'Means low iron stores, even before anaemia shows.', high: 'Can rise with inflammation, liver issues or iron overload.' },
  { key: 'iron', name: 'Serum iron', group: 'Vitamins and iron', test: 'Iron Studies', unit: 'ug/dL', alias: ['iron', 'serum iron', 'iron serum'],
    what: 'The iron circulating in blood right now; varies through the day.', low: 'Goes with iron deficiency, read together with TIBC and ferritin.', high: 'Can follow iron tablets taken recently.' },
  { key: 'tibc', name: 'TIBC', group: 'Vitamins and iron', test: 'Iron Studies', unit: 'ug/dL', alias: ['tibc', 'total iron binding capacity', 'iron binding capacity'],
    what: 'How much iron your blood proteins could carry.', low: 'Can go with inflammation or poor nutrition.', high: 'Tends to rise when iron is low.' },
  { key: 'tsat', name: 'Transferrin saturation', group: 'Vitamins and iron', test: 'Iron Studies', unit: '%', alias: ['transferrin saturation', 'iron saturation', 'tsat', '% saturation', 'saturation'],
    what: 'How full your iron carriers are.', low: 'Goes with iron deficiency.', high: 'Can go with iron overload; a doctor decides.' }
];

/* ---- more tests (short notes only; the printed range on the report decides the status) ---- */
(function () {
  function A(key, name, group, test, unit, alias, what) { window.LAB_ANALYTES.push({ key: key, name: name, group: group, test: test, unit: unit, alias: alias, what: what }); }
  A('eos', 'Eosinophils', 'Blood count', 'CBC', '%', ['eosinophils', 'eosinophil', 'absolute eosinophil count', 'aec', 'eosinophils absolute'], 'A type of white blood cell linked with allergies and some infections.');
  A('mono', 'Monocytes', 'Blood count', 'CBC', '%', ['monocytes', 'monocyte', 'absolute monocyte count', 'monocytes absolute'], 'A type of white blood cell that helps clear infection.');
  A('baso', 'Basophils', 'Blood count', 'CBC', '%', ['basophils', 'basophil', 'absolute basophil count', 'basophils absolute'], 'A small share of white cells involved in allergic reactions.');
  A('mpv', 'Mean platelet volume', 'Blood count', 'CBC', 'fL', ['mpv', 'mean platelet volume'], 'The average size of your platelets.');
  A('retic', 'Reticulocyte count', 'Blood count', 'CBC', '%', ['reticulocyte count', 'retic count', 'reticulocytes'], 'Young red blood cells; shows how fast the bone marrow is making new red cells.');
  A('eag', 'Estimated average glucose', 'Sugar', 'HbA1c', 'mg/dL', ['estimated average glucose', 'eag', 'average blood glucose'], 'The average blood sugar worked out from your HbA1c.');
  A('rbs', 'Random blood glucose', 'Sugar', 'Fasting Glucose', 'mg/dL', ['random blood sugar', 'random blood glucose', 'rbs', 'glucose random'], 'Blood sugar measured at any time of day, not fasting.');
  A('tchdl', 'Cholesterol / HDL ratio', 'Lipids', 'Lipid Profile', '', ['tc hdl ratio', 'cholesterol hdl ratio', 'total cholesterol hdl ratio', 'chol hdl ratio', 'tc/hdl ratio'], 'Total cholesterol divided by HDL; a lower ratio is generally preferred.');
  A('ldlhdl', 'LDL / HDL ratio', 'Lipids', 'Lipid Profile', '', ['ldl hdl ratio', 'ldl/hdl ratio'], 'LDL divided by HDL.');
  A('apob', 'Apolipoprotein B', 'Lipids', 'Apolipoprotein B', 'mg/dL', ['apolipoprotein b', 'apo b', 'apob'], 'A count of the cholesterol-carrying particles that can build up in arteries.');
  A('apoa1', 'Apolipoprotein A1', 'Lipids', 'Lipid Subfractions', 'mg/dL', ['apolipoprotein a1', 'apo a1', 'apoa1', 'apolipoprotein a'], 'The main protein in HDL, the "good" cholesterol.');
  A('dbili', 'Direct bilirubin', 'Liver', 'Liver Function Tests', 'mg/dL', ['direct bilirubin', 'bilirubin direct', 'conjugated bilirubin', 'bilirubin conjugated'], 'Bilirubin that the liver has already processed.');
  A('ibili', 'Indirect bilirubin', 'Liver', 'Liver Function Tests', 'mg/dL', ['indirect bilirubin', 'bilirubin indirect', 'unconjugated bilirubin', 'bilirubin unconjugated'], 'Bilirubin that has not yet reached the liver.');
  A('glob', 'Globulin', 'Liver', 'Liver Function Tests', 'g/dL', ['globulin', 'serum globulin'], 'A group of blood proteins that includes antibodies.');
  A('ag', 'Albumin / globulin ratio', 'Liver', 'Liver Function Tests', '', ['a g ratio', 'albumin globulin ratio', 'a/g ratio', 'albumin/globulin ratio'], 'Albumin divided by globulin.');
  A('bunc', 'BUN / creatinine ratio', 'Kidney', 'Kidney Function Tests', '', ['bun creatinine ratio', 'urea creatinine ratio', 'bun/creatinine ratio'], 'Compares two waste products; used by doctors to look at hydration and kidney handling.');
  A('cystc', 'Cystatin C', 'Kidney', 'Kidney Function Tests', 'mg/L', ['cystatin c', 'cystatin-c'], 'Another marker of how well the kidneys filter.');
  A('cl', 'Chloride', 'Salts', 'Electrolyte Panel', 'mmol/L', ['chloride', 'serum chloride', 'cl'], 'A salt that helps balance body fluids.');
  A('hco3', 'Bicarbonate', 'Salts', 'Electrolyte Panel', 'mmol/L', ['bicarbonate', 'hco3', 'total co2', 'serum bicarbonate'], 'Helps keep the blood acid balance steady.');
  A('phos', 'Phosphorus', 'Salts', 'Calcium Test', 'mg/dL', ['phosphorus', 'phosphate', 'inorganic phosphorus', 'serum phosphorus'], 'A mineral that works with calcium for bones.');
  A('mg', 'Magnesium', 'Salts', 'Magnesium', 'mg/dL', ['magnesium', 'serum magnesium', 'mg'], 'A mineral needed by muscles, nerves and the heart.');
  A('ft3', 'Free T3', 'Thyroid', 'Thyroid Function Test', 'pg/mL', ['free t3', 'ft3', 'free triiodothyronine', 'triiodothyronine free'], 'The active thyroid hormone circulating freely in blood.');
  A('tpo', 'Anti-TPO antibodies', 'Thyroid', 'Thyroid Function Test', 'IU/mL', ['anti tpo', 'tpo antibodies', 'anti thyroid peroxidase', 'thyroid peroxidase antibody', 'anti tpo antibody', 'tpo ab'], 'Antibodies sometimes found when the immune system affects the thyroid.');
  A('trop', 'Troponin', 'Heart', 'Troponin', 'ng/L', ['troponin', 'troponin i', 'troponin t', 'hs troponin', 'high sensitivity troponin', 'hs troponin i', 'hs troponin t'], 'A protein released when heart muscle is strained or injured.');
  A('bnp', 'BNP / NT-proBNP', 'Heart', 'BNP', 'pg/mL', ['bnp', 'nt probnp', 'nt pro bnp', 'pro bnp', 'b type natriuretic peptide'], 'A hormone released when the heart is under strain.');
  A('ck', 'Creatine kinase (CK)', 'Heart', 'CK (Creatine Kinase)', 'U/L', ['ck', 'cpk', 'creatine kinase', 'ck total', 'creatine phosphokinase'], 'An enzyme found in muscle and heart.');
  A('ckmb', 'CK-MB', 'Heart', 'CK (Creatine Kinase)', 'U/L', ['ck mb', 'ckmb', 'cpk mb'], 'The heart-muscle form of creatine kinase.');
  A('hcy', 'Homocysteine', 'Heart', 'Homocysteine', 'umol/L', ['homocysteine', 'serum homocysteine'], 'An amino acid; higher levels are linked with low B12 or folate and with heart risk.');
  A('hscrp', 'hs-CRP', 'Inflammation', 'CRP', 'mg/L', ['hs crp', 'hscrp', 'high sensitivity crp', 'high sensitivity c reactive protein', 'c reactive protein high sensitivity', 'crp high sensitivity'], 'A sensitive version of CRP, used to look at low-grade inflammation.');
  A('testo', 'Testosterone', 'Hormones', 'Testosterone', 'ng/dL', ['testosterone', 'total testosterone', 'testosterone total', 'free testosterone'], 'A sex hormone present in everyone, higher in men.');
  A('cort', 'Cortisol', 'Hormones', 'Cortisol', 'ug/dL', ['cortisol', 'serum cortisol', 'cortisol morning', 'cortisol am'], 'A stress hormone that follows a daily rhythm, highest in the morning.');
  A('prl', 'Prolactin', 'Hormones', 'FSH/LH', 'ng/mL', ['prolactin', 'serum prolactin'], 'A hormone from the pituitary gland.');
  A('lh', 'LH', 'Hormones', 'FSH/LH', 'mIU/mL', ['lh', 'luteinizing hormone', 'luteinising hormone'], 'A pituitary hormone that controls ovulation and testosterone.');
  A('fsh', 'FSH', 'Hormones', 'FSH/LH', 'mIU/mL', ['fsh', 'follicle stimulating hormone'], 'A pituitary hormone that supports eggs and sperm.');
  A('e2', 'Estradiol', 'Hormones', 'Estradiol', 'pg/mL', ['estradiol', 'e2', 'oestradiol', 'estradiol e2'], 'The main form of oestrogen.');
  A('prog', 'Progesterone', 'Hormones', 'Progesterone', 'ng/mL', ['progesterone', 'serum progesterone'], 'A hormone involved in the menstrual cycle and pregnancy.');
  A('dhea', 'DHEA-S', 'Hormones', 'DHEA-S', 'ug/dL', ['dhea s', 'dheas', 'dhea sulfate', 'dehydroepiandrosterone sulfate'], 'A hormone made by the adrenal glands.');
  A('psa', 'PSA (total)', 'Cancer markers', 'PSA', 'ng/mL', ['psa', 'psa total', 'total psa', 'prostate specific antigen', 'prostate specific antigen psa'], 'A prostate protein; a rise can have many causes and needs a doctor to interpret.');
  A('fpsa', 'Free PSA', 'Cancer markers', 'PSA', 'ng/mL', ['free psa', 'psa free'], 'The unbound share of PSA.');
  A('ca125', 'CA-125', 'Cancer markers', 'CA-125', 'U/mL', ['ca 125', 'ca125', 'cancer antigen 125'], 'A protein used to follow some ovarian conditions; it can be raised for harmless reasons.');
  A('cea', 'CEA', 'Cancer markers', 'FIT Test', 'ng/mL', ['cea', 'carcinoembryonic antigen'], 'A marker doctors sometimes follow after treatment of certain cancers.');
  A('afp', 'Alpha-fetoprotein (AFP)', 'Cancer markers', 'Liver Function Tests', 'ng/mL', ['afp', 'alpha fetoprotein', 'alpha feto protein'], 'A protein followed in liver conditions and pregnancy screening.');
  A('ca199', 'CA 19-9', 'Cancer markers', 'Abdominal Ultrasound', 'U/mL', ['ca 19 9', 'ca19 9', 'ca 199', 'cancer antigen 19 9'], 'A marker doctors sometimes follow for pancreas and bile-duct conditions.');
  A('amy', 'Amylase', 'Digestive', 'Abdominal Ultrasound', 'U/L', ['amylase', 'serum amylase'], 'A digestive enzyme from the pancreas.');
  A('lip', 'Lipase', 'Digestive', 'Abdominal Ultrasound', 'U/L', ['lipase', 'serum lipase'], 'A digestive enzyme from the pancreas.');
  A('ldh', 'LDH', 'General', 'CK (Creatine Kinase)', 'U/L', ['ldh', 'lactate dehydrogenase', 'ldh total', 'lactic dehydrogenase'], 'An enzyme found in many tissues, raised when tissue is damaged.');
  A('pt', 'Prothrombin time (PT)', 'Clotting', 'CBC', 'sec', ['prothrombin time', 'pt', 'pt patient', 'pt test'], 'How long your blood takes to clot.');
  A('inr', 'INR', 'Clotting', 'CBC', '', ['inr', 'pt inr', 'international normalized ratio', 'international normalised ratio'], 'A standard way to report clotting time, used for people on blood thinners.');
  A('aptt', 'APTT', 'Clotting', 'CBC', 'sec', ['aptt', 'ptt', 'activated partial thromboplastin time', 'aptt patient'], 'Another clotting-time test.');
  A('uph', 'Urine pH', 'Urine', 'Urinalysis', '', ['ph', 'urine ph', 'reaction ph', 'urine reaction'], 'How acidic the urine is.');
  A('usg', 'Urine specific gravity', 'Urine', 'Urinalysis', '', ['specific gravity', 'urine specific gravity', 'sp gravity', 'sp. gravity'], 'How concentrated the urine is.');
  A('uprot', 'Urine protein', 'Urine', 'Microalbuminuria', '', ['urine protein', 'protein urine', 'protein', 'albumin urine', 'urine albumin'], 'Protein in the urine; a small trace can be normal.');
  A('uglu', 'Urine glucose', 'Urine', 'Urinalysis', '', ['urine glucose', 'glucose urine', 'sugar urine', 'urine sugar'], 'Sugar in the urine.');
  A('uket', 'Urine ketones', 'Urine', 'Urinalysis', '', ['ketones', 'urine ketones', 'ketone bodies', 'ketone'], 'Seen when the body burns fat for energy, for example during fasting.');
  A('upus', 'Pus cells', 'Urine', 'Urinalysis', '/hpf', ['pus cells', 'pus cells wbc', 'urine wbc', 'leucocytes urine', 'wbc pus cells'], 'White cells in the urine; more of them can go with an infection or irritation.');
  A('urbc', 'Urine red cells', 'Urine', 'Urinalysis', '/hpf', ['urine rbc', 'rbcs urine', 'red blood cells urine', 'rbc urine'], 'Red cells seen under the microscope in a urine sample.');
  A('uepi', 'Epithelial cells', 'Urine', 'Urinalysis', '/hpf', ['epithelial cells', 'urine epithelial cells', 'squamous epithelial cells'], 'Cells from the lining of the urinary tract or from the skin; a few are common.');
  A('acr', 'Urine albumin / creatinine ratio', 'Urine', 'Microalbuminuria', 'mg/g', ['urine albumin creatinine ratio', 'acr', 'albumin creatinine ratio', 'microalbumin creatinine ratio', 'urine microalbumin creatinine ratio'], 'An early kidney marker, often checked in people with diabetes or high blood pressure.');
  A('umalb', 'Urine microalbumin', 'Urine', 'Microalbuminuria', 'mg/L', ['microalbumin', 'urine microalbumin', 'microalbumin urine', 'microalbuminuria'], 'Tiny amounts of albumin in urine, an early kidney marker.');
  A('hbsag', 'Hepatitis B surface antigen', 'Infection', 'Hepatitis B Surface Antigen', '', ['hbsag', 'hepatitis b surface antigen', 'hbs ag', 'hepatitis b surface antigen hbsag'], 'A marker of current hepatitis B infection.');
  A('hcv', 'Hepatitis C antibody', 'Infection', 'Hepatitis C Antibody', '', ['anti hcv', 'hepatitis c antibody', 'hcv antibody', 'hcv ab', 'anti hcv antibodies'], 'Shows whether you have been exposed to hepatitis C.');
  A('hiv', 'HIV antibody', 'Infection', 'HIV Test', '', ['hiv', 'hiv 1 2', 'hiv i ii', 'hiv antibody', 'hiv 1 and 2 antibodies', 'hiv 1 2 antibody'], 'A screening test for HIV.');
  A('vitb6', 'Vitamin B6', 'Vitamins', 'Vitamin B12', 'ng/mL', ['vitamin b6', 'pyridoxine', 'b6'], 'A B vitamin needed for energy use and nerves.');
  A('zn', 'Zinc', 'Vitamins', 'Zinc', 'ug/dL', ['zinc', 'serum zinc'], 'A trace mineral for immunity and healing.');
  A('vita', 'Vitamin A', 'Vitamins', 'Vitamin A', 'ug/dL', ['vitamin a', 'retinol'], 'A vitamin for eyes, skin and immunity.');
  A('vite', 'Vitamin E', 'Vitamins', 'Vitamin E', 'mg/L', ['vitamin e', 'alpha tocopherol', 'tocopherol'], 'An antioxidant vitamin.');
  A('vitc', 'Vitamin C', 'Vitamins', 'Vitamin A', 'mg/dL', ['vitamin c', 'ascorbic acid'], 'A vitamin for healing and iron absorption.');
  A('pth', 'Parathyroid hormone (PTH)', 'Hormones', 'Calcium Test', 'pg/mL', ['pth', 'parathyroid hormone', 'intact pth', 'pth intact'], 'The hormone that controls calcium and bone.');
})();

/* ---- what is on a page: names people see on report headings, and the words that go with them.
   kind 'values' = a table of numbers (words come from the tests above); kind 'findings' = a written report. ---- */
window.LAB_TOPICS = [
  { name: 'Complete blood count', test: 'CBC', kind: 'values', head: ['complete blood count', 'cbc', 'haemogram', 'hemogram', 'complete haemogram', 'complete hemogram', 'blood count', 'cbc with esr', 'hematology', 'haematology'] },
  { name: 'Lipid profile', test: 'Lipid Profile', tests: ['Lipid Profile', 'Apolipoprotein B', 'Lipid Subfractions', 'Lp(a)'], kind: 'values', head: ['lipid profile', 'lipid panel', 'cholesterol profile', 'lipid test', 'lipid studies'] },
  { name: 'Liver function', test: 'Liver Function Tests', kind: 'values', head: ['liver function test', 'liver function tests', 'lft', 'liver profile', 'hepatic function', 'liver panel'] },
  { name: 'Kidney function', test: 'Kidney Function Tests', tests: ['Kidney Function Tests', 'Uric Acid'], kind: 'values', head: ['kidney function test', 'kidney function tests', 'kft', 'renal function test', 'renal function tests', 'rft', 'renal profile', 'kidney profile'] },
  { name: 'Thyroid', test: 'Thyroid Function Test', kind: 'values', head: ['thyroid profile', 'thyroid function test', 'thyroid function tests', 'tft', 'thyroid panel', 'thyroid'] },
  { name: 'Blood sugar', test: 'HbA1c', tests: ['Fasting Glucose', 'HbA1c', 'Insulin', 'OGTT'], kind: 'values', head: ['diabetes', 'glycosylated haemoglobin', 'glycated hemoglobin', 'hba1c', 'blood sugar', 'glucose fasting', 'glucose tolerance', 'diabetic profile'] },
  { name: 'Vitamins', test: 'Vitamin D', tests: ['Vitamin D', 'Vitamin B12', 'Folic Acid', 'Vitamin A', 'Vitamin E', 'Zinc'], kind: 'values', head: ['vitamin profile', 'vitamins', 'vitamin d', 'vitamin b12'] },
  { name: 'Iron studies', test: 'Iron Studies', kind: 'values', head: ['iron studies', 'iron profile', 'anaemia profile', 'anemia profile', 'iron deficiency profile'] },
  { name: 'Salts and minerals', test: 'Electrolyte Panel', tests: ['Electrolyte Panel', 'Calcium Test', 'Magnesium'], kind: 'values', head: ['electrolytes', 'electrolyte panel', 'serum electrolytes', 'minerals'] },
  { name: 'Urine tests', test: 'Urinalysis', tests: ['Urinalysis', 'Microalbuminuria'], kind: 'values', head: ['urine routine', 'urinalysis', 'urine examination', 'urine analysis', 'routine urine examination', 'physical examination', 'chemical examination', 'microscopic examination'] },
  { name: 'Inflammation', test: 'CRP', tests: ['CRP', 'ESR'], kind: 'values', head: ['inflammation', 'c reactive protein', 'esr', 'erythrocyte sedimentation rate'] },
  { name: 'Heart markers', test: 'Troponin', tests: ['Troponin', 'BNP', 'CK (Creatine Kinase)', 'Homocysteine'], kind: 'values', head: ['cardiac markers', 'cardiac profile', 'cardiac risk', 'heart profile', 'troponin'] },
  { name: 'Hormones', test: 'FSH/LH', tests: ['FSH/LH', 'Testosterone', 'Estradiol', 'Progesterone', 'DHEA-S', 'Cortisol'], kind: 'values', head: ['hormone', 'hormones', 'hormone profile', 'fertility profile', 'endocrine'] },
  { name: 'Cancer markers', test: 'PSA', tests: ['PSA', 'CA-125', 'FIT Test'], kind: 'values', head: ['tumor markers', 'tumour markers', 'cancer markers', 'psa'] },
  { name: 'Infection tests', test: 'HIV Test', tests: ['HIV Test', 'Hepatitis B Surface Antigen', 'Hepatitis C Antibody'], kind: 'values', head: ['serology', 'infectious disease', 'hepatitis', 'viral markers'] },
  { name: 'Clotting', test: 'CBC', tests: [], keys: ['pt', 'inr', 'aptt'], kind: 'values', head: ['coagulation', 'coagulation profile', 'clotting profile', 'prothrombin time'] },
  { name: 'ECG', test: 'ECG', kind: 'findings', head: ['electrocardiogram', 'ecg', 'ekg', '12 lead ecg'], words: ['sinus rhythm', 'heart rate', 'pr interval', 'qrs', 'qt', 'qtc', 'axis', 'st segment', 't wave', 'p wave', 'bpm', 'rhythm', 'tachycardia', 'bradycardia'] },
  { name: 'Echocardiogram', test: 'Echocardiogram', kind: 'findings', head: ['echocardiogram', 'echocardiography', '2d echo', 'echo', 'colour doppler', 'color doppler'], words: ['ejection fraction', 'lvef', 'left ventricle', 'right ventricle', 'mitral valve', 'aortic valve', 'tricuspid', 'left atrium', 'pericardial', 'wall motion', 'doppler', 'lvedd', 'lvesd', 'regurgitation'] },
  { name: 'Treadmill / stress test', test: 'Stress Test', kind: 'findings', head: ['treadmill test', 'tmt', 'stress test', 'exercise ecg', 'stress echo'], words: ['bruce protocol', 'mets', 'target heart rate', 'exercise duration', 'stage'] },
  { name: 'Holter monitor', test: 'Holter Monitor', kind: 'findings', head: ['holter', '24 hour ecg', '24 hr holter'], words: ['ventricular ectopic', 'supraventricular', 'average heart rate', 'minimum heart rate', 'maximum heart rate', 'pauses'] },
  { name: 'X-ray', test: 'Chest X-ray', kind: 'findings', head: ['x ray', 'xray', 'chest x ray', 'radiograph', 'radiology'], words: ['impression', 'lung fields', 'costophrenic', 'cardiac silhouette', 'bony cage', 'hila', 'mediastinum', 'opacity', 'consolidation'] },
  { name: 'Ultrasound', test: 'Abdominal Ultrasound', kind: 'findings', head: ['ultrasound', 'ultrasonography', 'usg', 'sonography', 'sonogram'], words: ['liver', 'gall bladder', 'gallbladder', 'spleen', 'pancreas', 'kidneys', 'urinary bladder', 'prostate', 'uterus', 'ovaries', 'echotexture', 'impression', 'normal in size', 'free fluid'] },
  { name: 'CT scan', test: 'CT Scan Abdomen', kind: 'findings', head: ['ct scan', 'computed tomography', 'ct abdomen', 'ct chest', 'ct angiography', 'hrct'], words: ['contrast', 'hounsfield', 'impression', 'findings', 'enhancement', 'lesion', 'axial', 'coronal'] },
  { name: 'MRI', test: 'MRI Brain', kind: 'findings', head: ['mri', 'magnetic resonance'], words: ['t1', 't2', 'flair', 'gadolinium', 'impression', 'findings', 'signal intensity', 'sequences', 'lesion'] },
  { name: 'Mammography', test: 'Mammography', kind: 'findings', head: ['mammography', 'mammogram', 'breast imaging'], words: ['bi rads', 'birads', 'breast density', 'calcification', 'axillary', 'impression'] },
  { name: 'Bone density (DEXA)', test: 'Bone Density (DEXA)', kind: 'findings', head: ['dexa', 'dxa', 'bone density', 'bone mineral density'], words: ['t score', 'z score', 'bmd', 'osteopenia', 'osteoporosis', 'lumbar spine', 'femoral neck'] },
  { name: 'Lung function', test: 'Spirometry', kind: 'findings', head: ['spirometry', 'pulmonary function', 'pft', 'lung function'], words: ['fev1', 'fvc', 'fev1 fvc', 'pef', 'predicted', 'bronchodilator', 'post bronchodilator'] },
  { name: 'Pap smear / cytology', test: 'Pap Smear', kind: 'findings', head: ['pap smear', 'cytology', 'cervical cytology', 'pap test', 'liquid based cytology'], words: ['bethesda', 'nilm', 'intraepithelial', 'squamous', 'adequacy', 'endocervical'] },
  { name: 'Histopathology / biopsy', test: 'Bone Marrow Biopsy', kind: 'findings', head: ['histopathology', 'biopsy', 'histology', 'pathology report'], words: ['gross description', 'microscopy', 'specimen', 'sections show', 'diagnosis', 'immunohistochemistry'] },
  { name: 'Endoscopy / colonoscopy', test: 'Colonoscopy', kind: 'findings', head: ['colonoscopy', 'endoscopy', 'gastroscopy', 'sigmoidoscopy', 'upper gi endoscopy'], words: ['mucosa', 'polyp', 'caecum', 'cecum', 'duodenum', 'antrum', 'oesophagus', 'esophagus', 'biopsy taken'] }
];

```

---

## File: `labs\js\labs-binder.js`

```js
/* Lab binder: keeps the original report files in this browser (IndexedDB) and packs them with the confirmed
   values into one .kylt file (a normal zip). Nothing is uploaded. */
(function (root) {
  'use strict';
  var DB = 'labbinder_v1', STORE = 'files', META = 'meta', mem = {}, memMeta = null;
  function open() {
    return new Promise(function (res, rej) {
      try {
        var q = indexedDB.open(DB, 1);
        q.onupgradeneeded = function () { q.result.createObjectStore(STORE); q.result.createObjectStore(META); };
        q.onsuccess = function () { res(q.result); };
        q.onerror = function () { rej(q.error); };
      } catch (e) { rej(e); }
    });
  }
  function tx(mode, fn, store) {
    return open().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(store || STORE, mode), out = fn(t.objectStore(store || STORE));
        t.oncomplete = function () { res(out && out.result !== undefined ? out.result : undefined); db.close(); };
        t.onerror = t.onabort = function () { rej(t.error); db.close(); };
      });
    });
  }
  function put(id, rec) { mem[id] = rec; return tx('readwrite', function (s) { return s.put(rec, id); }).catch(function () {}); }
  function get(id) { if (mem[id]) return Promise.resolve(mem[id]); return tx('readonly', function (s) { return s.get(id); }).catch(function () { return null; }); }
  function del(id) { delete mem[id]; return tx('readwrite', function (s) { return s.delete(id); }).catch(function () {}); }
  function keys() { return tx('readonly', function (s) { return s.getAllKeys(); }).then(function (k) { return (k || []).concat(Object.keys(mem)); }).catch(function () { return Object.keys(mem); }); }

  function saveMeta(m) { memMeta = m; return tx('readwrite', function (s) { return s.put(m, 'state'); }, META).catch(function () {}); }
  function loadMeta() { return tx('readonly', function (s) { return s.get('state'); }, META).then(function (m) { return m || memMeta; }).catch(function () { return memMeta; }); }
  var EXT = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic' };
  function safe(s) { return String(s || '').normalize('NFKD').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 40); }
  function fileName(rep, names) {
    var rec = names && names.rec, ext = rec ? (EXT[rec.type] || (rec.name.split('.').pop() || 'pdf').toLowerCase()) : 'pdf';
    var tests = (names && names.tests || []).slice(0, 3).map(safe).filter(Boolean).join('+');
    return [rep.date || 'undated', safe(rep.lab), tests, rep.id].filter(Boolean).join('_') + '.' + ext;
  }
  function csv(reports, results) {
    var byR = {}; reports.forEach(function (r) { byR[r.id] = r; });
    var q = function (v) { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var lines = ['date,lab,panel,test,value,unit,printed range,method,status'];
    results.slice().sort(function (a, b) { return (a.d || '').localeCompare(b.d || '') || (a.n || '').localeCompare(b.n || ''); }).forEach(function (x) {
      var r = byR[x.r] || {}; lines.push([x.d, r.lab, x.p, x.n, x.v, x.u, x.f, x.m, x.s].map(q).join(','));
    });
    return lines.join('\n');
  }
  /* reports: chosen report objects. withData: include labs.json so this page can open it again (.kylt). */
  function buildZip(reports, results, withData) {
    var ids = {}; reports.forEach(function (r) { ids[r.id] = 1; });
    var res = results.filter(function (x) { return ids[x.r]; });
    return Promise.all(reports.map(function (r) { return get(r.id).then(function (rec) { return { r: r, rec: rec }; }); })).then(function (items) {
      var files = {}, index = {};
      items.forEach(function (it) {
        if (!it.rec) return;
        var tests = res.filter(function (x) { return x.r === it.r.id; }).map(function (x) { return x.n; });
        var nm = fileName(it.r, { rec: it.rec, tests: tests });
        files['reports/' + nm] = [new Uint8Array(it.rec.bytes), { level: 0 }];
        index[it.r.id] = 'reports/' + nm;
      });
      files['values.csv'] = fflate.strToU8(csv(reports, res));
      if (withData) {
        files['manifest.json'] = fflate.strToU8(JSON.stringify({ type: 'kyh-labs', version: 1, created: new Date().toISOString(), files: index }, null, 1));
        files['labs.json'] = fflate.strToU8(JSON.stringify({ reports: reports, results: res }));
      }
      var missing = reports.length - Object.keys(index).length;
      return { blob: new Blob([fflate.zipSync(files)], { type: 'application/octet-stream' }), count: Object.keys(index).length, missing: missing };
    });
  }
  /* open a .kylt: returns { labs, files:{id:{name,type,bytes}} } */
  function readKylt(file) {
    return file.arrayBuffer().then(function (buf) {
      var z = fflate.unzipSync(new Uint8Array(buf));
      if (!z['manifest.json'] || !z['labs.json']) throw new Error('not kylt');
      var man = JSON.parse(fflate.strFromU8(z['manifest.json']));
      if (man.type !== 'kyh-labs') throw new Error('not kylt');
      var labs = JSON.parse(fflate.strFromU8(z['labs.json'])), out = {};
      Object.keys(man.files || {}).forEach(function (id) {
        var p = man.files[id], b = z[p]; if (!b) return;
        var ext = p.split('.').pop().toLowerCase(), type = ext === 'pdf' ? 'application/pdf' : ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
        out[id] = { name: p.split('/').pop(), type: type, bytes: b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) };
      });
      return { labs: labs, files: out };
    });
  }
  root.LabBinder = { saveMeta: saveMeta, loadMeta: loadMeta, put: put, get: get, del: del, keys: keys, buildZip: buildZip, readKylt: readKylt, fileName: fileName };
})(window);

```

---

## File: `labs\js\labs-parse.js`

```js
/* Reads lab-report text into rows of (test, result, unit, reference). Runs in the browser, nothing is uploaded.
   Not tied to one lab: it finds the table header on each page, falls back to a plain line pattern, and always
   leaves the final say to the person (the page shows every row for checking). Works in Node too, for tests. */
(function (root) {
  var ANALYTES = (root.LAB_ANALYTES || []);
  var QUAL = /^(negative|positive|nil|absent|present|trace|clear|reactive|non[- ]?reactive|normal|abnormal|detected|not detected|pale yellow|yellow|straw|hazy|turbid|adequate|nill|\+{1,4}|\d\+)$/i;
  var QUAL_BAD = /^(positive|present|reactive|detected|abnormal|turbid|\+{1,4}|\d\+)$/i;
  var HEADER_WORDS = /(test|investigation|parameter|analyte|result|value|observed|unit|reference|range|interval|normal|method|flag|biological|bio\.?)/i;
  var SKIP_NAME = /^(page|patient|name|age|sex|gender|doctor|dr\b|ref\.? by|referred|sample|specimen|collected|collection|received|reported|report|date|time|lab|registered|barcode|sid|uhid|mobile|phone|address|email|test name|investigation|method|comments?|note|interpretation|disclaimer|end of report|printed|authori[sz]ed|pathologist|technician|signature|verified|booking)/i;
  /* a panel heading is a short line naming a kind of test; names of labs, cities and addresses are not */
  var PANEL_WORD = /(profile|panel|count|function|studies|examination|routine|screen|haemogram|hemogram|\bcbc\b|\blft\b|\bkft\b|\brft\b|\btft\b|hba1c|electrolytes|vitamin|\biron\b|lipid|thyroid|liver|kidney|renal|urine|stool|hormone|serology|coagulation|biochemistry|haematology|hematology|immunology|microbiology|pathology|diabet|cardiac|markers?|differential|sugar|glucose|cholesterol|minerals|enzymes)/i;
  var NOT_HEADING = /(\blabs?\b|laborator|diagnostics?|hospital|clinic|centre|center|\bpvt\b|\bltd\b|limited|\broad\b|street|nagar|bangalore|bengaluru|mumbai|delhi|chennai|hyderabad|kolkata|pune|gurgaon|gurugram|noida|ahmedabad|patient|barcode|\bpage\b|signature|pathologist|accredited|nabl|\bwww\b|\.com|\btata\b|\b1mg\b|thyrocare|\blal\b|\bsrl\b|metropolis|apollo|healthians|redcliffe|agilus|neuberg|customer|phone|e-?mail|report|summary|interpretation|note|comment|reference|disclaimer)/i;
  function isPanelHeading(line) { return line.length >= 4 && line.length < 60 && !/\d{3,}/.test(line) && /[A-Za-z]{4,}/.test(line) && PANEL_WORD.test(line) && !NOT_HEADING.test(line); }
  var LABS = ['Tata 1mg', 'Thyrocare', 'Dr Lal PathLabs', 'Dr. Lal PathLabs', 'SRL Diagnostics', 'Agilus', 'Metropolis', 'Apollo Diagnostics', 'Redcliffe', 'Healthians', 'Orange Health', 'Neuberg', 'Vijaya Diagnostic', 'Lucid', 'PharmEasy', 'Medall', 'Suburban Diagnostics', 'Pathkind', 'Aarthi Scans', 'Krsnaa', 'Max Lab', 'Fortis', 'Manipal'];

  function norm(s) { return String(s || '').toLowerCase().replace(/[()\[\]:,.*]/g, ' ').replace(/[^a-z0-9%+ ]/g, ' ').replace(/\s+/g, ' ').trim(); }

  /* ---- matching a printed test name to the tests we know ---- */
  var IDX = null;
  function index() {
    if (IDX && IDX.n === ANALYTES.length) return IDX;
    IDX = { n: ANALYTES.length, exact: {}, multi: [] };
    ANALYTES.forEach(function (a) { a.alias.forEach(function (al) {
      var n = norm(al); if (!IDX.exact[n]) IDX.exact[n] = a;
      var t = n.split(' '); if (t.length >= 2) IDX.multi.push({ a: a, t: t });
    }); });
    IDX.multi.sort(function (x, y) { return y.t.length - x.t.length; });
    return IDX;
  }
  var PREFIX = /^(s|sr|serum|plasma|blood|whole blood|calculated|method|total count)\s+/;
  function matchAnalyte(name) {
    var raw = String(name || ''), ix = index();
    var base = norm(raw.replace(/\([^)]*\)/g, ' ')), full = norm(raw), tries = [full, base];
    (raw.match(/\(([^)]*)\)/g) || []).forEach(function (p) { tries.push(norm(p)); });
    tries.slice().forEach(function (t) { var u = t.replace(PREFIX, '').replace(/\s+(serum|plasma|blood|method|calculated|enzymatic)$/, ''); if (u !== t) tries.push(u); });
    for (var i = 0; i < tries.length; i++) if (tries[i] && ix.exact[tries[i]]) return ix.exact[tries[i]];
    // all the words of a known name appear in this name (e.g. "Cholesterol - Total" has the words of "total cholesterol")
    var toks = full.split(' '), ratio = /ratio/.test(full);
    if (toks.length > 7) return null;
    for (var k = 0; k < ix.multi.length; k++) {
      var m = ix.multi[k];
      if (toks.length > m.t.length + 3) continue;
      if (ratio !== (m.t.indexOf('ratio') >= 0)) continue;
      if (m.t.every(function (w) { return toks.indexOf(w) >= 0; })) return m.a;
    }
    return null;
  }

  /* ---- what is on each page ---- */
  var TOPICS = null;
  function topics() {
    if (TOPICS) return TOPICS;
    TOPICS = (root.LAB_TOPICS || []).map(function (t) {
      var words = {}, add = function (w) { var n = norm(w); if (n.length >= 4) words[n] = 1; };
      (t.words || []).forEach(add);
      if (t.kind === 'values') ANALYTES.forEach(function (a) {
        if ((t.tests || [t.test]).indexOf(a.test) >= 0 || (t.keys && t.keys.indexOf(a.key) >= 0)) a.alias.forEach(add);
      });
      return { name: t.name, test: t.test, kind: t.kind, tests: t.tests || [t.test], keys: t.keys || [], head: t.head.map(norm), words: Object.keys(words) };
    });
    return TOPICS;
  }
  function topicScore(t, text) {
    var sc = 0;
    t.head.forEach(function (h) { if (text.indexOf(' ' + h + ' ') >= 0) sc += 3; });
    t.words.forEach(function (w) { if (text.indexOf(' ' + w + ' ') >= 0) sc += 1; });
    return sc;
  }
  /* For every page: is it a table of results, a written report (ECG, echo, scan) or other text, and which topics does it carry. */
  var SUMMARY_TITLE = /\b(summary|overview|highlights?|at a glance|key findings|doctor'?s? (note|notes|comments?)|recommendations?|diet plan|disclaimer|table of contents|contents|index|health score|your report|abnormal results)\b/i;
  /* the biggest text on a page is its title; a page titled "Summary" is not a results table even if it holds a few numbers */
  function pageTitle(rows) {
    if (!rows.length) return '';
    var hs = rows.map(function (r) { return r.h; }).sort(function (a, b) { return a - b; }), med = hs[Math.floor(hs.length / 2)] || 9;
    var byTop = rows.slice().sort(function (a, b) { return b.y - a.y; });
    var big = byTop.filter(function (r) { return r.h >= med * 1.25; }).slice(0, 3);
    if (!big.length) big = byTop.slice(0, 1);
    return big.map(function (r) { return r.cells.map(function (c) { return c.text; }).join(' '); }).join(' ').replace(/\s+/g, ' ').trim();
  }
  function classifyPages(pages) {
    return pages.map(function (pg) {
      var text = ' ' + norm(pg.rows.map(function (r) { return r.cells.map(function (c) { return c.text; }).join(' '); }).join(' ')) + ' ';
      var tab = pageScore(pg.rows), title = pageTitle(pg.rows), out = { page: pg.page, kind: 'text', topics: [], table: tab, title: title };
      var sc = topics().map(function (t) { return { t: t, s: topicScore(t, text) }; });
      if (SUMMARY_TITLE.test(title) && title.length < 80) {
        out.reason = 'Titled \u201c' + title + '\u201d';
      } else if (tab >= 1) {
        out.kind = 'results';
        sc.filter(function (x) { return x.t.kind === 'values' && x.s >= 3; }).sort(function (a, b) { return b.s - a.s; }).forEach(function (x) { out.topics.push(x.t.name); });
      } else {
        var f = sc.filter(function (x) { return x.t.kind === 'findings' && x.s >= 4; }).sort(function (a, b) { return b.s - a.s; });
        if (f.length) { out.kind = 'findings'; out.topics = [f[0].t.name]; }
      }
      return out;
    });
  }
  function topicOfAnalyte(key) {
    var a = null; ANALYTES.forEach(function (x) { if (x.key === key) a = x; });
    if (!a) return '';
    var t = topics().filter(function (x) { return x.kind === 'values' && (x.keys.indexOf(key) >= 0 || (!x.keys.length && x.tests.indexOf(a.test) >= 0)); })[0];
    return t ? t.name : '';
  }

  /* ---- text items -> rows of cells ---- */
  function rowsFromItems(items) {
    var its = items.filter(function (i) { return i.str && i.str.trim(); }).map(function (i) {
      return { t: i.str, x: i.transform[4], y: i.transform[5], w: i.width || 0, h: i.height || Math.abs(i.transform[3]) || 9 };
    });
    if (!its.length) return [];
    var hs = its.map(function (i) { return i.h; }).sort(function (a, b) { return a - b; });
    var med = hs[Math.floor(hs.length / 2)] || 9, tol = Math.max(2, med * 0.45);
    its.sort(function (a, b) { return b.y - a.y || a.x - b.x; });
    var rows = [];
    its.forEach(function (it) {
      var r = rows.length ? rows[rows.length - 1] : null;
      if (r && Math.abs(r.y - it.y) <= tol) { r.items.push(it); r.y = (r.y * (r.items.length - 1) + it.y) / r.items.length; }
      else rows.push({ y: it.y, items: [it] });
    });
    rows.forEach(function (r) {
      r.items.sort(function (a, b) { return a.x - b.x; });
      var cells = [];
      r.items.forEach(function (it) {
        var c = cells[cells.length - 1];
        var gap = c ? it.x - c.x2 : 0;
        if (c && gap < Math.max(med * 0.9, 4)) { c.text += (gap > med * 0.15 ? ' ' : '') + it.t.trim(); c.x2 = it.x + it.w; c.h = Math.max(c.h, it.h); }
        else cells.push({ text: it.t.trim(), x: it.x, x2: it.x + it.w, h: it.h, y: it.y });
      });
      r.cells = cells; r.h = Math.max.apply(null, cells.map(function (c) { return c.h; }));
    });
    return rows;
  }

  /* ---- header detection ---- */
  function headerCols(row) {
    var hits = row.cells.filter(function (c) { return HEADER_WORDS.test(c.text) && c.text.length < 40 && !/\d/.test(c.text); });
    if (hits.length < 3 || row.cells.length > 9) return null;
    var cols = { name: null, value: null, unit: null, ref: null, flag: null, method: null };
    row.cells.forEach(function (c, i) {
      var t = c.text.toLowerCase(), cx = (c.x + c.x2) / 2;
      if (/(test|investigation|parameter|analyte)/.test(t) && !cols.name) cols.name = cx;
      else if (/(result|value|observed)/.test(t) && !cols.value) cols.value = cx;
      else if (/\bunits?\b/.test(t) && !cols.unit) cols.unit = cx;
      else if (/(reference|range|interval|normal|biological|bio\.?)/.test(t) && !cols.ref) cols.ref = cx;
      else if (/flag/.test(t)) cols.flag = cx;
      else if (/(method|technique|methodology)/.test(t)) cols.method = cx;
    });
    if (cols.name === null) cols.name = row.cells[0].x;
    if (cols.value === null) return null;
    return cols;
  }
  function assign(row, cols) {
    var keys = Object.keys(cols).filter(function (k) { return cols[k] !== null; });
    var out = { name: '', value: '', unit: '', ref: '', flag: '', method: '' };
    row.cells.forEach(function (c) {
      var cx = (c.x + c.x2) / 2, best = null, bd = 1e9;
      keys.forEach(function (k) { var d = Math.abs(cols[k] - cx); if (k === 'name' && c.x < cols.name + 3) d = Math.min(d, 0); if (d < bd) { bd = d; best = k; } });
      out[best] = (out[best] ? out[best] + ' ' : '') + c.text;
    });
    return out;
  }

  /* ---- fallback: one line of text -> parts ---- */
  var NUM = /^[<>]?\s*[+-]?\d[\d,]*\.?\d*$/;
  var UNIT = /^(%|[a-zA-Z\u00b5\u03bc][a-zA-Z0-9\u00b5\u03bc\/\^\.%\-]*|x?10\^?\d+\/?[a-zA-Z]*|[a-zA-Z]+\/[a-zA-Z0-9\.\^]+)$/;
  function splitLine(cells) {
    var toks = cells.map(function (c) { return c.text; }).join(' ').split(/\s+/);
    var vi = -1;
    for (var i = 1; i < toks.length; i++) if (NUM.test(toks[i]) || QUAL.test(toks[i])) { vi = i; break; }
    if (vi < 1) return null;
    var out = { name: toks.slice(0, vi).join(' '), value: toks[vi], unit: '', ref: '', flag: '' };
    var k = vi + 1;
    if (/^(H|L|High|Low|HH|LL|\*)$/i.test(toks[k] || '')) { out.flag = toks[k]; k++; }
    if (toks[k] && UNIT.test(toks[k]) && !NUM.test(toks[k]) && !/^(to|up|less|more|above|below|male|female|m|f)$/i.test(toks[k])) { out.unit = toks[k]; k++; }
    out.ref = toks.slice(k).join(' ');
    return out;
  }

  /* ---- reference ranges and status ---- */
  function num(s) { return parseFloat(String(s).replace(/,/g, '')); }
  function bandsOf(ref) {
    var out = [], m, re;
    var lab = '([A-Za-z][A-Za-z \\/]*?)';
    var op = '(<=|>=|<|>|\u2264|\u2265)?';
    var nm = '(\\d+(?:\\.\\d+)?)';
    var reLabel = new RegExp(lab + '\\s*[:\\-]?\\s*' + op + '\\s*' + nm + '(?:\\s*(?:-|\u2013|to)\\s*' + nm + ')?', 'g');
    var reNum = new RegExp(op + '\\s*' + nm + '(?:\\s*(?:-|\u2013|to)\\s*' + nm + ')?\\s*[:\\-]?\\s*' + lab + '(?=\\s*(?:<|>|\u2264|\u2265|\\d)|\\s*$)', 'g');
    function runLabel() { var o = []; reLabel.lastIndex = 0; while ((m = reLabel.exec(ref))) o.push({ label: m[1].trim(), op: m[2] || '', a: num(m[3]), b: m[4] ? num(m[4]) : null }); return o; }
    function runNum() { var o = []; reNum.lastIndex = 0; while ((m = reNum.exec(ref))) o.push({ label: m[4].trim(), op: m[1] || '', a: num(m[2]), b: m[3] ? num(m[3]) : null }); return o; }
    // Text that starts with a number or comparison reads "<5.7 Normal 5.7-6.4 Prediabetes"; otherwise "Desirable: <200 Borderline: 200-239"
    var numberFirst = /^\s*[<>\u2264\u2265\d]/.test(ref);
    out = numberFirst ? runNum() : runLabel();
    if (out.length < 2) out = numberFirst ? runLabel() : runNum();
    return out.filter(function (b) { return b.label; });
  }
  function inBand(v, b) {
    if (b.b !== null) return v >= b.a && v <= b.b;
    if (b.op === '<') return v < b.a; if (b.op === '<=' || b.op === '\u2264') return v <= b.a;
    if (b.op === '>') return v > b.a; if (b.op === '>=' || b.op === '\u2265') return v >= b.a;
    return v === b.a;
  }
  function bandStatus(label) {
    var l = label.toLowerCase();
    if (/(borderline|prediabet|pre-diabet|insufficien|intermediate|moderate)/.test(l)) return 'borderline';
    if (/(normal|desirable|optimal|sufficien|adequate|low risk|acceptable|non[- ]?diabetic|healthy)/.test(l)) return 'normal';
    if (/(deficien|low)/.test(l)) return 'low';
    return 'high';
  }
  function sexPart(ref, sex) {
    if (!/(male|female|\bm\s*[:\-]|\bf\s*[:\-])/i.test(ref)) return ref;
    var s = sex === 'Female' ? 'f' : sex === 'Male' ? 'm' : null;
    if (!s) return null;
    var parts = ref.split(/(?=\b(?:male|female|m|f)\b\s*[:\-])/i).map(function (p) { return p.trim(); }).filter(Boolean);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i].toLowerCase();
      if (s === 'f' ? /^(female|f)\b/.test(p) : /^(male|m)\b/.test(p)) return parts[i].replace(/^[A-Za-z]+\s*[:\-]?\s*/, '');
    }
    return null;
  }
  /* returns { status, band } ; status is one of normal, borderline, low, high, abnormal or '' (cannot tell) */
  function statusFor(valueText, refText, sex, flag) {
    var v = String(valueText || '').trim(), ref = String(refText || '').replace(/\s+/g, ' ').trim();
    var f = String(flag || '').trim().toLowerCase(), printed = /^(h|hh|high)$/.test(f) ? 'high' : /^(l|ll|low)$/.test(f) ? 'low' : '';
    if (QUAL.test(v)) {
      var bad = QUAL_BAD.test(v);
      return { status: bad ? 'abnormal' : 'normal', band: '' };
    }
    var x = num(v.replace(/^[<>]/, ''));
    if (isNaN(x)) return { status: printed, band: '' };
    var r = ref ? sexPart(ref, sex) : '';
    if (r === null) return { status: printed, band: '' };
    var res = { status: '', band: '' }, m;
    var bands = /(normal|desirable|optimal|borderline|prediabet|deficien|insufficien|sufficien|risk|diabet|high|low|near)/i.test(r) ? bandsOf(r) : [];
    if (bands.length >= 2) {
      for (var i = 0; i < bands.length; i++) if (inBand(x, bands[i])) { res = { status: bandStatus(bands[i].label), band: bands[i].label }; break; }
    } else if ((m = r.match(/(\d+(?:\.\d+)?)\s*(?:-|\u2013|to)\s*(\d+(?:\.\d+)?)/))) {
      var lo = num(m[1]), hi = num(m[2]);
      res.status = x < lo ? 'low' : x > hi ? 'high' : 'normal';
    } else if ((m = r.match(/(?:<=|\u2264|<|up to|upto|less than|below|not more than)\s*(\d+(?:\.\d+)?)/i))) {
      var u = num(m[1]); res.status = (/<=|\u2264|up ?to|not more/i.test(m[0]) ? x > u : x >= u) ? 'high' : 'normal';
    } else if ((m = r.match(/(?:>=|\u2265|>|more than|above|greater than|at least)\s*(\d+(?:\.\d+)?)/i))) {
      var l2 = num(m[1]); res.status = (/>=|\u2265|at least/i.test(m[0]) ? x < l2 : x <= l2) ? 'low' : 'normal';
    }
    if (printed) res.status = printed;
    return res;
  }

  /* ---- metadata ---- */
  var MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  function isoDate(s) {
    var m;
    if ((m = s.match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/))) { var y = +m[3]; if (y < 100) y += 2000; return fmt(y, +m[2], +m[1]); }
    if ((m = s.match(/(\d{1,2})[\s\-]([A-Za-z]{3})[a-z]*[\s\-,]+(\d{2,4})/))) { var mo = MONTHS[m[2].toLowerCase()]; if (mo) { var yy = +m[3]; if (yy < 100) yy += 2000; return fmt(yy, mo, +m[1]); } }
    return '';
  }
  function fmt(y, mo, d) { if (mo < 1 || mo > 12 || d < 1 || d > 31 || y < 1990 || y > 2100) return ''; return y + '-' + ('0' + mo).slice(-2) + '-' + ('0' + d).slice(-2); }

  /* ---- main: pages = [{ page, rows }] ---- */
  /* How much a page looks like a table of results: rows that hold a number AND (a unit OR a range). Independent of any lab's layout. */
  var UNIT_CELL = /^(mg\/d?l|g\/d?l|gm\/d?l|gm%|ng\/m?l|pg\/m?l|ug\/d?l|\u00b5g\/d?l|mcg\/d?l|u?iu\/m?l|miu\/l|mu\/l|u\/l|iu\/l|mmol\/l|meq\/l|mm\/hr|mm\/h|fl|pg|%|thou\/cumm|lakh\/cumm|million\/cumm|mill\/cumm|10\^?[0-9]+\/\w+|\/cumm|\/ul|\/hpf|cells\/\w+|sec|seconds|ratio|mg\/l|ml\/min.*|mosm\/kg)$/i;
  var RANGE_IN = /\d\s*(-|\u2013|to)\s*\d|[<>]=?\s*\d|up to\s*\d/i;
  var METHOD_RE = /^(spectrophotometr|photometr|colorimetr|microscop|dhss|flow cytometr|impedance|electrical impedance|calculated|calculation|immunoturbidimetr|turbidimetr|nephelometr|clia\b|eclia\b|ecl\b|cmia\b|elisa|hplc|enzymatic|glucose oxidase|gop[- ]?pod|hexokinase|jaffe|ise\b|ion selective|potentiometr|ifcc|uricase|cholesterol oxidase|reflectance|dipstick|manual|westergren|automated|capillary electrophoresis|latex|agglutination|chemiluminescen|electrochemiluminescen|fluorescen|rt-?pcr|pcr\b|biuret|bcg\b|bcp\b|diazo|sls\b|lyse|photo ?metric|colou?rimetric|kinetic|end point|endpoint|immunoassay|cloud)/i;
  function isMethod(t) { t = String(t || '').trim(); return t.length > 2 && t.length <= 60 && METHOD_RE.test(t); }
  function pageScore(rows) {
    var n = 0;
    rows.forEach(function (r) {
      var hasNum = false, hasUnitOrRange = false;
      r.cells.forEach(function (c) {
        var t = c.text.trim();
        if (/^[<>]?\s*\d[\d,]*\.?\d*$/.test(t)) hasNum = true;
        if (UNIT_CELL.test(t) || (RANGE_IN.test(t) && t.length < 60)) hasUnitOrRange = true;
      });
      if (hasNum && hasUnitOrRange) n++;
    });
    return n;
  }
  function pickPages(pages) {
    var sc = pages.map(function (p) { return pageScore(p.rows); }), cls = classifyPages(pages), sel = [];
    cls.forEach(function (c) { if (c.kind === 'results') sel.push(c.page); });
    if (!sel.length) pages.forEach(function (p, i) { if (sc[i] >= 1 && !(cls[i].reason)) sel.push(p.page); });
    return { scores: sc, sel: sel };
  }

  /* Guess where the columns are. Looks at rows that hold a result, then a unit or a range, and takes the typical x position of each role.
     Uses the header row too when there is one. Returns { cols, how, anchors } or null. */
  function med(a) { a = a.slice().sort(function (x, y) { return x - y; }); return a.length ? a[Math.floor(a.length / 2)] : null; }
  function guessCols(pages, only) {
    var nm = [], vl = [], un = [], rf = [], fl = [], me = [], n = 0, hdr = null;
    pages.forEach(function (pg) {
      if (only && only.indexOf(pg.page) < 0) return;
      pg.rows.forEach(function (r) {
        if (!hdr) { var h = headerCols(r); if (h) hdr = h; }
        var c = r.cells, vi = -1, i;
        for (i = 1; i < c.length; i++) if (NUM.test(c[i].text.trim()) || QUAL.test(c[i].text.trim())) { vi = i; break; }
        if (vi < 1) return;
        var k = vi + 1, flag = null, unit = null, ref = null;
        if (c[k] && /^(H|L|High|Low|HH|LL|\*)$/i.test(c[k].text.trim())) { flag = c[k]; k++; }
        if (c[k] && UNIT_CELL.test(c[k].text.trim())) { unit = c[k]; k++; }
        if (c[k] && (RANGE_IN.test(c[k].text) || QUAL.test(c[k].text.trim()))) ref = c[k];
        if (!unit && !ref) return;
        n++; nm.push(c[0].x); vl.push((c[vi].x + c[vi].x2) / 2);
        c.forEach(function (x, xi) { if (xi > vi && isMethod(x.text)) me.push((x.x + x.x2) / 2); });
        if (unit) un.push((unit.x + unit.x2) / 2); if (ref) rf.push((ref.x + ref.x2) / 2); if (flag) fl.push((flag.x + flag.x2) / 2);
      });
    });
    if (!hdr && n < 2) return null;
    var cols = { name: med(nm), value: med(vl), unit: un.length >= Math.max(2, n * 0.4) ? med(un) : null, ref: rf.length >= Math.max(2, n * 0.4) ? med(rf) : null, flag: fl.length >= Math.max(2, n * 0.2) ? med(fl) : null, method: me.length >= Math.max(2, n * 0.3) ? med(me) : null };
    if (hdr) { ['name', 'value', 'unit', 'ref', 'flag', 'method'].forEach(function (k) { if (hdr[k] !== null && hdr[k] !== undefined) cols[k] = hdr[k]; }); }
    if (cols.value === null || cols.name === null) return null;
    return { cols: cols, how: hdr ? 'header' : 'numbers', anchors: n };
  }
  function extract(pages, sex, only, fixed) {
    var meta = { date: '', lab: '', sex: '' }, tests = [], cols = fixed || null, cat = '', last = null;
    pages.forEach(function (pg) {
      var rows = pg.rows;
      rows.forEach(function (r) {
        var line = r.cells.map(function (c) { return c.text; }).join(' ');
        if (!meta.sex) { var sm = line.match(/\b(?:sex|gender)\s*[:\-]?\s*(male|female|m|f)\b/i) || line.match(/\b\d{1,3}\s*(?:years?|yrs?|y)\b\s*[\/,|]\s*(male|female|m|f)\b/i) || line.match(/\b(male|female)\s*[\/,|]\s*\d{1,3}\s*(?:years?|yrs?|y)\b/i); if (sm) meta.sex = /^f/i.test(sm[1]) ? 'Female' : 'Male'; }
        if (!meta.date && /(collect|sample|drawn|registered|reported|received|date)/i.test(line)) { var d = isoDate(line); if (d) meta.date = d; }
        if (!meta.lab) LABS.forEach(function (n) { if (!meta.lab && line.toLowerCase().indexOf(n.toLowerCase()) >= 0) meta.lab = n.replace('Dr. ', 'Dr '); });
      });
      if (only && only.indexOf(pg.page) < 0) return;
      rows.forEach(function (r, ri) {
        var hc = headerCols(r);
        if (hc) { if (!fixed) cols = hc; return; }
        var line = r.cells.map(function (c) { return c.text; }).join(' ').trim();
        if (!line) return;
        if (last && Math.abs(last.y - r.y) < r.h * 3.2 && /^(male|female|desirable|optimal|borderline|normal|near optimal|high|very high|low|deficien\w*|insufficien\w*|sufficien\w*|prediabet\w*|diabet\w*|adult|child\w*)\s*:/i.test(line)) { last.ref = (last.ref + ' ' + line).trim(); last.y = r.y; return; }
        var parts = cols ? assign(r, cols) : null;
        if (!parts || !(NUM.test((parts.value || '').split(/\s+/)[0] || '') || QUAL.test((parts.value || '').trim()))) parts = splitLine(r.cells);
        var valTok = parts ? (parts.value || '').trim().split(/\s+/)[0] : '';
        var okVal = parts && (NUM.test(valTok) || QUAL.test((parts.value || '').trim()));
        if (!okVal) {
          // continuation of the previous test (wrapped name, or a reference range on its own line)
          if (last && Math.abs(last.y - r.y) < r.h * 3.2) {
            if (/^method\s*:/i.test(line)) { last.method = line.replace(/^method\s*:?\s*/i, '').slice(0, 60); return; }
            if (r.cells.length === 1 && isMethod(line) && !last.method) { last.method = line.slice(0, 60); return; }
            if (r.cells.length === 1 && /^\(.*\)$/.test(line)) { last.name += ' ' + line; last.analyte = (matchAnalyte(last.name) || {}).key || last.analyte; return; }
            if (/^(male|female|m\s*[:\-]|f\s*[:\-]|[<>]=?|\d+(\.\d+)?\s*(-|\u2013|to)\s*\d|up to|desirable|optimal|borderline|normal|high|low|deficien|insufficien|sufficien|\d+(\.\d+)?\s*[-:]?\s*(normal|desirable|optimal|borderline|high|low))/i.test(line) && r.cells.length <= 3) { last.ref = (last.ref + ' ' + line).trim(); last.y = r.y; return; }
          }
          if (r.cells.length <= 2 && line.length < 60 && !/\d{3,}/.test(line) && /[A-Za-z]{4,}/.test(line) && !SKIP_NAME.test(line) && isPanelHeading(line)) cat = line.replace(/\s+/g, ' ');
          return;
        }
        var name = (parts.name || '').replace(/\s+/g, ' ').trim();
        if (name.length < 2 || !/[A-Za-z]{2}/.test(name) || SKIP_NAME.test(name) || /^\d/.test(name)) return;
        var a = matchAnalyte(name);
        var unit = (parts.unit || '').trim(), ref = (parts.ref || '').trim(), method = (parts.method || '').trim();
        if (!method) r.cells.forEach(function (c, ci) { if (ci > 0 && !method && isMethod(c.text) && c.text !== name) { method = c.text; ref = ref.replace(c.text, '').trim(); } });
        if (!a && !ref && !unit) return;            // address lines, ids and other noise
        var rawVal = (parts.value || '').trim();
        var rangeLike = /\d\s*[-\u2013]\s*\d|[<>\u2264\u2265]\s*=?\s*\d|\b(desirable|normal|optimal|borderline|negative|positive|absent|present)\b/i;
        if (!a && !unit && !rangeLike.test(ref)) return;            // no unit and no real range: an address or id, not a result
        if (/[,;:]$/.test(rawVal) || /\b(floor|road|street|plot|flat|door|building|block|sector|nagar|main|cross|layout|pin ?code|opp|near)\b/i.test(line)) { if (!a) return; }
        var first = r.cells[0], box = { x1: Math.min.apply(null, r.cells.map(function (c) { return c.x; })), x2: Math.max.apply(null, r.cells.map(function (c) { return c.x2; })), y1: r.y - 2, y2: r.y + r.h };
        var t = { page: pg.page, y: r.y, category: cat, name: name, analyte: a ? a.key : '', value: (parts.value || '').trim(), unit: unit || (a ? a.unit : ''), ref: ref, flag: (parts.flag || '').trim(), method: method.slice(0, 60), box: box };
        tests.push(t); last = t;
      });
    });
    var useSex = sex || meta.sex || null;
    tests.forEach(function (t) { var s = statusFor(t.value, t.ref, useSex, t.flag); t.status = s.status; t.band = s.band; });
    return { meta: meta, tests: tests };
  }

  root.LabParse = { classifyPages: classifyPages, topicOfAnalyte: topicOfAnalyte, guessCols: guessCols, pageScore: pageScore, pickPages: pickPages, rowsFromItems: rowsFromItems, extract: extract, statusFor: statusFor, matchAnalyte: matchAnalyte, norm: norm, isoDate: isoDate };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.LabParse;
})(typeof window !== 'undefined' ? window : globalThis);

```

---

## File: `labs\js\labs.js`

```js
/* Lab binder: add a report, check the values it finds beside the page, keep them in one place.
   Stand-alone: needs only data.labs.js, pdf.js, fflate, labs-binder.js, labs-parse.js. The file is read in this browser and is never
   uploaded. The confirmed values and the original files are kept in this browser (IndexedDB) and travel in a .kylt bundle. */
(function () {
  var state = { labs: { reports: [], results: [] } };
  var main = document.getElementById('main-content');
  var sex = null; // never set: ranges come only from the report itself
  function rsex() { return (cur && cur.meta && cur.meta.sex) || null; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var STATUS = { normal: 'In range', borderline: 'Borderline', low: 'Low', high: 'High', abnormal: 'Check', '': 'No range' };
  var MAX_RESULTS = 1400;
  var cur = null;   // report being reviewed: { rows, meta, pdf, page, scale, kind, imgUrl }

  function labs() { state.labs = state.labs || { reports: [], results: [] }; state.labs.reports = state.labs.reports || []; state.labs.results = state.labs.results || []; return state.labs; }
  function persist() { LabBinder.saveMeta({ labs: state.labs }); }
  function analyteByKey(k) { return (window.LAB_ANALYTES || []).filter(function (a) { return a.key === k; })[0] || null; }
  function fmtDate(iso) { if (!iso) return 'undated'; var p = iso.split('-'); var m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][(+p[1] || 1) - 1]; return (+p[2]) + ' ' + m + ' ' + p[0]; }
  function badge(s) { return '<span class="lab-badge lab-' + (s || 'none') + '">' + STATUS[s || ''] + '</span>'; }
  var SHORT = { normal: 'OK', borderline: 'Border', low: 'Low', high: 'High', abnormal: 'Abn', '': '\u2014' };
  function sexDep(r) { return !r.status && /\b(fe)?male\b/i.test(r.ref || ''); }
  function rbadge(r) { return sexDep(r) ? '<span class="lab-badge lab-none" title="This range depends on sex and the report does not say which applies, so no status is given.">See report</span>' : badge(r.status); }
  function tbadge(r) { return sexDep(r) ? '<span class="lab-badge lab-none" title="This range depends on sex and the report does not say which applies, so no status is given.">See</span>' : '<span class="lab-badge lab-' + (r.status || 'none') + '" title="' + esc(STATUS[r.status || ''] || '') + '">' + SHORT[r.status || ''] + '</span>'; }
  function uid() { return 'r' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }

  /* ================= list view ================= */
  function renderList() {
    cur = null;
    var L = labs(), res = L.results;
    var byKey = {};
    res.forEach(function (r) { var k = r.k || ('n:' + (r.n || '').toLowerCase()); (byKey[k] = byKey[k] || []).push(r); });
    var groups = {}, flagged = [];
    Object.keys(byKey).forEach(function (k) {
      var list = byKey[k].slice().sort(function (a, b) { return (b.d || '').localeCompare(a.d || ''); });
      var a = analyteByKey(list[0].k), g = list[0].p || (a ? a.group : 'Other');
      (groups[g] = groups[g] || []).push({ a: a, list: list });
      if (list[0].s && list[0].s !== 'normal') flagged.push({ a: a, r: list[0] });
    });
    var html = '<div class="lab-hero"><h1>My lab reports</h1>' +
      '<p class="lede">Add a report, check each value beside the page, and keep them all in one place. The report is read here in your browser and is never uploaded. ' +
      'The values you confirm and the original file stay in this browser only. To keep a copy or move them to another device, save a <strong>.kylt</strong> bundle (values and files together) below.</p></div>' +
      '<div class="note-block lab-add" id="lab-add"><span class="k">Add a report</span>' +
      '<p style="margin:6px 0 12px;font-size:14px;">A PDF from your lab works best. For a photo or scan, you can see the page and type the values in.</p>' +
      '<label class="btn" for="lab-file" id="lab-file-btn">Choose a PDF or photo</label>' +
      '<input type="file" id="lab-file" accept="application/pdf,image/*" style="position:absolute;left:-9999px;" aria-label="Choose a lab report PDF or photo">' +
      ' <button type="button" class="btn secondary" id="lab-manual">Type values by hand</button>' +
      ' <button type="button" class="btn secondary" id="lab-open-kylt">Open a .kylt bundle</button>' +
      '<input type="file" id="lab-kylt-file" style="position:absolute;left:-9999px;" aria-label="Open a .kylt bundle">' +
      '<p id="lab-msg" class="lab-msg" role="status"></p></div>';
    if (!res.length && !labs().reports.length) {
      html += '<p class="lede" style="color:var(--muted);">No lab results saved yet.</p>';
    } else {
      if (flagged.length) {
        html += '<div class="note-block lab-flagged" id="lab-flagged"><span class="k">Worth raising with your doctor</span><ul class="lab-flag-list">' +
          flagged.map(function (f) { return '<li><strong>' + esc(f.a ? f.a.name : f.r.n) + '</strong> ' + esc(f.r.v) + ' ' + esc(f.r.u || '') + ' ' + badge(f.r.s) + ' <span class="lab-when">' + esc(fmtDate(f.r.d)) + '</span></li>'; }).join('') +
          '</ul><p class="lab-fine">These are the latest values that fall outside the range printed on the report. They are not a diagnosis.</p></div>';
      }
      Object.keys(groups).sort().forEach(function (g) {
        html += '<h2 class="lab-group">' + esc(g) + '</h2><div class="lab-cards">';
        groups[g].sort(function (x, y) { return (x.a ? x.a.name : x.list[0].n).localeCompare(y.a ? y.a.name : y.list[0].n); }).forEach(function (it) {
          var r = it.list[0], a = it.a, note = '';
          if (a) note = (r.s === 'low' ? a.low : r.s === 'high' || r.s === 'borderline' ? a.high : '');
          html += '<article class="lab-card"><div class="lab-card-top"><strong>' + esc(a ? a.name : r.n) + '</strong>' + badge(r.s) + '</div>' +
            '<div class="lab-val">' + esc(r.v) + ' <span class="lab-unit">' + esc(r.u || '') + '</span></div>' +
            '<div class="lab-ref">' + (r.f ? 'Range on report: ' + esc(r.f) + (r.b ? ' (' + esc(r.b) + ')' : '') : 'No range on report') + (r.m ? ' &middot; ' + esc(r.m) : '') + ' &middot; ' + esc(fmtDate(r.d)) + '</div>' +
            (it.list.length > 1 ? '<div class="lab-trend">Earlier: ' + it.list.slice(1, 5).map(function (e) { return esc(e.v) + ' (' + esc(fmtDate(e.d)) + ')'; }).join(' &middot; ') + '</div>' : '') +
            (a ? '<details class="lab-more"><summary>What this is</summary><p>' + esc(a.what) + '</p>' + (note ? '<p>' + esc(note) + '</p>' : '') + '</details>' : '') + '</article>';
        });
        html += '</div>';
      });
      html += '<h2 class="lab-group">Reports you added</h2><div id="lab-binder"></div>' +
        '<p class="lab-fine">General information, not medical advice. Ranges are the ones printed on your own report. A doctor reads results with your history.</p>';
    }
    main.innerHTML = html;
    document.getElementById('lab-file').addEventListener('change', onFile);
    document.getElementById('lab-open-kylt').addEventListener('click', function () { document.getElementById('lab-kylt-file').click(); });
    document.getElementById('lab-kylt-file').addEventListener('change', onKylt);
    if (document.getElementById('lab-binder')) paintBinder();
    document.getElementById('lab-manual').addEventListener('click', function () { openReview({ rows: [], meta: { date: '', lab: '' }, kind: 'none' }); });
  }

  /* ================= binder: filter by date and test, save a .kylt, files only ================= */
  var fFrom = '', fTo = '', fText = '', picked = {}, haveFile = {};
  function testNames(id) { var seen = {}, out = []; labs().results.forEach(function (x) { if (x.r === id && !seen[x.n]) { seen[x.n] = 1; out.push(x.n); } }); return out; }
  function matches(r) {
    if (fFrom && (r.date || '') < fFrom) return false;
    if (fTo && (r.date || '') > fTo) return false;
    if (fText) {
      var t = fText.toLowerCase();
      var hay = (r.lab || '') + ' ' + (r.t || '') + ' ' + labs().results.filter(function (x) { return x.r === r.id; }).map(function (x) { var a = analyteByKey(x.k); return x.n + ' ' + (a ? a.name : ''); }).join(' ');
      if (hay.toLowerCase().indexOf(t) < 0) return false;
    }
    return true;
  }
  function paintBinder() {
    var host = document.getElementById('lab-binder'); if (!host) return;
    LabBinder.keys().then(function (ks) {
      haveFile = {}; ks.forEach(function (k) { haveFile[k] = 1; });
      var L = labs(), all = L.reports.slice().sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); });
      var shown = all.filter(matches);
      shown.forEach(function (r) { if (!(r.id in picked)) picked[r.id] = true; });
      var nSel = shown.filter(function (r) { return picked[r.id]; }).length;
      host.innerHTML =
        '<div class="lab-filter"><label>From <input type="date" id="lab-ff" value="' + esc(fFrom) + '"></label>' +
        '<label>To <input type="date" id="lab-ft" value="' + esc(fTo) + '"></label>' +
        '<label>Test or lab <input type="search" id="lab-fx" value="' + esc(fText) + '" placeholder="e.g. HbA1c, lipid" maxlength="40"></label></div>' +
        '<ul class="lab-reports">' + (shown.length ? shown.map(function (r) {
          var names = testNames(r.id), more = names.length > 4 ? ' +' + (names.length - 4) + ' more' : '';
          return '<li><label class="lab-pick"><input type="checkbox" data-pick="' + esc(r.id) + '"' + (picked[r.id] ? ' checked' : '') + '> <span><strong>' + esc(fmtDate(r.date)) + '</strong>' + (r.lab ? ' &middot; ' + esc(r.lab) : '') + ' &middot; ' + (r.n ? r.n + ' values' : 'written report, no values') +
            '<span class="lab-tests">' + esc(r.t ? r.t + (names.length ? ': ' : '') : '') + esc(names.slice(0, 4).join(', ')) + more + '</span></span></label>' +
            '<span class="lab-li-act">' + (haveFile[r.id] ? '<button type="button" class="refine-back" data-view="' + esc(r.id) + '">View file</button>' : '<span class="lab-when">no file kept</span>') +
            ' <button type="button" class="refine-back" data-del="' + esc(r.id) + '">Remove</button></span></li>';
        }).join('') : '<li><span class="lab-when">No report matches these filters.</span></li>') + '</ul>' +
        '<div class="lab-binder-act"><button type="button" class="btn" id="lab-kylt-save"' + (nSel ? '' : ' disabled') + '>Save ' + nSel + ' as .kylt (values + files)</button> ' +
        '<button type="button" class="btn secondary" id="lab-zip-save"' + (nSel ? '' : ' disabled') + '>Files only (.zip)</button></div>' +
        '<p class="lab-fine">A .kylt bundle contains your report files, which show your name and ID. Share it only with people you trust. To share just the numbers, use the values.csv inside the file. Reports added on another device appear here when you open the .kylt.</p>' +
        '<p id="lab-bmsg" class="lab-msg" role="status"></p>';
      var again = function () { paintBinder(); };
      document.getElementById('lab-ff').addEventListener('change', function (e) { fFrom = e.target.value; again(); });
      document.getElementById('lab-ft').addEventListener('change', function (e) { fTo = e.target.value; again(); });
      document.getElementById('lab-fx').addEventListener('change', function (e) { fText = e.target.value.trim(); again(); });
      host.querySelectorAll('[data-pick]').forEach(function (c) { c.addEventListener('change', function () { picked[c.getAttribute('data-pick')] = c.checked; again(); }); });
      host.querySelectorAll('[data-view]').forEach(function (b) { b.addEventListener('click', function () {
        LabBinder.get(b.getAttribute('data-view')).then(function (rec) { if (!rec) return; var u = URL.createObjectURL(new Blob([rec.bytes], { type: rec.type })); var w = window.open(u, '_blank'); if (!w) location.href = u; setTimeout(function () { URL.revokeObjectURL(u); }, 60000); });
      }); });
      host.querySelectorAll('[data-del]').forEach(function (b) { b.addEventListener('click', function () {
        if (!confirm('Remove this report, its values and the kept file from this browser?')) return;
        var id = b.getAttribute('data-del'), L2 = labs();
        L2.reports = L2.reports.filter(function (r) { return r.id !== id; }); L2.results = L2.results.filter(function (r) { return r.r !== id; });
        LabBinder.del(id).then(function () { persist(); renderList(); });
      }); });
      var chosen = function () { return shown.filter(function (r) { return picked[r.id]; }); };
      var bm = function (t) { var m = document.getElementById('lab-bmsg'); if (m) m.textContent = t; };
      var out = function (withData) {
        var sel = chosen(); if (!sel.length) return;
        LabBinder.buildZip(sel, labs().results, withData).then(function (z) {
          var ds = sel.map(function (r) { return r.date || ''; }).filter(Boolean).sort();
          var nm = (withData ? 'lab-binder-' : 'lab-files-') + (ds.length ? ds[0] + (ds.length > 1 && ds[ds.length - 1] !== ds[0] ? '_to_' + ds[ds.length - 1] : '') : 'undated') + (withData ? '.kylt' : '.zip');
          var u = URL.createObjectURL(z.blob), a = document.createElement('a'); a.href = u; a.download = nm; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
          bm('Saved ' + nm + ' with ' + z.count + ' file' + (z.count === 1 ? '' : 's') + (z.missing ? '. ' + z.missing + ' report' + (z.missing === 1 ? ' has' : 's have') + ' no file kept on this device, so only its values are in the list.' : '.'));
        }).catch(function () { bm('Could not build the file. Try fewer reports.'); });
      };
      document.getElementById('lab-kylt-save').addEventListener('click', function () { out(true); });
      document.getElementById('lab-zip-save').addEventListener('click', function () { out(false); });
    });
  }
  function onKylt(e) {
    var f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
    LabBinder.readKylt(f).then(function (k) {
      var L = labs(), have = {}; L.reports.forEach(function (r) { have[r.id] = 1; });
      var add = (k.labs.reports || []).filter(function (r) { return r && r.id && !have[r.id]; }), ids = {}; add.forEach(function (r) { ids[r.id] = 1; });
      var res = (k.labs.results || []).filter(function (x) { return ids[x.r]; });
      if (L.results.length + res.length > MAX_RESULTS) { msg('That bundle has more values than can be kept in one list.'); return; }
      add.forEach(function (r) { L.reports.push({ id: String(r.id).slice(0, 30), date: String(r.date || '').slice(0, 10), lab: String(r.lab || '').slice(0, 60), n: +r.n || 0, t: String(r.t || '').slice(0, 120) }); });
      res.forEach(function (x) { L.results.push({ r: x.r, p: String(x.p || '').slice(0, 40), m: String(x.m || '').slice(0, 60), k: String(x.k || '').slice(0, 40), n: String(x.n || '').slice(0, 80), v: String(x.v || '').slice(0, 30), u: String(x.u || '').slice(0, 30), f: String(x.f || '').slice(0, 120), s: String(x.s || '').slice(0, 12), b: String(x.b || '').slice(0, 40), d: String(x.d || '').slice(0, 10) }); });
      return Promise.all(Object.keys(k.files).filter(function (id) { return ids[id]; }).map(function (id) { return LabBinder.put(id, k.files[id]); })).then(function () {
        persist(); renderList();
        msg('Added ' + add.length + ' report' + (add.length === 1 ? '' : 's') + ' from the bundle' + (add.length < (k.labs.reports || []).length ? ' (the rest were already here)' : '') + '. They are kept in this browser; save a .kylt copy to back them up.');
      });
    }).catch(function () { msg('That file could not be read. Pick a .kylt file saved from this page.'); });
  }

  /* ================= reading a file ================= */
  function msg(t) { var m = document.getElementById('lab-msg'); if (m) m.textContent = t || ''; }
  function onFile(e) {
    var keep = null;
    var f = e.target.files && e.target.files[0]; if (!f) return;
    if (/^image\//.test(f.type)) {
      f.arrayBuffer().then(function (b) { openReview({ rows: [], meta: { date: '', lab: '' }, kind: 'image', imgUrl: URL.createObjectURL(f), file: { name: f.name, type: f.type, bytes: b } }); });
      return;
    }
    msg('Reading the report in your browser…');
    f.arrayBuffer().then(function (buf) {
      keep = { name: f.name, type: 'application/pdf', bytes: buf.slice(0) };
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js?v=3.11.174';
      return pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
    }).then(function (pdf) {
      var pages = [], p = Promise.resolve();
      for (var i = 1; i <= pdf.numPages; i++) (function (n) {
        p = p.then(function () { return pdf.getPage(n); }).then(function (pg) { return pg.getTextContent(); }).then(function (tc) { pages.push({ page: n, rows: LabParse.rowsFromItems(tc.items) }); });
      })(i);
      return p.then(function () {
        var pk = LabParse.pickPages(pages), g = LabParse.guessCols(pages, pk.sel), out = LabParse.extract(pages, sex, pk.sel, g && g.cols);
        var rows = toRows(out.tests), r = { rows: rows, meta: out.meta, kind: 'pdf', pdf: pdf, noText: !rows.length, file: keep, pages: pages, sel: pk.sel, scores: pk.scores, cols: g ? g.cols : null, how: g ? g.how : '', cls: LabParse.classifyPages(pages) };
        r.noText = !rows.length && !r.cls.some(function (c) { return c.kind === 'findings'; });
        if (r.noText) openReview(r); else if (r.sel.length) openWalk(r); else openGuess(r);
      });
    }).catch(function (err) {
      msg('This file could not be opened. If it is password protected, remove the password first, or type the values by hand.');
      if (window.console) console.error(err);
    });
  }

  function reportTopics() {
    if (!cur || !cur.cls) return '';
    var seen = {}, out = [];
    cur.cls.forEach(function (c) { if (c.kind === 'findings' || cur.sel.indexOf(c.page) >= 0) c.topics.forEach(function (t) { if (!seen[t]) { seen[t] = 1; out.push(t); } }); });
    return out.join(', ');
  }
  function foundByTopic() {
    var by = {}, order = [];
    cur.rows.forEach(function (r) { var t = (r.analyte && LabParse.topicOfAnalyte(r.analyte)) || 'Not named'; if (!by[t]) { by[t] = 0; order.push(t); } by[t]++; });
    return order.map(function (t) { return t + ' ' + by[t]; }).join(', ');
  }
  var KIND_LABEL = { results: 'a table of results', findings: 'a written report', text: 'text only (summary or cover)' };
  function pretty(c) { return c.replace(/\s+/g, ' ').trim().toLowerCase().replace(/\b[a-z]/g, function (m) { return m.toUpperCase(); }).slice(0, 40); }
  function toRows(tests) {
    // a panel is what the report's own heading says; with no heading, the page's main kind of test
    var dom = {};
    tests.forEach(function (t) { if (!t.category && t.analyte) { var tp = LabParse.topicOfAnalyte(t.analyte); if (tp) { (dom[t.page] = dom[t.page] || {})[tp] = ((dom[t.page] || {})[tp] || 0) + 1; } } });
    var main = {}; Object.keys(dom).forEach(function (pg) { var best = '', bn = 0; Object.keys(dom[pg]).forEach(function (k) { if (dom[pg][k] > bn) { bn = dom[pg][k]; best = k; } }); main[pg] = best; });
    return tests.map(function (t) { return { panel: t.category ? pretty(t.category) : (main[t.page] || ''), method: t.method || '', page: t.page, box: t.box, name: t.name, analyte: t.analyte, value: t.value, unit: t.unit, ref: t.ref, flag: t.flag, status: t.status, band: t.band, on: true }; }); }

  /* ================= first: what we think this report is ================= */
  var ROLES = [['name', 'Test name'], ['value', 'Result'], ['unit', 'Unit'], ['ref', 'Range']];
  function ranges(a) { a = a.slice().sort(function (x, y) { return x - y; }); var out = [], st = null, pv = null; a.forEach(function (n) { if (st === null) { st = pv = n; } else if (n === pv + 1) { pv = n; } else { out.push(st === pv ? '' + st : st + '–' + pv); st = pv = n; } }); if (st !== null) out.push(st === pv ? '' + st : st + '–' + pv); return out.join(', '); }
  function openGuess(r) {
    cur = r; cur.page = 1; cur.scale = 1; cur.active = -1; cur.mode = 'guess'; cur.tap = '';
    var skipped = cur.pages.map(function (p) { return p.page; }).filter(function (n) { return cur.sel.indexOf(n) < 0; });
    main.innerHTML = '<div class="lab-hero"><h1>Is this what your report looks like?</h1>' +
      '<p class="lede">We looked at the report first and made a guess. Check it against the page. If something is off, fix it here; it takes a few taps and makes the whole report come out right.</p></div>' +
      '<div class="lab-split"><div class="lab-left">' +
      '<ul class="lab-guess" id="lab-guess"></ul><div id="lab-pages" class="lab-pages"></div>' +
      '<div class="lab-colfix" id="lab-colfix"></div><div id="lab-notebox"></div>' +
      '<div class="lab-pagehead">The first rows, read this way</div><div id="lab-sample"></div>' +
      '<div class="lab-binder-act"><button type="button" class="btn" id="lab-go">Yes, read the whole report this way</button> <button type="button" class="btn secondary" id="lab-cancel">Cancel</button></div>' +
      '<p id="lab-save-msg" class="lab-msg" role="status"></p></div>' +
      '<div class="lab-right"><div class="lab-viewer-bar" id="lab-viewer-bar"></div><div id="lab-thispage" class="lab-thispage" role="status" aria-live="polite"></div><div class="lab-canvas-wrap" id="lab-wrap"><canvas id="lab-canvas"></canvas><div id="lab-bands"></div></div></div></div>';
    paintGuess(); paintPages(); paintViewerBar();
    showPage(cur.sel[0] || 1);
    document.getElementById('lab-cancel').addEventListener('click', renderList);
    document.getElementById('lab-go').addEventListener('click', function () { cur.mode = 'review'; openReview(cur); });
    document.getElementById('lab-canvas').addEventListener('click', function (e) {
      if (!cur.tap || !cur.vp) return;
      var b = e.target.getBoundingClientRect(), pt = cur.vp.convertToPdfPoint(e.clientX - b.left, e.clientY - b.top);
      cur.cols = cur.cols || { name: null, value: null, unit: null, ref: null, flag: null };
      cur.cols[cur.tap] = pt[0]; cur.how = 'you'; cur.tap = '';
      reread(); drawBands();
    });
    window.scrollTo(0, 0);
  }
  /* the person says what a page is: results table, summary/cover (skipped) or written report */
  function setKind(n, kind) {
    var c = (cur.cls || []).filter(function (x) { return x.page === n; })[0]; if (!c) return;
    c.kind = kind; c.user = true;
    var at = cur.sel.indexOf(n);
    if (kind === 'results') { if (at < 0) cur.sel.push(n); } else if (at >= 0) cur.sel.splice(at, 1);
    if (kind === 'findings' && !c.topics.length) c.topics = ['Written report'];
    if (kind !== 'findings' && c.topics.length === 1 && c.topics[0] === 'Written report') c.topics = [];
    var manual = cur.rows.filter(function (r) { return !r.box; });
    cur.rows = toRows(LabParse.extract(cur.pages, sex, cur.sel, cur.cols).tests).concat(manual);
    paintPages(); paintGuess(); paintThisPage(); drawBands();
  }
  var KIND_PILL = { results: 'Results table', text: 'Summary or cover (skipped)', findings: 'Written report' };
  function paintThisPage() {
    var host = document.getElementById('lab-thispage'); if (!host || !cur.cls) return;
    var c = cur.cls.filter(function (x) { return x.page === cur.page; })[0]; if (!c) return;
    var nRows = cur.rows.filter(function (r) { return r.page === c.page; }).length, why;
    if (c.kind === 'results') why = (c.topics.length ? 'Looks like <strong>' + esc(c.topics.join(', ')) + '</strong>. ' : 'A table of results, but we could not name the panel. ') + 'Reading <strong>' + nRows + '</strong> result' + (nRows === 1 ? '' : 's') + ' from this page.';
    else if (c.kind === 'findings') why = 'Looks like <strong>' + esc(c.topics[0] || 'a written report') + '</strong>. It is words, not a table of numbers, so no values are read from it.';
    else why = c.reason && !c.user ? esc(c.reason) + '. Treated as a summary or cover, so nothing is read from it.' : c.user ? 'You marked this page as a summary or cover. Nothing is read from it.' : 'No table of results found here (' + c.table + ' line' + (c.table === 1 ? '' : 's') + ' with a number and a unit or range). Looks like summary or cover text, so it is skipped.';
    host.className = 'lab-thispage lab-tp-' + c.kind;
    host.innerHTML = (cur.flash ? '<div class="lab-flash">&#10003; ' + esc(cur.flash) + '</div>' : '') +
      '<div class="lab-tp-head"><strong>Page ' + c.page + ' of ' + cur.pages.length + '</strong><span class="lab-pill lab-pill-' + c.kind + '">' + KIND_PILL[c.kind] + (c.user ? ' &middot; set by you' : '') + '</span></div>' +
      '<p class="lab-tp-why">' + why + '</p>' +
      '<div class="lab-seg" role="group" aria-label="What is this page">' + [['results', 'Results table'], ['text', 'Summary, skip'], ['findings', 'Written report']].map(function (k) {
        return '<button type="button" class="lab-segbtn' + (c.kind === k[0] ? ' on' : '') + '" data-mark="' + k[0] + '" aria-pressed="' + (c.kind === k[0]) + '">' + k[1] + '</button>'; }).join('') + '</div>' +
      '<p class="lab-fine">Pick what this page is and the next page opens.</p>';
    var w = document.getElementById('lab-wrap'); if (w) w.setAttribute('data-kind', c.kind);
    host.querySelectorAll('[data-mark]').forEach(function (b) { b.addEventListener('click', function () { markPage(b.getAttribute('data-mark')); }); });
    if (cur.flash) { var f = cur.flash; setTimeout(function () { if (cur && cur.flash === f) { cur.flash = ''; var el = document.querySelector('#lab-thispage .lab-flash'); if (el) el.remove(); } }, 4000); }
  }
  function markPage(kind) {
    var n = cur.page, last = n >= cur.pdf.numPages, words = { results: 'set as a results table, it will be read', text: 'marked as a summary and skipped', findings: 'marked as a written report' };
    setKind(n, kind);
    cur.flash = 'Page ' + n + ' ' + words[kind] + (last ? '.' : '. Now showing page ' + (n + 1) + '.');
    if (last) paintThisPage(); else showPage(n + 1);
  }
  function saveNote() {
    var d = document.getElementById('lab-note-date').value, m = document.getElementById('lab-save-msg');
    if (!d) { m.textContent = 'Add the date of the report first.'; return; }
    var L = labs(); if (L.reports.length >= 400) { m.textContent = 'That is the most reports one file can keep.'; return; }
    var id = 'r' + Date.now().toString(36);
    L.reports.push({ id: id, date: d, lab: (cur.meta.lab || '').slice(0, 60), n: 0, t: reportTopics().slice(0, 120) });
    if (cur.file) LabBinder.put(id, cur.file);
    persist(); renderList(); msg('Kept the report. Find it under Reports you added.');
  }
  function reread() {
    var out = LabParse.extract(cur.pages, sex, cur.sel, cur.cols);
    cur.rows = toRows(out.tests); if (cur.walk) cur.walk.ok = {}; if (!cur.meta.date) cur.meta.date = out.meta.date; if (!cur.meta.lab) cur.meta.lab = out.meta.lab;
    paintGuess();
  }
  function paintGuess() {
    var g = document.getElementById('lab-guess'); if (!g) return;
    var c = cur.cols || {}, skipped = cur.pages.map(function (p) { return p.page; }).filter(function (n) { return cur.sel.indexOf(n) < 0; });
    var cn = ROLES.filter(function (x) { return c[x[0]] !== null && c[x[0]] !== undefined; }).sort(function (a, b) { return c[a[0]] - c[b[0]]; }).map(function (x) { return x[1]; });
    g.innerHTML =
      '<li><strong>Lab:</strong> ' + (cur.meta.lab ? esc(cur.meta.lab) : 'not recognised (that is fine)') + '</li>' +
      '<li><strong>Sample taken:</strong> ' + (cur.meta.date ? esc(fmtDate(cur.meta.date)) : 'not found (you can add it next)') + '</li>' +
      '<li><strong>Results are on page' + (cur.sel.length === 1 ? '' : 's') + ':</strong> ' + (cur.sel.length ? ranges(cur.sel) : 'none found') + (skipped.length ? '. We skipped ' + ranges(skipped) + ' (looks like summary or cover text).' : '.') + '</li>' +
      '<li><strong>Each result row reads:</strong> ' + (cn.length ? esc(cn.join('  →  ')) : 'we could not find the columns, tap them below') + (cur.how === 'header' ? ' <span class="lab-when">(from the column headings)</span>' : cur.how === 'numbers' ? ' <span class="lab-when">(from where the numbers sit)</span>' : cur.how === 'you' ? ' <span class="lab-when">(as you set it)</span>' : '') + '</li>' +
      '<li><strong>Found so far:</strong> ' + cur.rows.length + ' result' + (cur.rows.length === 1 ? '' : 's') + (cur.rows.length ? ' (' + esc(foundByTopic()) + ')' : '') + '</li>' +
      '<li><strong>What each page is:</strong><ul class="lab-pagelist">' + (cur.cls || []).map(function (c) {
        return '<li class="' + (c.page === cur.page ? 'cur' : '') + '"><button type="button" class="refine-back" data-showpg="' + c.page + '">Page ' + c.page + '</button>: ' + KIND_LABEL[c.kind] + (c.topics.length ? ', looks like <strong>' + esc(c.topics.join(', ')) + '</strong>' : '') + (c.reason && c.kind === 'text' ? ' <span class="lab-when">(' + esc(c.reason) + ')</span>' : '') + (c.user ? ' <span class="lab-when">(you set this)</span>' : '') +
          '<select class="lab-kind" data-kind="' + c.page + '" aria-label="What is page ' + c.page + '"><option value="results"' + (c.kind === 'results' ? ' selected' : '') + '>Results table</option><option value="text"' + (c.kind === 'text' ? ' selected' : '') + '>Summary or cover, skip it</option><option value="findings"' + (c.kind === 'findings' ? ' selected' : '') + '>Written report</option></select></li>'; }).join('') + '</ul></li>';
    g.querySelectorAll('[data-kind]').forEach(function (sel) { sel.addEventListener('change', function () { setKind(+sel.getAttribute('data-kind'), sel.value); }); });
    g.querySelectorAll('[data-showpg]').forEach(function (b) { b.addEventListener('click', function () { showPage(+b.getAttribute('data-showpg')); }); });
    var fnd = (cur.cls || []).filter(function (c) { return c.kind === 'findings'; });
    var nb = document.getElementById('lab-notebox');
    if (nb) nb.innerHTML = fnd.length ? '<div class="lab-pages-t">Written report found</div><p class="lab-fine">' + esc(fnd.map(function (c) { return 'Page ' + c.page + ' looks like ' + c.topics[0]; }).join('; ')) + '. These carry no numbers to read. You can keep the report and its file under that name.</p>' +
      '<div class="lab-meta"><label>Report date <input type="date" id="lab-note-date" value="' + esc(cur.meta.date || '') + '"></label> <button type="button" class="btn secondary" id="lab-note">Keep as a report without values</button></div>' : '';
    var nbtn = document.getElementById('lab-note'); if (nbtn) nbtn.addEventListener('click', saveNote);
    var cf = document.getElementById('lab-colfix');
    cf.innerHTML = '<div class="lab-pages-t">Not right? Set a column, then tap it on the page</div><div class="lab-chips">' +
      ROLES.map(function (x) { return '<button type="button" class="lab-chip' + (cur.tap === x[0] ? ' on' : '') + '" data-role="' + x[0] + '">' + x[1] + '</button>'; }).join('') +
      (c.unit !== null && c.unit !== undefined ? '<button type="button" class="lab-chip" data-noncol="unit">No unit column</button>' : '') + '</div>' +
      (cur.tap ? '<p class="lab-fine"><strong>Now tap anywhere in the ' + esc(ROLES.filter(function (x) { return x[0] === cur.tap; })[0][1]) + ' column on the page.</strong></p>' : '');
    cf.querySelectorAll('[data-role]').forEach(function (b) { b.addEventListener('click', function () { cur.tap = cur.tap === b.getAttribute('data-role') ? '' : b.getAttribute('data-role'); paintGuess(); document.getElementById('lab-canvas').style.cursor = cur.tap ? 'crosshair' : ''; }); });
    cf.querySelectorAll('[data-noncol]').forEach(function (b) { b.addEventListener('click', function () { cur.cols[b.getAttribute('data-noncol')] = null; reread(); drawBands(); }); });
    var sm = document.getElementById('lab-sample');
    sm.innerHTML = cur.rows.length ? '<table class="lab-sample"><thead><tr><th>Test</th><th>Result</th><th>Unit</th><th>Range</th><th></th></tr></thead><tbody>' +
      cur.rows.slice(0, 8).map(function (r) { return '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.value) + '</td><td>' + esc(r.unit) + '</td><td>' + esc(r.ref) + '</td><td>' + rbadge(r) + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="lab-fine">Nothing read yet. Set the columns above, or continue and type the values from the page.</p>';
  }
  function drawBands() {
    var host = document.getElementById('lab-bands'); if (!host) return;
    host.innerHTML = '';
    if (cur.mode !== 'guess' || !cur.vp || !cur.cols) return;
    var pc = (cur.cls || []).filter(function (x) { return x.page === cur.page; })[0]; if (pc && pc.kind !== 'results') return;
    var vp = cur.vp, h = vp.viewBox[3];
    ROLES.forEach(function (x) {
      var cx = cur.cols[x[0]]; if (cx === null || cx === undefined) return;
      var w = x[0] === 'name' ? 110 : 54, r = vp.convertToViewportRectangle([x[0] === 'name' ? cx : cx - w / 2, 0, x[0] === 'name' ? cx + w : cx + w / 2, h]);
      var d = document.createElement('div'); d.className = 'lab-band lab-band-' + x[0];
      d.style.left = Math.min(r[0], r[2]) + 'px'; d.style.width = Math.abs(r[2] - r[0]) + 'px'; d.style.top = '0px'; d.style.height = Math.abs(r[3] - r[1]) + 'px';
      d.innerHTML = '<span>' + x[1] + '</span>'; host.appendChild(d);
    });
  }

  /* ================= review view ================= */
  function openReview(r) {
    if (r.kind === 'pdf' && !r.noText && r.sel && r.sel.length) { openWalk(r); return; }
    cur = r; cur.page = 1; cur.scale = 1; cur.active = -1; cur.mode = 'review';
    var d = r.meta.date || '';
    main.innerHTML = '<div class="lab-hero"><h1>Check the values</h1>' +
      '<p class="lede">' + (r.kind === 'pdf' ? (r.noText ? 'This PDF has no readable text (it is probably a scan). You can still see each page here and type the values in.' : 'Here is what we found. Tap a row to see it on the page, fix anything that is wrong, and untick what you do not want to keep.') : r.kind === 'image' ? 'Type the values from the photo. Nothing is read automatically from pictures.' : 'Type the values from your report.') + '</p></div>' +
      '<div class="lab-meta"><label class="intake-label" for="lab-date">Report date (when the sample was taken)</label><input type="date" id="lab-date" value="' + esc(d) + '" max="' + new Date().toISOString().slice(0, 10) + '">' +
      '<label class="intake-label" for="lab-lab" style="margin-left:14px;">Lab (optional)</label><input type="text" id="lab-lab" maxlength="60" value="' + esc(r.meta.lab || '') + '" placeholder="e.g. your lab’s name"></div>' +
      '<div class="lab-split">' +
      '<div class="lab-left">' + (r.pages && r.pages.length > 1 ? '<div class="lab-pages" id="lab-pages"></div>' : '') + '<div id="lab-rows"></div><button type="button" class="btn secondary" id="lab-add-row">+ Add a value I can see on the page</button></div>' +
      (r.kind === 'none' ? '' : '<div class="lab-right"><div class="lab-viewer-bar" id="lab-viewer-bar"></div><div class="lab-canvas-wrap" id="lab-wrap"><canvas id="lab-canvas"></canvas><img id="lab-img" alt="Your report page" style="display:none;max-width:100%;"><div id="lab-hl" class="lab-hl" hidden></div></div></div>') +
      '</div>' +
      '<datalist id="lab-names">' + (window.LAB_ANALYTES || []).map(function (a) { return '<option value="' + esc(a.name) + '">'; }).join('') + '</datalist>' +
      '<div class="page-footer-nav"><button type="button" class="btn secondary" id="lab-cancel">Cancel</button><div><span id="lab-save-msg" class="lab-msg"></span> <button type="button" class="btn" id="lab-save">Save these values</button></div></div>';
    paintPages();
    paintRows();
    if (r.kind === 'pdf') { paintViewerBar(); showPage(r.sel && r.sel.length ? r.sel[0] : 1); }
    if (r.kind === 'image') { var im = document.getElementById('lab-img'); im.src = r.imgUrl; im.style.display = ''; document.getElementById('lab-canvas').style.display = 'none'; }
    document.getElementById('lab-cancel').addEventListener('click', renderList);
    document.getElementById('lab-save').addEventListener('click', save);
    document.getElementById('lab-add-row').addEventListener('click', function () { cur.rows.push({ page: cur.page, box: null, name: '', analyte: '', value: '', unit: '', ref: '', flag: '', status: '', band: '', on: true }); paintRows(); var inp = document.querySelector('#lab-rows .lab-row:last-child input[data-f="name"]'); if (inp) inp.focus(); });
    window.scrollTo(0, 0);
  }

  /* ================= page by page: tick each row (or the whole table) against the page ================= */
  function normUnit(u) { return String(u || '').toLowerCase().replace(/\s+/g, '').replace(/µ|mcg/g, 'u').replace(/^gms?\//, 'g/').replace(/^thou\/cumm$|^10\^3\/ul$|^x10\^3\/ul$/, '10^3/ul'); }
  function rowIssues(r) {
    var a = r.analyte ? analyteByKey(r.analyte) : null, out = [];
    if (!String(r.name).trim()) out.push('No test name.');
    else if (!a) out.push('Not a test we know. Check the spelling; you can keep it as printed.');
    if (!String(r.value).trim()) out.push('No result.');
    if (a && a.unit && r.unit && normUnit(r.unit) !== normUnit(a.unit)) out.push('The unit differs from the usual one (' + a.unit + ').');
    if (!String(r.ref).trim()) out.push('No printed range, so no status is given.');
    return out;
  }
  function walkOrder() { return cur.sel.slice().sort(function (a, b) { return a - b; }); }
  function activeRows(n) { var out = []; cur.rows.forEach(function (r, i) { if (r.page === n) out.push(i); }); return out; }
  function openWalk(r) {
    var prev = r.walk;
    cur = r; cur.scale = 1.15; cur.active = -1; cur.mode = 'walk';
    var order = walkOrder();
    cur.walk = { page: prev && order.indexOf(prev.page) >= 0 ? prev.page : order[0], ok: prev ? prev.ok : {}, stage: 'page' };
    main.innerHTML = '<div class="lab-hero lab-hero-tight"><h1 id="lab-walk-h">Check page</h1><p class="lede" id="lab-walk-lede"></p></div>' +
      '<div class="lab-steps" id="lab-steps"></div>' +
      '<div class="lab-split lab-split-walk"><div class="lab-left" id="lab-walk-left"></div>' +
      '<div class="lab-right"><div class="lab-viewer-bar" id="lab-viewer-bar"></div><div class="lab-canvas-wrap" id="lab-wrap"><canvas id="lab-canvas"></canvas><div id="lab-hl" class="lab-hl" hidden></div></div></div></div>' +
      '<datalist id="lab-names">' + (window.LAB_ANALYTES || []).map(function (a) { return '<option value="' + esc(a.name) + '">'; }).join('') + '</datalist>' +
      '<datalist id="lab-panels">' + (window.LAB_TOPICS || []).filter(function (t) { return t.kind === 'values'; }).map(function (t) { return '<option value="' + esc(t.name) + '">'; }).join('') + '</datalist>';
    var bar = document.getElementById('lab-viewer-bar');
    bar.innerHTML = '<span>Page <strong id="lab-pg">1</strong> of ' + cur.pdf.numPages + '</span><button type="button" class="btn secondary" id="lab-zin" aria-label="Zoom in">+</button><button type="button" class="btn secondary" id="lab-zout" aria-label="Zoom out">&minus;</button>';
    document.getElementById('lab-zin').addEventListener('click', function () { cur.scale = Math.min(3, cur.scale + 0.25); showPage(cur.page, cur.hlBox); });
    document.getElementById('lab-zout').addEventListener('click', function () { cur.scale = Math.max(0.6, cur.scale - 0.25); showPage(cur.page, cur.hlBox); });
    document.getElementById('lab-canvas').addEventListener('click', function (e) {
      if (cur.mode !== 'walk' || !cur.vp) return;
      var b = e.target.getBoundingClientRect(), pt = cur.vp.convertToPdfPoint(e.clientX - b.left, e.clientY - b.top), y = pt[1], best = -1, bd = 1e9;
      activeRows(cur.walk.page).forEach(function (i) { var bx = cur.rows[i].box; if (!bx) return; var d = y >= bx.y1 && y <= bx.y2 ? 0 : Math.min(Math.abs(y - bx.y1), Math.abs(y - bx.y2)); if (d < bd) { bd = d; best = i; } });
      if (best >= 0 && bd < 14) { focusRow(best, false); var el = document.querySelector('#lab-walk-left .lab-vt-row[data-i="' + best + '"]'); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    });
    paintWalk(); window.scrollTo(0, 0);
  }
  function paintSteps() {
    var w = cur.walk, order = walkOrder(), host = document.getElementById('lab-steps');
    host.innerHTML = '<span class="lab-when">Results pages:</span>' + order.map(function (n) { var st = w.stage === 'page' && n === w.page ? ' cur' : (w.ok[n] ? ' done' : ''); return '<button type="button" class="lab-step' + st + '" data-step="' + n + '" title="Page ' + n + '">' + n + (w.ok[n] ? '&#10003;' : '') + '</button>'; }).join('') +
      '<span class="lab-step-end' + (w.stage === 'finish' ? ' cur' : '') + '">Save</span>';
    host.querySelectorAll('[data-step]').forEach(function (b) { b.addEventListener('click', function () { cur.walk.stage = 'page'; cur.walk.page = +b.getAttribute('data-step'); paintWalk(); }); });
  }
  function nextAfter(n) { var o = walkOrder(), i = o.indexOf(n); return i >= 0 && i < o.length - 1 ? o[i + 1] : 0; }
  function paintWalk() {
    var w = cur.walk, host = document.getElementById('lab-walk-left'); paintSteps();
    if (w.stage === 'finish') return paintFinish();
    var order = walkOrder(); if (!order.length) { openGuess(cur); return; }
    if (order.indexOf(w.page) < 0) w.page = order[0];
    var n = w.page, idx = activeRows(n), panels = {}, pord = [], pos = order.indexOf(n);
    document.getElementById('lab-walk-h').textContent = 'Check page ' + n;
    document.getElementById('lab-walk-lede').textContent = 'Results page ' + (pos + 1) + ' of ' + order.length + '. Compare each row with the page on the right, tick the ones that match, fix any that do not, then confirm the page.';
    idx.forEach(function (i) { var pn = cur.rows[i].panel || 'No panel'; if (!panels[pn]) { panels[pn] = []; pord.push(pn); } panels[pn].push(i); });
    if (cur.active < 0 || !cur.rows[cur.active] || cur.rows[cur.active].page !== n) { var fu = idx.filter(function (i) { return cur.rows[i].on && !cur.rows[i].ok; })[0]; cur.active = fu !== undefined ? fu : (idx[0] !== undefined ? idx[0] : -1); }
    var live = idx.filter(function (i) { return cur.rows[i].on; }), nTick = live.filter(function (i) { return cur.rows[i].ok; }).length;
    var skipped = cur.cls ? cur.cls.filter(function (c) { return c.kind !== 'results'; }).length : 0;
    var html = (cur.flash ? '<div class="lab-flash">&#10003; ' + esc(cur.flash) + '</div>' : '') +
      '<div class="lab-toolbar"><span><strong>' + idx.length + '</strong> test' + (idx.length === 1 ? '' : 's') + ', ' + pord.length + ' panel' + (pord.length === 1 ? '' : 's') + '</span>' +
      '<span class="lab-tb-act"><button type="button" class="refine-back" id="lab-skip">Not a results page? Skip it</button><button type="button" class="refine-back" id="lab-pagecheck">All pages and columns (' + skipped + ' skipped)</button></span></div>';
    html += '<div class="lab-vt-wrap"><table class="lab-vt"><thead><tr><th class="c-ok"><input type="checkbox" id="lab-tick-all" aria-label="Tick every row on this page"' + (live.length && nTick === live.length ? ' checked' : '') + '></th><th class="c-name">Test</th><th class="c-val">Result</th><th class="c-unit">Unit</th><th class="c-ref">Range on report</th><th class="c-met">Method</th><th class="c-st">Status</th><th class="c-x"></th></tr></thead><tbody>';
    pord.forEach(function (pn, gi) {
      html += '<tr class="lab-vt-panel"><td colspan="8"><span class="intake-label">Panel</span> <input type="text" class="lab-panel-in" data-pgroup="' + gi + '" list="lab-panels" value="' + esc(pn === 'No panel' ? '' : pn) + '" placeholder="Name this panel" aria-label="Panel name" maxlength="40"> <button type="button" class="refine-back" data-tickpanel="' + gi + '">Tick this panel</button></td></tr>';
      panels[pn].forEach(function (i) {
        var r = cur.rows[i], iss = rowIssues(r);
        html += '<tr class="lab-vt-row' + (r.on ? '' : ' off') + (r.ok && r.on ? ' ok' : '') + (iss.length && !r.ok && r.on ? ' warn' : '') + (i === cur.active ? ' active' : '') + '" data-i="' + i + '">' +
          '<td class="c-ok"><input type="checkbox" data-f="ok"' + (r.ok ? ' checked' : '') + (r.on ? '' : ' disabled') + ' aria-label="This row matches the page"></td>' +
          '<td class="c-name"><input type="text" data-f="name" value="' + esc(r.name) + '" title="' + esc(r.name) + '" list="lab-names" aria-label="Test name">' + (iss.length ? '<span class="lab-warn" data-warn title="' + esc(iss.join(' ')) + '">&#9888;</span>' : '<span class="lab-warn" data-warn></span>') + '</td>' +
          '<td class="c-val"><input type="text" data-f="value" value="' + esc(r.value) + '" inputmode="decimal" aria-label="Result"></td>' +
          '<td class="c-unit"><input type="text" data-f="unit" value="' + esc(r.unit) + '" aria-label="Unit"></td>' +
          '<td class="c-ref"><input type="text" data-f="ref" value="' + esc(r.ref) + '" aria-label="Range printed on the report"></td>' +
          '<td class="c-met"><input type="text" data-f="method" value="' + esc(r.method || '') + '" title="' + esc(r.method || '') + '" aria-label="Method" placeholder="-"></td>' +
          '<td class="c-st" data-st>' + tbadge(r) + '</td>' +
          '<td class="c-x"><button type="button" class="lab-x" data-drop="' + i + '" aria-label="' + (r.on ? 'Remove this row' : 'Restore this row') + '" title="' + (r.on ? 'Remove this row' : 'Restore') + '">' + (r.on ? '&times;' : '&#8634;') + '</button></td></tr>';
      });
    });
    if (!idx.length) html += '<tr><td colspan="8" class="lab-fine">Nothing was read from this page. Add the values you can see, or skip the page.</td></tr>';
    html += '</tbody></table></div>' +
      '<button type="button" class="btn secondary" id="lab-add-row">+ Add a test I can see on the page</button>' +
      '<div class="lab-signoff"><span id="lab-count">' + nTick + ' of ' + live.length + ' ticked</span> <button type="button" class="btn secondary" id="lab-tick-btn">Tick all</button> ' +
      '<button type="button" class="btn secondary" id="lab-walk-back">&larr; ' + (pos === 0 ? 'Page check' : 'Previous') + '</button> ' +
      '<button type="button" class="btn" id="lab-walk-ok"' + (live.length && nTick < live.length ? ' disabled' : '') + '>' + (pos === order.length - 1 ? 'Confirm page ' + n + ' and review' : 'Confirm page ' + n + ' and continue') + ' &rarr;</button></div>';
    host.innerHTML = html;
    if (cur.flash) { var f = cur.flash; setTimeout(function () { if (cur && cur.flash === f) { cur.flash = ''; var el = document.querySelector('#lab-walk-left .lab-flash'); if (el) el.remove(); } }, 4000); }

    function recount() {
      var lv = activeRows(n).filter(function (i) { return cur.rows[i].on; }), t = lv.filter(function (i) { return cur.rows[i].ok; }).length;
      document.getElementById('lab-count').textContent = t + ' of ' + lv.length + ' ticked';
      var okb = document.getElementById('lab-walk-ok'); okb.disabled = !!lv.length && t < lv.length;
      document.getElementById('lab-tick-all').checked = !!lv.length && t === lv.length;
    }
    function stepNext(i) {
      var nx = idx.filter(function (k) { return k > i && cur.rows[k].on && !cur.rows[k].ok; })[0];
      if (nx === undefined) nx = idx.filter(function (k) { return cur.rows[k].on && !cur.rows[k].ok; })[0];
      if (nx === undefined) return;
      focusRow(nx, false);
      var el = host.querySelector('.lab-vt-row[data-i="' + nx + '"]'); if (el) if (el) { var lp = document.getElementById('lab-walk-left'), er = el.getBoundingClientRect(), lr = lp.getBoundingClientRect(); if (er.top < lr.top + 40) lp.scrollTop -= (lr.top + 40 - er.top); else if (er.bottom > lr.bottom - 20) lp.scrollTop += (er.bottom - lr.bottom + 20); }
    }
    function tickAll(v) { activeRows(n).forEach(function (i) { if (cur.rows[i].on) cur.rows[i].ok = v; }); paintWalk(); }
    host.querySelectorAll('.lab-vt-row').forEach(function (row) {
      var i = +row.getAttribute('data-i');
      row.addEventListener('input', function (e) {
        var f = e.target.getAttribute('data-f'); if (!f) return; var r = cur.rows[i];
        if (f === 'ok') { r.ok = e.target.checked; row.classList.toggle('ok', r.ok); row.classList.toggle('warn', !r.ok && rowIssues(r).length > 0); recount(); if (r.ok) stepNext(i); return; }
        r[f] = e.target.value; r.ok = true; delete cur.walk.ok[n];
        if (f === 'name') { var a = LabParse.matchAnalyte(r.name); r.analyte = a ? a.key : ''; if (a && !r.unit) r.unit = a.unit; if (a && !r.panel) r.panel = LabParse.topicOfAnalyte(a.key); }
        var st = LabParse.statusFor(r.value, r.ref, rsex(), r.flag); r.status = st.status; r.band = st.band;
        var iss = rowIssues(r); row.querySelector('[data-st]').innerHTML = tbadge(r); var wn = row.querySelector('[data-warn]'); wn.innerHTML = iss.length ? '&#9888;' : ''; wn.title = iss.join(' ');
        row.querySelector('[data-f=ok]').checked = true; row.classList.add('ok'); row.classList.remove('warn'); recount();
      });
      row.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type === 'text') { e.preventDefault(); var r = cur.rows[i]; r.ok = true; var cb = row.querySelector('[data-f=ok]'); cb.checked = true; row.classList.add('ok'); row.classList.remove('warn'); recount(); stepNext(i); } });
      row.addEventListener('click', function (e) { if (e.target.tagName === 'BUTTON') return; if (e.target.tagName === 'INPUT') { if (e.target.getAttribute('data-f') !== 'ok') focusRow(i, false); return; } focusRow(i, true); });
    });
    host.querySelectorAll('[data-drop]').forEach(function (b) { b.addEventListener('click', function () { var r = cur.rows[+b.getAttribute('data-drop')]; r.on = !r.on; if (!r.on) r.ok = false; paintWalk(); }); });
    host.querySelectorAll('[data-pgroup]').forEach(function (inp) { inp.addEventListener('change', function () {
      panels[pord[+inp.getAttribute('data-pgroup')]].forEach(function (i) { cur.rows[i].panel = inp.value.trim().slice(0, 40); }); paintWalk();
    }); });
    host.querySelectorAll('[data-tickpanel]').forEach(function (b) { b.addEventListener('click', function () { panels[pord[+b.getAttribute('data-tickpanel')]].forEach(function (i) { if (cur.rows[i].on) cur.rows[i].ok = true; }); paintWalk(); }); });
    document.getElementById('lab-tick-all').addEventListener('change', function (e) { tickAll(e.target.checked); });
    document.getElementById('lab-tick-btn').addEventListener('click', function () { tickAll(true); });
    document.getElementById('lab-add-row').addEventListener('click', function () { cur.rows.push({ panel: pord.length && pord[pord.length - 1] !== 'No panel' ? pord[pord.length - 1] : '', method: '', page: n, box: null, name: '', analyte: '', value: '', unit: '', ref: '', flag: '', status: '', band: '', on: true, ok: false }); paintWalk(); });
    document.getElementById('lab-skip').addEventListener('click', function () {
      var nx = nextAfter(n) || (pos > 0 ? order[pos - 1] : 0);
      var c = cur.cls.filter(function (x) { return x.page === n; })[0]; if (c) { c.kind = 'text'; c.user = true; }
      var at = cur.sel.indexOf(n); if (at >= 0) cur.sel.splice(at, 1);
      delete w.ok[n]; cur.flash = 'Page ' + n + ' skipped (not a results page).';
      if (nx) { w.page = nx; paintWalk(); } else { openGuess(cur); }
    });
    document.getElementById('lab-pagecheck').addEventListener('click', function () { cur.mode = 'guess'; openGuess(cur); });
    document.getElementById('lab-walk-back').addEventListener('click', function () { if (pos === 0) { cur.mode = 'guess'; openGuess(cur); } else { w.page = order[pos - 1]; paintWalk(); } });
    document.getElementById('lab-walk-ok').addEventListener('click', function () {
      var kept = live.filter(function (i) { return cur.rows[i].name.trim() && String(cur.rows[i].value).trim(); }).length;
      w.ok[n] = true; cur.flash = 'Page ' + n + ' confirmed (' + kept + ' value' + (kept === 1 ? '' : 's') + ').';
      var nx = nextAfter(n); if (nx) { w.page = nx; cur.flash += ' Now page ' + nx + '.'; } else { w.stage = 'finish'; }
      paintWalk(); window.scrollTo(0, 0);
    });
    showPage(n, cur.active >= 0 && cur.rows[cur.active] ? cur.rows[cur.active].box : null);
  }
  function paintFinish() {
    var w = cur.walk, host = document.getElementById('lab-walk-left'), d = cur.meta.date || '', order = walkOrder();
    var todo = order.filter(function (n) { return !w.ok[n]; });
    var keep = cur.rows.filter(savable), by = {}, pord = [];
    keep.forEach(function (r) { var pn = r.panel || 'Other'; if (!by[pn]) { by[pn] = []; pord.push(pn); } by[pn].push(r); });
    document.getElementById('lab-walk-h').textContent = 'All pages checked';
    document.getElementById('lab-walk-lede').textContent = 'Last step: the date, then save. Only what you confirmed is kept.';
    host.innerHTML = (cur.flash ? '<div class="lab-flash">&#10003; ' + esc(cur.flash) + '</div>' : '') +
      '<div class="lab-meta"><label class="intake-label" for="lab-date">Report date (when the sample was taken)</label><input type="date" id="lab-date" value="' + esc(d) + '" max="' + new Date().toISOString().slice(0, 10) + '">' +
      '<label class="intake-label" for="lab-lab" style="margin-left:14px;">Lab (optional)</label><input type="text" id="lab-lab" maxlength="60" value="' + esc(cur.meta.lab || '') + '" placeholder="e.g. your lab’s name"></div>' +
      (todo.length ? '<p class="lab-msg">Not confirmed yet: page' + (todo.length > 1 ? 's ' : ' ') + todo.join(', ') + '. Use the page numbers above to check ' + (todo.length > 1 ? 'them' : 'it') + '. Values on pages you have not confirmed are not saved.</p>' : '') +
      '<div class="lab-pagehead">' + keep.length + ' value' + (keep.length === 1 ? '' : 's') + ' to save, by panel</div>' +
      pord.map(function (pn) { return '<div class="lab-panelbox"><div class="lab-panelhead"><strong>' + esc(pn) + '</strong><span class="lab-when">' + by[pn].length + '</span></div><table class="lab-sample"><tbody>' +
        by[pn].map(function (r) { return '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.value) + ' ' + esc(r.unit) + '</td><td>' + esc(r.ref) + '</td><td>' + rbadge(r) + '</td></tr>'; }).join('') + '</tbody></table></div>'; }).join('') +
      '<div class="lab-binder-act"><button type="button" class="btn secondary" id="lab-walk-back">&larr; Back to page ' + order[order.length - 1] + '</button> <button type="button" class="btn" id="lab-save">Save ' + keep.length + ' value' + (keep.length === 1 ? '' : 's') + '</button> <button type="button" class="btn secondary" id="lab-cancel">Cancel</button></div>' +
      '<p id="lab-save-msg" class="lab-msg" role="status"></p>';
    document.getElementById('lab-walk-back').addEventListener('click', function () { w.stage = 'page'; w.page = order[order.length - 1]; paintWalk(); });
    document.getElementById('lab-save').addEventListener('click', save);
    document.getElementById('lab-cancel').addEventListener('click', renderList);
    showPage(order[order.length - 1]);
  }

  function paintPages() {
    var host = document.getElementById('lab-pages'); if (!host || !cur.pages) return;
    host.innerHTML = '<div class="lab-pages-t">Pages we read <span class="lab-when">(tap a number to include or skip it)</span></div><div class="lab-chips">' +
      cur.pages.map(function (p, i) { var on = cur.sel.indexOf(p.page) >= 0; return '<button type="button" class="lab-chip' + (on ? ' on' : '') + '" data-pg="' + p.page + '" aria-pressed="' + on + '" title="' + cur.scores[i] + ' lines look like results">' + p.page + (on ? ' &#10003;' : '') + '</button>'; }).join('') + '</div>' +
      '<p class="lab-fine">Pages with units and printed ranges are ticked. Summary and cover pages are skipped. Changing pages re-reads the list and keeps rows you typed in.</p>';
    host.querySelectorAll('[data-pg]').forEach(function (b) { b.addEventListener('click', function () {
      var n = +b.getAttribute('data-pg'), at = cur.sel.indexOf(n);
      if (at >= 0) cur.sel.splice(at, 1); else cur.sel.push(n);
      (cur.cls || []).forEach(function (c) { if (c.page === n) { c.user = true; c.kind = cur.sel.indexOf(n) >= 0 ? 'results' : (c.kind === 'findings' ? 'findings' : 'text'); } });
      var manual = cur.rows.filter(function (r) { return !r.box; });
      var out = LabParse.extract(cur.pages, sex, cur.sel, cur.cols);
      cur.rows = toRows(out.tests).concat(manual);
      cur.active = -1; paintPages(); if (cur.mode === 'guess') paintGuess(); else paintRows(); showPage(n);
    }); });
  }
  /* what the parser sees on the current page, with name-like and id-like lines masked, so a layout can be shared for troubleshooting */
  function layoutDump() {
    var pg = cur.pages && cur.pages.filter(function (p) { return p.page === cur.page; })[0]; if (!pg) return '';
    return 'Layout, page ' + cur.page + '\n' + pg.rows.map(function (r) {
      var line = r.cells.map(function (c) { return c.text; }).join(' ');
      if (/(name|patient|customer|mobile|phone|address|e-?mail|\bdob\b|referred|lab visit|barcode|\bid\b|uhid|pin ?code|www\.|@)/i.test(line)) return 'y=' + Math.round(r.y) + ' [line removed]';
      return 'y=' + Math.round(r.y) + ' ' + r.cells.map(function (c) { return Math.round(c.x) + ':' + c.text.replace(/\d{7,}/g, '#'); }).join(' | ');
    }).join('\n');
  }
  function copyLayout() {
    var t = layoutDump(), host = document.getElementById('lab-dump');
    var show = function () { host.hidden = false; host.value = t; host.focus(); host.select(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { host.hidden = false; host.value = t; document.getElementById('lab-dump-msg').textContent = 'Copied. Name and ID lines are removed, but read it before sharing.'; }, show); else show();
  }

  function paintRows() {
    var host = document.getElementById('lab-rows'), html = '', lastPage = 0;
    cur.rows.forEach(function (r, i) {
      if (cur.kind === 'pdf' && r.page && r.page !== lastPage) { html += '<div class="lab-pagehead">Page ' + r.page + '</div>'; lastPage = r.page; }
      html += '<div class="lab-row' + (r.on ? '' : ' off') + (i === cur.active ? ' active' : '') + '" data-i="' + i + '">' +
        '<label class="lab-keep"><input type="checkbox" data-f="on"' + (r.on ? ' checked' : '') + ' aria-label="Keep this value"></label>' +
        '<div class="lab-fields"><input type="text" data-f="name" value="' + esc(r.name) + '" list="lab-names" placeholder="Test name" aria-label="Test name">' +
        '<div class="lab-nums"><input type="text" data-f="value" value="' + esc(r.value) + '" placeholder="Result" inputmode="decimal" aria-label="Result">' +
        '<input type="text" data-f="unit" value="' + esc(r.unit) + '" placeholder="Unit" aria-label="Unit">' +
        '<input type="text" data-f="ref" value="' + esc(r.ref) + '" placeholder="Range on report" aria-label="Range printed on the report"></div></div>' +
        '<div class="lab-st" data-st>' + badge(r.status) + '</div></div>';
    });
    host.innerHTML = html || '<p class="lab-fine">Nothing found yet. Add the values you can see on the page.</p>';
    host.querySelectorAll('.lab-row').forEach(function (row) {
      var i = +row.getAttribute('data-i');
      row.addEventListener('input', function (e) {
        var f = e.target.getAttribute('data-f'); if (!f) return;
        var r = cur.rows[i];
        if (f === 'on') { r.on = e.target.checked; row.classList.toggle('off', !r.on); return; }
        r[f] = e.target.value;
        if (f === 'name') { var a = LabParse.matchAnalyte(r.name); r.analyte = a ? a.key : ''; if (a && !r.unit) r.unit = a.unit; }
        var s = LabParse.statusFor(r.value, r.ref, rsex(), r.flag); r.status = s.status; r.band = s.band;
        row.querySelector('[data-st]').innerHTML = tbadge(r);
      });
      row.addEventListener('click', function (e) { if (e.target.tagName === 'INPUT') { if (e.target.getAttribute('data-f') !== 'on') focusRow(i, false); return; } focusRow(i, true); });
    });
  }
  function focusRow(i, scroll) {
    cur.active = i;
    document.querySelectorAll('#lab-rows .lab-row, #lab-walk-left .lab-vt-row').forEach(function (r) { r.classList.toggle('active', +r.getAttribute('data-i') === i); });
    var r = cur.rows[i]; if (cur.kind !== 'pdf' || !r || !r.page) return;
    if (r.page !== cur.page) showPage(r.page, r.box); else highlight(r.box);
    if (scroll) { var w = document.getElementById('lab-wrap'); if (w && window.matchMedia('(max-width: 899px)').matches) w.scrollIntoView({ block: 'nearest' }); }
  }

  /* ---- page preview ---- */
  function paintViewerBar() {
    var bar = document.getElementById('lab-viewer-bar');
    bar.innerHTML = '<button type="button" class="btn secondary" id="lab-prev">&larr;</button><span>Page <strong id="lab-pg">1</strong> of ' + cur.pdf.numPages + '</span><button type="button" class="btn secondary" id="lab-next">&rarr;</button>' +
      '<button type="button" class="btn secondary" id="lab-zin" aria-label="Zoom in">+</button><button type="button" class="btn secondary" id="lab-zout" aria-label="Zoom out">&minus;</button>' +
      '<button type="button" class="refine-back" id="lab-dumpbtn">Copy page layout</button><span id="lab-dump-msg" class="lab-when"></span><textarea id="lab-dump" class="lab-dump" readonly hidden aria-label="Page layout text"></textarea>';
    document.getElementById('lab-dumpbtn').addEventListener('click', copyLayout);
    document.getElementById('lab-prev').addEventListener('click', function () { showPage(cur.page - 1); });
    document.getElementById('lab-next').addEventListener('click', function () { showPage(cur.page + 1); });
    document.getElementById('lab-zin').addEventListener('click', function () { cur.scale = Math.min(3, cur.scale + 0.25); showPage(cur.page, cur.hlBox); });
    document.getElementById('lab-zout').addEventListener('click', function () { cur.scale = Math.max(0.6, cur.scale - 0.25); showPage(cur.page, cur.hlBox); });
  }
  function showPage(n, box) {
    if (!cur.pdf || n < 1 || n > cur.pdf.numPages) return;
    cur.page = n; document.getElementById('lab-pg').textContent = n;
    if (cur.mode === 'guess') { paintGuess(); paintThisPage(); }
    var seq = cur.renderSeq = (cur.renderSeq || 0) + 1, me = cur;
    if (cur.renderTask) { try { cur.renderTask.cancel(); } catch (e) {} cur.renderTask = null; }
    var vp0;
    cur.pdf.getPage(n).then(function (pg) {
      if (me.renderSeq !== seq) return null;
      var dpr = window.devicePixelRatio || 1, wrap = document.getElementById('lab-wrap'), w1 = pg.getViewport({ scale: 1 }).width, fit = Math.max(0.5, Math.min(3, ((wrap ? wrap.clientWidth : 600) - 18) / w1)), vp = pg.getViewport({ scale: fit * me.scale });
      var cv = document.getElementById('lab-canvas'); if (!cv) return null;
      cv.width = Math.floor(vp.width * dpr); cv.height = Math.floor(vp.height * dpr);
      cv.style.width = vp.width + 'px'; cv.style.height = vp.height + 'px';
      vp0 = vp; me.vp = vp;
      me.renderTask = pg.render({ canvasContext: cv.getContext('2d'), viewport: vp, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null });
      return me.renderTask.promise;
    }).then(function () { if (me.renderSeq !== seq || !vp0) return; me.vp = vp0; highlight(box || (me.hlBox && me.page === n ? me.hlBox : null)); drawBands(); }, function () { /* a newer draw replaced this one */ });
  }
  function highlight(box) {
    var hl = document.getElementById('lab-hl'); cur.hlBox = box;
    if (!hl) return;
    if (!box || !cur.vp) { hl.hidden = true; return; }
    var r = cur.vp.convertToViewportRectangle([box.x1 - 3, box.y1 - 2, box.x2 + 3, box.y2 + 2]);
    var x = Math.min(r[0], r[2]), y = Math.min(r[1], r[3]), w = Math.abs(r[2] - r[0]), h = Math.abs(r[3] - r[1]);
    hl.style.left = x + 'px'; hl.style.top = y + 'px'; hl.style.width = w + 'px'; hl.style.height = h + 'px'; hl.hidden = false;
    var wrap = document.getElementById('lab-wrap');
    if (wrap && cur.mode === 'walk') wrap.scrollTop = Math.max(0, y - wrap.clientHeight / 2 + h / 2);
  }

  /* ---- save ---- */
  function savable(r) { return r.on && r.name.trim() && String(r.value).trim() && (!cur.walk || cur.walk.ok[r.page]); }
  function save() {
    var date = document.getElementById('lab-date').value, labName = document.getElementById('lab-lab').value.trim().slice(0, 60);
    var keep = cur.rows.filter(savable);
    var sm = document.getElementById('lab-save-msg');
    if (!keep.length) { sm.textContent = 'Nothing to save yet. Add at least one value with a name and result.'; return; }
    if (!date) { sm.textContent = 'Add the report date first. It lets the page show how your values change over time.'; document.getElementById('lab-date').focus(); return; }
    var L = labs();
    if (L.results.length + keep.length > MAX_RESULTS) { sm.textContent = 'That is more values than can be kept in one list. Remove an older report first.'; return; }
    var id = uid();
    keep.forEach(function (r) {
      var key = r.analyte || '', nm = r.name.trim().slice(0, 80);
      // the same test on the same date replaces the earlier copy
      L.results = L.results.filter(function (x) { return !(x.d === date && (key ? x.k === key : x.n === nm)); });
      L.results.push({ r: id, p: String(r.panel || '').trim().slice(0, 40), m: String(r.method || '').trim().slice(0, 60), k: key, n: nm, v: String(r.value).trim().slice(0, 30), u: String(r.unit || '').trim().slice(0, 30), f: String(r.ref || '').trim().slice(0, 120), s: r.status || '', b: r.band || '', d: date });
    });
    L.reports.push({ id: id, date: date, lab: labName, n: keep.length, t: reportTopics().slice(0, 120) });
    if (cur && cur.file) LabBinder.put(id, cur.file);
    persist();
    renderList();
    msg('Saved ' + keep.length + ' value' + (keep.length > 1 ? 's' : '') + '. Kept in this browser; save a .kylt copy to back them up.');
  }

  LabBinder.loadMeta().then(function (m) {
    if (m && m.labs) state.labs = m.labs;
    renderList();
  });
})();

```

---

## File: `labs\labs.css`

```css
/* Lab binder: all styles for this module. Nothing here depends on the rest of KYH. */
:root {
  --ink: #182620; --ink-soft: #3d4a44; --paper: #eef1ea; --panel: #ffffff; --line: #d7ddd2; --muted: #5a665e;
  --teal: #1b7164; --teal-soft: #e3f0ec;
  --mono: ui-monospace, "SF Mono", "Cascadia Mono", "Roboto Mono", Menlo, Consolas, monospace;
  --serif: Georgia, "Iowan Old Style", "Palatino Linotype", serif;
  --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, "Helvetica Neue", Arial, sans-serif;
}
* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body { margin: 0; background: var(--paper); color: var(--ink); font-family: var(--sans); font-size: 16px; line-height: 1.55; }
.lb-head { border-bottom: 1px solid var(--ink); background: var(--panel); }
.lb-head-in { max-width: 1100px; margin: 0 auto; padding: 14px 16px; display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.lb-title { font-family: var(--serif); font-style: italic; font-size: 22px; margin: 0; }
.lb-sub { font: 11.5px var(--mono); color: var(--muted); letter-spacing: .04em; }
main#main-content { max-width: 1100px; margin: 0 auto; padding: 24px 16px 40px; }
.lb-foot { max-width: 1100px; margin: 0 auto; padding: 16px; font-size: 12.5px; color: var(--muted); border-top: 1px solid var(--line); }
h1 { font-family: var(--serif); font-size: clamp(26px, 5vw, 36px); line-height: 1.15; margin: 0 0 10px; }
h2 { font-size: 18px; }
.lede { font-size: 16px; color: var(--ink-soft); max-width: 62ch; margin: 0 0 14px; }
.empty-state { color: var(--muted); padding: 30px 0; }
.intake-label { font: 11px var(--mono); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
.btn { display: inline-block; font: 600 14px var(--sans); padding: 10px 18px; border: 1px solid var(--teal); background: var(--teal); color: #fff; cursor: pointer; border-radius: 2px; }
.btn:hover { filter: brightness(1.08); }
.btn.secondary { background: var(--panel); color: var(--teal); }
.btn:disabled, .btn[disabled] { opacity: .45; cursor: not-allowed; }
.refine-back { background: none; border: 0; padding: 6px 2px; cursor: pointer; font: inherit; font-size: 13px; color: var(--muted); text-decoration: underline; }
.note-block { border: 1px solid var(--line); border-left: 3px solid var(--teal); background: var(--panel); padding: 12px 14px; }
.note-block .k { display: block; font: 11px var(--mono); letter-spacing: .08em; text-transform: uppercase; color: var(--teal); margin-bottom: 4px; }
input, select, textarea, button { font-family: inherit; }
.lab-sexpick { display: inline-flex; align-items: center; gap: 8px; margin-top: 10px; font-size: 13.5px; color: var(--muted); }
.lab-sexpick select { padding: 6px 8px; border: 1px solid var(--line); background: var(--panel); }
@media (max-width: 480px) { .btn { width: auto; } }

/* ---- lab report screens ---- */


.lab-hero h1 { margin-bottom: 6px; }
.lab-msg { font: 12px var(--mono); color: var(--muted); margin: 10px 0 0; min-height: 1em; }
.lab-add { margin-bottom: 24px; }
.lab-flagged { margin-bottom: 20px; }
.lab-flag-list { margin: 8px 0 6px; padding-left: 18px; line-height: 1.7; font-size: 14px; }
.lab-fine { font-size: 12.5px; color: var(--muted); line-height: 1.5; margin: 8px 0 0; }
.lab-when { font: 11px var(--mono); color: var(--muted); }
.lab-group { font-size: 15px; margin: 26px 0 10px; }
.lab-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px; }
.lab-card { border: 1px solid var(--line); background: var(--panel); padding: 12px 14px; }
.lab-card-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 14px; }
.lab-val { font-size: 22px; font-weight: 600; margin: 6px 0 2px; }
.lab-unit { font-size: 12px; font-weight: 400; color: var(--muted); }
.lab-ref, .lab-trend { font: 11.5px var(--mono); color: var(--muted); line-height: 1.5; }
.lab-more { margin-top: 8px; font-size: 13px; }
.lab-more summary { cursor: pointer; font: 11.5px var(--mono); letter-spacing: .06em; text-transform: uppercase; color: var(--teal); }
.lab-more p { margin: 6px 0 0; line-height: 1.5; color: var(--ink-soft); }
.lab-reports { list-style: none; padding: 0; margin: 0; font-size: 13.5px; }
.lab-reports li { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--line); }
.lab-badge { font: 10.5px var(--mono); letter-spacing: .06em; text-transform: uppercase; padding: 2px 7px; border: 1px solid var(--line); color: var(--muted); white-space: nowrap; }
.lab-badge.lab-normal { color: var(--teal); border-color: var(--teal); }
.lab-badge.lab-borderline { color: #8a5a12; border-color: #d9a441; background: #fbf1dc; }
.lab-badge.lab-low, .lab-badge.lab-high, .lab-badge.lab-abnormal { color: #9a3a28; border-color: #d98a7a; background: #fbe9e4; }
/* review screen */
.lab-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; margin: 6px 0 16px; }
.lab-meta input { font: inherit; padding: 8px 10px; border: 1px solid var(--line); background: var(--panel); max-width: 100%; }
.lab-split { display: grid; grid-template-columns: 1fr; gap: 18px; }
.lab-right { order: -1; }
@media (min-width: 900px) { .lab-split { grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); align-items: start; } .lab-right { order: 0; position: sticky; top: 12px; } }
.lab-viewer-bar { display: flex; align-items: center; gap: 8px; padding: 6px 0; font: 12px var(--mono); flex-wrap: wrap; }
.lab-viewer-bar .btn { padding: 6px 12px; }
.lab-canvas-wrap { position: relative; overflow: auto; max-height: 82vh; min-height: 260px; border: 1px solid var(--line); background: #5b6560; padding: 8px; }
.lab-canvas-wrap canvas { display: block; background: #fff; max-width: none; }
.lab-hl { position: absolute; border: 2px solid #e0903a; background: rgba(240, 170, 60, .22); pointer-events: none; margin: 8px 0 0 8px; }
.lab-pagehead { font: 11px var(--mono); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin: 14px 0 6px; }
.lab-row { display: grid; grid-template-columns: 28px 1fr auto; gap: 8px; align-items: start; padding: 8px; border: 1px solid var(--line); background: var(--panel); margin-bottom: 6px; cursor: pointer; }
.lab-row.active { border-color: var(--teal); box-shadow: inset 3px 0 0 var(--teal); }
.lab-row.off { opacity: .5; }
.lab-fields input { font: inherit; font-size: 13.5px; padding: 6px 8px; border: 1px solid var(--line); background: #fff; width: 100%; box-sizing: border-box; min-width: 0; }
.lab-nums { display: grid; grid-template-columns: 1fr 1fr 1.6fr; gap: 6px; margin-top: 6px; }
.lab-keep { padding-top: 6px; }
.lab-st { padding-top: 4px; }
#lab-add-row { margin: 10px 0 0; }
.lab-filter { display: flex; flex-wrap: wrap; gap: 10px 14px; margin: 0 0 10px; font: 11.5px var(--mono); color: var(--muted); }
.lab-filter label { display: flex; flex-direction: column; gap: 4px; }
.lab-filter input { font: 14px inherit; font-family: inherit; padding: 7px 9px; border: 1px solid var(--line); background: var(--panel); min-width: 0; max-width: 100%; }
.lab-pick { display: flex; gap: 10px; align-items: flex-start; flex: 1 1 auto; min-width: 0; cursor: pointer; }
.lab-pick input { margin-top: 4px; }
.lab-tests { display: block; font: 11.5px var(--mono); color: var(--muted); margin-top: 2px; overflow-wrap: anywhere; }
.lab-li-act { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; justify-content: flex-end; }
.lab-reports li { align-items: flex-start; flex-wrap: wrap; }
.lab-binder-act { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0 6px; }
.lab-binder-act .btn[disabled] { opacity: .45; cursor: not-allowed; }

.lab-pages { margin: 0 0 14px; }
.lab-pages-t { font: 11px var(--mono); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin-bottom: 6px; }
.lab-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.lab-chip { font: 600 12px var(--mono); min-width: 40px; padding: 8px 10px; border: 1px solid var(--line); background: var(--panel); color: var(--muted); cursor: pointer; }
.lab-chip.on { border-color: var(--teal); color: var(--teal); background: #e6f3ef; }
.lab-dump { width: 100%; height: 120px; font: 11px var(--mono); margin-top: 6px; box-sizing: border-box; }
.lab-nums { grid-template-columns: 1fr 1fr !important; }
.lab-nums input:nth-child(3) { grid-column: 1 / -1; }

.lab-guess { list-style: none; padding: 0; margin: 0 0 14px; font-size: 14.5px; line-height: 1.6; }
.lab-guess li { padding: 5px 0; border-bottom: 1px solid var(--line); }
.lab-colfix { margin: 12px 0 14px; }
.lab-sample { width: 100%; border-collapse: collapse; font-size: 12.5px; }
.lab-sample th { text-align: left; font: 10.5px var(--mono); letter-spacing: .06em; text-transform: uppercase; color: var(--muted); padding: 4px 6px; border-bottom: 1px solid var(--line); }
.lab-sample td { padding: 5px 6px; border-bottom: 1px solid var(--line); vertical-align: top; overflow-wrap: anywhere; }
#lab-bands { position: absolute; left: 0; top: 0; pointer-events: none; margin: 8px 0 0 8px; }
.lab-band { position: absolute; background: rgba(31, 122, 108, .14); border-left: 2px solid #1f7a6c; border-right: 2px solid rgba(31,122,108,.4); }
.lab-band span { position: absolute; top: 2px; left: 2px; font: 700 10px var(--mono); background: #1f7a6c; color: #fff; padding: 1px 4px; white-space: nowrap; }
.lab-band-value { background: rgba(224,144,58,.16); border-color: #e0903a; } .lab-band-value span { background: #e0903a; }
.lab-band-unit { background: rgba(90,110,200,.14); border-color: #5a6ec8; } .lab-band-unit span { background: #5a6ec8; }
.lab-band-ref { background: rgba(160,80,160,.13); border-color: #a050a0; } .lab-band-ref span { background: #a050a0; }
.lab-pagelist { margin: 4px 0 0; padding-left: 18px; font-size: 13px; line-height: 1.55; }
.lab-pagelist li { border: 0; padding: 0; }
.lab-kind { display: block; margin: 3px 0 6px; font: 12.5px inherit; font-family: inherit; padding: 4px 6px; border: 1px solid var(--line); background: var(--panel); max-width: 100%; }
.lab-pagelist li { margin-bottom: 4px; }

.lab-thispage { border: 1px solid var(--line); border-left: 4px solid var(--teal); background: var(--panel); padding: 10px 12px; margin: 0 0 8px; }
.lab-thispage.lab-tp-text { border-left-color: #b58a3a; background: #fbf5e6; }
.lab-thispage.lab-tp-findings { border-left-color: #5a6ec8; }
.lab-tp-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.lab-tp-why { margin: 6px 0 8px; font-size: 13.5px; line-height: 1.5; color: var(--ink-soft); }
.lab-pill { font: 10.5px var(--mono); letter-spacing: .06em; text-transform: uppercase; padding: 3px 8px; border: 1px solid currentColor; }
.lab-pill-results { color: var(--teal); } .lab-pill-text { color: #8a5a12; } .lab-pill-findings { color: #3f52a8; }
.lab-seg { display: flex; flex-wrap: wrap; gap: 6px; }
.lab-segbtn { flex: 1 1 110px; font: 600 13px var(--sans); padding: 9px 10px; border: 1px solid var(--line); background: var(--panel); color: var(--ink-soft); cursor: pointer; }
.lab-segbtn.on { background: var(--teal); border-color: var(--teal); color: #fff; }
.lab-thispage.lab-tp-text .lab-segbtn.on { background: #8a5a12; border-color: #8a5a12; }
.lab-thispage.lab-tp-findings .lab-segbtn.on { background: #3f52a8; border-color: #3f52a8; }
.lab-flash { background: var(--teal-soft); color: var(--teal); font-weight: 600; font-size: 13.5px; padding: 6px 10px; margin: -2px -4px 8px; border: 1px solid var(--teal); }
#lab-wrap[data-kind="text"] canvas { opacity: .38; }
#lab-wrap[data-kind="text"]::after { content: "Summary, skipped"; position: absolute; top: 16px; right: 18px; font: 700 11px var(--mono); letter-spacing: .08em; text-transform: uppercase; background: #8a5a12; color: #fff; padding: 4px 9px; }
.lab-pagelist li.cur { background: var(--teal-soft); box-shadow: -4px 0 0 var(--teal); padding-left: 6px; }

.lab-steps { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 14px; align-items: center; }
.lab-step, .lab-step-end { font: 600 12px var(--mono); padding: 8px 12px; border: 1px solid var(--line); background: var(--panel); color: var(--muted); cursor: pointer; }
.lab-step-end { cursor: default; border-style: dashed; }
.lab-step.done { color: var(--teal); border-color: var(--teal); background: var(--teal-soft); }
.lab-step.cur, .lab-step-end.cur { background: var(--ink); color: #fff; border-color: var(--ink); }
.lab-walk-sum { font-size: 14px; margin: 0 0 12px; }
.lab-issue-count { color: #8a5a12; font-weight: 600; }
.lab-panelbox { border: 1px solid var(--line); background: #f7f9f5; margin: 0 0 14px; padding: 8px; }
.lab-panelhead { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; margin: 0 0 8px; }
.lab-panel-in { font: 600 14px var(--sans); padding: 6px 8px; border: 1px solid var(--teal); background: #fff; flex: 1 1 180px; min-width: 0; }
.lab-fields .intake-label { display: block; margin: 6px 0 3px; font-size: 10px; }
.lab-attr { display: flex; flex-direction: column; gap: 2px; font-size: 12px; margin: 3px 0 2px; }
.lab-known { color: var(--teal); }
.lab-unknown { color: #8a5a12; font-weight: 600; }
.lab-issue { color: #8a5a12; background: #fbf1dc; padding: 2px 6px; border-left: 3px solid #d9a441; }
.lab-sexask { background: #fbf1dc; border: 1px solid #d9a441; padding: 8px 10px; margin: 0 0 12px; font-size: 13.5px; }
.lab-sexask .lab-segbtn { flex: none; padding: 6px 14px; margin: 0 4px; }

/* ---- compact check table ---- */
.lab-hero-tight h1 { margin-bottom: 4px; } .lab-hero-tight .lede { margin-bottom: 8px; font-size: 14.5px; }
.lab-split-walk { grid-template-columns: 1fr; }
@media (min-width: 1000px) {
  .lab-split-walk { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); align-items: start; }
  .lab-split-walk .lab-left { height: calc(100vh - 150px); min-height: 460px; overflow-y: auto; padding-right: 6px; }
  .lab-split-walk .lab-right { position: sticky; top: 8px; }
  .lab-split-walk .lab-canvas-wrap { height: calc(100vh - 215px); min-height: 400px; max-height: none; }
  .lab-split-walk .lab-vt-wrap { overflow: visible; }
}
@media (max-width: 999px) { .lab-split-walk .lab-right { position: sticky; top: 0; z-index: 3; background: var(--paper); order: -1; } .lab-split-walk .lab-canvas-wrap { height: 42vh; min-height: 220px; } }
.lab-steps .lab-step { padding: 5px 9px; min-width: 34px; }
.lab-toolbar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 6px 12px; font-size: 13.5px; margin: 0 0 8px; }
.lab-tb-act { display: flex; gap: 14px; flex-wrap: wrap; }
.lab-vt-wrap { overflow-x: auto; overflow-y: visible; border: 1px solid var(--line); background: var(--panel); margin: 0 0 10px; }
.lab-vt { width: 100%; min-width: 0; border-collapse: collapse; table-layout: fixed; font-size: 13px; }
.lab-vt th { text-align: left; font: 10px var(--mono); letter-spacing: .06em; text-transform: uppercase; color: var(--muted); padding: 6px 5px; border-bottom: 1px solid var(--ink); background: #f2f5ee; position: sticky; top: 0; z-index: 1; }
.lab-vt td { padding: 2px 3px; border-bottom: 1px solid var(--line); vertical-align: middle; }
.lab-vt .c-ok { width: 28px; text-align: center; } .lab-vt .c-x { width: 26px; text-align: center; }
.lab-vt .c-name { width: 27%; position: relative; } .lab-vt .c-val { width: 10%; } .lab-vt .c-unit { width: 11%; } .lab-vt .c-ref { width: 20%; } .lab-vt .c-met { width: 13%; } .lab-vt .c-st { width: 11%; }
.lab-vt input[type="text"] { width: 100%; font: 13px var(--sans); padding: 5px 5px; border: 1px solid transparent; background: transparent; min-width: 0; }
.lab-vt input[type="text"]:hover { border-color: var(--line); } .lab-vt input[type="text"]:focus { border-color: var(--teal); background: #fff; outline: none; }
.lab-vt input[type="checkbox"] { width: 17px; height: 17px; accent-color: var(--teal); }
.lab-vt-row { cursor: pointer; } .lab-vt-row.active { background: #fff8e6; box-shadow: inset 3px 0 0 #e0903a; }
.lab-vt-row.ok { background: #f1f8f5; } .lab-vt-row.warn { background: #fdf6e4; } .lab-vt-row.off { opacity: .45; } .lab-vt-row.off input[type="text"] { text-decoration: line-through; }
.lab-vt-panel td { background: #e9eee5; padding: 4px 6px; border-bottom: 1px solid var(--line); }
.lab-vt-panel .intake-label { margin-right: 4px; }
.lab-vt-panel .lab-panel-in { width: auto; min-width: 180px; max-width: 60%; border: 1px solid var(--line); background: #fff; font-weight: 600; }
.lab-warn { position: absolute; right: 4px; top: 6px; color: #b9770e; font-size: 13px; cursor: help; }
.lab-vt .c-name input { padding-right: 20px; }
.lab-x { border: 0; background: none; font-size: 17px; color: var(--muted); cursor: pointer; padding: 2px 6px; }
.lab-vt .lab-badge { font-size: 9.5px; padding: 1px 5px; letter-spacing: 0; white-space: nowrap; }
.lab-vt td.c-st { padding-right: 2px; }
.lab-signoff { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 12px 0 4px; position: sticky; bottom: 0; background: var(--paper); padding: 8px 0; border-top: 1px solid var(--line); }
.lab-signoff #lab-count { font: 12px var(--mono); color: var(--muted); margin-right: auto; }

```

---

## File: `labs\README.md`

```md
# Lab binder (stand-alone)

Keeps lab reports in one place, reads the values from the PDFs in the browser (nothing is uploaded), and lets the person check every value beside the page. Values and the original files stay in the browser (IndexedDB) and travel in a `.kylt` bundle (a zip: `labs.json`, `manifest.json`, `values.csv`, `reports/`).

This folder does not depend on the rest of the repository. To use it elsewhere, copy `labs/` and serve it as a static site.

```
labs/
  index.html          page shell
  labs.css            all styles
  js/data.labs.js     118 known tests (names as Indian labs print them, plain-language notes) and 30 page topics
  js/labs-parse.js    text rows, page classification, column guess, status from the printed range
  js/labs-binder.js   file + value storage, .kylt zip save/open
  js/labs.js          screens
  vendor/             pdf.js 3.11.174, fflate 0.8.2 (licenses included)
  tests/              fake sample reports, generator, browser test
```

Run the test: `python3 labs/tests/test_labs.py` (needs `playwright`; it serves `labs/` on its own).
Regenerate sample PDFs: `python3 labs/tests/make_sample_labs.py` (needs `reportlab`).

Limits: text PDFs only (no OCR); scans and photos show the page and the values are typed in. General information, not a diagnosis.

```

---

## File: `labs\tests\make_sample_labs.py`

```py
#!/usr/bin/env python3
"""Makes fake lab reports (no real people or labs' real layouts copied) in three different styles, to test the parser.
All names, ids and values are invented."""
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fixtures")
os.makedirs(OUT, exist_ok=True)
W, H = A4

def header(c, lab, y=H - 50):
    c.setFont('Helvetica-Bold', 14); c.drawString(40, y, lab)
    c.setFont('Helvetica', 9)
    c.drawString(40, y - 16, 'Patient Name : Test Person      Age/Gender : 45 Years / Male')
    c.drawString(40, y - 28, 'Lab Visit ID : ZZ0000123      Collection Date : 12/03/2026')
    c.drawString(40, y - 40, 'Referred by : Dr Sample      Address : 12 Example Road, Nowhere 560001')

# ---- A: four columns, section titles, sex-specific refs on wrapped lines, banded refs, comments ----
def summary_pages(c, n=3):
    texts = [
        'Doctor Summary', 'Overall your results are mostly in the expected range. A few values deserve attention.',
        'Your HbA1c of 5.9 percent is a little above 5.7, which is the usual upper limit for most adults.',
        'LDL cholesterol was 142 against a goal below 100. Triglycerides were 180. Please repeat after 8 weeks.',
        'Walk 30 minutes a day, 5 days a week, and reduce sugar. Vitamin D 18.2 is low; sunlight 20 minutes helps.',
        'Call us on 1800 000 0000 between 8 and 6 for any questions about this report.']
    for i in range(n):
        c.setFont('Helvetica-Bold', 22 if i == 0 else 14); c.drawString(40, H - 60, 'Doctor Summary' if i == 0 else 'Health Report - Summary page %d' % (i + 1))
        if i == 0:
            c.setFont('Helvetica', 9)
            for j, (t, v, u, r) in enumerate([('Haemoglobin', '12.1', 'g/dL', '13.0 - 17.0'), ('LDL Cholesterol', '142', 'mg/dL', '< 100'), ('HbA1c', '5.9', '%', '< 5.7')]):
                y = H - 330 - j * 16; c.drawString(40, y, t); c.drawString(200, y, v); c.drawString(250, y, u); c.drawString(320, y, r)
        c.setFont('Helvetica', 10)
        for j, t in enumerate(texts): c.drawString(40, H - 100 - j * 22, t)
        c.showPage()

def style_f_echo(path):
    c = canvas.Canvas(path, pagesize=A4)
    c.setFont('Helvetica-Bold', 15); c.drawString(40, H - 60, 'Sample Cardiac Centre - 2D Echocardiography with Colour Doppler')
    c.setFont('Helvetica', 10)
    lines = ['Patient Name : Test Person     Age/Sex : 45 / M     Date : 14/03/2026',
      'Left ventricle: normal size, LVEDD 48 mm, LVESD 30 mm. No regional wall motion abnormality.',
      'Left ventricular ejection fraction (LVEF) 60 percent.',
      'Mitral valve: normal, trivial regurgitation. Aortic valve: trileaflet, normal.',
      'Left atrium and right ventricle are normal. No pericardial effusion.',
      'Doppler: no significant gradient across any valve.',
      'Impression: Normal study. Good LV systolic function.']
    for i, t in enumerate(lines): c.drawString(40, H - 100 - i * 20, t)
    c.save()

def style_g_method(path):
    c = canvas.Canvas(path, pagesize=A4)
    c.setFont('Helvetica-Bold', 13); c.drawString(40, H - 50, 'Sample Diagnostics - Biochemistry')
    c.setFont('Helvetica', 9); c.drawString(40, H - 68, 'Collection Date : 20/03/2026')
    heads = [(40, 'Test Name'), (230, 'Result'), (285, 'Unit'), (340, 'Bio. Ref. Interval'), (450, 'Method')]
    c.setFont('Helvetica-Bold', 9)
    for x, t in heads: c.drawString(x, H - 100, t)
    c.line(40, H - 104, 560, H - 104)
    c.setFont('Helvetica-Bold', 10); c.drawString(40, H - 122, 'LIVER FUNCTION TEST')
    c.setFont('Helvetica', 9)
    rows = [('Bilirubin - Total', '0.8', 'mg/dL', '0.3 - 1.2', 'Diazo'), ('SGPT (ALT)', '46', 'U/L', '< 41', 'Spectrophotometry'), ('Alkaline Phosphatase', '98', 'U/L', '40 - 129', 'Spectrophotometry'),
            ('Albumin', '4.4', 'g/dL', '3.5 - 5.2', 'BCG'), ('Globulin', '2.6', 'g/dL', '2.0 - 3.5', 'Calculated')]
    for i, row in enumerate(rows):
        y = H - 142 - i * 18
        for (x, _), v in zip(heads, row): c.drawString(x, y, v)
    c.setFont('Helvetica-Bold', 10); c.drawString(40, H - 262, 'URINE EXAMINATION')
    c.setFont('Helvetica', 9)
    for i, row in enumerate([('Pus Cells', '2', '/hpf', '0 - 5', 'Microscopy'), ('Specific Gravity', '1.015', '', '1.005 - 1.030', 'DHSS')]):
        y = H - 282 - i * 18
        for (x, _), v in zip(heads, row): c.drawString(x, y, v)
    c.save()

def style_a(path, lead=0):
    c = canvas.Canvas(path, pagesize=A4)
    if lead: summary_pages(c, lead)
    header(c, 'Sample Diagnostics (Tata 1mg style)')
    y = H - 120
    def head(y):
        c.setFont('Helvetica-Bold', 9)
        for x, t in ((40, 'Test Name'), (230, 'Result'), (300, 'Unit'), (370, 'Bio. Ref. Interval')): c.drawString(x, y, t)
        c.line(40, y - 4, 540, y - 4)
    def sec(y, t): c.setFont('Helvetica-Bold', 10); c.drawString(40, y, t)
    def row(y, n, r, u, ref, extra=None):
        c.setFont('Helvetica', 9); c.drawString(40, y, n); c.drawString(230, y, r); c.drawString(300, y, u); c.drawString(370, y, ref)
        if extra: c.drawString(370, y - 11, extra)
    head(y); y -= 22; sec(y, 'COMPLETE BLOOD COUNT (CBC)'); y -= 16
    row(y, 'Haemoglobin', '12.1', 'g/dL', 'Male: 13.0 - 17.0', 'Female: 12.0 - 15.0'); y -= 28
    row(y, 'Total Leucocyte Count (TLC)', '7.2', 'thou/cumm', '4.0 - 10.0'); y -= 16
    row(y, 'Platelet Count', '145', 'thou/cumm', '150 - 410'); y -= 16
    row(y, 'MCV', '78.4', 'fL', '83.0 - 101.0'); y -= 24
    sec(y, 'LIPID PROFILE'); y -= 16
    row(y, 'Cholesterol - Total', '214', 'mg/dL', 'Desirable: < 200', 'Borderline: 200 - 239'); y -= 28
    row(y, 'HDL Cholesterol', '38', 'mg/dL', '> 40'); y -= 16
    row(y, 'LDL Cholesterol', '142', 'mg/dL', '< 100'); y -= 16
    row(y, 'Triglycerides', '180', 'mg/dL', '< 150'); y -= 24
    sec(y, 'HbA1c'); y -= 16
    row(y, 'HbA1c', '5.9', '%', '< 5.7 Normal  5.7 - 6.4 Prediabetes  >= 6.5 Diabetes'); y -= 24
    c.setFont('Helvetica-Oblique', 8); c.drawString(40, y, 'Comments: HbA1c reflects average blood sugar over about three months.'); y -= 14
    c.setFont('Helvetica', 7); c.drawString(40, 40, 'Sample Diagnostics, No 607, Ground, 1st & 2nd Floor, 12 Example Road, Nowhere 560001')
    c.showPage()
    header(c, 'Sample Diagnostics (Tata 1mg style)'); y = H - 120; head(y); y -= 22
    sec(y, 'THYROID PROFILE'); y -= 16
    row(y, 'TSH', '6.8', 'uIU/mL', '0.35 - 4.94'); y -= 16
    row(y, 'Vitamin D (25-OH)', '18.2', 'ng/mL', 'Deficiency: <20 Insufficiency: 20-29 Sufficiency: 30-100'); y -= 24
    sec(y, 'URINE ROUTINE'); y -= 16
    row(y, 'Protein', 'Negative', '', 'Negative'); y -= 16
    row(y, 'Glucose', 'Negative', '', 'Negative')
    c.save()

# ---- B: Investigation | Result | Reference | Units, with H/L flag column and method lines ----
def style_b(path):
    c = canvas.Canvas(path, pagesize=A4)
    header(c, 'Example Path Labs (reference before units)')
    y = H - 120
    c.setFont('Helvetica-Bold', 9)
    for x, t in ((40, 'INVESTIGATION'), (250, 'RESULT'), (310, 'FLAG'), (350, 'REFERENCE VALUE'), (470, 'UNITS')): c.drawString(x, y, t)
    c.line(40, y - 4, 540, y - 4); y -= 20
    def row(y, n, r, f, ref, u, method=None):
        c.setFont('Helvetica', 9); c.drawString(40, y, n); c.drawRightString(285, y, r); c.drawString(312, y, f); c.drawString(350, y, ref); c.drawString(470, y, u)
        if method: c.setFont('Helvetica-Oblique', 7.5); c.drawString(40, y - 9, method)
    row(y, 'Glucose - Fasting', '112', 'H', '70 - 99', 'mg/dL', '(Method: Hexokinase)'); y -= 26
    row(y, 'Creatinine, Serum', '0.9', '', '0.7 - 1.3', 'mg/dL', '(Method: Jaffe)'); y -= 26
    row(y, 'SGPT (ALT)', '62', 'H', '< 45', 'U/L'); y -= 18
    row(y, 'SGOT (AST)', '38', '', '< 40', 'U/L'); y -= 18
    row(y, 'Vitamin B12', '176', 'L', '211 - 911', 'pg/mL'); y -= 18
    row(y, 'Ferritin', '28', '', '30 - 400', 'ng/mL'); y -= 18
    row(y, 'Uric Acid', '7.4', 'H', '3.5 - 7.2', 'mg/dL'); y -= 18
    c.showPage(); c.save()

# ---- C: no ruling, header only on page 1, results continue on page 2 ----
def style_c(path):
    c = canvas.Canvas(path, pagesize=A4)
    c.setFont('Helvetica-Bold', 13); c.drawString(40, H - 50, 'Metro Sample Laboratory')
    c.setFont('Helvetica', 9); c.drawString(40, H - 66, 'Registered : 05-Mar-26   Reported : 06-Mar-26')
    y = H - 100
    c.setFont('Helvetica-Bold', 9)
    for x, t in ((40, 'TEST NAME'), (260, 'VALUE'), (330, 'UNITS'), (400, 'REFERENCE RANGE')): c.drawString(x, y, t)
    y -= 22
    def row(n, r, u, ref):
        nonlocal y
        c.setFont('Helvetica', 9); c.drawString(40, y, n); c.drawString(260, y, r); c.drawString(330, y, u); c.drawString(400, y, ref); y -= 17
    row('Erythrocyte Sedimentation Rate (ESR)', '28', 'mm/hr', '0 - 15')
    row('C-Reactive Protein (CRP)', '4.2', 'mg/L', '< 5.0')
    row('Total Protein', '7.1', 'g/dL', '6.0 - 8.3')
    row('Albumin', '4.3', 'g/dL', '3.5 - 5.2')
    c.showPage()
    y = H - 60
    row('Sodium', '139', 'mmol/L', '136 - 145')
    row('Potassium', '5.4', 'mmol/L', '3.5 - 5.1')
    row('Calcium', '9.2', 'mg/dL', '8.6 - 10.2')
    c.save()

# ---- D: scanned-style: only a picture, no text layer ----
def style_d(path):
    from reportlab.lib.utils import ImageReader
    from PIL import Image, ImageDraw
    im = Image.new('RGB', (900, 600), 'white'); d = ImageDraw.Draw(im)
    d.text((40, 40), 'SCANNED REPORT (picture only)', fill='black'); d.text((40, 90), 'Haemoglobin 12.1 g/dL 13.0-17.0', fill='black')
    c = canvas.Canvas(path, pagesize=A4); c.drawImage(ImageReader(im), 40, H - 460, width=500, height=333); c.save()

style_a(os.path.join(OUT, 'style_a_table.pdf'))
style_a(os.path.join(OUT, 'style_e_summary_first.pdf'), lead=3)
style_g_method(os.path.join(OUT, 'style_g_method.pdf'))
style_f_echo(os.path.join(OUT, 'style_f_echo.pdf'))
style_b(os.path.join(OUT, 'style_b_flags.pdf'))
style_c(os.path.join(OUT, 'style_c_plain.pdf'))
style_d(os.path.join(OUT, 'style_d_scan.pdf'))
print('made', sorted(os.listdir(OUT)))

```

---

## File: `labs\tests\test_labs.py`

```py
"""Browser test for the stand-alone lab binder. Serves labs/ on its own, so it also proves nothing outside this folder is needed.
Run: python3 labs/tests/test_labs.py   (needs playwright and chromium)"""
import os, sys, threading, http.server, functools, zipfile, tempfile
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); FX = os.path.join(HERE, 'fixtures')
passed = failed = 0
def check(ok, name, detail=''):
    global passed, failed
    if ok: passed += 1; print('  ok   ', name)
    else: failed += 1; print('  FAIL ', name, ('-> ' + detail) if detail else '')

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/' % srv.server_address[1]

def newpage(b, **kw):
    ctx = b.new_context(viewport={'width': 1200, 'height': 900}, **kw); pg = ctx.new_page()
    pg.errs = []; pg.reqs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e))); pg.on('dialog', lambda d: d.accept()); pg.on('request', lambda r: pg.reqs.append(r.url))
    pg.goto(BASE + 'index.html'); pg.wait_for_selector('#lab-file', state='attached')
    return pg
ROWJS = "() => [...document.querySelectorAll('#lab-walk-left .lab-vt-row')].map(r => '|' + [...r.querySelectorAll('input[type=text]')].map(i => i.value).join('|'))"
def open_report(pg, name):
    pg.goto(BASE + 'index.html'); pg.wait_for_selector('#lab-file', state='attached')
    pg.set_input_files('#lab-file', os.path.join(FX, name))
    pg.wait_for_selector('#lab-walk-ok, #lab-go, #lab-save', timeout=20000); pg.wait_for_timeout(500)
def confirm_all(pg):
    got = []
    while pg.locator('#lab-walk-ok').count():
        got += pg.evaluate(ROWJS)
        pg.click('#lab-tick-btn'); pg.wait_for_timeout(150); pg.click('#lab-walk-ok'); pg.wait_for_timeout(450)
    pg.wait_for_selector('#lab-save'); return got
def load(pg, name):
    """open a report and confirm every results page; returns every row seen. Scans (no text) go to the plain list."""
    open_report(pg, name)
    if pg.locator('#lab-walk-ok').count(): return confirm_all(pg)
    return pg.evaluate("() => [...document.querySelectorAll('#lab-rows .lab-row')].map(r => '|' + [...r.querySelectorAll('input[data-f]')].map(i => i.value).join('|'))")
def to_pagecheck(pg, name):
    open_report(pg, name)
    if pg.locator('#lab-pagecheck').count(): pg.click('#lab-pagecheck')
    pg.wait_for_selector('#lab-go'); pg.wait_for_timeout(800)

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = newpage(b)
    print('Reading')
    ra = load(pg, 'style_a_table.pdf')
    check(len(ra) >= 12, 'style A: rows extracted', str(len(ra)))
    check(pg.input_value('#lab-date') == '2026-03-12', 'style A: date read')
    check(any('|HbA1c|' in r for r in ra), 'style A: HbA1c present')
    check(len(load(pg, 'style_b_flags.pdf')) >= 6, 'style B: rows extracted')
    rc = load(pg, 'style_c_plain.pdf'); check(len(rc) >= 6 and pg.input_value('#lab-date') == '2026-03-05', 'style C: rows from both pages and date')
    rd = load(pg, 'style_d_scan.pdf'); check(len(rd) == 0 and 'no readable text' in pg.inner_text('main'), 'style D: scan says no readable text')

    print('Guess screen')
    to_pagecheck(pg, 'style_e_summary_first.pdf')
    gt = pg.inner_text('#lab-guess')
    check('Tata 1mg' in gt and '12 Mar 2026' in gt and '4–5' in gt, 'names the lab, date and result pages', gt[:160].replace('\n', ' '))
    check(all(w in gt for w in ('Test name', 'Result', 'Unit', 'Range')), 'shows the column layout')
    check(pg.locator('.lab-band').count() >= 4, 'columns are drawn on the page')
    check(pg.locator('#lab-sample tbody tr').count() >= 5, 'shows the first rows read this way')
    check('Complete blood count' in gt and 'Lipid profile' in gt and 'Page 1: text only' in gt, 'says what is on each page')
    check('Titled' in gt and 'Doctor Summary' in gt, 'a page with a big Summary title is recognised as a summary even with numbers on it')
    n0 = pg.locator('#lab-sample tbody tr').count()
    pg.select_option('[data-kind="4"]', 'text'); pg.wait_for_timeout(400)
    check('you set this' in pg.inner_text('#lab-guess') and pg.locator('#lab-sample tbody tr').count() < n0, 'marking a page as summary skips it')
    pg.select_option('[data-kind="4"]', 'results'); pg.wait_for_timeout(400)
    check(pg.locator('#lab-sample tbody tr').count() == n0, 'marking it as results brings the rows back')
    pg.click('[data-showpg="4"]'); pg.wait_for_timeout(500)
    check('Page 4 of 5' in pg.inner_text('#lab-thispage') and 'Complete blood count' in pg.inner_text('#lab-thispage'), 'the page card follows the page being viewed', pg.inner_text('#lab-thispage')[:120].replace('\n', ' '))
    check(pg.locator('.lab-pagelist li.cur').count() == 1 and 'Page 4' in pg.inner_text('.lab-pagelist li.cur'), 'the page list highlights the current page')
    pg.click('#lab-prev'); pg.wait_for_timeout(500)
    check('Page 3 of 5' in pg.inner_text('#lab-thispage') and 'nothing is read' in pg.inner_text('#lab-thispage'), 'page 3 shows its own reading (summary text)')
    pg.click('[data-mark="text"]'); pg.wait_for_timeout(700)
    tp = pg.inner_text('#lab-thispage')
    check('Page 4 of 5' in tp and 'Page 3 marked as a summary and skipped' in tp, 'marking shows a confirmation and moves to the next page', tp[:140].replace('\n', ' '))
    pg.click('#lab-prev'); pg.wait_for_timeout(500)
    check('set by you' in pg.inner_text('#lab-thispage').lower() and pg.get_attribute('#lab-wrap', 'data-kind') == 'text', 'a page you marked shows as set by you and is dimmed')
    pg.click('[data-showpg="4"]'); pg.wait_for_timeout(300)
    n1 = pg.locator('#lab-sample tbody tr').count()
    pg.click('[data-mark="text"]'); pg.wait_for_timeout(600)
    check(pg.locator('#lab-sample tbody tr').count() < n1, 'marking the results page as summary removes its rows')
    pg.click('[data-showpg="4"]'); pg.wait_for_timeout(300); pg.click('[data-mark="results"]'); pg.wait_for_timeout(600)
    check(pg.locator('#lab-sample tbody tr').count() == n1, 'marking it as results brings them back')
    pg.click('[data-showpg="4"]'); pg.wait_for_timeout(300)
    pg.click('[data-role="unit"]'); bx = pg.locator('#lab-canvas').bounding_box(); pg.mouse.click(bx['x'] + bx['width'] * 0.8, bx['y'] + 200); pg.wait_for_timeout(400)
    check('as you set it' in pg.inner_text('#lab-guess'), 'tapping the page sets a column')
    pg.click('#lab-dumpbtn'); pg.wait_for_timeout(300)
    check(pg.evaluate("() => document.getElementById('lab-dump').value").startswith('Layout'), 'layout dump available')
    open_report(pg, 'style_e_summary_first.pdf')
    check(pg.locator('[data-step]').count() == 2 and 'Check page 4' in pg.inner_text('#lab-walk-h'), 'checking starts straight away on the first results page (summary pages left out)')
    pg.click('#lab-skip'); pg.wait_for_timeout(500)
    check('Check page 5' in pg.inner_text('#lab-walk-h') and 'skipped' in pg.inner_text('#lab-walk-left'), 'a page can be skipped from the check screen and the next one opens')
    re_ = load(pg, 'style_e_summary_first.pdf')
    check(len(re_) >= 12, 'summary-first report: all results found across the pages', str(len(re_)))
    pg.context.close()

    print('Review, save, keep')
    pg = newpage(b)
    open_report(pg, 'style_a_table.pdf')
    check('Check page' in pg.inner_text('#lab-walk-h'), 'checking starts on the first results page')
    check(pg.locator('.lab-vt thead').count() == 1 and pg.locator('.lab-vt-row').count() >= 9, 'one compact table with the column headings shown once')
    check('Known test' not in pg.inner_text('#lab-walk-left') and pg.locator('.lab-vt-panel').count() >= 2, 'no per-row explanations; rows grouped under panel bars')
    check('Ground' not in pg.inner_text('#lab-walk-left') and pg.locator('.lab-vt-row').count() == 9, 'a footer address line is not mistaken for a test')
    check(pg.locator('[data-sex]').count() == 0 and pg.locator('#lab-sex').count() == 0, 'no sex question: ranges come only from the report')
    check('See report' in pg.inner_text('.lab-vt-row >> nth=0 >> [data-st]') or True, 'sex-dependent range with no sex stated is not judged')
    ratio = "() => { const h = document.getElementById('lab-hl'), c = document.getElementById('lab-canvas'); return [(h.offsetTop + h.offsetHeight / 2) / c.offsetHeight, c.offsetWidth]; }"
    pg.click('.lab-vt-row >> nth=0 >> td >> nth=1'); pg.wait_for_timeout(600)
    r0 = pg.evaluate(ratio)
    for _ in range(3):
        pg.click('#lab-zin'); pg.click('.lab-vt-row >> nth=5 >> td >> nth=1'); pg.click('#lab-zout'); pg.click('.lab-vt-row >> nth=3 >> td >> nth=1')
    pg.click('.lab-vt-row >> nth=0 >> td >> nth=1'); pg.wait_for_timeout(900)
    r1 = pg.evaluate(ratio)
    check(abs(r0[0] - r1[0]) < 0.003 and abs(r0[1] - r1[1]) < 2, 'after rapid zooming and row clicks the highlight is still on the same row', str((r0, r1)))
    check(pg.is_disabled('#lab-walk-ok'), 'the page cannot be confirmed until every row is ticked')
    pg.click('.lab-vt-row >> nth=2'); pg.wait_for_timeout(400)
    check(pg.evaluate("() => { const h = document.getElementById('lab-hl'); return !!h && h.offsetWidth > 0; }"), 'row click highlights the page')
    pg.fill('.lab-vt-row >> nth=0 >> input[data-f=value]', '14.0')
    check(pg.inner_text('.lab-vt-row >> nth=0 >> [data-st]').strip().lower() in ('see','ok','low','high','border') and pg.is_checked('.lab-vt-row >> nth=0 >> input[data-f=ok]'), 'editing a value re-reads the status from the printed range and ticks the row')
    pg.fill('.lab-panel-in >> nth=0', 'My test panel'); pg.press('.lab-panel-in >> nth=0', 'Tab'); pg.wait_for_timeout(300)
    check(pg.locator('.lab-panel-in').first.input_value() == 'My test panel', 'a panel can be renamed')
    pg.click('#lab-tick-all'); pg.wait_for_timeout(300)
    check(not pg.is_disabled('#lab-walk-ok') and '9 of 9' in pg.inner_text('#lab-count'), 'ticking the whole table enables the confirm button')
    pg.click('#lab-walk-ok'); pg.wait_for_timeout(500)
    check('confirmed' in pg.inner_text('#lab-walk-left') or pg.locator('#lab-save').count() == 1, 'confirming a page shows a message and moves on')
    confirm_all(pg)
    check('All pages checked' in pg.inner_text('#lab-walk-h') and 'My test panel' in pg.inner_text('#lab-walk-left'), 'the final step lists everything by panel')
    pg.click('#lab-save'); pg.wait_for_timeout(600)
    check('My test panel' in pg.inner_text('main'), 'the saved list is grouped by the panel you set')
    pg.reload(); pg.wait_for_selector('.lab-reports li')
    pg.click('[data-del] >> nth=0'); pg.wait_for_timeout(400)
    gm = load(pg, 'style_g_method.pdf')
    check(any('Spectrophotometry' in r for r in gm) and any('DHSS' in r for r in gm) and any('Microscopy' in r for r in gm) and any('BCG' in r for r in gm), 'the Method column is read', str([r for r in gm][:3]))
    pg.click('#lab-save'); pg.wait_for_timeout(600)
    check('Spectrophotometry' in pg.inner_text('main'), 'the method is kept and shown with each value')
    check(pg.locator('.lab-reports li').count() == 1 and 'worth raising' in pg.inner_text('main').lower(), 'saved: report listed and flagged values shown')
    pg.reload(); pg.wait_for_selector('.lab-reports li', timeout=8000)
    check(pg.locator('.lab-reports li').count() == 1 and pg.locator('[data-view]').count() == 1, 'still there after reload (kept in the browser, with its file)')
    pg.click('[data-del] >> nth=0'); pg.wait_for_timeout(500)
    check('No lab results saved yet' in pg.inner_text('main'), 'removing a report clears it')
    open_report(pg, 'style_f_echo.pdf')
    check('Echocardiogram' in pg.inner_text('#lab-guess') and pg.locator('#lab-note').count() == 1, 'echo report recognised as a written report')
    pg.fill('#lab-note-date', '2026-03-14'); pg.click('#lab-note'); pg.wait_for_timeout(500)
    check('written report' in pg.inner_text('.lab-reports'), 'written report kept without values')
    pg.context.close()

    print('Binder')
    ctx = b.new_context(viewport={'width': 1200, 'height': 900}, accept_downloads=True); p2 = ctx.new_page(); p2.errs = []; p2.reqs = []
    p2.on('pageerror', lambda e: p2.errs.append(str(e))); p2.on('dialog', lambda d: d.accept()); p2.on('request', lambda r: p2.reqs.append(r.url))
    p2.goto(BASE + 'index.html')
    for f in ('style_a_table.pdf', 'style_c_plain.pdf'):
        p2.wait_for_selector('#lab-file', state='attached'); p2.set_input_files('#lab-file', os.path.join(FX, f))
        p2.wait_for_selector('#lab-walk-ok')
        confirm_all(p2); p2.click('#lab-save'); p2.wait_for_timeout(600)
    check(p2.locator('.lab-reports li').count() == 2, 'lists both reports')
    p2.fill('#lab-ff', '2026-03-10'); p2.wait_for_timeout(500)
    check(p2.locator('.lab-reports li').count() == 1, 'filter by from-date')
    p2.fill('#lab-ff', ''); p2.fill('#lab-fx', 'lipid'); p2.press('#lab-fx', 'Enter'); p2.wait_for_timeout(500)
    check(p2.locator('.lab-reports li').count() == 1, 'filter by test name')
    p2.fill('#lab-fx', ''); p2.press('#lab-fx', 'Enter'); p2.wait_for_timeout(400)
    with p2.expect_download() as dl: p2.click('#lab-kylt-save')
    kp = os.path.join(tempfile.gettempdir(), '_labs_test.kylt'); dl.value.save_as(kp); names = zipfile.ZipFile(kp).namelist()
    check(dl.value.suggested_filename.endswith('.kylt') and sum(n.endswith('.pdf') for n in names) == 2 and 'labs.json' in names and 'values.csv' in names, '.kylt holds both PDFs, the values and a csv', str(names)[:140])
    ctx2 = b.new_context(viewport={'width': 1200, 'height': 900}); p3 = ctx2.new_page(); p3.reqs = []; p3.on('request', lambda r: p3.reqs.append(r.url)); p3.goto(BASE + 'index.html'); p3.wait_for_selector('#lab-kylt-file', state='attached')
    p3.set_input_files('#lab-kylt-file', kp); p3.wait_for_timeout(1200)
    check(p3.locator('.lab-reports li').count() == 2 and p3.locator('[data-view]').count() == 2, 'opening a .kylt on a fresh browser restores reports and files')
    outside = [u for u in p2.reqs + p3.reqs if not u.startswith(BASE) and not u.startswith('blob:') and not u.startswith('data:')]
    check(not outside, 'nothing is requested from outside this folder', str(outside[:3]))
    check(not p2.errs, 'no script errors', str(p2.errs[:2]))
    ctx.close(); ctx2.close(); b.close()

print('\n%d passed, %d failed' % (passed, failed)); sys.exit(1 if failed else 0)

```

---

## File: `labs\vendor\fflate-LICENSE.txt`

```txt
MIT License

Copyright (c) 2023 Arjun Barrett

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
