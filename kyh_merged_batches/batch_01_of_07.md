## File: `.github\workflows\check-facts.yml`

```yml
name: Check shareable facts
on:
  schedule: [{ cron: '0 3 * * 1' }]
  workflow_dispatch:
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: python3 tools/check_facts.py

```

---

## File: `.vs\3DHealth\v18\DocumentLayout.json`

```json
{
  "Version": 1,
  "WorkspaceRootPath": "C:\\Venkatesh\\kyh\\",
  "Documents": [],
  "DocumentGroupContainers": [
    {
      "Orientation": 0,
      "VerticalTabListWidth": 256,
      "DocumentGroups": [
        {
          "DockedWidth": 200,
          "SelectedChildIndex": -1,
          "Children": [
            {
              "$type": "Bookmark",
              "Name": "ST:128:0:{116d2292-e37d-41cd-a077-ebacac4c8cc4}"
            },
            {
              "$type": "Bookmark",
              "Name": "ST:130:0:{116d2292-e37d-41cd-a077-ebacac4c8cc4}"
            },
            {
              "$type": "Bookmark",
              "Name": "ST:132:0:{75188d03-9892-4ae2-abf1-207126247ce5}"
            },
            {
              "$type": "Bookmark",
              "Name": "ST:129:0:{116d2292-e37d-41cd-a077-ebacac4c8cc4}"
            },
            {
              "$type": "Bookmark",
              "Name": "ST:0:0:{1c4feeaa-4718-4aa9-859d-94ce25d182ba}"
            },
            {
              "$type": "Bookmark",
              "Name": "ST:0:0:{aa2115a1-9712-457b-9047-dbb71ca2cdd2}"
            },
            {
              "$type": "Bookmark",
              "Name": "ST:1:0:{3a0279d4-1a5c-4f7e-97c2-ec06915e7142}"
            }
          ]
        }
      ]
    }
  ]
}
```

---

## File: `3DHealth.sln`

```sln
﻿
Microsoft Visual Studio Solution File, Format Version 12.00
# Visual Studio Version 17
VisualStudioVersion = 17.14.37216.2 d17.14
MinimumVisualStudioVersion = 10.0.40219.1
Project("{2150E333-8FDC-42A3-9474-1A3956D46DE8}") = "Solution Items", "Solution Items", "{8EC462FD-D22E-90A8-E5CE-7E832BA40C5D}"
	ProjectSection(SolutionItems) = preProject
		diagnostics.html = diagnostics.html
		diet.html = diet.html
		index.html = index.html
		profile.html = profile.html
		routine.html = routine.html
		summary.html = summary.html
	EndProjectSection
EndProject
Project("{2150E333-8FDC-42A3-9474-1A3956D46DE8}") = "shared", "shared", "{02EA681E-C7D8-13C7-8484-4AC65E1B71E8}"
	ProjectSection(SolutionItems) = preProject
		shared\data.cuisine.js = shared\data.cuisine.js
		shared\data.diagnostics.js = shared\data.diagnostics.js
		shared\data.diet.js = shared\data.diet.js
		shared\data.routine.js = shared\data.routine.js
		shared\data.videos.nbs.js = shared\data.videos.nbs.js
		shared\data.videos.sb.js = shared\data.videos.sb.js
		shared\styles.css = shared\styles.css
		shared\utils.js = shared\utils.js
	EndProjectSection
EndProject
Global
	GlobalSection(SolutionProperties) = preSolution
		HideSolutionNode = FALSE
	EndGlobalSection
	GlobalSection(NestedProjects) = preSolution
		{02EA681E-C7D8-13C7-8484-4AC65E1B71E8} = {8EC462FD-D22E-90A8-E5CE-7E832BA40C5D}
	EndGlobalSection
	GlobalSection(ExtensibilityGlobals) = postSolution
		SolutionGuid = {4E6C72F1-245D-42FA-A4DB-3016FBF488F8}
	EndGlobalSection
EndGlobal

```

---

