import json
from playwright.sync_api import sync_playwright
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from gopath_kit.common import active_project, launch_browser, load_json, open_renderer
JS = r'''
() => {
  const issues = [];
  const vis = (el) => {
    let e = el, op = 1;
    while (e && e.nodeType === 1) {
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden') return 0;
      op *= parseFloat(cs.opacity);
      e = e.parentElement || (e.parentNode && e.parentNode.host) || null;
    }
    return op;
  };
  const sub = document.getElementById('subtitle-wrap');
  const subOn = sub && vis(sub) > 0.3 && sub.innerText.trim();
  const subR = subOn ? sub.getBoundingClientRect() : null;
  const scenes = [...document.querySelectorAll('.scene')].filter(s => vis(s) > 0.3);
  for (const sc of scenes) {
    // HTML text overflow
    for (const el of sc.querySelectorAll('*')) {
      if (!(el instanceof HTMLElement)) continue;
      if (vis(el) < 0.3) continue;
      const cs = getComputedStyle(el);
      if (el.scrollWidth > el.clientWidth + 2 && cs.overflowX !== 'visible' && el.clientWidth > 0)
        issues.push(['html-overflow-x', el.id || el.className, el.scrollWidth, el.clientWidth, el.innerText.slice(0,50)]);
      const r = el.getBoundingClientRect();
      if (r.width && (r.right > 1921 || r.left < -1 || r.bottom > 1081))
        issues.push(['offscreen', el.id || el.className, Math.round(r.left), Math.round(r.right), Math.round(r.bottom)]);
    }
    // leaf text boxes
    const boxes = [];
    const walker = document.createTreeWalker(sc, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      if (!n.textContent.trim()) continue;
      const el = n.parentElement;
      if (vis(el) < 0.3) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const r of rg.getClientRects()) {
        if (r.width < 2 || r.height < 2) continue;
        boxes.push({el, text: n.textContent.trim(), r, svg: el.ownerSVGElement || el.tagName === 'svg'});
      }
    }
    // text vs its clipping container
    for (const b of boxes) {
      let e = b.el.parentElement;
      while (e && e !== sc.parentElement) {
        const cs = getComputedStyle(e);
        if (cs.overflow !== 'visible' || e.tagName.toLowerCase() === 'svg') {
          const cr = e.getBoundingClientRect();
          if (b.r.right > cr.right + 1.5 || b.r.left < cr.left - 1.5 || b.r.bottom > cr.bottom + 1.5 || b.r.top < cr.top - 1.5)
            issues.push(['clipped', b.text.slice(0,50), e.id || e.className.baseVal || e.className, Math.round(b.r.left), Math.round(b.r.right), Math.round(cr.left), Math.round(cr.right)]);
        }
        e = e.parentElement;
      }
      // svg text vs enclosing rects/pills it sits in
      if (b.svg) {
        const svg = b.el.ownerSVGElement;
        for (const rc of svg.querySelectorAll('rect')) {
          if (vis(rc) < 0.3) continue;
          const rr = rc.getBoundingClientRect();
          const cx = (b.r.left + b.r.right)/2, cy = (b.r.top + b.r.bottom)/2;
          if (cx > rr.left && cx < rr.right && cy > rr.top && cy < rr.bottom && rr.width < 900) {
            const padL = b.r.left - rr.left, padR = rr.right - b.r.right;
            if (padL < 10 || padR < 10 || b.r.top < rr.top - 1 || b.r.bottom > rr.bottom + 1)
              issues.push(['svg-pill-pad', b.text.slice(0,60), Math.round(padL), Math.round(padR), Math.round(b.r.top-rr.top), Math.round(rr.bottom-b.r.bottom)]);
          }
        }
      }
    }
    // overlap between text boxes of different elements
    for (let i = 0; i < boxes.length; i++) for (let j = i+1; j < boxes.length; j++) {
      const a = boxes[i], c = boxes[j];
      if (a.el === c.el || a.el.contains(c.el) || c.el.contains(a.el)) continue;
      const ox = Math.min(a.r.right, c.r.right) - Math.max(a.r.left, c.r.left);
      const oy = Math.min(a.r.bottom, c.r.bottom) - Math.max(a.r.top, c.r.top);
      if (ox > 3 && oy > 3) issues.push(['text-overlap', a.text.slice(0,40), c.text.slice(0,40)]);
    }
    // content vs subtitle
    if (subR) {
      for (const b of boxes) {
        if (b.r.bottom > subR.top + 2 && b.r.top < subR.bottom)
          issues.push(['under-subtitle', b.text.slice(0,50), Math.round(b.r.bottom), Math.round(subR.top)]);
      }
      // cards/panels bottoms
      for (const el of sc.querySelectorAll('.scene-body > *, .scene-body > * > *')) {
        if (vis(el) < 0.3) continue;
        const r = el.getBoundingClientRect();
        if (r.height > 20 && r.bottom > subR.top - 16)
          issues.push(['card-near-subtitle', el.id || el.className, Math.round(r.bottom), Math.round(subR.top)]);
      }
    }
  }
  return issues;
}
'''
def main(step=0.5):
    sb = load_json(active_project()['storyboard'])
    out = {}
    with sync_playwright() as p:
        b = launch_browser(p)
        pg = open_renderer(b, sb)
        t = 0.0
        while t < sb['totalDuration']:
            pg.evaluate('(t)=>window.renderAt(t)', t)
            iss = pg.evaluate(JS)
            for i in iss:
                k = json.dumps(i[0:2] if i[0] != 'text-overlap' else i)
                out.setdefault(k, [round(t,1), i, 0])
                out[k][2] += 1
            t += step
        b.close()
    for k, v in sorted(out.items(), key=lambda kv: kv[1][0]):
        print(v[0], v[2], json.dumps(v[1], ensure_ascii=False))
    print('distinct', len(out))
    return len(out)


if __name__ == '__main__':
    main()
