/* Recommended checks by age group (average-risk guidance), shown as one friendly table on the Tests page.
   Every item carries `q`, a verbatim quote from its source page; tools/check_facts.py looks for it every week.
   Only the source organisations' own recommendations go here. `who`: all | women | men | smokers. */
window.SCREENINGS = (function () {
  var S = {
    acs: { org: 'American Cancer Society', title: 'Screening Guidelines by Age', url: 'https://www.cancer.org/cancer/screening/screening-recommendations-by-age.html', pageDate: 'Last revised Nov 12, 2026' },
    aha: { org: 'American Heart Association', title: 'Heart-Health Screenings', url: 'https://www.heart.org/en/health-topics/consumer-healthcare/what-is-cardiovascular-disease/heart-health-screenings', pageDate: 'Last reviewed Jan 16, 2024' },
    acsEarly: { org: 'American Cancer Society', title: 'Guidelines for the Early Detection of Cancer', url: 'https://www.cancer.org/cancer/screening/american-cancer-society-guidelines-for-the-early-detection-of-cancer.html', pageDate: 'Last revised Nov 12, 2026' }
  };
  function i(name, when, who, src, q) { return { name: name, when: when, who: who, src: src, q: q }; }
  var chol = i('Cholesterol', 'Every 4 to 6 years', 'all', 'aha', 'Every 4-6 years for normal-risk adults');
  var bp = i('Blood pressure', 'At every regular visit, and once a year when it is normal', 'all', 'aha', 'be sure to get it checked once a year');
  var sugar = i('Blood sugar', 'At least every 3 years', 'all', 'aha', 'At least every 3 years');
  var cerv = i('Cervical screening', 'Regularly, from age 25', 'women', 'acs', 'should be screened regularly starting at age 25');
  var aware = i('Breast awareness', 'Know how your breasts normally look and feel', 'women', 'acs', 'All women should know how their breasts normally look and feel.');
  var lung = i('Lung scan (low-dose CT)', 'Yearly, ages 50 to 80, if you smoke or used to', 'smokers', 'acs', 'People ages 50 to 80 should get yearly lung cancer screening');
  return {
    lead: 'The right check at the right age is one of the kindest things you can do for your future self.',
    leadFact: { text: 'The American Cancer Society says screening can often help find and treat pre-cancers and cancers early, before they have a chance to spread.', q: 'Screening can often help find and treat pre-cancers and cancers early, before they have a chance to spread.', src: 'acsEarly' },
    sources: S,
    groups: [
      { id: 'g20', label: '20s', sub: 'Lay a strong foundation', min: 20, max: 29, art: 'sprout', items: [
        i('Cholesterol', 'First check at 20, then every 4 to 6 years', 'all', 'aha', 'cholesterol screening begins at age 20'), bp, cerv, aware] },
      { id: 'g30', label: '30s', sub: 'Keep the good rhythm going', min: 30, max: 39, art: 'sapling', items: [
        chol, bp, i('Cervical screening', 'Regularly, as average risk', 'women', 'acs', 'you should be screened regularly'), aware] },
      { id: 'g40', label: '40s', sub: 'A fresh head start', min: 40, max: 49, art: 'sun', items: [
        i('Bowel (colorectal) testing', 'Start at 45', 'all', 'acs', 'should start testing at age 45'),
        i('Mammogram', 'Choose to start at 40, yearly from 45', 'women', 'acs', 'Starting at age 45, women should get mammograms every year.'),
        i('Blood sugar', 'From 45, at least every 3 years', 'all', 'aha', 'At least every 3 years'),
        i('Prostate (PSA blood test)', 'From 45 if your risk is higher, for example a close family history', 'men', 'acs', 'men at higher than average risk should begin screening for prostate cancer with the PSA blood test'),
        chol, bp] },
      { id: 'g50', label: '50 to 64', sub: 'Stay a step ahead', min: 50, max: 64, art: 'peak', items: [
        i('Bowel (colorectal) testing', 'Keep it up, or start now if you have not yet', 'all', 'acs', 'if you haven’t started yet'),
        i('Mammogram', 'Yearly at 50 to 54, then every 2 years or keep going yearly from 55', 'women', 'acs', 'Women ages 50 to 54 should get mammograms every year.'),
        lung,
        i('Prostate (PSA blood test)', 'Talk it through with your doctor', 'men', 'acs', 'screened regularly for prostate cancer with the PSA blood test'),
        cerv, sugar, chol, bp] },
      { id: 'g65', label: '65 and over', sub: 'Keep thriving', min: 65, max: 120, art: 'tree', items: [
        i('Bowel (colorectal) testing', 'Through age 75, then a chat with your doctor to 85', 'all', 'acs', 'People aged 76 to 85 should talk with their health care provider'),
        i('Mammogram', 'Every 2 years, or yearly if you prefer', 'women', 'acs', 'Women should get a mammogram every 2 years, or you can choose to get one every year.'),
        lung,
        i('Cervical screening', 'You can stop at 65 or older if you have been screened regularly', 'women', 'acs', 'You can stop screening for cervical cancer at age 65 or older'),
        i('Prostate (PSA blood test)', 'Through 69, then talk it over with your doctor', 'men', 'acs', 'through age 69'),
        sugar, chol, bp] }
    ]
  };
})();
