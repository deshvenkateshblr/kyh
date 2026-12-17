# KYH — Know Your Health

A free, private health self-assessment that helps you prepare for a doctor's visit.
It turns your symptoms, daily routine and diet into ranked tests, exercises and
questions to take to your doctor. It runs entirely in the browser: nothing is
sent to a server. It is not medical advice.

Live: https://vividnova.com/kyh/

## Run locally
    python3 -m http.server 8000     # then open http://localhost:8000

## Everyday commands
    python3 tools/stamp.py          # before every commit: cache-busting, meta tags, sitemap.xml
    python3 tools/flow_test.py      # end-to-end smoke test (needs Playwright + Chromium)

## Save and Open
Every page has **Open** and **Save** (home page: in the top bar). Save downloads one `.kyh` file with the person's answers and Doctor Brief notes (plain JSON, envelope `{app, fileType:'kyh-vault', version, savedAt, data:{state, briefHistory}}`); Open puts them back, on any device or after the tab was closed. One tap, no dialog, nothing nags while someone works. The code is `shared/vault.js`; the file is checked and cleaned with `sanitizeIncomingState` before use. It is the same idea as KYF's Save Data and KYT's Save.

## Housekeeping (run every month or two, from your own computer)
`python3 tools/housekeeping.py` prints and saves a short report (`tools/housekeeping_report.md`, not committed). It lists the facts to re-read by hand (the ones the weekly check cannot open on heart.org, Mayo Clinic, Cleveland Clinic and cancer.org, and any not checked for 180 days), confirms every YouTube video link on the test and exercise cards is still public and shows its title so a swapped video is easy to spot, and runs the quote check. It only reports; it never changes the site. Needs Node and Python; run it on a computer, not in the cloud, because those sites and YouTube may refuse cloud addresses.

## Visit counter (on, site code `vividnova`)
`shared/counter.js` counts anonymous page views and a few taps (Share, Save, Open, Start) through GoatCounter, which uses no cookies and stores no personal data. It sends the page name only (never anything after `#` or `?`), never answers, and stays silent for Do Not Track, Global Privacy Control, localhost and anyone who turns it off with the button in the home page's "Your data" section.
To change or switch off: the site code is `CODE` at the top of `shared/counter.js`, run `python3 tools/stamp.py`, deploy. Read the numbers at `https://<code>.goatcounter.com`. Events to look at: `share-fact/<id>` (which fact people share), `share/whatsapp|x|copy|more|system`, `came-from/fact-<id>` (arrivals from a shared fact), `home/start`, `file/save`, `file/open`. The page views give the funnel: home, profile, tests, routine, diet, summary, next steps.

## Structure
- `*.html` — one page per step (index, profile, symptoms, routine, diagnostics, diet, summary, next steps; `about.html` only forwards to the home page)
- `kyf_teaser.html` — teaser launch page (video, then forwards to the home page)
- `shared/` — styles, utilities, data files and assets
- `tools/` — build helpers and tests

## When the site address changes
1. `BASE` in `tools/stamp.py`
2. `KYH_SITE_URL` in `shared/doctorbrief.js`
3. The link in `kyf_teaser.html`
4. Re-run `python3 tools/stamp.py`
Also place `sitemap.xml` and a `robots.txt` pointing to it at the domain root.

## Licence and content
All rights reserved (see `LICENSE`). The code is public for transparency, so anyone can see what the app does with their data (nothing leaves the browser). It is not licensed for reuse. Linked videos and guideline material belong to their owners. KYH is not medical advice.
