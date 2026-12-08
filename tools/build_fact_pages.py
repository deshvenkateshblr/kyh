#!/usr/bin/env python3
"""Build one share landing page and one share image per ready fact.

Why: a link to the home page gives every shared fact the same preview. Each fact now has its own address,
f/<id>.html, whose share tags carry the fact's own headline and a picture made for it, so the post in
X or WhatsApp shows that fact and brings the reader to a page that leads into KYH.

Run after editing shared/data.facts.js:  python3 tools/build_fact_pages.py
Outputs f/<id>.html and f/<id>.png (1200x630). Safe to re-run; removes pages of facts no longer ready.
"""
import os, json, subprocess, html, glob, re, tempfile
try:
    from playwright.sync_api import sync_playwright
except ModuleNotFoundError:
    sync_playwright = None

BASE = 'https://vividnova.com/kyh/'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'f')
os.makedirs(OUT, exist_ok=True)

js = "global.window=global;require(%s);console.log(JSON.stringify(FACTS))" % json.dumps(os.path.join(ROOT, 'shared', 'data.facts.js'))
facts = [f for f in json.loads(subprocess.check_output(['node', '-e', js])) if f.get('status') == 'ready']
ids = [f['id'] for f in facts]
assert len(ids) == len(set(ids)), 'fact ids must be unique: ' + str([i for i in ids if ids.count(i) > 1])
e = lambda s: html.escape(s, quote=True)
KICK = {'fact': 'Did you know?', 'myth': 'Myth check'}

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
</style><script src="../shared/counter.js"></script></head><body><main>
<a href="{BASE}"><img class="logo" src="{BASE}shared/assets/kyh_logo_final.png" alt="KYH — Know Your Health"></a>
<div class="k">{e(KICK.get(f['kind'], 'Did you know?'))}</div>
<h1>{e(f['headline'])}</h1><p>{e(f['claim'])}</p>{cav}
<p class="src">Source: <a href="{e(s['url'])}" rel="noopener">{e(s['org'])}: {e(s['title'])}</a></p>
<div class="cta"><p>{e(f['hook']['text'])}</p><a class="btn" href="{e(target)}?ref=fact-{e(f['id'])}">{e(f['hook']['cta'])}</a>
<div class="fine">Free. Private: your answers stay in your browser. Not medical advice.</div></div>
</main></body></html>"""

keep = set()
if sync_playwright is not None:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 630})
        for f in facts:
            keep.update([f['id'] + '.html', f['id'] + '.png'])
            open(os.path.join(OUT, f['id'] + '.html'), 'w', encoding='utf-8').write(page_html(f))
            pg.set_content(image_html(f)); pg.wait_for_timeout(120)
            pg.screenshot(path=os.path.join(OUT, f['id'] + '.png'))
        b.close()
else:
    from PIL import Image, ImageDraw, ImageFont
    def font(name, size):
        for p in (os.path.join(r'C:\Windows\Fonts', name), '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'):
            if os.path.exists(p): return ImageFont.truetype(p, size)
        return ImageFont.load_default()
    def wrap_text(draw, text, fnt, max_w):
        lines, cur = [], ''
        for word in text.split():
            cand = (cur + ' ' + word).strip()
            if draw.textbbox((0, 0), cand, font=fnt)[2] <= max_w:
                cur = cand
            else:
                if cur: lines.append(cur)
                cur = word
        if cur: lines.append(cur)
        return lines
    logo_img = Image.open(os.path.join(ROOT, 'shared/assets/kyh_logo_final.png')).convert('RGBA')
    lh = 84
    logo_img = logo_img.resize((int(logo_img.width * lh / logo_img.height), lh), Image.LANCZOS)
    f_kick = font('arialbd.ttf', 28)
    f_src = font('arial.ttf', 30)
    f_src_b = font('arialbd.ttf', 30)
    for f in facts:
        keep.update([f['id'] + '.html', f['id'] + '.png'])
        open(os.path.join(OUT, f['id'] + '.html'), 'w', encoding='utf-8').write(page_html(f))
        im = Image.new('RGB', (1200, 630), '#eef0ea')
        d = ImageDraw.Draw(im)
        d.rectangle([0, 612, 1200, 630], fill='#1b7164')
        d.text((80, 64), KICK.get(f['kind'], 'Did you know?').upper(), font=f_kick, fill='#1b7164')
        hsize = 68 if len(f['headline']) <= 55 else 56
        csize = 32 if len(f['claim']) <= 150 else (28 if len(f['claim']) <= 200 else (25 if len(f['claim']) <= 250 else 22))
        f_head = font('georgiab.ttf', hsize)
        f_claim = font('arial.ttf', csize)
        y = 126
        for line in wrap_text(d, f['headline'], f_head, 1040):
            d.text((80, y), line, font=f_head, fill='#182620')
            y += int(hsize * 1.14)
        y += 22
        for line in wrap_text(d, f['claim'], f_claim, 1040):
            d.text((80, y), line, font=f_claim, fill='#3d4a44')
            y += int(csize * 1.4)
        prefix = 'Source: '
        d.text((80, 496), prefix, font=f_src, fill='#3d4a44')
        pw = d.textbbox((0, 0), prefix, font=f_src)[2]
        d.text((80 + pw, 496), f['source']['org'], font=f_src_b, fill='#182620')
        d.text((80, 534), 'KYH \u00b7 Know Your Health', font=f_src, fill='#3d4a44')
        im.paste(logo_img, (1200 - 70 - logo_img.width, 630 - 48 - lh), logo_img)
        im.save(os.path.join(OUT, f['id'] + '.png'), 'PNG')
for path in glob.glob(OUT + '/*'):
    if os.path.basename(path) not in keep: os.remove(path)
print('built', len(facts), 'fact pages')
