import json
from playwright.sync_api import sync_playwright
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from gopath_kit.common import active_project, launch_browser, load_json, open_renderer

sb = load_json(active_project()['storyboard'])
JS = r'''
(si) => {
  const sub = document.getElementById('subtitle-wrap');
  const txt = document.getElementById('subtitle-text') || sub;
  if (!sub || getComputedStyle(sub).opacity < 0.3 || !sub.innerText.trim()) return null;
  const sr = txt.getBoundingClientRect();
  const sc = document.getElementById('scene-' + si);
  let low = 0, who = '';
  const eff = (el) => { let e = el, op = 1; while (e && e !== sc.parentElement) { const cs = getComputedStyle(e); if (cs.visibility==='hidden'||cs.display==='none') return 0; op *= parseFloat(cs.opacity); e = e.parentElement; } return op; };
  for (const el of sc.querySelectorAll('*')) {
    if (eff(el) < 0.3) continue;
    const tag = el.tagName.toLowerCase();
    const isBox = ['div','rect','table','tr','td','svg','li'].includes(tag) && (getComputedStyle(el).borderTopWidth !== '0px' || getComputedStyle(el).backgroundColor !== 'rgba(0, 0, 0, 0)' || tag==='rect' || tag==='svg');
    const hasText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (!isBox && !hasText) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    if (r.bottom > low) { low = r.bottom; who = el.id || el.className.baseVal || el.className || tag; }
  }
  return [Math.round(low), Math.round(sr.top), Math.round(sr.top - low), String(who).slice(0,40), sub.innerText.split('\n').length];
}
'''
res = {}
with sync_playwright() as p:
    b = launch_browser(p)
    pg = open_renderer(b, sb)
    for s in sb['subtitles']:
        t = (s['start'] + s['end']) / 2
        si = [x['index'] for x in sb['scenes'] if x['start'] <= t < x['end']][0]
        pg.evaluate('(t)=>window.renderAt(t)', t)
        r = pg.evaluate(JS, si)
        if not r: continue
        key = (si, len(s['lines']))
        if key not in res or r[2] < res[key][2]:
            res[key] = [round(t,1)] + r
    b.close()
for k in sorted(res):
    print('scene', k[0], 'lines', k[1], 't', res[k][0], 'contentBottom', res[k][1], 'subTop', res[k][2], 'gap', res[k][3], res[k][4])
