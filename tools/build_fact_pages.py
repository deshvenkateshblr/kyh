#!/usr/bin/env python3
"""Build one share landing page and one share image per ready fact.

Why: a link to the home page gives every shared fact the same preview. Each fact now has its own address,
f/<id>.html, whose share tags carry the fact's own headline and a picture made for it, so the post in
X or WhatsApp shows that fact and brings the reader to a page that leads into KYH.

Run after editing shared/data.facts.js:  python3 tools/build_fact_pages.py
Outputs f/<id>.html and f/<id>.png (1200x630). Safe to re-run; removes pages of facts no longer ready.
"""
import os, json, subprocess, html, glob, re
from playwright.sync_api import sync_playwright

BASE = 'https://vividnova.com/kyh/'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'f')
os.makedirs(OUT, exist_ok=True)

js = ("global.window=global;require('%s/shared/data.facts.js');require('%s/shared/data.explainers.js');"
      "console.log(JSON.stringify({f:FACTS,x:EXPLAINERS}))") % (ROOT, ROOT)
data = json.loads(subprocess.check_output(['node', '-e', js]))
# Explainers are shaped like facts for the page: their `body` plays the part of `claim`.
facts = [f for f in data['f'] if f.get('status') == 'ready'] + [dict(x, claim=x['body']) for x in data['x']]
ids = [f['id'] for f in facts]
assert len(ids) == len(set(ids)), 'fact and explainer ids must be unique: ' + str([i for i in ids if ids.count(i) > 1])
e = lambda s: html.escape(s, quote=True)
KICK = {'fact': 'Did you know?', 'myth': 'Myth check', 'explainer': 'Plain English'}

def image_html(f):
    import base64
    logo = 'data:image/png;base64,' + base64.b64encode(open(os.path.join(ROOT, 'shared/assets/kyh_logo_final.png'), 'rb').read()).decode()
    size = 68 if len(f['headline']) <= 55 else 56
    csize = 32 if len(f['claim']) <= 150 else (28 if len(f['claim']) <= 200 else (25 if len(f['claim']) <= 250 else 22))
    return f"""<!doctype html><meta charset=utf-8><style>
*{{box-sizing:border-box;margin:0}}body{{width:1200px;height:630px;background:#eef0ea;font-family:Georgia,'Times New Roman',serif;color:#182620;position:relative;overflow:hidden}}
.bar{{position:absolute;left:0;right:0;bottom:0;height:18px;background:#1b7164}}
.k{{position:absolute;left:80px;top:70px;font:700 28px/1 Arial,Helvetica,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#1b7164}}
h1{{font-size:{size}px;line-height:1.12;font-weight:700}}
.main{{position:absolute;left:80px;right:80px;top:130px}}
.c{{margin-top:26px;font:{csize}px/1.4 Arial,Helvetica,sans-serif;color:#3d4a44}}
.src{{position:absolute;left:80px;bottom:70px;font:600 30px/1.3 Arial,Helvetica,sans-serif;color:#3d4a44}}
.src b{{color:#182620}}.logo{{position:absolute;right:70px;bottom:48px;height:84px}}
</style><div class=k>{e(KICK.get(f['kind'], 'Did you know?'))}</div><div class=main><h1>{e(f['headline'])}</h1><div class=c>{e(f['claim'])}</div></div>
<div class=src>Source: <b>{e(f['source']['org'])}</b><br>KYH &middot; Know Your Health</div><img class=logo src="{logo}"><div class=bar></div>"""

def page_html(f):
    url = BASE + 'f/' + f['id'] + '.html'
    img = BASE + 'f/' + f['id'] + '.png'
    desc = f['claim'] if len(f['claim']) <= 200 else f['claim'][:197].rsplit(' ', 1)[0] + '…'
    target = BASE + f['hook']['target']
    s = f['source']
    cav = f'<p class=cav>{e(f["caveat"])}</p>' if f.get('caveat') else ''
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(f['headline'])} | KYH</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="{url}">
<meta property="og:type" content="article"><meta property="og:site_name" content="KYH — Know Your Health">
<meta property="og:title" content="{e(f['source']['org'])} \u00b7 KYH Know Your Health"><meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{e(f['headline'])}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(f['source']['org'])} \u00b7 KYH Know Your Health"><meta name="twitter:description" content="{e(desc)}"><meta name="twitter:image" content="{img}">
<style>
*{{box-sizing:border-box}}body{{margin:0;background:#eef0ea;color:#182620;font:18px/1.55 Georgia,'Times New Roman',serif}}
main{{max-width:640px;margin:0 auto;padding:32px 20px 48px}}img.logo{{height:44px}}
.k{{font:700 13px Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#1b7164;margin:28px 0 8px}}
h1{{font-size:32px;line-height:1.15;margin:0 0 14px}}p{{margin:0 0 14px}}.cav{{font-size:15px;color:#3d4a44}}
.src{{font:14px Arial,sans-serif;color:#3d4a44}}.src a{{color:#1b7164}}
.cta{{background:#fff;border:1.5px solid #182620;border-radius:12px;padding:20px;margin-top:28px}}
.cta p{{font-weight:700;margin-bottom:12px}}
.btn{{display:inline-block;background:#1b7164;color:#fff;text-decoration:none;font:700 16px Arial,sans-serif;padding:13px 22px;border-radius:8px}}
.fine{{font:13px Arial,sans-serif;color:#3d4a44;margin-top:10px}}
</style></head><body><main>
<a href="{BASE}"><img class="logo" src="{BASE}shared/assets/kyh_logo_final.png" alt="KYH — Know Your Health"></a>
<div class="k">{e(KICK.get(f['kind'], 'Did you know?'))}</div>
<h1>{e(f['headline'])}</h1><p>{e(f['claim'])}</p>{cav}
<p class="src">Source: <a href="{e(s['url'])}" rel="noopener">{e(s['org'])}: {e(s['title'])}</a></p>
<div class="cta"><p>{e(f['hook']['text'])}</p><a class="btn" href="{e(target)}?ref={'explain' if f['kind'] == 'explainer' else 'fact'}-{e(f['id'])}">{e(f['hook']['cta'])}</a>
<div class="fine">Free. Private: your answers stay in your browser. Not medical advice.</div></div>
</main></body></html>"""

keep = set()
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 630})
    for f in facts:
        keep.update([f['id'] + '.html', f['id'] + '.png'])
        open(os.path.join(OUT, f['id'] + '.html'), 'w', encoding='utf-8').write(page_html(f))
        pg.set_content(image_html(f)); pg.wait_for_timeout(120)
        pg.screenshot(path=os.path.join(OUT, f['id'] + '.png'))
    b.close()
for path in glob.glob(OUT + '/*'):
    if os.path.basename(path) not in keep: os.remove(path)
print('built', len(facts), 'fact pages')
