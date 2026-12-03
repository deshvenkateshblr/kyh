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
        if norm(q) not in pages_cache[url]: print('FAIL ', 'table row', label, 'quote not found:', q[:70], '|', why(pages_cache[url], q)); bad.append(label)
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
        if missing: print('FAIL ', f['id'], 'quote not found:', missing[0][:70], '|', why(page, missing[0])); bad.append(f['id'])
        else: print('ok   ', f['id'])
    sb, su = check_screenings({})
    bad += sb; unreachable += su
    if bad and fix:
        s = open(SRC).read()
        for i in bad:
            s = re.sub(r"(id: '%s'[\s\S]*?status: )'ready'" % re.escape(i), r"\1'verify'", s, count=1)
        open(SRC, 'w').write(s); print('demoted to verify:', ', '.join(bad))
    if unreachable:
        print('NOTE  %d item(s) could not be checked automatically (the site blocks the checker, e.g. heart.org). They are NOT verified by this run; review them by hand now and then: %s' % (len(unreachable), ', '.join(unreachable)))
    sys.exit(1 if bad else 0)   # only a confirmed missing quote fails the run (and sends the email)
main()
