#!/usr/bin/env python3
"""Make shared/assets/og-image.png (1200x630): the picture that shows when the KYH home page is shared.
Edit HEADLINE / ACCENT / SUB below, run `python3 tools/build_og_image.py`, then `python3 tools/stamp.py`."""
import os, base64
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HEADLINE, ACCENT = 'Health comes first.', 'Understand yours.'
SUB = 'Diagnostics · Daily routine · Diet — private, free, in your browser.'
logo = base64.b64encode(open(os.path.join(ROOT, 'shared/assets/kyh_logo_final.png'), 'rb').read()).decode()
html = f"""<!doctype html><meta charset=utf-8><style>
*{{margin:0;box-sizing:border-box}}body{{width:1200px;height:630px;background:#eef0ea;position:relative;overflow:hidden;font-family:Georgia,'DejaVu Serif','Times New Roman',serif}}
img{{position:absolute;left:80px;top:84px;height:200px}}
h1{{position:absolute;left:80px;top:330px;font-size:68px;line-height:1.1;color:#182620}}h1 span{{display:block;color:#1b7164}}
p{{position:absolute;left:80px;top:526px;font-size:27px;color:#4f5f57}}
.bar{{position:absolute;left:0;right:0;bottom:0;height:14px;background:#1b7164}}
</style><img src="data:image/png;base64,{logo}"><h1>{HEADLINE}<span>{ACCENT}</span></h1><p>{SUB}</p><div class=bar></div>"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 630})
    pg.set_content(html); pg.wait_for_timeout(200)
    pg.screenshot(path=os.path.join(ROOT, 'shared/assets/og-image.png')); b.close()
print('og-image.png written')
