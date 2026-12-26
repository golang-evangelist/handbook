from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
HTML = (ROOT / "lecture.html").resolve().as_uri()
OUT = ROOT / "qa"
OUT.mkdir(exist_ok=True)


def main() -> None:
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1920, "height": 1080})
        page.goto(f"{HTML}?capture=1")
        page.wait_for_function("window.DURATION && document.fonts.status === 'loaded'")
        probes = page.evaluate("window.PROBES()")
        for probe in probes:
            page.evaluate("t => window.render(t)", probe["t"])
            page.screenshot(path=str(OUT / f"{probe['name']}.png"))
            overflow = page.evaluate(
                """() => {
                  const world = document.getElementById('world').getBoundingClientRect();
                  const scene = document.querySelector('.scene.on');
                  const bad = [];
                  scene.querySelectorAll('*').forEach((el) => {
                    const r = el.getBoundingClientRect();
                    if (r.width < 2 || r.height < 2) return;
                    if (r.bottom > world.bottom + 2 || r.right > world.right + 2 || r.top < world.top - 2 || r.left < world.left - 2) {
                      bad.push((el.id || el.className || el.tagName) + ' ' + Math.round(r.top) + ',' + Math.round(r.bottom));
                    }
                  });
                  const kids = [...scene.querySelectorAll('.board > *, .col > *, .panel > *, .row > *')];
                  for (let i = 0; i < kids.length; i++) {
                    const a = kids[i].getBoundingClientRect();
                    if (a.width < 8 || a.height < 8) continue;
                    for (let j = i + 1; j < kids.length; j++) {
                      if (kids[i].contains(kids[j]) || kids[j].contains(kids[i])) continue;
                      if (kids[i].parentElement !== kids[j].parentElement) continue;
                      const b = kids[j].getBoundingClientRect();
                      const overlap = !(a.right <= b.left + 2 || b.right <= a.left + 2 || a.bottom <= b.top + 2 || b.bottom <= a.top + 2);
                      if (overlap) bad.push('overlap ' + (kids[i].id || kids[i].className) + ' / ' + (kids[j].id || kids[j].className));
                    }
                  }
                  scene.querySelectorAll('.card, .panel, .call, .code, .mini, .fact, .choice, .form').forEach((el) => {
                    if (el.scrollHeight > el.clientHeight + 3 || el.scrollWidth > el.clientWidth + 3) {
                      bad.push('clip ' + (el.id || el.className));
                    }
                  });
                  return bad.slice(0, 12);
                }"""
            )
            if probe["name"] == "roadmap-lit":
                dim = page.evaluate(
                    """() => [...document.querySelectorAll('#road-cards > .card')]
                      .filter((card) => Number(card.style.opacity) < 0.99)
                      .map((card) => card.querySelector('h3')?.textContent || card.className)"""
                )
                if dim:
                    overflow = overflow + ["dim " + ", ".join(dim)]
            print(probe["name"], "overflow", overflow)
        browser.close()


if __name__ == "__main__":
    main()