## File: `about.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="What KYH is and is not: a private self-check that helps you prepare for a doctor&#x27;s visit. It gives no diagnosis and is not for special-care situations.">
<title>About KYH — what it is and what it is not</title>
<link rel="stylesheet" href="shared/styles.css?v=20261202-143b60e">
<style>
  .about-intro {
    text-align: center;
    max-width: 560px;
    margin: 0 auto 36px;
  }
  .about-intro h1 {
    font-family: var(--serif);
    font-weight: 400;
    font-size: clamp(28px, 4vw, 40px);
    margin: 0 0 14px;
    line-height: 1.2;
  }
  .about-intro p {
    font-size: 16.5px;
    line-height: 1.65;
    color: var(--ink-soft);
    margin: 0;
  }

  /* Two short columns */
  .about-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 22px;
    margin-bottom: 36px;
  }
  /* Stack on small screens */
  @media (max-width: 760px) {
    .about-grid { grid-template-columns: 1fr; }
  }

  .about-box {
    background: var(--panel);
    border: 0px solid var(--ink);
    padding: 0 0 28px;
    display: flex;
    flex-direction: column;
  }

  /* Caption bar: line with centered label */
  .caption-bar {
    position: relative;
    text-align: center;
    margin: 0 0 22px;
    padding: 0 20px;
  }
  .caption-bar::before {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    top: 50%;
    height: 3px;
    transform: translateY(-50%);
  }
  .about-box.is .caption-bar::before {
    background: var(--teal);
  }
  .about-box.is-not .caption-bar::before {
    background: var(--amber);
  }
  /* NEW: Styling for the clinical column */
  .about-box.is-clinical .caption-bar::before {
    background: var(--ink-soft);
  }
  
  .caption-bar span {
    position: relative;
    z-index: 1;
    display: inline-block;
    background: var(--panel);
    padding: 0 14px;
    font-family: var(--mono);
    font-size: 11.5px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  .about-box.is .caption-bar span {
    color: var(--teal);
  }
  .about-box.is-not .caption-bar span {
    color: var(--amber);
  }
  /* NEW: Styling for the clinical column */
  .about-box.is-clinical .caption-bar span {
    color: var(--ink-soft);
  }

  .about-box-body {
    padding: 0 26px;
  }
  .about-box h2 {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 26px;
    line-height: 1.25;
    margin: 0 0 16px;
    text-align: center;
  }
  .about-box p,
  .about-box li {
    font-size: 15.5px;
    line-height: 1.7;
    color: var(--ink-soft);
    margin: 0 0 14px;
  }
  .about-box ul {
    margin: 0 0 4px;
    padding-left: 20px;
  }
  .about-box li {
    margin-bottom: 10px;
  }

  .about-more { border-top: 1px solid var(--line); padding: 12px 2px; }
  .about-more summary { cursor: pointer; font-family: var(--mono); font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: var(--teal); }
  .about-more p { font-size: 14.5px; line-height: 1.65; color: var(--ink-soft); margin: 10px 0 0; }
  .about-more:last-of-type { border-bottom: 1px solid var(--line); margin-bottom: 26px; }

  .about-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
</style>
<!-- share:start -->
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="https://vividnova.com/kyh/about.html">
<link rel="icon" href="shared/assets/kyh_logo_final.png?v=20261202-143b60e">
<meta name="theme-color" content="#1f7a6d">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_IN">
<meta property="og:site_name" content="KYH — Know Your Health">
<meta property="og:title" content="About KYH — what it is and what it is not">
<meta property="og:description" content="What KYH is and is not: a private self-check that helps you prepare for a doctor&#x27;s visit. It gives no diagnosis and is not for special-care situations.">
<meta property="og:url" content="https://vividnova.com/kyh/about.html">
<meta property="og:image" content="https://vividnova.com/kyh/shared/assets/og-image.png?v=20261202-143b60e">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="KYH — Know Your Health">
<meta name="twitter:card" content="summary_large_image">
<!-- share:end -->
</head>
<body>

<header class="masthead" id="app-header"></header>

<main style="max-width:820px;">
  <h1 class="sr-only">About KYH — what it is and what it is not</h1>
  <section style="padding-top:8px;">

    <div class="about-intro">
      <h2 style="font-family:var(--serif);font-weight:400;font-size:clamp(26px,4vw,36px);margin:0 0 12px;line-height:1.2;">A private way to prepare for your doctor</h2>
      <p>KYH turns your symptoms, routine and diet into questions worth asking. Your answers stay in your browser.</p>
    </div>

    <div class="about-grid">
      <div class="about-box is">
        <div class="caption-bar"><span>What it is</span></div>
        <div class="about-box-body">
          <p>A preparation tool across <strong>Diagnostics</strong>, <strong>Daily Routine</strong> and <strong>Diet</strong>, built to work alongside a qualified healthcare professional.</p>
        </div>
      </div>

      <div class="about-box is-not">
        <div class="caption-bar"><span>What it is not</span></div>
        <div class="about-box-body">
          <p>Not medical advice or a diagnosis. Treat every result as a list of questions for your doctor.</p>
          <p style="margin-bottom:0;">Not for pregnancy, recent surgery or hospitalization, food allergies, or new or worsening symptoms such as chest pain, fainting, blood in the stool or an unexplained lump. If any apply, please see your care team first.</p>
        </div>
      </div>
    </div>

    <details class="about-more">
      <summary>Privacy</summary>
      <p>Your answers never leave your browser and nothing about you is stored on a server. Only the learning videos come from YouTube, so YouTube can see which videos are shown.</p>
    </details>
    <details class="about-more">
      <summary>Where the medical logic comes from</summary>
      <p>The logic is checked against the <strong>NIH</strong> Office of Dietary Supplements for verified deficiency symptoms, <strong>The Merck Manual</strong> and <strong>Linus Pauling Institute</strong> for nutritional research, <strong>ACSM &amp; APTA</strong> for movement guidelines, and <strong>Mayo Clinic</strong> for foundational lifestyle protocols.</p>
    </details>

    <div class="about-actions">
      <a href="index.html" class="btn secondary">← Back</a>
      <a href="profile.html" class="btn" id="btn-continue">Continue to Profile →</a>
    </div>

  </section>
</main>

<footer id="app-footer"></footer>

<script src="shared/utils.js?v=20261202-143b60e"></script>
<script src="shared/vault.js?v=20261202-143b60e"></script>
<script>
document.addEventListener('DOMContentLoaded', () => {
  renderHeader('fine', 'About KYH');
  renderFooter();
});
</script>
<script src="shared/statusbar.js?v=20261202-143b60e"></script>
</body>
</html>

```

---

## File: `batch_uploader.py`

```py
#!/usr/bin/env python3
"""
Prepare code files from a directory in batches of up to 10 files.

Usage:
  python3 batch_uploader.py /path/to/repo --out ./kyh_batches --mode stage
  python3 batch_uploader.py /path/to/repo --out ./kyh_batches --mode merge
"""

from __future__ import annotations

import argparse
import json
import shutil
from pathlib import Path

BATCH_SIZE = 10
DEFAULT_EXTS = {
    ".html", ".css", ".js", ".mjs", ".json", ".py", ".md", ".txt",
    ".yml", ".yaml", ".toml", ".sh", ".svg", ".xml", ".csv", ".sln"
}
SKIP_DIRS = {
    ".git", "node_modules", "__pycache__", ".venv", "venv", "dist", "build"
}


def collect_files(root: Path, exts: set[str], max_bytes: int) -> list[Path]:
    files: list[Path] = []
    for path in sorted(root.rglob("*")):
        if not path.is_file():
            continue
        if any(part in SKIP_DIRS for part in path.parts):
            continue
        if exts and path.suffix.lower() not in exts:
            continue
        try:
            size = path.stat().st_size
        except OSError:
            continue
        if size > max_bytes:
            print(f"Skipping oversized file ({size} bytes): {path}")
            continue
        files.append(path)
    return files


def stage_batches(root: Path, files: list[Path], out_dir: Path) -> list[dict]:
    """Copy up to 10 files per numbered folder so you can select all files in a batch."""
    manifest = []
    for idx in range(0, len(files), BATCH_SIZE):
        batch_num = idx // BATCH_SIZE + 1
        chunk = files[idx : idx + BATCH_SIZE]
        batch_dir = out_dir / f"batch_{batch_num:02d}"
        batch_dir.mkdir(parents=True, exist_ok=True)

        entries = []
        for f in chunk:
            rel = f.relative_to(root)
            # Flatten path safely while preserving directory context
            safe_name = "__".join(rel.parts)
            dest = batch_dir / safe_name
            shutil.copy2(f, dest)
            entries.append({"source": str(rel), "staged_as": safe_name, "bytes": f.stat().st_size})

        manifest.append({"batch": batch_num, "count": len(entries), "files": entries})
    return manifest


def merge_batches(root: Path, files: list[Path], out_dir: Path) -> list[dict]:
    """Combine up to 10 source files per batch into a single .md file (1 upload per batch)."""
    out_dir.mkdir(parents=True, exist_ok=True)
    manifest = []
    for idx in range(0, len(files), BATCH_SIZE):
        batch_num = idx // BATCH_SIZE + 1
        chunk = files[idx : idx + BATCH_SIZE]
        merged_path = out_dir / f"batch_{batch_num:02d}_of_{(len(files) + BATCH_SIZE - 1) // BATCH_SIZE:02d}.md"

        parts: list[str] = []
        entries = []
        for f in chunk:
            rel = f.relative_to(root)
            entries.append({"source": str(rel), "bytes": f.stat().st_size})
            content = f.read_text(encoding="utf-8", errors="replace")
            lang = f.suffix.lstrip(".").lower()
            parts.append(f"## File: `{rel}`\n\n```{lang}\n{content}\n```\n")

        merged_path.write_text("\n---\n\n".join(parts), encoding="utf-8")
        manifest.append({
            "batch": batch_num,
            "count": len(entries),
            "merged_file": merged_path.name,
            "files": entries,
        })
    return manifest


def main() -> None:
    parser = argparse.ArgumentParser(description="Group directory files into 10-file batches.")
    parser.add_argument("directory", type=Path, help="Source directory to scan")
    parser.add_argument("--out", type=Path, default=Path("./upload_batches"), help="Output directory")
    parser.add_argument(
        "--mode",
        choices=["stage", "merge"],
        default="stage",
        help="'stage' creates folders of up to 10 individual files; 'merge' combines 10 files per .md",
    )
    parser.add_argument(
        "--max-kb",
        type=int,
        default=500,
        help="Skip individual files larger than this size in KB (default: 500)",
    )
    parser.add_argument(
        "--ext",
        nargs="*",
        default=None,
        help="Optional list of extensions to include, e.g. --ext .html .js .css",
    )
    args = parser.parse_args()

    root = args.directory.resolve()
    if not root.is_dir():
        raise SystemExit(f"Directory not found: {root}")

    exts = {e.lower() if e.startswith(".") else f".{e.lower()}" for e in args.ext} if args.ext else DEFAULT_EXTS
    files = collect_files(root, exts, args.max_kb * 1024)

    if not files:
        raise SystemExit("No matching files found.")

    args.out.mkdir(parents=True, exist_ok=True)
    if args.mode == "stage":
        manifest = stage_batches(root, files, args.out)
    else:
        manifest = merge_batches(root, files, args.out)

    manifest_path = args.out / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    print(f"Found {len(files)} files across {len(manifest)} batch(es) in '{args.out}'.")
    for b in manifest:
        print(f"  Batch {b['batch']:02d}: {b['count']} file(s)")
    print(f"Wrote manifest to {manifest_path}")


if __name__ == "__main__":
    main()
```

---

## File: `diagnostics.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="See the lab tests most relevant to your age, sex and symptoms, note when you last had each one, and take the list to your doctor.">
<title>Tests matched to you — KYH</title>
<link rel="stylesheet" href="shared/styles.css?v=20261202-143b60e">
<style>
.refine-panel .refine-step { border-top:1px solid var(--line); padding:16px 0 4px; margin-top:16px; }
.refine-panel .refine-step:first-child { border-top:0; margin-top:0; padding-top:0; }
.refine-panel .refine-step-h { font-size:15px; margin-bottom:4px; }
.refine-panel .refine-nav { display:flex; align-items:center; justify-content:space-between; gap:12px; border-top:1px solid var(--line); margin-top:16px; padding-top:14px; }
.refine-panel .refine-back { background:none; border:0; padding:6px 2px; cursor:pointer; font:inherit; font-size:13px; color:var(--muted); text-decoration:underline; }
.refine-panel .refine-step { border-top:0 !important; margin-top:0 !important; padding-top:0 !important; }
.refine-panel .refine-why { font-size:13.5px; line-height:1.55; color:var(--muted); margin:2px 0 10px; }
</style>
<!-- share:start -->
<meta name="robots" content="noindex, follow">
<link rel="icon" href="shared/assets/kyh_logo_final.png?v=20261202-143b60e">
<meta name="theme-color" content="#1f7a6d">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_IN">
<meta property="og:site_name" content="KYH — Know Your Health">
<meta property="og:title" content="Tests matched to you — KYH">
<meta property="og:description" content="See the lab tests most relevant to your age, sex and symptoms, note when you last had each one, and take the list to your doctor.">
<meta property="og:url" content="https://vividnova.com/kyh/diagnostics.html">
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
<script src="shared/utils.js?v=20261202-143b60e"></script>
<script src="shared/data.symptoms.js?v=20261202-143b60e"></script>
<script src="shared/vault.js?v=20261202-143b60e"></script>
<script>
const state = loadState();
renderHeader('diagnostics', 'KYH-Diagnostics');
renderFooter();

const profile = state.profile;
const main = document.getElementById('main-content');


const RECENCY_OPTIONS = ['Within 6 months','6\u201312 months ago','1\u20132 years ago','2+ years ago'];
const RESULT_OPTIONS = ['Within range','Flagged \u2014 needs attention','Not sure'];

/* ---- symptom -> tests index, derived from DIAG itself
   (single source of truth: each test record owns its own `symptoms` array) ---- */
const SYMPTOM_TO_TESTS = {};
DIAG.forEach(d=>{
  (d.symptoms||[]).forEach(s=>{
    (SYMPTOM_TO_TESTS[s] = SYMPTOM_TO_TESTS[s] || []).push(d.test);
  });
});

/* ---- priority risk-group tests ----
   Some low-risk baseline tests deserve to jump ahead of the generic
   baseline panel for specific, well-established demographic/lifestyle
   risk groups -- even before any symptom is reported. Kept as explicit,
   named rules rather than a scoring formula so it's easy to see exactly
   which cohort earns which test, and easy to extend later. Order in the
   returned list is the order they get pinned in. */
function getPriorityRiskTests(profile){
  const out = [];
  const age = profile.age || 0;
  const syms = profile.symptoms || [];
  // Core cardiometabolic checks (NEEDS PHYSICIAN REVIEW): standard first-line
  // work-up for a known cardiovascular/metabolic condition, or from age 40.
  const knownCardio = ['High Blood Pressure', 'Hypertension', 'High Cholesterol'].some(x => syms.includes(x));
  const knownMetabolic = ['Diabetes', 'Type 2 Diabetes', 'Pre-diabetes', 'Prediabetes'].some(x => syms.includes(x));
  if (knownCardio || knownMetabolic || age >= 40) {
    out.push({test: 'Lipid Profile', reason: knownCardio || knownMetabolic ? 'Known condition' : 'Age 40+'});
    out.push({test: 'HbA1c', reason: knownMetabolic ? 'Known condition' : knownCardio ? 'Blood-pressure work-up' : 'Age 40+'});
  }
  if (knownCardio) {
    out.push({test: 'ECG', reason: 'Blood-pressure work-up'});
  }
  const menopausal = profile.reproStatus === 'Perimenopausal' || profile.reproStatus === 'Post-menopausal';
  const highDeficiencyRiskDiet = ['Vegan', 'Vegetarian', 'Jain'].includes(profile.dietType);

  // Bone health: estrogen decline (peri/post-menopausal) or general age 50+
  // both meaningfully accelerate bone loss -- Vitamin D and Calcium matter
  // more here than as a generic baseline line item.
  if (menopausal) {
    out.push({test: 'Vitamin D', reason: profile.reproStatus});
    out.push({test: 'Calcium Test', reason: profile.reproStatus});
  } else if (age >= 50) {
    out.push({test: 'Vitamin D', reason: 'Age 50+'});
    out.push({test: 'Calcium Test', reason: 'Age 50+'});
  }

  // B12: absorption declines with age (reduced stomach acid) independent
  // of diet, OR low dietary intake on a vegan/vegetarian/Jain diet.
  if (age >= 60) {
    out.push({test: 'Vitamin B12', reason: 'Age 60+'});
  } else if (highDeficiencyRiskDiet) {
    out.push({test: 'Vitamin B12', reason: `${profile.dietType} diet`});
  }

  // Iron: primarily a dietary-intake risk group.
  if (highDeficiencyRiskDiet) {
    out.push({test: 'Iron Studies', reason: `${profile.dietType} diet`});
  }

  // Age- and sex-based cancer screening (not metabolic risk).
  // Pinned so they are not crowded out of the top 10 by generic labs.
  if (profile.sex === 'Female' && age >= 21) {
    out.push({test: 'Pap Smear', reason: 'Cervical screening from age 21'});
  }
  if (profile.sex === 'Female' && age >= 40) {
    out.push({test: 'Mammography', reason: 'Breast screening from age 40'});
  }
  if (profile.sex === 'Male' && age >= 50) {
    out.push({test: 'PSA', reason: 'Prostate screening discussion from age 50'});
  }
  if (age >= 45) {
    out.push({test: 'FIT Test', reason: 'Colorectal screening from age 45'});
  }

  return out;
}

/* ---- baseline (category-driven) selection, used to fill any slots symptoms/priority don't cover ---- */
/* Specialist endocrine tests: not useful as a no-symptom baseline fill. (NEEDS PHYSICIAN REVIEW) */
const BASELINE_LAST = ['Cortisol', 'DHEA-S'];
/* Baseline fill (no symptom or risk reason) may only use general health-check tests.
   Condition-specific work-ups (hormone panels, sleep study, lung function, specialist
   imaging, STI screens that depend on personal history) never appear without a reason.
   Age/sex limits still come from each test's own record. (NEEDS PHYSICIAN REVIEW) */
const BASELINE_SCREENING = new Set([
  'Basic Metabolic Panel','CBC','Urinalysis','Vitamin D','Vitamin B12','Thyroid Function Test',
  'Lipid Profile','Fasting Glucose','HbA1c','Liver Function Tests','Kidney Function Tests',
  'Blood Pressure Monitoring','ECG','Pap Smear','HPV Test','Mammography','Bone Density (DEXA)',
  'PSA','Colonoscopy','FIT Test','Eye Exam','Hearing Test','Cognitive Screening',
  'Skin Cancer Screening','Dental Exam','Hepatitis B Surface Antigen','Hepatitis C Antibody'
]);
function selectBaseline(matches, cats, limit, exclude){
  const groups = {};
  matches.forEach(d=>{
    if(exclude.has(d.test) || !BASELINE_SCREENING.has(d.test)) return;
    const tokens = d.profile.split(';').map(s=>s.trim());
    const g = GROUP_ORDER.find(o=>tokens.includes(o) && cats.includes(o)) || 'Low Risk';
    (groups[g]=groups[g]||[]).push(d);
  });

  Object.keys(groups).forEach(g =>
    groups[g].sort((a, b) =>
      (BASELINE_LAST.includes(a.test) - BASELINE_LAST.includes(b.test)) ||
      (a.clinical_tier || 3) - (b.clinical_tier || 3) ||
      a.test.localeCompare(b.test)
    )
  );

  const present = GROUP_ORDER.filter(g=>groups[g] && groups[g].length);
  const out = [];
  let idx = 0;
  while(out.length<limit && present.some(g=>groups[g].length)){
    const g = present[idx % present.length];
    if(groups[g].length){
      const d = groups[g].shift();
      out.push(Object.assign({group:g, viaSymptoms:[], bySymptom:false}, d));
    }
    idx++;
  }
  return out;
}

/* ---- symptom-driven selection, ranked highest priority ---- */
function selectFromSymptoms(matches, cats, selectedSymptomsArr){
  const byName = {};
  matches.forEach(d=>{ byName[d.test] = d; });
  const out = [];
  const seen = new Set();
  selectedSymptomsArr.forEach(sym=>{
    (SYMPTOM_TO_TESTS[sym]||[]).forEach(testName=>{
      const d = byName[testName];
      if(!d) return; // not appropriate for this gender/age/profile — skip
      if(seen.has(testName)){
        const existing = out.find(t=>t.test===testName);
        if(existing && !existing.viaSymptoms.includes(sym)) existing.viaSymptoms.push(sym);
        return;
      }
      seen.add(testName);
      const tokens = d.profile.split(';').map(s=>s.trim());
      const g = GROUP_ORDER.find(o=>tokens.includes(o) && cats.includes(o)) || tokens[0] || 'Low Risk';
      out.push(Object.assign({group:g, viaSymptoms:[sym], bySymptom:true}, d));
    });
  });
  return out;
}

/* Overlap families: tests that largely measure the same thing. Only the
   best-ranked member of a family is shown, so the top 10 isn't spent three
   times on the same organ. (NEEDS PHYSICIAN REVIEW) */
const OVERLAP_FAMILIES = [
  ['Kidney Function Tests', 'Creatinine', 'Basic Metabolic Panel', 'Electrolyte Panel']
];
/* Screening / specialist tests that should not outrank first-line tests when
   the ONLY link is a non-specific symptom such as fatigue. (NEEDS PHYSICIAN REVIEW) */
const NONSPECIFIC_SYMPTOMS = ['Fatigue', 'Low Energy'];
const SECOND_LINE_FOR_VAGUE = ['Hepatitis B Surface Antigen', 'Hepatitis C Antibody', 'Tuberculosis Test',
  'Bone Marrow Biopsy', 'C-Peptide', 'Insulin', 'OGTT', 'BNP', 'Echocardiogram', 'Iodine'];
const MAX_RESERVED = 4;   // slots held for risk-group / condition tests
const MIN_SYMPTOM_SLOTS = 6;

function dedupeFamilies(list){
  const seenFam = new Set();
  return list.filter(t => {
    const fi = OVERLAP_FAMILIES.findIndex(f => f.includes(t.test));
    if (fi < 0) return true;
    if (seenFam.has(fi)) return false;
    seenFam.add(fi);
    return true;
  });
}
function vagueOnly(t){
  return SECOND_LINE_FOR_VAGUE.includes(t.test) &&
    (t.viaSymptoms || []).length > 0 &&
    t.viaSymptoms.every(s => NONSPECIFIC_SYMPTOMS.includes(s));
}
function rankCmp(a, b){
  return (vagueOnly(a) - vagueOnly(b)) ||
    (a.clinical_tier || 3) - (b.clinical_tier || 3) ||
    b.viaSymptoms.length - a.viaSymptoms.length ||
    a.test.localeCompare(b.test);
}

function buildRecommendations(matches, cats, selectedSymptomsArr, profile){
  const byName = {};
  matches.forEach(d => { byName[d.test] = d; });

  // 1. Risk-group / known-condition tests (reserved slots, capped).
  const reserved = [];
  const usedNames = new Set();
  getPriorityRiskTests(profile).forEach(({test, reason}) => {
    if (reserved.length >= MAX_RESERVED || usedNames.has(test)) return;
    const d = byName[test];
    if (!d) return; // not eligible for this profile's age/gender/category
    usedNames.add(test);
    const tokens = d.profile.split(';').map(s => s.trim());
    const g = GROUP_ORDER.find(o => tokens.includes(o) && cats.includes(o)) || 'Low Risk';
    reserved.push(Object.assign({group: g, viaSymptoms: [], bySymptom: false, viaRiskGroup: true, riskGroupReason: reason}, d));
  });

  // 2. Symptom-matched tests: first-line first, then by how many of the
  //    person's symptoms they explain; overlapping tests collapsed.
  const priorityByTest = {};
  getPriorityRiskTests(profile).forEach(({test, reason}) => {
    if (!(test in priorityByTest)) priorityByTest[test] = reason;
  });
  const symptomAll = selectFromSymptoms(matches, cats, selectedSymptomsArr)
    .filter(t => !usedNames.has(t.test));
  // A reserved test that is also symptom-matched keeps its symptom links.
  selectFromSymptoms(matches, cats, selectedSymptomsArr).forEach(t => {
    const r = reserved.find(x => x.test === t.test);
    if (r) { r.viaSymptoms = t.viaSymptoms; r.bySymptom = true; }
  });
  const room = 10 - reserved.length;
  const symptomTests = dedupeFamilies(symptomAll.sort(rankCmp).filter(t => {
    // drop family members already covered by a reserved test
    const f = OVERLAP_FAMILIES.find(f => f.includes(t.test));
    return !(f && reserved.some(r => f.includes(r.test)));
  })).slice(0, Math.max(room, MIN_SYMPTOM_SLOTS));
  symptomTests.forEach(t => {
    if (priorityByTest[t.test]) { t.viaRiskGroup = true; t.riskGroupReason = priorityByTest[t.test]; }
  });

  // 3. Merge, order by tier then symptom relevance, cap at 10.
  let combined = reserved.concat(symptomTests);
  combined.sort((a, b) => (a.clinical_tier || 3) - (b.clinical_tier || 3) ||
    b.viaSymptoms.length - a.viaSymptoms.length || a.test.localeCompare(b.test));
  combined = combined.slice(0, 10);
  combined.forEach(t => usedNames.add(t.test));
  symptomTests.forEach(t => usedNames.add(t.test));

  // 4. Baseline fill for whatever's left.
  if (combined.length < 10) {
    selectBaseline(matches, cats, 10 - combined.length, usedNames).forEach(t => combined.push(t));
  }
  return combined;
}


/* ---- Exclusion Filter ---- */
function isExcluded(d, userTraits) {
  if (!d.exclusions || !d.exclusions.length) return false;
  return d.exclusions.some(ext => userTraits.includes(ext));
}

let currentTop = [];
let testPage = 0;
const TESTS_PER_PAGE = 2;

const SKIP_REASONS = ['Not relevant to me', 'Too much hassle', 'Already covered by other tests', 'I will ask my doctor first', 'Other reason'];
// decision: keep (will ask about it) | done (already had it) | later (in the Review list) | skip (not for me)
function readAnswers() {
  const answers = {};
  document.querySelectorAll('.test-card').forEach((card, i) => {
    const picked = card.querySelector('input[type=radio]:checked');
    if (!picked) return;
    const v = picked.value, yes = v === 'yes';
    const recency      = card.querySelector(`#recency-${i}`).value;
    const resultStatus = card.querySelector(`#result-status-${i}`).value;
    const resultNote   = card.querySelector(`#result-note-${i}`).value.trim();
    answers[card.dataset.test] = {
      decision: yes ? 'done' : (v === 'no' ? 'keep' : v),
      done: yes,
      recency:      yes ? (recency      || null) : null,
      resultStatus: yes ? (resultStatus || null) : null,
      resultNote:   yes ? (resultNote   || null) : null,
      skipReason:   v === 'skip' ? (card.querySelector(`#skip-reason-${i}`).value || null) : null
    };
  });
  return answers;
}

function renderResultsStage(){
  const symptoms = profile.symptoms || [];
  const {cats} = activeCategories(profile);

  // Build the user's traits array for the exclusion check
  const userExclusionTraits = [
    profile.reproStatus,
    profile.alcohol ? `Alcohol: ${profile.alcohol}` : null,
    profile.smoking ? `Smoking: ${profile.smoking}` : null
  ].filter(Boolean);

  // Filter DIAG using gender, age, profile, and our new exclusion check
  const matches = DIAG.filter(d =>
    genderMatch(d.gender, profile.sex) &&
    ageRelevancyMatch(d.age, profile.age) &&
    profileMatch(d.profile, cats) &&
    !isExcluded(d, userExclusionTraits)
  );

  const top10 = buildRecommendations(matches, cats, symptoms, profile);
  currentTop = top10.map(d => d.test);
  const prevAnswers = (state.diagnostics && state.diagnostics.answers) || {};

  let cardsHtml = '';
  top10.forEach((d, i)=>{
    const prev = prevAnswers[d.test] || {};
    const dec = prev.decision || (prev.done === true ? 'done' : (prev.done === false ? 'keep' : ''));
    const doneYes = dec === 'done';
    const doneNo = dec === 'keep';
    const isLater = dec === 'later', isSkip = dec === 'skip';
    const skipOpts = SKIP_REASONS.map(r=>`<option value="${r}" ${prev.skipReason===r?'selected':''}>${r}</option>`).join('');
    const recencyOpts = RECENCY_OPTIONS.map(r=>`<option value="${r}" ${prev.recency===r?'selected':''}>${r}</option>`).join('');
    const resultOpts = RESULT_OPTIONS.map(r=>`<option value="${r}" ${prev.resultStatus===r?'selected':''}>${r}</option>`).join('');
    const matchReasons = [].concat(
      d.bySymptom ? d.viaSymptoms : [],
      d.viaRiskGroup ? [d.riskGroupReason] : []
    );
    const originTag = matchReasons.length
      ? `<span class="tag ok">${esc(d.bySymptom ? 'For: ' : '')}${esc(matchReasons.join(', '))}</span>`
      : `<span class="tag">${esc(d.group)}</span>`;

    // ADDED: UI chips for Sample Type and Prep
    const sampleChip = d.sample_type ? `<span class="tag" style="background:var(--paper);border:none;">${esc(d.sample_type)}</span>` : '';
    const prepChip = d.prep && d.prep !== "None" ? `<span class="tag" style="background:var(--paper);border:none;">Prep: ${esc(d.prep)}</span>` : '';

    // ADDED: The Info Tooltip icon and content
    const tooltipId = `tooltip-content-${i}`;
    const infoIcon = d.extended_info ? `
      <div class="info-tooltip-wrap" tabindex="0" role="tooltip" aria-label="More info about ${esc(d.test)}" aria-describedby="${tooltipId}">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
          <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
        <div class="info-tooltip-content" id="${tooltipId}">${esc(d.extended_info)}</div>
      </div>
    ` : '';

    cardsHtml += `
    <div class="test-card" data-test="${esc(d.test)}">
      <div class="head">
        <div>
          <div class="name" style="display:flex; align-items:center;">
            ${i+1}. ${esc(d.test)}
            ${infoIcon}
          </div>
          <div class="test-desc">${esc(d.note)}.</div>
          <div style="display:flex; gap:6px; margin-top:6px;">
            ${sampleChip} ${prepChip}
          </div>
        </div>
        ${originTag}
      </div>
      <div class="answers">
        <span class="intake-label" style="margin:0;">What would you like to do?</span>
        <div class="radio-pair decide-row">
          <input type="radio" name="done-${i}" id="done-${i}-no" value="no" ${doneNo?'checked':''}>
          <label for="done-${i}-no">Keep it</label>
          <input type="radio" name="done-${i}" id="done-${i}-yes" value="yes" ${doneYes?'checked':''}>
          <label for="done-${i}-yes">Already done</label>
          <input type="radio" name="done-${i}" id="done-${i}-later" value="later" ${isLater?'checked':''}>
          <label for="done-${i}-later">Decide later</label>
          <input type="radio" name="done-${i}" id="done-${i}-skip" value="skip" ${isSkip?'checked':''}>
          <label for="done-${i}-skip">Not for me</label>
        </div>
        <select class="recency-select" id="recency-${i}" aria-label="When did you last have ${esc(d.test)}?" ${doneYes?'':'disabled'}>
          <option value="">When was it done?</option>
          ${recencyOpts}
        </select>
      </div>
      <div class="result-row" id="result-row-${i}" style="${doneYes?'':'display:none;'}">
        <select class="recency-select" id="result-status-${i}" aria-label="Result status for ${esc(d.test)} (optional)">
          <option value="">Result status (optional)</option>
          ${resultOpts}
        </select>
        <input type="text" class="result-note-input" id="result-note-${i}" aria-label="Notes on your ${esc(d.test)} result" placeholder="Result, e.g. value and unit" value="${esc(prev.resultNote||'')}">
      </div>
      <div class="decide-extra" id="skip-row-${i}" style="${isSkip?'':'display:none;'}">
        <select class="recency-select" id="skip-reason-${i}" aria-label="Why is ${esc(d.test)} not for you? (optional)">
          <option value="">Why? (optional)</option>
          ${skipOpts}
        </select>
        <span class="decide-note">Set aside. It won\u2019t be listed as a test to ask about.</span>
      </div>
      <div class="decide-extra decide-note" id="later-row-${i}" style="${isLater?'':'display:none;'}">Parked. It stays in your saved file for a later visit, and nothing is needed now.</div>
    </div>`;
  });


  // Only take credit for symptoms that actually landed a test in this list —
  // a symptom can fail to match if every test for it is gated by age/risk
  // category the user doesn't fall into. Say so honestly instead of implying
  // every listed symptom shaped the results below.
  const matchedSymptomSet = new Set();
  top10.forEach(d => (d.viaSymptoms || []).forEach(s => matchedSymptomSet.add(s)));
  const matchedSymptomsList = symptoms.filter(s => matchedSymptomSet.has(s));
  const unmatchedSymptomsList = symptoms.filter(s => !matchedSymptomSet.has(s));

  let symptomLine;
  if (!symptoms.length) {
    symptomLine = `Your starter list, based on your age and sex. Take it to your doctor as it is, or sharpen it below.`;
  } else {
    symptomLine = `Chosen for your age, sex and profile, and the symptoms you added.`
      + (unmatchedSymptomsList.length ? ` <span style="color:var(--muted);">No dedicated test for ${unmatchedSymptomsList.map(esc).join(', ')}; the general screening covers ${unmatchedSymptomsList.length > 1 ? 'them' : 'it'}.</span>` : '');
  }

  document.getElementById('res-head').innerHTML = `
  <div class="section-head">
    <h2>${top10.length < 10 ? "Your matched tests" : "Your top 10 tests"}</h2>
  </div>
  <p class="lede">${symptomLine}</p>`;
  document.getElementById('res-list').innerHTML = `
  <div class="tp-bar">
    <div id="tp-pills" class="tp-pills" aria-label="Jump to a test"></div>
    <div class="tp-meta"><span id="tp-range"></span><span id="answer-counter"></span></div>
  </div>
  <div id="cards">${cardsHtml}</div>
  <div id="review-bucket" class="note-block" style="display:none;"></div>
  <div class="page-footer-nav">
    <a href="profile.html" class="btn secondary" id="tp-back">&larr; Back</a>
    <button type="button" class="btn secondary" id="tp-prev" style="display:none;">&larr; Previous 2</button>
    <button type="button" class="btn" id="tp-next">Next 2 &rarr;</button>
    <button class="btn" id="continue-btn" style="display:none;">Continue to Routine &rarr;</button>
  </div>
  <p class="tp-skip"><a href="#" id="tp-skip">Skip the rest and go to Routine &rarr;</a></p>
  `;

  document.querySelectorAll('.test-card').forEach((card, i)=>{
    const sel = card.querySelector(`#recency-${i}`);
    const resultRow = card.querySelector(`#result-row-${i}`);
    function sync() {
      const v = (card.querySelector('input[type=radio]:checked') || {}).value;
      const yes = v === 'yes';
      sel.disabled = !yes;
      sel.style.display = yes ? '' : 'none';
      resultRow.style.display = yes ? '' : 'none';
      if (!yes) {
        sel.value = '';
        card.querySelector(`#result-status-${i}`).value = '';
        card.querySelector(`#result-note-${i}`).value = '';
      }
      card.querySelector(`#skip-row-${i}`).style.display = v === 'skip' ? '' : 'none';
      card.querySelector(`#later-row-${i}`).style.display = v === 'later' ? '' : 'none';
      if (v !== 'skip') card.querySelector(`#skip-reason-${i}`).value = '';
    }
    card.addEventListener('change', e => { if (e.target.type === 'radio') sync(); });
    sync();
  });


  // Soft gate: live answer counter + two-click confirm
  let confirmPending = false;
  function isDecided(card) {
    return !!card.querySelector('input[type=radio]:checked');
  }
  function countAnswered() {
    return [...document.querySelectorAll('.test-card')].filter(isDecided).length;
  }
  function updateCounter() {
    const n = countAnswered(), total = document.querySelectorAll('.test-card').length;
    const el = document.getElementById('answer-counter');
    const btn = document.getElementById('continue-btn');
    if (!el) return;
    el.textContent = n === total ? '' : `${n} of ${total} answered`;
    el.style.color = 'var(--muted)';
    el.style.fontWeight = '';
    el.style.fontSize = '12px';
    confirmPending = false;
    btn.textContent = 'Continue to Routine \u2192';
    document.querySelectorAll('.test-card.card-needs-answer').forEach(c => c.classList.remove('card-needs-answer'));
    const banner = document.getElementById('soft-gate-banner');
    if (banner) banner.style.display = 'none';
  }
  document.getElementById('cards').addEventListener('change', e => {
    if (e.target.type === 'radio') updateCounter();
  });
  updateCounter();

  // ---- two tests at a time (all cards stay in the page so answers, counts and saving work as before) ----
  const cardEls = [...document.querySelectorAll('.test-card')];
  const pageTotal = Math.max(1, Math.ceil(cardEls.length / TESTS_PER_PAGE));
  function showTestPage(n, jump) {
    testPage = Math.max(0, Math.min(pageTotal - 1, n));
    cardEls.forEach((c, i) => { c.style.display = Math.floor(i / TESTS_PER_PAGE) === testPage ? '' : 'none'; });
    const from = testPage * TESTS_PER_PAGE + 1, to = Math.min(cardEls.length, from + TESTS_PER_PAGE - 1);
    document.getElementById('tp-range').textContent = `Tests ${from}${to > from ? '\u2013' + to : ''} of ${cardEls.length}`;
    const last = testPage === pageTotal - 1;
    document.getElementById('tp-back').style.display = testPage === 0 ? '' : 'none';
    document.getElementById('tp-prev').style.display = testPage === 0 ? 'none' : '';
    document.getElementById('tp-next').style.display = last ? 'none' : '';
    document.getElementById('continue-btn').style.display = last ? '' : 'none';
    document.getElementById('tp-skip').parentElement.style.display = last ? 'none' : '';
    paintPills();
    if (jump) document.getElementById('tp-range').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function decisionOf(c) { const r = c.querySelector('input[type=radio]:checked'); return r ? r.value : ''; }
  function paintPills() {
    document.getElementById('tp-pills').innerHTML = cardEls.map((c, i) => {
      const v = decisionOf(c);
      const cls = v === 'later' ? ' later' : (v === 'skip' ? ' skip' : (v ? ' done' : ''));
      const cur = Math.floor(i / TESTS_PER_PAGE) === testPage;
      const word = { yes: 'already done', no: 'kept', later: 'parked for a later visit', skip: 'set aside' }[v] || '';
      return `<button type="button" class="tp-pill${cls}${cur ? ' cur' : ''}" data-i="${i}" aria-label="Test ${i + 1}: ${esc(cardEls[i].dataset.test)}${word ? ', ' + word : ''}">${i + 1}</button>`;
    }).join('');
    paintReview();
  }
  // Parked tests ("Decide later") are only mentioned in one line; they wait in the saved file for another visit
  function paintReview() {
    const parked = cardEls.filter(c => decisionOf(c) === 'later').map(c => c.dataset.test);
    const box = document.getElementById('review-bucket');
    box.style.display = parked.length && testPage === pageTotal - 1 ? '' : 'none';
    box.innerHTML = parked.length
      ? `<span class="k">Parked for a later visit</span><p class="refine-why" style="margin:6px 0 0;">${parked.map(esc).join(', ')}. ${parked.length > 1 ? 'They stay' : 'It stays'} in your saved file, so you can decide next time. ${parked.length > 1 ? 'They are' : 'It is'} still counted as something to ask your doctor about.</p>`
      : '';
  }
  document.getElementById('tp-pills').addEventListener('click', e => {
    const b = e.target.closest('.tp-pill'); if (b) showTestPage(Math.floor(Number(b.dataset.i) / TESTS_PER_PAGE), true);
  });
  document.getElementById('cards').addEventListener('change', e => { if (e.target.type === 'radio') paintPills(); });
  document.getElementById('tp-next').addEventListener('click', () => showTestPage(testPage + 1, true));
  document.getElementById('tp-prev').addEventListener('click', () => showTestPage(testPage - 1, true));
  document.getElementById('tp-skip').addEventListener('click', e => { e.preventDefault(); proceedToNext(); });
  showTestPage(testPage, false);

  function proceedToNext() {
    const answers = readAnswers();
    const diagnostics = {
      topTests: top10.map(d => ({test:d.test, group:d.group, bySymptom:d.bySymptom, viaSymptoms:d.viaSymptoms, viaRiskGroup:d.viaRiskGroup||false, riskGroupReason:d.riskGroupReason||null})),
      answers
    };
    goTo('routine.html', Object.assign({}, state, {diagnostics}));
  }

  // Unanswered tests are fine: they simply stay unanswered. No extra confirmation step.
  document.getElementById('continue-btn').addEventListener('click', proceedToNext);
}

/* ---- Refine panel: expands in place; every change re-draws the list below without leaving the page ----
   Order: body size (BMI) first, then symptoms, then dietary preference. */
const isMaleProfile = profile && profile.sex === 'Male';
const SYM_CATS = JSON.parse(JSON.stringify(window.SYMPTOM_CATEGORIES || []));
if (isMaleProfile) SYM_CATS.forEach(c => { c.items = c.items.filter(x => !window.FEMALE_ONLY_SYMPTOMS.has(x)); });
const SYM_ALL = [...new Set([...(window.DIAG || []).flatMap(d => d.symptoms || []), ...SYM_CATS.flatMap(c => c.items)])]
  .filter(x => !window.RED_FLAG_SYMPTOMS.has(x) && !(isMaleProfile && window.FEMALE_ONLY_SYMPTOMS.has(x))).sort();
const SYM_COMMON = SYM_CATS.slice(0, 4).flatMap(c => c.items.slice(0, 3)).filter(x => SYM_ALL.includes(x));
const DIET_CHOICES = ['Vegetarian', 'Vegan', 'Eggetarian', 'Jain', 'Pescatarian', 'Non-Vegetarian'];
let symQuery = '', refineTimer = null;

function refineSummaryHtml() {
  const bits = [];
  if (profile.bmi) bits.push(`BMI ${esc(fmtNum(Number(profile.bmi)))}`);
  if (profile.waistCm) bits.push('waist');
  const n = (profile.symptoms || []).length;
  if (n) bits.push(`${n} symptom${n > 1 ? 's' : ''}`);
  if (profile.dietType) bits.push(`${esc(profile.dietType)} diet`);
  return bits.length
    ? `Refined with ${bits.join(' &middot; ')}`
    : `A little more context makes it more specific to you. Optional.`;
}

function renderRefinePanel() {
  const slot = document.getElementById('refine-slot');
  const open = location.hash === '#refine';
  slot.innerHTML = `
  <section class="note-block refine-panel" id="refine">
    <div class="refine-row"><div><span class="k">Make this list better</span>
    <p id="refine-summary">${refineSummaryHtml()}</p></div>
    <button type="button" class="btn secondary" id="refine-toggle" aria-expanded="${open}" aria-controls="refine-body">${open ? 'Close' : 'Add context &darr;'}</button></div>
    <div id="refine-body" ${open ? '' : 'hidden'} style="margin-top:16px;">
      <div class="refine-step" data-step="0">
        <div class="refine-step-h"><b>1 &middot; Body size (BMI)</b></div>
        <p class="refine-why">BMI decides whether metabolic tests, such as blood sugar and cholesterol, are on your list. A waist more than half your height adds heart and metabolic tests even when BMI looks fine.</p>
        <div class="field-row">
          <div class="field"><label class="intake-label" for="rf-height">Height (cm)</label>
            <input type="number" id="rf-height" inputmode="decimal" min="120" max="230" step="0.5" placeholder="e.g. 168" value="${profile.heightCm || ''}"></div>
          <div class="field"><label class="intake-label" for="rf-weight">Weight (kg)</label>
            <input type="number" id="rf-weight" inputmode="decimal" min="30" max="250" step="0.1" placeholder="e.g. 70" value="${profile.weightKg || ''}"></div>
        </div>
        <div class="field" style="max-width:200px;margin-top:12px;"><label class="intake-label" for="rf-waist">Waist, optional</label>
          <input type="text" id="rf-waist" inputmode="decimal" autocomplete="off" placeholder="88 cm or 34 in" value="${profile.waistCm ? (Math.round(profile.waistCm * 10) / 10) + ' cm' : ''}"></div>
        <p class="refine-why" id="rf-bmi" style="margin-top:8px;"></p>
        <p class="refine-why" style="margin-top:2px;">Waist: type cm or inches (a number under 50 is read as inches). For feet, inches or pounds: <a href="profile.html#refine&amp;next=diagnostics.html">open the full form &rarr;</a></p>
      </div>
      <div class="refine-step" data-step="1" hidden>
        <div class="refine-step-h"><b>2 &middot; Symptoms</b></div>
        <p class="refine-why">Anything bothering you now pulls in the tests that look into it. Search, or page through the list ten at a time. Skip it if nothing does.</p>
        <input type="text" id="rf-sym-search" class="field" style="width:100%;box-sizing:border-box;padding:10px 12px;font-size:15px;" placeholder="Search symptoms&hellip;" autocomplete="off">
        <div id="rf-sym-suggest" class="browse-grid" style="margin-top:10px;"></div>
        <div id="rf-sym-nav" class="refine-nav" style="border-top:0;margin-top:6px;padding-top:0;">
          <button type="button" class="refine-back" id="rf-sym-prev">&larr; Previous 10</button>
          <span id="rf-sym-range" class="refine-why" style="margin:0;"></span>
          <button type="button" class="refine-back" id="rf-sym-next" style="color:var(--teal);">Show next 10 &rarr;</button>
        </div>
        <div class="chips-row" id="rf-sym-chips" style="margin-top:10px;"></div>
        <p class="refine-why" style="margin-top:6px;"><a href="symptoms.html">Browse every symptom and add known vitals &rarr;</a></p>
      </div>
      <div class="refine-step" data-step="2" hidden>
        <div class="refine-step-h"><b>3 &middot; Dietary preference</b></div>
        <p class="refine-why">A vegetarian, vegan or Jain diet adds B12 and iron checks, and the diet step later starts from it.</p>
        <div class="field" style="max-width:320px;"><label class="intake-label" for="rf-diet">Dietary preference</label>
          <select id="rf-diet"><option value="">&mdash; Skip &mdash;</option>${DIET_CHOICES.map(x => `<option value="${x}" ${profile.dietType === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
      </div>
      <div class="refine-nav">
        <button type="button" class="refine-back" id="refine-back">&larr; Back</button>
        <span id="refine-count" class="refine-why" style="margin:0;"></span>
        <button type="button" class="btn secondary" id="refine-next">Skip &rarr;</button>
      </div>
    </div>
    <p id="refine-live" role="status" aria-live="polite" class="refine-why" style="margin:12px 0 0;"></p>
  </section>`;

  const toggle = document.getElementById('refine-toggle'), body = document.getElementById('refine-body');
  function setOpen(show) {
    body.hidden = !show;
    toggle.setAttribute('aria-expanded', String(show));
    toggle.innerHTML = show ? 'Close' : (hasAnyRefinement() ? 'Change my answers &darr;' : 'Add context &darr;');
  }
  toggle.addEventListener('click', () => {
    const show = body.hidden;
    if (show) showStep(firstOpenStep());    // start with the first thing not yet answered
    setOpen(show);
  });
  document.getElementById('refine-back').addEventListener('click', () => showStep(refineStep - 1));
  document.getElementById('refine-next').addEventListener('click', () => {
    if (refineStep === 0) { clearTimeout(refineTimer); applyBody(); }
    if (refineStep < 2) showStep(refineStep + 1);
    else { setOpen(false); document.getElementById('refine').scrollIntoView({ block: 'nearest' }); }
  });
  showStep(open ? firstOpenStep() : 0);
  setOpen(open);
  document.getElementById('rf-height').addEventListener('input', onBodyInput);
  document.getElementById('rf-weight').addEventListener('input', onBodyInput);
  document.getElementById('rf-waist').addEventListener('input', onBodyInput);
  document.getElementById('rf-diet').addEventListener('change', e => {
    profile.dietType = e.target.value;
    if (state.diet) state.diet = Object.assign({}, state.diet, { type: e.target.value });
    commitRefine(e.target.value ? `${e.target.value} diet added.` : 'Diet cleared.');
  });
  document.getElementById('rf-sym-prev').addEventListener('click', () => { symPage--; renderSymUi(); });
  document.getElementById('rf-sym-next').addEventListener('click', () => { symPage++; renderSymUi(); });
  document.getElementById('rf-sym-search').addEventListener('input', e => { symQuery = e.target.value; renderSymUi(); });
  document.getElementById('rf-sym-suggest').addEventListener('click', e => {
    const b = e.target.closest('.browse-chip'); if (b) toggleSym(b.dataset.s);
  });
  document.getElementById('rf-sym-chips').addEventListener('click', e => {
    const b = e.target.closest('.chip-x'); if (b) toggleSym(b.dataset.s);
  });
  renderSymUi();
  showBmi();
}

let refineStep = 0;
function hasAnyRefinement() { return !!(profile.bmi || (profile.symptoms || []).length || profile.dietType); }
function firstOpenStep() {
  if (!profile.bmi) return 0;
  if (!(profile.symptoms || []).length) return 1;
  if (!profile.dietType) return 2;
  return 0;
}
function showStep(n) {
  refineStep = Math.max(0, Math.min(2, n));
  document.querySelectorAll('#refine-body .refine-step').forEach(el => { el.hidden = Number(el.dataset.step) !== refineStep; });
  document.getElementById('refine-count').textContent = `Step ${refineStep + 1} of 3`;
  document.getElementById('refine-back').style.visibility = refineStep === 0 ? 'hidden' : 'visible';
  const filled = [!!profile.bmi, (profile.symptoms || []).length > 0, !!profile.dietType][refineStep];
  document.getElementById('refine-next').innerHTML = refineStep === 2 ? 'Done' : (filled ? 'Next &rarr;' : 'Skip &rarr;');
}

let symPage = 0;
const SYM_PAGE = 10;
const SYM_ORDER = [...new Set([...SYM_COMMON, ...SYM_ALL])];    // the common ones first, then the rest A to Z
function renderSymUi() {
  const chosen = new Set(profile.symptoms || []);
  const q = symQuery.trim().toLowerCase();
  const chip = x => `<button type="button" class="browse-chip${chosen.has(x) ? ' selected' : ''}" data-s="${esc(x)}">${esc(x)}</button>`;
  const box = document.getElementById('rf-sym-suggest'), nav = document.getElementById('rf-sym-nav');
  if (q) {                                   // searching: matches only, no paging
    const hits = SYM_ALL.filter(x => x.toLowerCase().includes(q)).slice(0, 40);
    box.innerHTML = hits.length ? hits.map(chip).join('') : `<span class="refine-why">No symptom matches that. Try a shorter word.</span>`;
    nav.hidden = true;
  } else {
    const pages = Math.ceil(SYM_ORDER.length / SYM_PAGE);
    symPage = Math.max(0, Math.min(pages - 1, symPage));
    const from = symPage * SYM_PAGE;
    box.innerHTML = SYM_ORDER.slice(from, from + SYM_PAGE).map(chip).join('');
    nav.hidden = false;
    document.getElementById('rf-sym-prev').style.visibility = symPage === 0 ? 'hidden' : 'visible';
    document.getElementById('rf-sym-next').style.visibility = symPage >= pages - 1 ? 'hidden' : 'visible';
    document.getElementById('rf-sym-range').textContent = `${from + 1}\u2013${Math.min(from + SYM_PAGE, SYM_ORDER.length)} of ${SYM_ORDER.length}`;
  }
  document.getElementById('rf-sym-chips').innerHTML = [...chosen]
    .map(x => `<span class="chip">${esc(x)}<button type="button" class="chip-x" data-s="${esc(x)}" aria-label="Remove ${esc(x)}">&times;</button></span>`).join('');
}

function toggleSym(sym) {
  const set = new Set(profile.symptoms || []);
  const adding = !set.has(sym);
  if (adding) set.add(sym); else set.delete(sym);
  profile.symptoms = [...set];
  renderSymUi();
  commitRefine(adding ? `${sym} added.` : `${sym} removed.`);
}

function readBody() {
  const h = parseFloat(document.getElementById('rf-height').value);
  const w = parseFloat(document.getElementById('rf-weight').value);
  return { h, w, hasH: !isNaN(h), hasW: !isNaN(w) };
}
// Waist accepts "88", "88 cm", "34 in", 34" ... A bare number under 50 can only be inches.
function parseWaist(raw) {
  const m = String(raw || '').trim().toLowerCase().match(/^(\d+(?:[.,]\d+)?)\s*(cm|in|inch|inches|")?$/);
  if (!m) return String(raw || '').trim() ? { bad: true } : null;
  const n = parseFloat(m[1].replace(',', '.'));
  const inches = m[2] ? m[2] !== 'cm' : n < 50;
  return { cm: Math.round((inches ? n * 2.54 : n) * 10) / 10, inches, n };
}
function readWaist() { const r = parseWaist(document.getElementById('rf-waist').value); return r && !r.bad ? r.cm : null; }
function showBmi() {
  const { h, w, hasH, hasW } = readBody();
  const el = document.getElementById('rf-bmi');
  if (!el) return;
  const lines = [];
  const bodyOk = hasH && hasW && h >= 120 && h <= 230 && w >= 30 && w <= 250;
  if (bodyOk) {
    const bmi = computeBMI(w, h);
    lines.push(`<b>BMI ${esc(fmtNum(bmi))}</b> &middot; ${esc(bmiTag(bmi, profile)[0])}`);
  } else if (hasH || hasW) {
    lines.push((hasH && hasW) ? 'Height should be 120 to 230 cm and weight 30 to 250 kg.' : 'Add both height and weight to see your BMI.');
  }
  const wr = parseWaist(document.getElementById('rf-waist').value);
  const wc = readWaist();
  if (wr && wr.bad) lines.push('Waist: type a number, like 88 or 34 in.');
  if (wc != null) {
    if (wr.inches) lines.push(`Waist ${esc(String(wr.n))} in = ${wc} cm`);
    if (wc < 50 || wc > 200) lines.push('Waist should be 50 to 200 cm (20 to 80 in).');
    else if (bodyOk) { const r = wc / h; lines.push(`<b>Waist-to-height ${r.toFixed(2)}</b> &middot; ${esc(whtrTag(r)[0])}`); }
    else lines.push('Add height and weight too, to compare your waist with your height.');
  }
  el.innerHTML = lines.join('<br>');
}
function onBodyInput() {
  showBmi();
  clearTimeout(refineTimer);
  refineTimer = setTimeout(applyBody, 600);
}
function applyBody() {
  const { h, w, hasH, hasW } = readBody();
  const wc = readWaist();
  const said = [];
  const bodyOk = hasH && hasW && h >= 120 && h <= 230 && w >= 30 && w <= 250;
  if (bodyOk && (profile.heightCm !== h || profile.weightKg !== w)) {
    profile.heightCm = h; profile.weightKg = w; profile.bmi = computeBMI(w, h);
    said.push(`BMI ${fmtNum(profile.bmi)} added`);
  } else if (!hasH && !hasW && (profile.heightCm || profile.weightKg)) {
    profile.heightCm = null; profile.weightKg = null; profile.bmi = null;
    said.push('Height and weight cleared');
  }
  if (wc != null && wc >= 50 && wc <= 200 && profile.waistCm !== wc) { profile.waistCm = wc; said.push('Waist added'); }
  else if (wc == null && profile.waistCm && !document.getElementById('rf-waist').value.trim()) { profile.waistCm = null; said.push('Waist cleared'); }
  profile.whtr = (profile.waistCm && profile.heightCm) ? computeWHtR(profile.waistCm, profile.heightCm) : null;
  if (said.length) commitRefine(said.join('. ') + '.');
}

function commitRefine(what) {
  const before = currentTop.slice();
  const answers = Object.assign({}, (state.diagnostics && state.diagnostics.answers) || {}, readAnswers());   // keep tick-boxes already answered
  state.diagnostics = Object.assign({}, state.diagnostics, { answers });
  persistState(state);
  const y = window.scrollY;
  renderResultsStage();
  window.scrollTo(0, y);
  document.getElementById('refine-summary').innerHTML = refineSummaryHtml();
  showStep(refineStep);
  const added = currentTop.filter(t => !before.includes(t)), dropped = before.filter(t => !currentTop.includes(t));
  const live = document.getElementById('refine-live');
  live.textContent = what + ' ' + (added.length || dropped.length
    ? `Your list changed: ${added.length ? added.length + ' added (' + added.slice(0, 3).join(', ') + (added.length > 3 ? '…' : '') + ')' : ''}${added.length && dropped.length ? ', ' : ''}${dropped.length ? dropped.length + ' dropped' : ''}.`
    : 'Your list stays the same.');
}

if(!profile){
  main.innerHTML = `<div class="empty-state">We need your profile first. <a href="profile.html">Go back and fill it in &rarr;</a></div>`;
} else {
  main.innerHTML = `<div id="res-head"></div><div id="refine-slot"></div><div id="res-list"></div>`;
  renderResultsStage();
  renderRefinePanel();
}
</script>
<script src="shared/data.facts.js?v=20261202-143b60e"></script>
<script src="shared/facts.js?v=20261202-143b60e"></script>
<script src="shared/data.screenings.js?v=20261202-143b60e"></script>
<script src="shared/screenings.js?v=20261202-143b60e"></script>
<script src="shared/statusbar.js?v=20261202-143b60e"></script>
</body>
</html>

```

---

## File: `diet-synthesis.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Your diet priorities — KYH</title>
<meta name="description" content="This step has moved: your diet targets now appear under the diet questions in KYH.">
<script>location.replace('diet.html' + location.hash);</script>
<noscript><meta http-equiv="refresh" content="0; url=diet.html"></noscript>
<!-- share:start -->
<meta name="robots" content="noindex, follow">
<link rel="icon" href="shared/assets/kyh_logo_final.png?v=20261202-143b60e">
<meta name="theme-color" content="#1f7a6d">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_IN">
<meta property="og:site_name" content="KYH — Know Your Health">
<meta property="og:title" content="Your diet priorities — KYH">
<meta property="og:description" content="This step has moved: your diet targets now appear under the diet questions in KYH.">
<meta property="og:url" content="https://vividnova.com/kyh/diet-synthesis.html">
<meta property="og:image" content="https://vividnova.com/kyh/shared/assets/og-image.png?v=20261202-143b60e">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="KYH — Know Your Health">
<meta name="twitter:card" content="summary_large_image">
<!-- share:end -->
</head>
<body><p>This step moved to <a href="diet.html">the Diet page</a>.</p></body>
</html>

```

---

## File: `diet.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Say how often you eat key food groups, then see your calorie, protein, fibre and water targets and the diet gaps worth raising with your doctor.">
  <title>Your diet: food and nutrient check — KYH</title>
  <link rel="stylesheet" href="shared/styles.css?v=20261202-143b60e">
<!-- share:start -->
<meta name="robots" content="noindex, follow">
<link rel="icon" href="shared/assets/kyh_logo_final.png?v=20261202-143b60e">
<meta name="theme-color" content="#1f7a6d">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_IN">
<meta property="og:site_name" content="KYH — Know Your Health">
<meta property="og:title" content="Your diet: food and nutrient check — KYH">
<meta property="og:description" content="Say how often you eat key food groups, then see your calorie, protein, fibre and water targets and the diet gaps worth raising with your doctor.">
<meta property="og:url" content="https://vividnova.com/kyh/diet.html">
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
  <div class="empty-state">Loading…</div>
</main>

<footer id="app-footer"></footer>

<script src="shared/utils.js?v=20261202-143b60e"></script>
<script src="shared/vault.js?v=20261202-143b60e"></script>
<script src="shared/data.diet.js?v=20261202-143b60e"></script>
<script src="shared/diet-targets.js?v=20261202-143b60e"></script>
<script>
const state   = loadState() || {};
const profile = state.profile || {};
const routine = state.routine || {};
const userSymptoms = profile.symptoms || [];

renderHeader('diet', 'KYH-Diet');
renderFooter()

// Restore any previous diet answers for this session
let dietState = Object.assign({
  type: profile.dietType || "",
  cuisine: profile.cuisine || "",
  frequency: {},
  intake: {},  // { [nutrient]: { meeting: "yes"|"partial"|"no" } }
  priorities: [],
  target: null
}, state.diet || {});
// Dietary & cuisine preference now live on the Profile step — always trust
// the profile value over anything stale saved earlier in diet state.
if (profile.dietType) dietState.type = profile.dietType;
if (profile.cuisine)  dietState.cuisine = profile.cuisine;

let hideTargetsHook = null;   // set by renderPage: clears the targets when an answer changes
function saveDietProgress() {
  const next = Object.assign({}, state, { diet: dietState });
  persistState(next);
  if (hideTargetsHook) hideTargetsHook();
}

function getExamples(nutrientName) {
  const diet = dietState.type || "Vegetarian";
  const cuisine = dietState.cuisine || "Indian";

  const base = (window.PREF_FOOD_EXAMPLES?.[diet] || {})[nutrientName] || "";
  const extra = (window.CUISINE_EXTRAS?.[cuisine]?.[diet] || {})[nutrientName] || "";

  if (extra) return extra;  // diet-specific regional wins
  return base;
}

function scoreNutrient(n) {
  let score = 0;
  const matched = (n.symptoms || []).filter(s => userSymptoms.includes(s));
  score += matched.length * 12;

  const userProfiles = deriveRiskCategories(profile).cats;
  score += (n.profile || "").split(";").filter(p => userProfiles.includes(p.trim())).length * 8;

  Object.entries(dietState.frequency || {}).forEach(([id, freq]) => {
    const marker = (window.FOOD_QUALITY || []).find(f => f.id === id);
    if (!marker) return;
    if (marker.type === "protective" && (freq === "Rarely" || freq === "1-2x/Wk" || freq === "Sometimes")) {
      if (marker.nutrientsBoosted.includes(n.nutrient)) score += 5;
    }
    if (marker.type === "harmful" && (freq === "Daily" || freq === "3-5x/Wk" || freq === "Most days")) {
      if (n.nutrient === "Added Sugars / Refined Carbohydrates") score += 11;
    }
  });

  if (isCurrentUse(profile.alcohol) &&
      ["Magnesium","Vitamin B12","Zinc","Protein"].includes(n.nutrient)) score += 4;
  if (isCurrentUse(profile.smoking) &&
      ["Zinc","Omega-3 (EPA/DHA)"].includes(n.nutrient)) score += 3;
  const bmiKind = bmiClass(profile.bmi, profile);
  if ((bmiKind === 'over' || bmiKind === 'obese') &&
      ["Protein","Fibre","Magnesium","Chromium","Omega-3 (EPA/DHA)","Added Sugars / Refined Carbohydrates"].includes(n.nutrient)) score += 6;

  return { score, matched };
}

/* ---------- Render page ---------- */
function renderPage() {
  if (!profile.sex) {
    document.getElementById("main-content").innerHTML =
      `<div class="empty-state">We need your profile first. <a href="profile.html">Go back to start →</a></div>`;
    return;
  }
  const main = document.getElementById("main-content");
  const DIET_TYPES = ["Vegetarian","Vegan","Eggetarian","Jain","Pescatarian","Non-Vegetarian"];
  const CUISINES = ["Indian","Mediterranean","East Asian","Middle Eastern","Western / Continental"];
  const curDiet = profile.dietType || dietState.type || "";
  const curCuisine = profile.cuisine || dietState.cuisine || "Indian";
  const opts = (list, cur) => list.map(v => `<option value="${esc(v)}"${v === cur ? " selected" : ""}>${esc(v)}</option>`).join("");
  main.innerHTML = `
    <p class="lede" style="margin-bottom:28px;">
      Based on your symptoms, body composition, routine and preferences we prioritise the nutrients that matter most for you right now.
    </p>

    ${bodySizeNoticeHtml(profile, 'diet.html')}
    <div class="note-block" style="margin-bottom:28px;">
      <span class="k">Dietary &amp; cuisine preference</span>
      ${curDiet ? `<p id="pref-summary" style="margin:8px 0 0;font-size:14.5px;">${esc(curDiet)} &middot; ${esc(curCuisine)} cuisine
        <button type="button" id="pref-change" class="refine-back" style="margin-left:10px;">Change</button></p>` : ""}
      <div class="field-row" id="pref-fields" style="margin-top:10px;max-width:520px;${curDiet ? "display:none;" : ""}">
        <div class="field">
          <label class="intake-label" for="d-type">Dietary preference</label>
          <select id="d-type"><option value=""${curDiet ? "" : " selected"} disabled>&mdash; Select &mdash;</option>${opts(DIET_TYPES, curDiet)}</select>
        </div>
        <div class="field">
          <label class="intake-label" for="d-cuisine">Cuisine</label>
          <select id="d-cuisine">${opts(CUISINES, curCuisine)}</select>
        </div>
      </div>
    </div>

    <div class="cat-title">Your usual foods</div>
    <div id="markers-container" style="margin-bottom:36px;"></div>

    <div class="cat-title">Nutrient Priorities</div>
    <p class="lede" style="font-size:14px; margin-bottom:16px;" id="priority-meta">Ranked for you</p>
    <div id="nutrient-list"></div>
    <div id="nutrient-more"></div>

    <div class="page-footer-nav" id="diet-nav">
      <a href="routine.html#plan" class="btn secondary">← Back</a>
      <span id="answer-counter" style="font-family:var(--mono);font-size:12px;color:var(--muted);margin:0 14px;"></span>
      <a href="#" id="skip-btn" class="btn secondary">Skip diet, see my findings →</a>
      <button type="button" class="btn" id="continue-btn">Show my diet targets ↓</button>
    </div>
    <div id="diet-targets" style="display:none;margin-top:48px;"></div>
  `;

  // Food Quality Matrix
  renderFrequencyMatrix();
  // Nutrient cards
  renderNutrients();

  // Dietary / cuisine preference picked here (Profile no longer requires it)
  function onPrefChange() {
    const t = document.getElementById("d-type").value;
    const c = document.getElementById("d-cuisine").value;
    if (t) { profile.dietType = t; dietState.type = t; }
    profile.cuisine = c; dietState.cuisine = c;
    persistState(Object.assign({}, state, { profile, diet: dietState }));
    if (hideTargetsHook) hideTargetsHook();
    renderNutrients();
  }
  const prefChange = document.getElementById("pref-change");
  if (prefChange) prefChange.addEventListener("click", () => {
    document.getElementById("pref-fields").style.display = "";
    document.getElementById("pref-summary").style.display = "none";
  });
  document.getElementById("d-type").addEventListener("change", onPrefChange);
  document.getElementById("d-cuisine").addEventListener("change", onPrefChange);

  // Frequency matrix change
 document.getElementById("markers-container").addEventListener("click", onFoodChip);

  // Every answer here is optional: a live counter, no gate.
  // Targets are worked out on click and shown below; if an answer changes afterwards they are cleared
  // so what is on screen always matches what is saved.
  const targetsBox = document.getElementById('diet-targets');
  const continueBtn = document.getElementById('continue-btn');
  let targetsShown = false;

  function countNutrientAnswered() {
    return [...document.querySelectorAll('#nutrient-list .test-card')]
      .filter(card => card.querySelector('input[type=radio]:checked')).length;
  }
  function updateCounter() {
    const n = countNutrientAnswered();
    const total = document.querySelectorAll('#nutrient-list .test-card').length;
    const el = document.getElementById('answer-counter');
    if (!el || !total) return;
    el.textContent = n === total ? '' : `${n} of ${total} answered (optional)`;
    el.style.color = 'var(--muted)';
  }
  updateCounter();

  function computeTargets() {
    const rb = resolveDailyBurn(routine, profile);
    const estBurn = rb.burn;
    const { cal: targetCal, factor, floored, lowBurn, floorKcal } = estimateTargetCalories(estBurn, profile);
    const waterL = estimateWaterLiters(profile, estBurn);
    dietState.target = {
      cal: targetCal,
      waterL: waterL,
      factor: factor,
      note: `Burn ~${estBurn.toLocaleString()} kcal${rb.assumed ? ' (assumed, routine not confirmed)' : ''} \u00d7 ${factor} (body-composition adjusted)${bodySizeAssumed(profile) ? ' \u00b7 typical body size assumed (70 kg, 168 cm)' : ''}`,
      burnAssumed: rb.assumed,
      floored: floored, lowBurn: lowBurn, floorKcal: floorKcal
    };
    dietState.priorities = (window.NUTRIENTS || [])
      .map(n => ({ ...n, ...scoreNutrient(n) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
  }

  function showTargets() {
    computeTargets();
    const next = Object.assign({}, state, { diet: dietState });
    persistState(next);
    targetsShown = true;
    targetsBox.style.display = '';
    continueBtn.style.display = 'none';
    document.getElementById('skip-btn').style.display = 'none';
    window.mountDietTargets(targetsBox, next, () => goTo('summary.html', next));
    targetsBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function hideTargets() {
    if (!targetsShown) return;
    targetsShown = false;
    targetsBox.style.display = 'none';
    targetsBox.innerHTML = '';
    continueBtn.style.display = '';
    document.getElementById('skip-btn').style.display = '';
  }
  hideTargetsHook = hideTargets;

  continueBtn.addEventListener('click', () => {
    if (!dietState.type) {
      const el = document.getElementById('answer-counter');
      el.textContent = 'Please choose your dietary preference first.';
      el.style.color = 'var(--rose)';
      const t = document.getElementById('d-type');
      t.scrollIntoView({ behavior: 'smooth', block: 'center' });
      t.focus();
      return;
    }
    showTargets();
  });
  document.getElementById('skip-btn').addEventListener('click', e => {
    e.preventDefault();
    goTo('summary.html', state);
  });
}

/* Food pattern: two questions, one tap per food that applies.
   "Most days" = you have it most days. Once someone taps anything in a group, the foods they did not tap
   count as "Sometimes" (not most days); "None of these" records "Rarely" for the whole group.
   Skipping the section records nothing. Older saved answers (Daily, 3-5x/Wk, 1-2x/Wk, Rarely) still read correctly. */
const FQ_MOST = v => v === "Most days" || v === "Daily" || v === "3-5x/Wk";
function renderFrequencyMatrix() {
  const foods = window.FOOD_QUALITY || [];
  const groups = [
    { type: "protective", title: "Foods that help", q: "Which of these do you have most days?" },
    { type: "harmful",    title: "Foods to go easy on", q: "And which of these do you have most days?" }
  ];
  document.getElementById("markers-container").innerHTML = groups.map(g => {
    const list = foods.filter(f => f.type === g.type);
    const none = list.length && list.every(f => dietState.frequency[f.id] === "Rarely");
    return `<div class="fq-group" data-group="${g.type}">
      <div class="fq-title">${g.title}</div>
      <p class="fq-q">${g.q}</p>
      <div class="browse-grid">
        ${list.map(f => `<button type="button" class="browse-chip${FQ_MOST(dietState.frequency[f.id]) ? " selected" : ""}" data-food="${f.id}" aria-pressed="${FQ_MOST(dietState.frequency[f.id])}">${esc(f.label)}</button>`).join("")}
        <button type="button" class="browse-chip${none ? " selected" : ""}" data-none="${g.type}" aria-pressed="${none}">None of these</button>
      </div></div>`;
  }).join("") + `<p class="rt-hint" style="margin-top:4px;">Tap what applies, or skip if you are not sure.</p>`;
}

function onFoodChip(e) {
  const chip = e.target.closest(".browse-chip");
  if (!chip) return;
  const foods = window.FOOD_QUALITY || [];
  const type = chip.dataset.none || (foods.find(f => f.id === chip.dataset.food) || {}).type;
  const list = foods.filter(f => f.type === type);
  const freq = dietState.frequency || (dietState.frequency = {});
  if (chip.dataset.none) {
    const allNone = list.every(f => freq[f.id] === "Rarely");
    list.forEach(f => { if (allNone) delete freq[f.id]; else freq[f.id] = "Rarely"; });
  } else {
    const id = chip.dataset.food;
    freq[id] = FQ_MOST(freq[id]) ? "Sometimes" : "Most days";
    list.forEach(f => { if (!freq[f.id] || freq[f.id] === "Rarely") freq[f.id] = "Sometimes"; });
  }
  saveDietProgress();
  renderFrequencyMatrix();
  renderNutrients();
}

let nutShowAll = false;
function renderNutrients() {
  const list = document.getElementById("nutrient-list");
  if (!list) return;

  const estBurn = resolveDailyBurn(routine, profile).burn;

  const ranked = (window.NUTRIENTS || [])
    .map(n => ({ ...n, ...scoreNutrient(n) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  const NUT_FIRST = 5;
  const shownRanked = nutShowAll ? ranked : ranked.slice(0, NUT_FIRST);
  const meta = document.getElementById("priority-meta");
  if (meta) {
    meta.textContent = ranked.length > NUT_FIRST && !nutShowAll ? `Your top ${NUT_FIRST}, most important first.` : "Most important first.";
  }

  list.innerHTML = shownRanked.map((n, idx) => {
    const isLimit = n.direction === "limit";
    const examples = getExamples(n.nutrient);
    const tagClass = isLimit ? "due" : (n.matched.length ? "ok" : "");
    const tagText  = isLimit ? "LIMIT"
      : (n.matched.length ? "FOR: " + n.matched.slice(0, 2).join(", ").toUpperCase() : "BASELINE");

    const current = dietState.intake?.[n.nutrient] || {};
    // migrate old tracking → meeting if needed
    const meeting = current.meeting
      || (current.tracking === "yes" ? "yes" : current.tracking === "no" ? "no" : "");

    const targetLabel = isLimit
      ? null
      : nutrientTargetLabel(n.nutrient, profile, estBurn);

    const promptLabel = isLimit
      ? "KEEPING THIS LIMITED?"
      : (targetLabel ? "ARE YOU MEETING THIS?" : "CURRENT INTAKE?");

    const targetHtml = targetLabel
      ? `<div style="margin-top:8px;font-size:13px;">
           <b>Target:</b> ${targetLabel}
           <span style="font-size:11px;color:var(--ink-soft);"> (guide)</span>
         </div>`
      : "";

    return `
      <div class="test-card" data-nutrient="${n.nutrient}">
        <div class="head">
          <div>
            <div class="name">${idx + 1}. ${n.nutrient}</div>
            <div class="test-desc">${n.note}</div>
            ${examples ? `
              <div style="margin-top:8px;padding:8px 10px;background:var(--paper);border-radius:4px;font-size:12.5px;">
                <b style="color:var(--teal);">Examples:</b> ${examples}
              </div>` : ""}
            ${targetHtml}
          </div>
          <span class="tag ${tagClass}">${tagText}</span>
        </div>

        <div class="answers">
          <span style="font-family:var(--mono);font-size:11px;color:var(--muted);letter-spacing:.04em;">
            ${promptLabel}
          </span>
          <div class="radio-pair">
            <input type="radio" name="meet_${idx}" id="meet_${idx}_yes" value="yes"
              ${meeting === "yes" ? "checked" : ""}>
            <label for="meet_${idx}_yes">Yes</label>
            <input type="radio" name="meet_${idx}" id="meet_${idx}_partial" value="partial"
              ${meeting === "partial" ? "checked" : ""}>
            <label for="meet_${idx}_partial">Partially</label>
            <input type="radio" name="meet_${idx}" id="meet_${idx}_no" value="no"
              ${meeting === "no" ? "checked" : ""}>
            <label for="meet_${idx}_no">No</label>
          </div>
        </div>
      </div>
    `;
  }).join("");

  list.querySelectorAll(".radio-pair input").forEach(radio => {
    radio.addEventListener("change", function () {
      const card = this.closest(".test-card");
      const nutrient = card.dataset.nutrient;
      if (!dietState.intake) dietState.intake = {};
      dietState.intake[nutrient] = { meeting: this.value };
      saveDietProgress();
      if (typeof updateCounter === 'function') updateCounter();
    });
  });

  // the rest of the ranked list, one tap away
  const moreBox = document.getElementById("nutrient-more");
  if (moreBox) {
    moreBox.innerHTML = ranked.length > NUT_FIRST
      ? `<button type="button" class="refine-back" id="nutrient-more-btn" style="color:var(--teal);font-size:14px;margin:12px 0 0;">${nutShowAll ? "Show fewer &uarr;" : `Show the other ${ranked.length - NUT_FIRST} &darr;`}</button>` : "";
    const mb = document.getElementById("nutrient-more-btn");
    if (mb) mb.addEventListener("click", () => { nutShowAll = !nutShowAll; renderNutrients(); });
  }

  // Refresh live counter after nutrient list re-renders
  if (typeof updateCounter === 'function') updateCounter();
}

renderPage();
</script>
<script src="shared/data.facts.js?v=20261202-143b60e"></script>
<script src="shared/facts.js?v=20261202-143b60e"></script>
<script src="shared/statusbar.js?v=20261202-143b60e"></script>
</body>
</html>
```

---

## File: `index.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="KYH (Know Your Health) turns your symptoms, daily routine and diet into ranked tests, exercises and questions for your doctor. Private and free.">
  <meta name="theme-color" content="#1f7a6c">
  <title>KYH — Know Your Health: prepare for your doctor's visit</title>
    <style>
    :root {
      --ink: #182620;
      --ink-soft: #3d4a44;
      --paper: #eef1ea;
      --panel: #ffffff;
      --line: #d7ddd2;
      --muted: #6d786f;
      --teal: #1f7a6c;
      --teal-deep: #145a4f;
      --teal-soft: #e3f0ec;
      --amber: #c97a2b;
      --amber-soft: #f7e9d8;
      --rose: #a8503f;
      --green: #4f8f4a;
      --mono: ui-monospace, "SF Mono", "Cascadia Mono", "Roboto Mono", Menlo, Consolas, monospace;
      --serif: Georgia, "Iowan Old Style", "Palatino Linotype", "URW Palladio L", P052, serif;
      --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, "Helvetica Neue", Arial, sans-serif;
      --wrap: 1120px;
    }

    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      background: var(--paper);
      color: var(--ink);
      font-family: var(--sans);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }
    a { color: inherit; }
    img { max-width: 100%; display: block; }
    ::selection { background: var(--teal); color: #fff; }
    :focus-visible { outline: 3px solid var(--amber); outline-offset: 3px; border-radius: 4px; }

    .wrap { width: min(var(--wrap), 100% - clamp(32px, 8vw, 96px)); margin-inline: auto; }
    .eyebrow {
      font-family: var(--mono);
      font-size: 11.5px;
      letter-spacing: .14em;
      text-transform: uppercase;
      color: var(--teal);
      margin: 0 0 14px;
    }
    h1, h2, h3 { font-family: var(--serif); font-weight: 400; letter-spacing: -0.015em; margin: 0; }
    h2 { font-size: clamp(28px, 4vw, 42px); line-height: 1.15; }
    .section-head { max-width: 640px; margin-bottom: 48px; }
    .section-head p { color: var(--ink-soft); font-size: 17px; margin: 14px 0 0; }

    /* ---------- Buttons ---------- */
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 10px;
      font-family: var(--mono); font-size: 13px; letter-spacing: .08em; text-transform: uppercase;
      text-decoration: none; cursor: pointer;
      padding: 16px 30px;
      background: var(--ink); color: #fff;
      border: 2px solid var(--ink);
      border-radius: 999px;
      transition: transform .18s ease, background .18s ease, box-shadow .18s ease;
    }
    .btn:hover { background: var(--teal); border-color: var(--teal); transform: translateY(-2px); box-shadow: 0 10px 24px -10px rgba(31,122,108,.7); }
    .btn.secondary { background: transparent; color: var(--ink); }
    .btn.secondary:hover { background: var(--ink); color: #fff; border-color: var(--ink); box-shadow: none; }
    .btn.light { background: #fff; color: var(--teal-deep); border-color: #fff; }
    .btn.light:hover { background: var(--amber-soft); border-color: var(--amber-soft); color: var(--ink); box-shadow: none; }

    /* ---------- Nav ---------- */
    .nav {
      position: sticky; top: 0; z-index: 30;
      background: rgba(238,241,234,.86);
      backdrop-filter: saturate(1.4) blur(10px);
      -webkit-backdrop-filter: saturate(1.4) blur(10px);
      border-bottom: 1px solid var(--line);
    }
    .nav-inner { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 12px 0; }
    .nav img { height: 40px; width: auto; }
    .nav-links { display: flex; align-items: center; gap: 28px; font-family: var(--mono); font-size: 12px; letter-spacing: .08em; text-transform: uppercase; }
    .nav-links a { text-decoration: none; color: var(--ink-soft); }
    .nav-links a:hover { color: var(--teal); }
    .nav .btn { padding: 10px 20px; font-size: 11.5px; color: #fff; }
    .nav .btn:hover { color: #fff; }

    /* ---------- Hero ---------- */
    .hero {
      position: relative; overflow: hidden;
      padding: clamp(48px, 8vw, 96px) 0 clamp(56px, 8vw, 104px);
      background:
        radial-gradient(ellipse 620px 420px at 8% 0%, rgba(31,122,108,.14), transparent 62%),
        radial-gradient(ellipse 560px 420px at 100% 100%, rgba(201,122,43,.16), transparent 62%),
        var(--paper);
    }
    .hero::before {
      content: ""; position: absolute; inset: 0; pointer-events: none;
      background-image: linear-gradient(var(--line) 1px, transparent 1px);
      background-size: 100% 32px; opacity: .55;
      mask-image: linear-gradient(to bottom, #000 0%, transparent 85%);
      -webkit-mask-image: linear-gradient(to bottom, #000 0%, transparent 85%);
    }
    .hero-grid { position: relative; display: grid; grid-template-columns: 1.15fr .85fr; gap: clamp(32px, 6vw, 80px); align-items: center; }
    .badge {
      display: inline-flex; align-items: center; gap: 10px;
      background: var(--panel); border: 1px solid var(--line); border-radius: 999px;
      padding: 8px 16px; font-family: var(--mono); font-size: 11.5px; color: var(--ink-soft);
      margin-bottom: 28px;
    }
    .badge strong { color: var(--teal); }
    .badge .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--teal); box-shadow: 0 0 0 4px var(--teal-soft); }
    .hero h1 { font-size: clamp(40px, 6.4vw, 74px); line-height: 1.04; letter-spacing: -0.03em; }
    .hero h1 em { font-style: italic; color: var(--teal); position: relative; white-space: nowrap; }
    .hero h1 em::after {
      content: ""; position: absolute; left: 0; right: 0; bottom: .02em; height: .14em;
      background: var(--amber); opacity: .45; border-radius: 4px; z-index: -1;
    }
    .hero .lede { font-family: var(--serif); font-style: italic; font-size: clamp(18px, 2.2vw, 23px); color: var(--ink-soft); max-width: 560px; margin: 24px 0 0; line-height: 1.45; }
    .cta-row { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 36px; }
    .micro { font-family: var(--mono); font-size: 12px; color: var(--muted); margin: 18px 0 0; display: flex; flex-wrap: wrap; gap: 6px 18px; }
    .micro span::before { content: "✓ "; color: var(--teal); }

    .hero-art { position: relative; justify-self: center; width: min(100%, 440px); }
    .hero-art .halo {
      position: absolute; inset: 6% 4% 4%; border-radius: 50%;
      background: radial-gradient(circle at 50% 45%, #fff 0%, var(--teal-soft) 55%, transparent 72%);
      filter: blur(2px);
    }
    .hero-art .pyramid { position: relative; display: block; width: 100%; height: auto; overflow: visible; filter: drop-shadow(0 22px 24px rgba(24,38,32,.16)); animation: float 7s ease-in-out infinite; }
    .chip {
      position: absolute; background: var(--panel); border: 1px solid var(--ink);
      padding: 8px 12px; font-family: var(--mono); font-size: 11px; letter-spacing: .06em; text-transform: uppercase;
      box-shadow: 4px 4px 0 var(--ink); border-radius: 4px;
    }
    .chip.c1 { bottom: 3%; right: -2%; color: var(--teal); }
    .chip.c2 { bottom: 3%; left: -2%; color: var(--amber); }
    @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }

    /* ---------- Sections ---------- */
    section { padding: clamp(56px, 8vw, 104px) 0; }
    .alt { background: var(--panel); border-block: 1px solid var(--line); }

    /* Three dimensions */
    .dims { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }
    .dim {
      position: relative; background: var(--paper); border: 1px solid var(--ink);
      padding: 30px 26px 28px; display: flex; flex-direction: column;
      transition: transform .22s ease, box-shadow .22s ease;
    }
    .dim::before { content: ""; position: absolute; left: -1px; right: -1px; top: -1px; height: 6px; background: var(--accent); }
    .dim:hover { transform: translateY(-4px); box-shadow: 8px 8px 0 var(--accent); }
    .dim.d1 { --accent: var(--green); }
    .dim.d2 { --accent: var(--amber); }
    .dim.d3 { --accent: var(--teal); }
    .dim .num { font-family: var(--mono); font-size: 11.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--accent); display: flex; align-items: center; gap: 10px; }
    .dim .ico { width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center; background: #fff; border: 1px solid var(--line); margin: 18px 0 16px; color: var(--accent); }
    .dim h3 { font-size: 24px; margin-bottom: 10px; }
    .dim p { color: var(--ink-soft); font-size: 15px; margin: 0 0 18px; }
    .dim ul { list-style: none; padding: 0; margin: auto 0 0; font-size: 14px; color: var(--ink-soft); border-top: 1px dashed var(--line); padding-top: 16px; display: grid; gap: 8px; }
    .dim li { display: flex; gap: 10px; }
    .dim li::before { content: "→"; color: var(--accent); font-family: var(--mono); }

    /* Journey */
    .journey { position: relative; display: grid; grid-template-columns: repeat(5, 1fr); gap: 16px; counter-reset: step; }
    .journey::before { content: ""; position: absolute; left: 6%; right: 6%; top: 27px; height: 2px; background: repeating-linear-gradient(90deg, var(--ink) 0 8px, transparent 8px 16px); opacity: .35; }
    .step { position: relative; text-align: center; padding: 0 6px; }
    .pin {
      width: 54px; height: 54px; margin: 0 auto 16px; border-radius: 50%;
      display: grid; place-items: center; background: var(--panel); border: 2px solid var(--ink);
      font-family: var(--mono); font-size: 14px; position: relative; z-index: 1;
    }
    .step.start .pin { background: var(--teal-soft); border-color: var(--teal); color: var(--teal); }
    .step.end .pin { background: var(--teal); border-color: var(--teal); color: #fff; box-shadow: 0 0 0 6px var(--teal-soft); }
    .step h3 { font-size: 19px; margin-bottom: 6px; }
    .step p { font-size: 13.5px; color: var(--ink-soft); margin: 0; }
    .step small { display: block; font-family: var(--mono); font-size: 10.5px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin-top: 8px; }

    /* Outputs */
    .outputs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
    .out { background: var(--panel); border: 1px solid var(--line); border-radius: 14px; padding: 24px; transition: border-color .2s ease, transform .2s ease, box-shadow .2s ease; }
    .out:hover { border-color: var(--teal); transform: translateY(-3px); box-shadow: 0 14px 30px -18px rgba(24,38,32,.5); }
    .out .tag { font-family: var(--mono); font-size: 10.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--teal); background: var(--teal-soft); display: inline-block; padding: 4px 10px; border-radius: 999px; margin-bottom: 14px; }
    .out h3 { font-size: 20px; margin-bottom: 8px; }
    .out p { margin: 0; font-size: 14.5px; color: var(--ink-soft); }
    .out.feature { grid-column: span 2; background: var(--ink); color: #fff; border-color: var(--ink); display: grid; grid-template-columns: 1.1fr .9fr; gap: 24px; align-items: center; }
    .out.feature .tag { background: rgba(255,255,255,.12); color: #bfe6dd; }
    .out.feature p { color: #cdd8d2; }
    .out.feature:hover { border-color: var(--amber); }
    .sheet {
      background: #fff; color: var(--ink); border-radius: 6px; padding: 16px 18px; font-size: 12px;
      transform: rotate(2.2deg); box-shadow: 0 18px 30px -14px rgba(0,0,0,.6);
    }
    .sheet b { display: block; font-family: var(--mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--teal); margin-bottom: 8px; }
    .sheet div { display: flex; gap: 8px; padding: 6px 0; border-top: 1px dashed var(--line); line-height: 1.35; }
    .sheet div::before { content: "?"; font-family: var(--serif); color: var(--amber); font-weight: 700; }

    /* Video */
    .video-box { max-width: 820px; margin-inline: auto; text-align: center; }
    .video-poster {
      position: relative; width: 100%; aspect-ratio: 16/9; border: 1px solid var(--ink); border-radius: 12px; overflow: hidden;
      background: radial-gradient(circle at 30% 20%, var(--teal) 0%, var(--teal-deep) 70%); box-shadow: 8px 8px 0 var(--ink);
    }
    .video-poster img.logo { position: absolute; left: 50%; top: 40%; transform: translate(-50%, -50%); width: 34%; filter: brightness(0) invert(1); opacity: .95; }
    .video-poster .play {
      position: absolute; left: 50%; bottom: 14%; transform: translateX(-50%);
      display: inline-flex; align-items: center; gap: 12px; cursor: pointer;
      background: #fff; color: var(--ink); border: 0; border-radius: 999px; padding: 14px 26px;
      font-family: var(--mono); font-size: 12.5px; letter-spacing: .08em; text-transform: uppercase;
      transition: transform .2s ease;
    }
    .video-poster .play:hover { transform: translateX(-50%) scale(1.05); }
    .video-poster iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }

    /* Trust */
    .trust { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
    .panel { background: var(--panel); border: 1px solid var(--ink); padding: 30px; }
    .panel.warn { background: var(--amber-soft); border-color: var(--amber); }
    .panel h3 { font-size: 22px; margin-bottom: 14px; }
    .panel ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 10px; font-size: 15px; color: var(--ink-soft); }
    .panel li { display: flex; gap: 12px; }
    .panel li::before { content: "✓"; color: var(--teal); font-weight: 700; }
    .panel.warn li::before { content: "!"; color: var(--amber); font-family: var(--mono); }
    .panel.warn li { color: #5a3d1c; }

    /* Final CTA */
    .final {
      text-align: center; color: #fff; padding: clamp(64px, 9vw, 112px) 0;
      background:
        radial-gradient(ellipse 520px 300px at 85% 0%, rgba(201,122,43,.35), transparent 62%),
        linear-gradient(135deg, var(--teal-deep), var(--teal));
    }
    .final h2 { font-size: clamp(32px, 5vw, 54px); max-width: 760px; margin-inline: auto; }
    .final p { max-width: 540px; margin: 18px auto 34px; color: #d6ece6; font-size: 17px; }

    footer { background: var(--ink); color: #aebbb4; padding: 32px 0; font-size: 13px; }
    .foot { display: flex; flex-wrap: wrap; gap: 14px 40px; justify-content: space-between; align-items: center; }
    .foot a { color: #fff; text-decoration: none; font-family: var(--mono); font-size: 12px; letter-spacing: .08em; text-transform: uppercase; }
    .foot a:hover { color: var(--amber); }
    .foot .links { display: flex; gap: 24px; }

    /* Reveal */
    .reveal { opacity: 0; transform: translateY(18px); transition: opacity .6s ease, transform .6s ease; }
    .reveal.in { opacity: 1; transform: none; }
    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
      .reveal { opacity: 1; transform: none; transition: none; }
      .hero-art .pyramid { animation: none; }
      .btn, .dim, .out { transition: none; }
    }

    /* Responsive */
    @media (max-width: 960px) {
      .hero-grid { grid-template-columns: 1fr; }
      .hero-art { order: -1; width: min(88%, 400px); }
      .dims, .outputs, .trust { grid-template-columns: 1fr; }
      .out.feature { grid-column: auto; grid-template-columns: 1fr; }
      .journey { grid-template-columns: 1fr; gap: 28px; max-width: 420px; margin-inline: auto; }
      .journey::before { left: 27px; right: auto; top: 0; bottom: 0; width: 2px; height: auto; background: repeating-linear-gradient(180deg, var(--ink) 0 8px, transparent 8px 16px); }
      .step { display: grid; grid-template-columns: 54px 1fr; gap: 0 18px; text-align: left; align-items: start; }
      .step .pin { margin: 0; grid-row: span 3; }
      .nav-links a:not(.btn) { display: none; }
      .nav-links { gap: 14px; }
    }
    @media (max-width: 520px) {
      .cta-row .btn { width: 100%; }
      .chip { display: none; }
      .sheet { transform: none; }
    }
  </style>
<!-- share:start -->
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="https://vividnova.com/kyh/">
<link rel="icon" href="shared/assets/kyh_logo_final.png?v=20261202-143b60e">
<meta name="theme-color" content="#1f7a6d">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_IN">
<meta property="og:site_name" content="KYH — Know Your Health">
<meta property="og:title" content="KYH — Know Your Health: prepare for your doctor&#x27;s visit">
<meta property="og:description" content="KYH (Know Your Health) turns your symptoms, daily routine and diet into ranked tests, exercises and questions for your doctor. Private and free.">
<meta property="og:url" content="https://vividnova.com/kyh/">
<meta property="og:image" content="https://vividnova.com/kyh/shared/assets/og-image.png?v=20261202-143b60e">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="KYH — Know Your Health">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{"@context": "https://schema.org", "@type": "WebApplication", "name": "KYH — Know Your Health", "url": "https://vividnova.com/kyh/", "description": "KYH (Know Your Health) turns your symptoms, daily routine and diet into ranked tests, exercises and questions for your doctor. Private and free.", "applicationCategory": "HealthApplication", "operatingSystem": "Any", "inLanguage": "en", "browserRequirements": "Requires JavaScript"}</script>
<!-- share:end -->
</head>
<body>

  <header class="nav">
    <div class="wrap nav-inner">
      <a href="index.html" aria-label="KYH home"><img src="shared/assets/kyh_logo_final.png?v=20261202-143b60e" alt="KYH — Know Your Health"></a>
      <nav class="nav-links" aria-label="Primary">
        <a href="#dimensions">3 Dimensions</a>
        <a href="#journey">How it works</a>
        <a href="#outputs">What you get</a>
        <a href="#trust">Privacy</a>
        <a class="btn" href="profile.html">Start</a>
      </nav>
    </div>
  </header>

  <main>
    <!-- HERO -->
    <section class="hero" style="padding-bottom: clamp(56px, 8vw, 104px);">
      <div class="wrap hero-grid">
        <div>
          <div class="badge"><span class="dot" aria-hidden="true"></span><span><strong>Privacy first:</strong> runs in your browser. Nothing stored on a server.</span></div>
          <h1>Walk into your doctor's visit <em>prepared.</em></h1>
          <p class="lede">Answer two quick questions for a starter list of tests in about a minute. Add your routine and diet for a fuller picture in around ten, then leave with a one-page brief of questions for your doctor.</p>
          <div class="cta-row">
            <a class="btn" href="profile.html" aria-label="Start health assessment">Start assessment &rarr;</a>
            <a class="btn secondary" href="#journey">See how it works</a>
          </div>
          <p class="micro"><span>No sign-up</span><span>Runs locally</span><span>Doctor-ready summary</span></p>
        </div>
        <div class="hero-art" aria-hidden="false">
          <div class="halo"></div>
          <svg class="pyramid" viewBox="0 0 440 400" role="img" aria-label="Pyramid of three layers: Diagnostics at the base, Daily Routine in the middle, Diet at the top" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="dL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3cb7a1"/><stop offset="1" stop-color="#1f8f7b"/></linearGradient><linearGradient id="dR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c8573"/><stop offset="1" stop-color="#125a4e"/></linearGradient><linearGradient id="dT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe0cd"/><stop offset="1" stop-color="#58bda8"/></linearGradient><linearGradient id="rL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c466"/><stop offset="1" stop-color="#df9c35"/></linearGradient><linearGradient id="rR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d2902b"/><stop offset="1" stop-color="#a76a1b"/></linearGradient><linearGradient id="rT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe0a0"/><stop offset="1" stop-color="#f3c56c"/></linearGradient><linearGradient id="gL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ec96e"/><stop offset="1" stop-color="#60a24f"/></linearGradient><linearGradient id="gR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#58a049"/><stop offset="1" stop-color="#3b7835"/></linearGradient><linearGradient id="gT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3e095"/><stop offset="1" stop-color="#8cc86a"/></linearGradient><pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0V12" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width=".8"/></pattern><filter id="blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="9"/></filter><filter id="tshadow" x="-10%" y="-30%" width="120%" height="160%"><feDropShadow dx="0" dy="1.6" stdDeviation="1.1" flood-color="#0b2a22" flood-opacity=".55"/></filter></defs>
<ellipse cx="220" cy="346" rx="200" ry="30" fill="#182620" opacity=".22" filter="url(#blur)"/>
<g opacity=".95"><path transform="translate(40 40) scale(2.1)" d="M12 21s-7.5-4.6-9.5-9.2C1 8 3.5 4.5 7 5c2 .3 3.5 1.7 5 3.5C13.5 6.7 15 5.3 17 5c3.5-.5 6 3 4.5 6.8C19.5 16.4 12 21 12 21z" fill="#a9d9cd"/><g transform="translate(378 74)"><circle r="20" fill="#c6e6dd"/><path d="M3 -3 L3 -23 A23 23 0 0 1 26 -3 Z" fill="#86c8b6"/></g><g transform="translate(36 196)" fill="#86c8b6"><path d="M0 40V10" stroke="#86c8b6" stroke-width="3" stroke-linecap="round"/><path d="M0 18C-16 18 -20 3 -20 3 -5 0 0 9 0 18z"/><path d="M0 26C14 26 19 12 19 12 5 9 0 17 0 26z"/></g><path d="M296 176 H348 l8 -6 l8 6 l9 -32 l14 66 l11 -44 l8 12 H440" fill="none" stroke="#1f7a6c" stroke-opacity=".5" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>
<polygon points="83.8,218.0 220.0,263.4 220.0,362.3 33.0,300.0" fill="url(#gL)"/><polygon points="220.0,263.4 356.2,218.0 407.0,300.0 220.0,362.3" fill="url(#gR)"/><polygon points="83.8,218.0 220.0,172.6 356.2,218.0 220.0,263.4" fill="url(#gT)"/><polyline points="83.8,218.0 220.0,263.4 356.2,218.0" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.4" stroke-linejoin="round"/><line x1="220" y1="263.4" x2="220" y2="362.3" stroke="#fff" stroke-opacity=".38" stroke-width="1.2"/>
<polygon points="83.8,218.0 220.0,263.4 220.0,362.3 33.0,300.0" fill="url(#grid)"/>
<polygon points="220.0,263.4 356.2,218.0 407.0,300.0 220.0,362.3" fill="url(#grid)"/>
<polygon points="151.3,135.0 220.0,157.9 220.0,258.1 99.8,218.0" fill="url(#rL)"/><polygon points="220.0,157.9 288.7,135.0 340.2,218.0 220.0,258.1" fill="url(#rR)"/><polygon points="151.3,135.0 220.0,112.1 288.7,135.0 220.0,157.9" fill="url(#rT)"/><polyline points="151.3,135.0 220.0,157.9 288.7,135.0" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.4" stroke-linejoin="round"/><line x1="220" y1="157.9" x2="220" y2="258.1" stroke="#fff" stroke-opacity=".38" stroke-width="1.2"/>
<polygon points="220.0,50.0 167.3,135.0 220.0,152.6" fill="url(#dL)"/>
<polygon points="220.0,50.0 220.0,152.6 272.7,135.0" fill="url(#dR)"/>
<line x1="220" y1="50" x2="220" y2="152.6" stroke="#fff" stroke-opacity=".38" stroke-width="1.2"/>
<text x="220" y="113" font-size="25" text-anchor="middle" font-weight="700" fill="#fff" filter="url(#tshadow)" font-family="Georgia, 'Iowan Old Style', 'Palatino Linotype', serif" letter-spacing=".3">Diet</text>
<text x="220" y="192" font-size="25" text-anchor="middle" font-weight="700" fill="#fff" filter="url(#tshadow)" font-family="Georgia, 'Iowan Old Style', 'Palatino Linotype', serif" letter-spacing=".3">Daily Routine</text>
<text x="220" y="301" font-size="29" text-anchor="middle" font-weight="700" fill="#fff" filter="url(#tshadow)" font-family="Georgia, 'Iowan Old Style', 'Palatino Linotype', serif" letter-spacing=".3">Diagnostics</text>
<g transform="translate(220 131) scale(1.35) translate(-12 -12)" fill="#fff" stroke="none"><path d="M12 8.6c-1.7-1.3-4.7-1.2-5.9 1.3-1.3 2.7.2 7.2 2.2 8.7 1.2.9 2.3.4 3.7.2 1.4.2 2.5.7 3.7-.2 2-1.5 3.5-6 2.2-8.7-1.2-2.5-4.2-2.6-5.9-1.3z"/><path d="M12 8c.1-2.2 1.3-3.8 3.4-4.5-.1 2.2-1.2 3.8-3.4 4.5z"/></g>
<g transform="translate(220 228) scale(1.7) translate(-12 -12)" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="15.5" cy="4.2" r="1.9" fill="#fff"/><path d="M13.8 7.6 10.8 13"/><path d="M13.6 8.4 17.6 10.6 19.8 9.4"/><path d="M12.6 9.4 8.6 10.2 6.6 12.4"/><path d="M10.8 13 14.2 16 13.2 21"/><path d="M10.8 13 7 17.2 3.6 17"/></g>
<g transform="translate(220 331) scale(2.0) translate(-12 -12)" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 12.5h5l2.2-6.5 4 13 2.4-6.5h7.4"/></g>
</svg>
          <span class="chip c1">Top 10 tests</span>
          <span class="chip c2">Doctor brief</span>
        </div>
      </div>
    </section>

    <!-- THREE DIMENSIONS -->
    <section id="dimensions" class="alt">
      <div class="wrap">
        <div class="section-head reveal">
          <p class="eyebrow">Health in three dimensions</p>
          <h2>One profile. Three lenses on your health.</h2>
          <p>Generic advice is written for nobody. KYH weighs your body, symptoms and habits across the three things you can actually act on.</p>
        </div>
        <div class="dims">
          <article class="dim d1 reveal">
            <div class="num">Dimension 01</div>
            <div class="ico" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 14l2 2 4-4"/></svg></div>
            <h3>Diagnostics</h3>
            <p>Decode your symptoms into the lab tests that matter for your age, sex and risk profile.</p>
            <ul><li>Ranked top 10 tests</li><li>Why each test, what it checks</li><li>Track last done and your result</li></ul>
          </article>
          <article class="dim d2 reveal">
            <div class="num">Dimension 02</div>
            <div class="ico" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg></div>
            <h3>Daily routine</h3>
            <p>Pick the kind of day you usually have, see a calorie estimate, and get movement suited to you.</p>
            <ul><li>Two-tap typical-day estimate</li><li>Daily energy range (calories)</li><li>Optional hour-by-hour detail</li><li>Ranked top 10 exercises</li></ul>
          </article>
          <article class="dim d3 reveal">
            <div class="num">Dimension 03</div>
            <div class="ico" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg></div>
            <h3>Diet</h3>
            <p>Turn what you eat into nutrient priorities that respect your food and cuisine preferences.</p>
            <ul><li>Food-quality frequency check</li><li>Nutrient gaps ranked for you</li><li>Calorie, protein, fibre, water targets</li></ul>
          </article>
        </div>
      </div>
    </section>

    <!-- JOURNEY -->
    <section id="journey">
      <div class="wrap">
        <div class="section-head reveal">
          <p class="eyebrow">How it works</p>
          <h2>Five short steps, from <em style="color:var(--teal)">Fine</em> to <em style="color:var(--teal)">Great</em>.</h2>
          <p>A guided path, one short step at a time. Go back and adjust anything whenever you like.</p>
        </div>
        <ol class="journey" style="list-style:none;padding:0;margin:0;">
          <li class="step start reveal"><div class="pin">1</div><h3>Profile</h3><p>Your sex and age first, then lifestyle and symptoms if you like.</p></li>
          <li class="step reveal"><div class="pin">2</div><h3>Tests</h3><p>The tests worth discussing.</p></li>
          <li class="step reveal"><div class="pin">3</div><h3>Routine</h3><p>Your week, then the right exercises.</p></li>
          <li class="step reveal"><div class="pin">4</div><h3>Diet</h3><p>Your nutrient priorities.</p></li>
          <li class="step end reveal"><div class="pin" aria-label="Destination">★</div><h3>Summary</h3><p>Your Doctor Brief, summary, doctor brief and next steps.</p><small>Take it with you</small></li>
        </ol>
      </div>
    </section>

    <!-- OUTPUTS -->
    <section id="outputs" class="alt">
      <div class="wrap">
        <div class="section-head reveal">
          <p class="eyebrow">What you walk away with</p>
          <h2>Informed, not overwhelmed.</h2>
          <p>Everything you need to have a better conversation with your doctor.</p>
        </div>
        <div class="outputs">
          <article class="out feature reveal">
            <div>
              <span class="tag">Printable &middot; One page</span>
              <h3>Your Doctor Brief</h3>
              <p>A compact A4 sheet of questions to ask: top tests to discuss, exercises to check, and diet changes to confirm. Print it or save it, then take it to your clinic.</p>
            </div>
            <div class="sheet" aria-hidden="true">
              <b>Questions for my doctor</b>
              <div>Is a fasting glucose test right for me this year?</div>
              <div>Is brisk walking after dinner safe given my profile?</div>
              <div>Should I look at my vitamin D and iron intake?</div>
            </div>
          </article>
          <article class="out reveal">
            <span class="tag">Insights</span>
            <h3>Personal summary</h3>
            <p>Findings grouped by body, diagnostics, routine and diet. Save as text or print.</p>
          </article>
          <article class="out reveal">
            <span class="tag">AI-assisted</span>
            <h3>Ready-to-copy prompts</h3>
            <p>Three role-based prompts, or all together, that carry your context into the AI assistant of your choice.</p>
          </article>
          <article class="out reveal">
            <span class="tag">Learn</span>
            <h3>Curated expert videos</h3>
            <p>Reputed sources, matched to your symptoms and context.</p>
          </article>
          <article class="out reveal">
            <span class="tag">Context-aware</span>
            <h3>India-aware cut-offs</h3>
            <p>Optional BMI and waist thresholds tuned for Indian adults.</p>
          </article>
        </div>
      </div>
    </section>

    <!-- VIDEO -->
    <section id="video">
      <div class="wrap video-box reveal">
        <p class="eyebrow">Quick walkthrough</p>
        <h2 style="margin-bottom:32px;">See KYH in action</h2>
        <div class="video-poster" id="videoPoster">
          <img class="logo" src="shared/assets/kyh_logo_final.png?v=20261202-143b60e" alt="">
          <button type="button" class="play" id="playBtn" aria-label="Play the walkthrough video"><span aria-hidden="true">&#9654;</span> Watch walkthrough</button>
        </div>
      </div>
    </section>

    <!-- TRUST -->
    <section id="trust" class="alt">
      <div class="wrap">
        <div class="section-head reveal">
          <p class="eyebrow">Honest by design</p>
          <h2>Private. Clear about its limits.</h2>
        </div>
        <div class="trust">
          <div class="panel reveal">
            <h3>What KYH is</h3>
            <ul>
              <li>A preparation tool to help you ask better questions.</li>
              <li>Fully in-browser. Your answers never leave your device and nothing is stored on a server. Only the learning videos come from YouTube.</li>
              <li>Optional session memory that you can clear anytime.</li>
              <li>Built to work alongside a qualified healthcare professional.</li>
            </ul>
          </div>
          <div class="panel warn reveal">
            <h3>What it is not</h3>
            <ul>
              <li>Not medical advice or a diagnosis.</li>
              <li>Not for special-care situations such as pregnancy, recent surgery or hospitalisation, or food allergies.</li>
              <li>Not a replacement for a doctor's visit. Please consult one before acting on anything here.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- FINAL CTA -->
    <section class="final">
      <div class="wrap reveal">
        <p class="eyebrow" style="color:#bfe6dd;">Health is wealth</p>
        <h2>Invest in knowing your health today.</h2>
        <p>A starter list in a minute, the full picture in about ten. A sharper conversation with your doctor next time.</p>
        <a class="btn light" href="profile.html">Start assessment &rarr;</a>
      </div>
    </section>
  </main>

  <footer>
    <div class="wrap foot">
      <span>KYH — Know Your Health. Own Your Path. Runs entirely in your browser.</span>
      <span class="links"><a href="about.html">About</a><a href="profile.html">Profile</a></span>
    </div>
  </footer>

  <script>
    // Walkthrough video: load only on click so no third-party request is made until the visitor asks.
    (function () {
      var btn = document.getElementById('playBtn');
      var poster = document.getElementById('videoPoster');
      if (!btn || !poster) return;
      btn.addEventListener('click', function () {
        var f = document.createElement('iframe');
        f.title = 'Know Your Health - Walkthrough Video';
        f.src = 'https://www.youtube-nocookie.com/embed/harhr3ju3DI?autoplay=1';
        f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        f.referrerPolicy = 'strict-origin-when-cross-origin';
        f.allowFullscreen = true;
        poster.innerHTML = '';
        poster.appendChild(f);
      });
    })();

    // Gentle reveal on scroll.
    (function () {
      var els = document.querySelectorAll('.reveal');
      if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12 });
      els.forEach(function (e, i) { e.style.transitionDelay = (i % 3) * 70 + 'ms'; io.observe(e); });
    })();
  </script>
<script src="shared/vault.js?v=20261202-143b60e"></script>
<script src="shared/statusbar.js?v=20261202-143b60e"></script>
</body>
</html>

```

---

## File: `kyf_teaser.html`

```html
﻿<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>KYH — Know Your Health: a short walkthrough</title>
<meta name="description" content="Watch a short walkthrough of KYH, the private self-check that helps you prepare for your doctor&#x27;s visit, then start your own.">
        <style>
          * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          }

          body {
          height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #0c1222 0%, #1a2332 50%, #0c1222 100%);
          font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
          color: #f1f5f9;
          overflow: hidden;
          position: relative;
          }

          .particle {
          position: absolute;
          width: 3px;
          height: 3px;
          background: rgba(45, 212, 191, 0.22);
          border-radius: 50%;
          animation: float 22s infinite linear;
          }

          @keyframes float {
          0% { transform: translateY(100vh) scale(0); opacity: 0; }
          20% { opacity: 0.3; }
          80% { opacity: 0.3; }
          100% { transform: translateY(-60vh) scale(1.5); opacity: 0; }
          }

          .container {
          width: 100%;
          max-width: 900px;
          padding: 20px 30px;
          text-align: center;
          position: relative;
          z-index: 10;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          }

          .stage {
          position: absolute;
          width: 100%;
          max-width: 820px;
          opacity: 0;
          transform: translateY(20px);
          transition: all 1.5s cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
          }

          .stage.active {
          opacity: 1;
          transform: translateY(0);
          }

          .stage.fade-out {
          opacity: 0;
          transform: translateY(-20px);
          }

          .statement {
          font-size: 1.5rem;
          color: #94a3b8;
          max-width: 680px;
          margin: 0 auto 28px;
          line-height: 1.65;
          opacity: 0;
          transform: translateY(12px);
          transition: all 1.2s ease;
          }

          .statement.show {
          opacity: 1;
          transform: translateY(0);
          }

          .big-question {
          font-size: clamp(1.7rem, 4.1vw, 2.55rem);
          font-weight: 400;
          line-height: 1.45;
          opacity: 0;
          transform: translateY(18px);
          transition: all 1.3s ease;
          }

          .big-question.show {
          opacity: 1;
          transform: translateY(0);
          }

          .big-question strong {
          color: #2dd4bf;
          font-weight: 600;
          }

          .final {
          opacity: 0;
          transform: translateY(30px);
          transition: all 1.6s ease;
          }

          .final.show {
          opacity: 1;
          transform: translateY(0);
          }

          .final h1 {
          font-size: clamp(2.4rem, 5.4vw, 3.5rem);
          font-weight: 500;
          margin-bottom: 14px;
          letter-spacing: -0.8px;
          }

          .final h1 span {
          color: #2dd4bf;
          }

          .final .tagline {
          font-size: 1.3rem;
          color: #94a3b8;
          margin-bottom: 40px;
          font-weight: 400;
          letter-spacing: 0.3px;
          }

          .cta {
          display: inline-block;
          padding: 16px 44px;
          background: linear-gradient(135deg, #0d9488, #14b8a6);
          color: white;
          font-size: 1.15rem;
          font-weight: 600;
          text-decoration: none;
          border-radius: 50px;
          box-shadow: 0 12px 35px rgba(13, 148, 136, 0.4);
          transition: all 0.3s ease;
          }

          .cta:hover {
          transform: translateY(-3px);
          box-shadow: 0 18px 45px rgba(13, 148, 136, 0.55);
          }

          .glow {
          position: absolute;
          width: 560px;
          height: 560px;
          background: radial-gradient(circle, rgba(45, 212, 191, 0.1) 0%, transparent 70%);
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          z-index: 1;
          pointer-events: none;
          opacity: 0;
          transition: opacity 1.6s ease;
          }

          .glow.show {
          opacity: 1;
          }
        </style>
      <!-- share:start -->
<meta name="robots" content="noindex, follow">
<link rel="icon" href="shared/assets/kyh_logo_final.png?v=20261202-143b60e">
<meta name="theme-color" content="#1f7a6d">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_IN">
<meta property="og:site_name" content="KYH — Know Your Health">
<meta property="og:title" content="KYH — Know Your Health: a short walkthrough">
<meta property="og:description" content="Watch a short walkthrough of KYH, the private self-check that helps you prepare for your doctor&#x27;s visit, then start your own.">
<meta property="og:url" content="https://vividnova.com/kyh/kyf_teaser.html">
<meta property="og:image" content="https://vividnova.com/kyh/shared/assets/og-image.png?v=20261202-143b60e">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="KYH — Know Your Health">
<meta name="twitter:card" content="summary_large_image">
<!-- share:end -->
</head>
  <body>

    <div class="particle" style="left: 10%; animation-delay: 0s;"></div>
    <div class="particle" style="left: 30%; animation-delay: 5s;"></div>
    <div class="particle" style="left: 50%; animation-delay: 2.5s;"></div>
    <div class="particle" style="left: 70%; animation-delay: 7s;"></div>
    <div class="particle" style="left: 88%; animation-delay: 3.5s;"></div>

    <div class="glow" id="glow"></div>

    <div class="container">

      <!-- Stage 1 -->
      <div class="stage" id="stage1">
        <div class="statement" id="stmt1">
          Health advice is everywhere… yet almost none of it was written for your body, your symptoms, or your life.
        </div>
        <div class="big-question" id="q1">
          How do you <strong>Know</strong> what is actually good<br>
            in <em>your</em> context?
          </div>
      </div>

      <!-- Stage 2 -->
      <div class="stage" id="stage2">
        <div class="statement" id="stmt2">
          Generic lists and one-size-fits-all plans leave you guessing what truly belongs to you.
        </div>
        <div class="big-question" id="q2">
          How do you know which is truly <strong>Your</strong> path?
        </div>
      </div>

      <!-- Stage 3 -->
      <div class="stage" id="stage3">
        <div class="statement" id="stmt3">
          Health is wealth — built from the lab tests you need, the movement you do, and the diet you follow.
        </div>
        <div class="big-question" id="q3">
          It is imperative that you know your <strong>Health</strong><br>more intimately than casually.
      
        </div>
      </div>

      <!-- Final -->
      <div class="final" id="final">
        <h1>
          Know <span>Your</span> Health
        </h1>
        <div class="tagline">Personalized path to your wellness</div>
        <a href="https://vividnova.com/kyh/" class="cta" target="_blank">
          Begin with KYH →
        </a>
      </div>

    </div>

    <script>
      // Very slow, comfortable reading pace

      // ===== STAGE 1 =====
      setTimeout(() => {
      document.getElementById('stage1').classList.add('active');
      document.getElementById('stmt1').classList.add('show');
      }, 800);

      setTimeout(() => {
      document.getElementById('q1').classList.add('show');
      }, 3200);

      // ===== STAGE 2 =====
      setTimeout(() => {
      document.getElementById('stage1').classList.add('fade-out');
      }, 9500);

      setTimeout(() => {
      document.getElementById('stage2').classList.add('active');
      document.getElementById('stmt2').classList.add('show');
      }, 11000);

      setTimeout(() => {
      document.getElementById('q2').classList.add('show');
      }, 13500);

      // ===== STAGE 3 =====
      setTimeout(() => {
      document.getElementById('stage2').classList.add('fade-out');
      }, 19500);

      setTimeout(() => {
      document.getElementById('stage3').classList.add('active');
      document.getElementById('stmt3').classList.add('show');
      }, 21000);

      setTimeout(() => {
      document.getElementById('q3').classList.add('show');
      }, 23800);

      // ===== FINAL =====
      setTimeout(() => {
      document.getElementById('stage3').classList.add('fade-out');
      }, 30500);

      setTimeout(() => {
      document.getElementById('final').classList.add('show');
      document.getElementById('glow').classList.add('show');
      }, 32200);
    </script>

  </body>
</html>
```
