from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
HTML = (ROOT / "lecture.html").resolve().as_uri()
OUT = ROOT / "qa"
OUT.mkdir(exist_ok=True)


def main() -> None:
    failed = 0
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
                  if (!scene) return ['no active scene'];
                  scene.querySelectorAll('*').forEach((el) => {
                    if (el.closest('[hidden]')) return;
                    const r = el.getBoundingClientRect();
                    if (r.width < 2 || r.height < 2) return;
                    if (r.bottom > world.bottom + 2 || r.right > world.right + 2 || r.top < world.top - 2 || r.left < world.left - 2) {
                      bad.push((el.id || el.className || el.tagName) + ' ' + Math.round(r.top) + ',' + Math.round(r.bottom));
                    }
                  });
                  scene.querySelectorAll('.card, .panel, .call, .code, .mbox').forEach((el) => {
                    if (el.closest('[hidden]')) return;
                    if (el.scrollHeight > el.clientHeight + 3 || el.scrollWidth > el.clientWidth + 3) {
                      bad.push('clip ' + (el.id || el.className));
                    }
                  });
                  return bad.slice(0, 12);
                }"""
            )
            spoiler = page.evaluate(
                """(name) => {
                  const hiddenAnswer = {
                    'l1-life-predict': '#l1-life-ans',
                    'l1-trap-predict': '#l1-trap-ans',
                    'l2-trap-predict': '#l2-trap-ans',
                    'l3-ptr-predict': '#l3-ptr-ans',
                    'l5-trap-predict': '#l5-trap-ans',
                    'l6-range-predict': '#l6-range-ans',
                    'self-predict': null,
                  };
                  const sel = hiddenAnswer[name];
                  if (name === 'self-predict') {
                    const text = document.getElementById('self-a').textContent;
                    return text.includes('hidden') ? [] : ['self-test answer leaked'];
                  }
                  if (!sel) return [];
                  const el = document.querySelector(sel);
                  return el && !el.hidden ? [name + ' answer visible'] : [];
                }""",
                probe["name"],
            )
            status = "OK" if not overflow and not spoiler else "FAIL"
            if status == "FAIL":
                failed += 1
            print(f"{status} {probe['name']} t={probe['t']} overflow {overflow} spoiler {spoiler}", flush=True)
        browser.close()
    if failed:
        raise SystemExit(f"{failed} probes failed")
    print(f"all {len(probes)} probes passed", flush=True)


if __name__ == "__main__":
    main()
