/* Plain-English health & medical-term explainers for KYH share cards.
   Separate from shared/data.facts.js (which holds verbatim-quoted guidelines checked weekly by tools/check_facts.py).
   Each explainer covers a textbook-stable concept in second person, context-first, with an authoritative reference link.
   A share carries only the generic explainer and a link back to KYH (?ref=explain-<id>) — never the user's answers.
   `share`: the one or two plain sentences that go into a post (kept under 180 characters), written to say something useful on their own.
   `area`: tests | routine | diet.  `when`: optional audience filter (sex, minAge, smoker, diet). */
/* Sources allowed for explainers; tools/flow_test.py fails any explainer whose source org is not listed here. */
window.EXPLAINER_APPROVED_SOURCES = ['NIH NIDDK', 'MedlinePlus', 'NIH Office of Dietary Supplements', 'Cleveland Clinic', 'American Heart Association', 'NIH NHLBI', 'NIH NIAMS', 'NHS', 'CDC', 'Mayo Clinic', 'Harvard Health'];
window.EXPLAINERS_SHARE_BASE = window.FACTS_SHARE_BASE || 'https://vividnova.com/kyh/';

(function () {
  function hook(text, cta) { return { text: text, cta: cta, target: 'profile.html' }; }
  var R = '2026-12-03';

  window.EXPLAINERS = [
    /* ---- tests (7) ---- */
    {
      id: 'hba1c',
      area: 'tests',
      kind: 'explainer',
      term: 'HbA1c',
      headline: 'Blood sugar: HbA1c',
      share: 'One blood sugar reading is a snapshot. HbA1c shows your average over the past 3 months, and you do not need to fast for it.',
      body: 'A standard blood sugar test only shows your level on that one morning. HbA1c looks at glucose attached to your red blood cells to show your average blood sugar over the past 3 months—helping your doctor spot trends, and you do not have to fast for it.',
      source: { org: 'NIH NIDDK', title: 'The A1C Test & Diabetes', url: 'https://www.niddk.nih.gov/health-information/diagnostic-tests/a1c-test' },
      hook: hook('See which tests help you for your profile', 'Get my starter list'),
      reviewed: R
    },
    {
      id: 'tsh',
      area: 'tests',
      kind: 'explainer',
      term: 'TSH',
      headline: 'Thyroid: TSH',
      share: 'TSH is usually the first thyroid test a doctor checks. It shows whether your thyroid is running too slow or too fast.',
      body: 'If you have been feeling unusually tired or noticing shifts in your energy, TSH is usually the first thyroid test a doctor checks. It measures the signal your pituitary gland sends to your thyroid, showing whether your body\u2019s energy control is running too slow or too fast.',
      source: { org: 'MedlinePlus', title: 'TSH (Thyroid-Stimulating Hormone) Test', url: 'https://medlineplus.gov/lab-tests/tsh-thyroid-stimulating-hormone-test/' },
      hook: hook('See which tests help you for your profile', 'Get my starter list'),
      reviewed: R
    },
    {
      id: 'ferritin',
      area: 'tests',
      kind: 'explainer',
      term: 'Ferritin',
      headline: 'Iron stores: Ferritin',
      share: 'Ferritin shows your iron reserves. You can run low on iron and feel drained before a blood count flags anaemia.',
      body: 'You can run low on iron and feel drained even before a standard blood count flags anaemia. Ferritin measures the protein that stores your iron reserves, giving your doctor a clearer picture of what you have in reserve.',
      source: { org: 'MedlinePlus', title: 'Ferritin Blood Test', url: 'https://medlineplus.gov/lab-tests/ferritin-blood-test/' },
      hook: hook('See which tests help you for your profile', 'Get my starter list'),
      reviewed: R
    },
    {
      id: 'cbc',
      area: 'tests',
      kind: 'explainer',
      term: 'CBC',
      headline: 'Blood count: CBC',
      share: 'A CBC (complete blood count) is one blood draw that counts your red cells, white cells and platelets, giving your doctor a broad snapshot of your blood health.',
      body: 'A Complete Blood Count is one of the most common check-up tests. A single blood draw counts your red blood cells (oxygen carriers), white blood cells (infection fighters), and platelets (clotting helpers), giving your doctor a broad snapshot of your blood health.',
      source: { org: 'MedlinePlus', title: 'Complete Blood Count (CBC)', url: 'https://medlineplus.gov/lab-tests/complete-blood-count-cbc/' },
      hook: hook('See which tests help you for your profile', 'Get my starter list'),
      reviewed: R
    },
    {
      id: 'egfr',
      area: 'tests',
      kind: 'explainer',
      term: 'eGFR',
      headline: 'Kidney filter: eGFR',
      share: 'Seeing eGFR on a lab report? It estimates how well your kidneys filter waste from your blood each minute, using your creatinine level and age.',
      body: 'Seeing eGFR on a lab report? It stands for estimated glomerular filtration rate—a calculation using your blood creatinine level and age to estimate how well your kidneys are filtering waste from your blood each minute.',
      source: { org: 'MedlinePlus', title: 'Estimated Glomerular Filtration Rate (eGFR) and GFR Tests', url: 'https://medlineplus.gov/lab-tests/estimated-glomerular-filtration-rate-egfr-and-gfr-tests/' },
      hook: hook('See which tests help you for your profile', 'Get my starter list'),
      reviewed: R
    },
    {
      id: 'crp',
      area: 'tests',
      kind: 'explainer',
      term: 'CRP',
      headline: 'Inflammation: CRP',
      share: 'CRP is released when there is inflammation in your body. It helps your doctor see whether inflammation is active and settling down.',
      body: 'Your liver releases C-reactive protein (CRP) into your blood when there is inflammation somewhere in your body. A CRP test does not pinpoint the exact cause on its own, but it helps your doctor detect active inflammation and see whether it is settling down.',
      source: { org: 'MedlinePlus', title: 'C-Reactive Protein (CRP) Test', url: 'https://medlineplus.gov/lab-tests/c-reactive-protein-crp-test/' },
      hook: hook('See which tests help you for your profile', 'Get my starter list'),
      reviewed: R
    },
    {
      id: 'vitamin-b12',
      area: 'tests',
      kind: 'explainer',
      term: 'Vitamin B12',
      headline: 'Nerves & blood cells: Vitamin B12',
      share: 'Vitamin B12 keeps your blood and nerve cells healthy. Worth discussing if you are vegetarian, vegan or feel unexplained fatigue.',
      body: 'Vitamin B12 helps keep your body\u2019s blood and nerve cells healthy and helps make DNA. Because natural food sources are limited to animal foods, checking B12 is especially worth discussing if you follow a vegetarian or vegan diet or feel unexplained fatigue.',
      source: { org: 'NIH Office of Dietary Supplements', title: 'Vitamin B12: Consumer Fact Sheet', url: 'https://ods.od.nih.gov/factsheets/vitaminB12-Consumer/' },
      hook: hook('See which tests help you for your profile', 'Get my starter list'),
      reviewed: R
    },

    /* ---- routine (7) ---- */
    {
      id: 'mets',
      area: 'routine',
      kind: 'explainer',
      term: 'METs',
      headline: 'Daily effort: METs',
      share: 'Ever wondered what METs mean? One MET is the energy you use sitting quietly, and 3 to 5.9 METs counts as moderate intensity.',
      body: 'One MET is the energy your body uses sitting quietly. Activity that burns 3 to 5.9 METs counts as moderate intensity, so the number shows how hard an activity works your body compared with rest.',
      source: { org: 'CDC', title: 'How to Measure Physical Activity Intensity', url: 'https://www.cdc.gov/physical-activity-basics/measuring/index.html' },
      hook: hook('Find your daily energy use in two taps.', 'Start my routine'),
      reviewed: R
    },
    {
      id: 'calf-pump',
      area: 'routine',
      kind: 'explainer',
      term: 'Calf muscle pump',
      headline: 'Circulation: Your calves',
      share: 'Each time you walk or flex your feet, your calf muscles squeeze the veins in your lower legs and push blood back up toward your heart.',
      body: 'Sitting or standing for hours can leave your legs feeling heavy. Every time you walk or flex your feet, your calf muscles squeeze the veins in your lower legs to help push blood back up toward your heart.',
      source: { org: 'Cleveland Clinic', title: 'How to Improve Blood Circulation Naturally', url: 'https://health.clevelandclinic.org/how-to-improve-blood-circulation-naturally' },
      hook: hook('Find your daily routine in two taps.', 'Start my routine'),
      reviewed: R
    },
    {
      id: 'rest-and-digest',
      area: 'routine',
      kind: 'explainer',
      term: 'Parasympathetic system',
      headline: 'Stress recovery: Rest & digest',
      share: 'Calm, unhurried pauses support your parasympathetic nervous system, which helps bring a raised heart rate back down.',
      body: 'When stress keeps your heart rate up, your parasympathetic nervous system is what helps bring it back down. Taking calm, unhurried pauses supports this \u201crest and digest\u201d mode, helping your heart rate slow and your digestion work smoothly.',
      source: { org: 'Cleveland Clinic', title: 'Parasympathetic Nervous System (PSNS)', url: 'https://my.clevelandclinic.org/health/body/23266-parasympathetic-nervous-system-psns' },
      hook: hook('Get movements matched to your age and profile.', 'Get my plan'),
      reviewed: R
    },
    {
      id: 'post-meal-walks',
      area: 'routine',
      kind: 'explainer',
      term: 'Short walks after meals',
      headline: 'Daily movement: Short walks after meals',
      share: '10 minutes of brisk walking after breakfast, lunch and dinner is one practical way to build toward your weekly activity goal.',
      body: 'If a long workout feels hard to fit into your day, you can break your movement into smaller pieces. Just 10 minutes of brisk walking after your breakfast, lunch, and dinner is one practical way to build toward your weekly activity goals.',
      source: { org: 'American Heart Association', title: 'Why Is Walking the Most Popular Form of Exercise?', url: 'https://www.heart.org/en/healthy-living/exercise-and-physical-activity/walking/why-is-walking-the-most-popular-form-of-exercise' },
      hook: hook('Find your daily routine in two taps.', 'Start my routine'),
      reviewed: R
    },
    {
      id: 'resting-heart-rate',
      area: 'routine',
      kind: 'explainer',
      term: 'Resting heart rate',
      headline: 'Heart baseline: Resting heart rate',
      share: 'A resting heart rate of 60 to 100 beats a minute is normal for most adults. Count your pulse for 30 seconds and double it.',
      body: 'Your resting heart rate is how many times your heart beats in a minute when you are sitting or lying quietly—for most adults, 60 to 100 beats per minute is normal. Counting your pulse for 30 seconds and doubling it gives you a simple baseline you can track over time.',
      source: { org: 'NIH NHLBI', title: 'How the Heart Works: How the Heart Beats', url: 'https://www.nhlbi.nih.gov/health/heart/heart-beats' },
      hook: hook('Find your daily routine in two taps.', 'Start my routine'),
      reviewed: R
    },
    {
      id: 'bmr',
      area: 'routine',
      kind: 'explainer',
      term: 'BMR',
      headline: 'Daily energy: Basal metabolic rate (BMR)',
      share: 'Around 60 to 70% of the energy you use each day goes on just keeping your body running at rest. That is your basal metabolic rate.',
      body: 'Even before you take your first step, your body uses most of its daily calories just keeping your cells, breathing, circulation, and temperature running. That baseline is your basal metabolic rate—typically 60% to 70% of the total energy you use each day.',
      source: { org: 'Cleveland Clinic', title: 'BMR (Basal Metabolic Rate): What It Is & How To Calculate It', url: 'https://my.clevelandclinic.org/health/body/basal-metabolic-rate-bmr' },
      hook: hook('Find your daily energy use in two taps.', 'Start my routine'),
      reviewed: R
    },
    {
      id: 'weight-bearing',
      area: 'routine',
      kind: 'explainer',
      term: 'Weight-bearing movement',
      headline: 'Bone strength: Weight-bearing movement',
      share: 'Weight-bearing activity such as brisk walking, climbing stairs or dancing puts healthy stress on your bones so they can stay strong.',
      body: 'Your bones respond to the work you ask them to do. Weight-bearing activities where you move against gravity—like brisk walking, climbing stairs, or dancing—along with resistance exercises put healthy stress on your bones so they can stay strong.',
      source: { org: 'NIH NIAMS', title: 'Exercise for Your Bone Health', url: 'https://www.niams.nih.gov/health-topics/exercise-your-bone-health' },
      hook: hook('Get movements matched to your age and profile.', 'Get my plan'),
      reviewed: R
    },

    /* ---- diet (6) ---- */
    {
      id: 'waist-to-height',
      area: 'diet',
      kind: 'explainer',
      term: 'Waist-to-height ratio',
      headline: 'Central fat: Waist-to-height ratio',
      share: 'Keeping your waist to less than half your height is a simple check for extra fat around your middle.',
      body: 'BMI does not tell you where you carry weight, which is why a tape measure helps too. Keeping your waist size to less than half your height is a simple way to check for extra fat around your middle, which matters for your heart and metabolic health.',
      source: { org: 'NHS', title: 'Calculate your waist to height ratio', url: 'https://www.nhs.uk/health-assessment-tools/calculate-your-waist-to-height-ratio' },
      hook: hook('Add height and weight to see your BMI and which checks it adds.', 'Find my BMI'),
      reviewed: R
    },
    {
      id: 'plant-vs-animal-iron',
      area: 'diet',
      kind: 'explainer',
      term: 'Heme vs. nonheme iron',
      headline: 'Iron absorption: Plant vs. animal iron',
      share: 'Plant (nonheme) iron is absorbed less readily than the heme iron in meat, so vegetarians need nearly twice as much daily iron.',
      body: 'If you eat a vegetarian or mostly plant-based diet, you get nonheme iron—which your body absorbs less readily than the heme iron in meat. That is why vegetarians need nearly twice as much daily iron, and why it is worth keeping iron on your radar.',
      source: { org: 'NIH Office of Dietary Supplements', title: 'Iron: Fact Sheet for Consumers', url: 'https://ods.od.nih.gov/factsheets/Iron-Consumer/' },
      when: { diet: 'veg' },
      hook: hook('See whether an iron check belongs on your starter list.', 'Get my starter list'),
      reviewed: R
    },
    {
      id: 'dietary-fibre',
      area: 'diet',
      kind: 'explainer',
      term: 'Dietary fibre',
      headline: 'Gut & fullness: Dietary fibre',
      share: 'Fibre adds bulk so you feel full sooner, supports smooth digestion and helps prevent constipation.',
      body: 'Fibre is the part of plant foods—like whole grains, lentils, fruits, vegetables, nuts, and seeds—that your body does not fully digest. It adds bulk to your meals so you feel full sooner, supports smooth digestion, and helps prevent constipation.',
      source: { org: 'MedlinePlus', title: 'Dietary Fiber', url: 'https://medlineplus.gov/dietaryfiber.html' },
      hook: hook('Check your own food pattern in two taps.', 'Start my check'),
      reviewed: R
    },
    {
      id: 'dietary-protein',
      area: 'diet',
      kind: 'explainer',
      term: 'Dietary protein',
      headline: 'Cell repair: Dietary protein',
      share: 'Every cell in your body contains protein. You need it daily to repair cells and make new ones, from animal foods or plants like lentils, beans and soy.',
      body: 'Every cell in your body contains protein, built from chains of amino acids. You need protein in your diet every day to help your body repair cells and make new ones—and you can get it from either animal foods or plant sources like lentils, beans, soy, nuts, and dairy.',
      source: { org: 'MedlinePlus', title: 'Protein in diet', url: 'https://medlineplus.gov/ency/article/002467.htm' },
      hook: hook('Check your own food pattern in two taps.', 'Start my check'),
      reviewed: R
    },
    {
      id: 'vitd-calcium',
      area: 'diet',
      kind: 'explainer',
      term: 'Vitamin D & calcium',
      headline: 'Bone team: Vitamin D & calcium',
      share: 'Your body needs vitamin D to absorb calcium and use it to build and maintain strong bones.',
      body: 'Eating calcium-rich foods is only half the story—your body needs vitamin D to actually absorb that calcium and put it to work building and maintaining strong bones, while also supporting your immune system.',
      source: { org: 'NIH Office of Dietary Supplements', title: 'Vitamin D: Consumer Fact Sheet', url: 'https://ods.od.nih.gov/factsheets/VitaminD-Consumer/' },
      hook: hook('Build a plate that covers your basics.', 'Start my check'),
      reviewed: R
    },
    {
      id: 'potassium',
      area: 'diet',
      kind: 'explainer',
      term: 'Potassium',
      headline: 'Heart & muscles: Potassium',
      share: 'Your body uses potassium for heart and kidney function, muscle contraction and nerve signals. Fruit, vegetables, lentils and yogurt are good sources.',
      body: 'Your body uses potassium for almost everything it does—including heart and kidney function, muscle contraction, and nerve signalling. Getting enough potassium from foods like fruits, vegetables, lentils, and yogurt—while easing up on salt—helps support healthy blood pressure.',
      source: { org: 'NIH Office of Dietary Supplements', title: 'Potassium: Consumer Fact Sheet', url: 'https://ods.od.nih.gov/factsheets/Potassium-Consumer/' },
      hook: hook('Check your own food pattern in two taps.', 'Start my check'),
      reviewed: R
    }
  ];
})();
