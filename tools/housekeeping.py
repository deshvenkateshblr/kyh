#!/usr/bin/env python3
"""Periodic housekeeping for KYH. Read-only: it reports, it never edits the site.
Run it from your own computer every month or two:   python3 tools/housekeeping.py
Your computer can open pages (heart.org, Mayo Clinic, Cleveland Clinic, cancer.org, YouTube) that the weekly
GitHub check cannot, so this is where those get looked at. It prints a short report and saves it as
tools/housekeeping_report.md (not committed).

  1. Facts that need a human re-read: the ones the automatic check cannot read, and any not checked for 180 days.
  2. Every YouTube video link (tests, exercises) is still public and still the video that was added.
  3. The automatic quote check (tools/check_facts.py), run from here.
"""
import json, re, subprocess, sys, datetime, urllib.request, urllib.parse
ROOT = __file__.rsplit('/tools/', 1)[0] if '/tools/' in __file__ else '.'
TODAY = datetime.date.today()
OUT = []
def say(s=''):
    print(s); OUT.append(s)
def node(js):
    return json.loads(subprocess.check_output(['node', '-e', js], cwd=ROOT, text=True))

# ---------- 1. facts ----------
BLOCKS = ('heart.org', 'mayoclinic.org', 'clevelandclinic.org', 'cancer.org')   # pages the weekly check cannot read
say('# KYH housekeeping report, %s\n' % TODAY.isoformat())
facts = node("global.window=global;require('./shared/data.facts.js');console.log(JSON.stringify(FACTS))")
ready = [f for f in facts if f.get('status') == 'ready']
say('## 1. Facts to read by hand (%d ready facts)\n' % len(ready))
hand = [f for f in ready if any(b in f['source']['url'] for b in BLOCKS)]
old = []
for f in ready:
    try:
        d = datetime.date.fromisoformat(f.get('checked', ''))
        if (TODAY - d).days > 180: old.append((f, (TODAY - d).days))
    except ValueError:
        old.append((f, None))
say('Open each link, find the quote, and confirm the page still says it. If it does not, change the fact\'s status to \'verify\' in shared/data.facts.js (that removes its Share card).\n')
if hand:
    say('Pages the automatic check cannot read (%d):' % len(hand))
    for f in hand: say('- %s | %s | checked %s\n    %s\n    quote: "%s"' % (f['id'], f['source']['org'], f.get('checked', '?'), f['source']['url'], f['quote']))
else:
    say('None.')
if old:
    say('\nNot checked for over 180 days (%d):' % len(old))
    for f, n in old: say('- %s | %s | %s' % (f['id'], f['source']['org'], ('%d days' % n) if n is not None else 'no date'))

# ---------- 2. videos ----------
say('\n## 2. Video links')
vids = {}
for label, f, var in (('test', 'data.diagnostics.js', 'DIAG'), ('exercise', 'data.exercises.js', None)):
    js = ("global.window=global;require('./shared/%s');" % f) + (
        "const L=window.%s;" % var if var else "const L=Object.values(window).find(v=>Array.isArray(v)&&v.length>20&&v.some(e=>e&&e.video_url))||[];") + \
        "console.log(JSON.stringify(L.filter(e=>e.video_url).map(e=>[e.test||e.exercise||e.name,e.video_url])))"
    try:
        for name, url in node(js):
            m = re.search(r'(?:youtu\.be/|[?&]v=|/embed/)([A-Za-z0-9_-]{11})', url)
            if m: vids.setdefault(m.group(1), []).append('%s: %s' % (label, name))
            else: say('- NOT A YOUTUBE LINK: %s %s %s' % (label, name, url))
    except Exception as e:
        say('- could not read %s (%s)' % (f, str(e)[:60]))
bad = 0
for vid, names in sorted(vids.items()):
    url = 'https://www.youtube.com/oembed?format=json&url=' + urllib.parse.quote('https://www.youtube.com/watch?v=' + vid)
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (KYH housekeeping)'}), timeout=20) as r:
            title = json.loads(r.read().decode()).get('title', '')
        say('ok   %s  "%s"  <- %s' % (vid, title, '; '.join(names)))
    except Exception as e:
        bad += 1; say('CHECK %s  not reachable or no longer public (%s)  <- %s' % (vid, str(e)[:50], '; '.join(names)))
say('%d video links, %d to look at. If a title looks wrong for its test, the link was swapped or replaced.' % (len(vids), bad))

# ---------- 3. quote check ----------
say('\n## 3. Quote check (same as the weekly one)')
r = subprocess.run([sys.executable, 'tools/check_facts.py'], cwd=ROOT, capture_output=True, text=True)
lines = (r.stdout + r.stderr).strip().splitlines()
fails = [l for l in lines if l.startswith('FAIL')]
say('%d failed, %d could not be checked here.' % (len(fails), sum(1 for l in lines if l.startswith('WARN'))))
for l in fails: say('- ' + l)

open(ROOT + '/tools/housekeeping_report.md', 'w', encoding='utf-8').write('\n'.join(OUT) + '\n')
print('\nSaved tools/housekeeping_report.md')
