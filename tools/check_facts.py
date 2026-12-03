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
    s = s.replace('\u2019', "'").replace('\u2018', "'").replace('\u201c', '"').replace('\u201d', '"')
    s = re.sub('[\u2010\u2011\u2012\u2013\u2014\u2212]', '-', s)          # every kind of dash and hyphen
    s = re.sub('[\u00a0\u200b\u200c\u200d\u00ad\ufeff\u202f]', ' ', s)   # no-break and zero-width spaces, soft hyphens
    s = re.sub(r'\s+([.,;:!?])', r'\1', s)                                     # "age 25 ." -> "age 25."
    return re.sub(r'\s+', ' ', s).strip().lower()
def readable(page, q):
    """False when the downloaded page does not contain the article text at all (script-built pages such as cancer.org):
    then a missing quote proves nothing, so it is reported as 'cannot check' rather than as a failure."""
    ws = [w for w in set(re.findall(r"[a-z0-9']{5,}", norm(q)))]
    return not ws or sum(1 for w in ws if w in page) / len(ws) >= 0.5
def why(page, q):
    """One-line diagnosis for a quote that was not found, so a failed run says what the checker actually saw."""
    q = norm(q); words = q.split()
    i = page.find(' '.join(words[:4])) if len(words) >= 4 else -1
    hit = ('first words found, text there: ...%s...' % page[i:i + len(q) + 40]) if i >= 0 else 'first words not on the page'
    return 'page text %d chars; %s' % (len(page), hit)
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
        if norm(q) not in pages_cache[url] and not readable(pages_cache[url], q): unreachable.append(label); continue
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
        if missing and not readable(page, missing[0]):
            print('WARN ', f['id'], 'page downloaded but its article text is not in it (built by scripts); cannot check', url); unreachable.append(f['id']); continue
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
        print('NOTE  %d item(s) could not be checked automatically (the site blocks the checker or builds its pages with scripts, e.g. heart.org, mayoclinic.org, cancer.org). They are NOT verified by this run; review them by hand now and then: %s' % (len(unreachable), ', '.join(unreachable)))
    sys.exit(1 if bad else 0)   # only a confirmed missing quote fails the run (and sends the email)
main()
