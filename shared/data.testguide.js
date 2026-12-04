/* "What the main kinds of tests look for": an educational guide to groups of tests. No personal data, no advice on who needs what.
   Every class carries `q`, a verbatim quote (or list of quotes) from its source page that backs the "looks for" line.
   tools/check_facts.py looks for each quote every week. */
window.TESTGUIDE = (function () {
  var S = {
    niddk: { org: 'NIH NIDDK', title: 'The A1C Test & Diabetes', url: 'https://www.niddk.nih.gov/health-information/diagnostic-tests/a1c-test' },
    lipid: { org: 'MedlinePlus', title: 'Lipid profile test', url: 'https://medlineplus.gov/ency/article/007812.htm' },
    cbc: { org: 'MedlinePlus', title: 'Complete Blood Count (CBC)', url: 'https://medlineplus.gov/lab-tests/complete-blood-count-cbc/' },
    tsh: { org: 'MedlinePlus', title: 'TSH (Thyroid-stimulating hormone) Test', url: 'https://medlineplus.gov/lab-tests/tsh-thyroid-stimulating-hormone-test/' },
    gfr: { org: 'MedlinePlus', title: 'Estimated Glomerular Filtration Rate (eGFR) and GFR Tests', url: 'https://medlineplus.gov/lab-tests/estimated-glomerular-filtration-rate-egfr-and-gfr-tests/' },
    liver: { org: 'MedlinePlus', title: 'Liver Function Tests', url: 'https://medlineplus.gov/lab-tests/liver-function-tests/' },
    vitd: { org: 'MedlinePlus', title: 'Vitamin D Test', url: 'https://medlineplus.gov/lab-tests/vitamin-d-test/' },
    ecg: { org: 'MedlinePlus', title: 'Electrocardiogram', url: 'https://medlineplus.gov/lab-tests/electrocardiogram/' },
    acs: { org: 'American Cancer Society', title: 'Guidelines for the Early Detection of Cancer', url: 'https://www.cancer.org/cancer/screening/american-cancer-society-guidelines-for-the-early-detection-of-cancer.html' }
  };
  function c(id, label, looks, tests, art, src, q) { return { id: id, label: label, looks: looks, tests: tests, art: art, src: src, q: q }; }
  return {
    title: 'What the main kinds of tests look for',
    lead: 'Lab reports and doctor plans are easier to follow when you know what each group of tests is there to uncover. Here is a plain-English guide.',
    sources: S,
    classes: [
      c('sugar', 'Blood sugar', 'The sugar in your blood. The HbA1c test reflects your average level over the past 3 months.', ['Fasting glucose', 'HbA1c'], 'drop', 'niddk', 'reflects your average blood glucose levels over the past 3 months'),
      c('fats', 'Blood fats', 'The fats in your blood, such as cholesterol. They help you and your doctor understand your risk for heart disease.', ['Total cholesterol', 'LDL and HDL', 'Triglycerides'], 'heart', 'lipid', ['measure the fats in your blood', 'understand your risk for heart disease']),
      c('count', 'Blood count', 'The number and type of cells in your blood.', ['Hemoglobin', 'White cells', 'Platelets'], 'cells', 'cbc', 'measures the number and type of cells in your blood'),
      c('thyroid', 'Thyroid', 'How well your thyroid is working.', ['TSH', 'T3 and T4'], 'wings', 'tsh', 'used to find out how well your thyroid is working'),
      c('kidney', 'Kidney', 'How well your kidneys are working.', ['Creatinine', 'eGFR', 'Urea'], 'bean', 'gfr', 'check how well your kidneys are working'),
      c('liver', 'Liver', 'Several substances made by your liver.', ['ALT', 'AST', 'Bilirubin'], 'liver', 'liver', 'measure several substances made by your liver'),
      c('vitamins', 'Vitamins', 'Your levels of key vitamins. For example, very low vitamin D can lead to bone disorders and other medical conditions.', ['Vitamin D', 'Vitamin B12'], 'sun', 'vitd', 'can lead to bone disorders and other medical conditions'),
      c('heart', 'Heart rhythm', 'The electrical signals in your heart.', ['ECG'], 'pulse', 'ecg', 'measures electrical signals in your heart'),
      c('cancer', 'Cancer screening', 'Screening can often help find and treat pre-cancers and cancers early, before they have a chance to spread.', ['Mammogram', 'Pap or HPV test', 'Bowel screening', 'PSA', 'Low-dose CT'], 'ribbon', 'acs', 'Screening can often help find and treat pre-cancers and cancers early, before they have a chance to spread')
    ]
  };
})();
