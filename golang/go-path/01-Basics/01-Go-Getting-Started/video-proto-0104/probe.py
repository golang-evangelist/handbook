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
                    if (el.closest('[hidden]')) return;
                    const r = el.getBoundingClientRect();
                    if (r.width < 2 || r.height < 2) return;
                    if (r.bottom > world.bottom + 2 || r.right > world.right + 2 || r.top < world.top - 2 || r.left < world.left - 2) {
                      bad.push((el.id || el.className || el.tagName) + ' ' + Math.round(r.top) + ',' + Math.round(r.bottom));
                    }
                  });
                  const kids = [...scene.querySelectorAll('.board > *, .col > *, .panel > *, .row > *')];
                  for (let i = 0; i < kids.length; i++) {
                    const a = kids[i].getBoundingClientRect();
                    if (kids[i].closest('[hidden]') || a.width < 8 || a.height < 8) continue;
                    for (let j = i + 1; j < kids.length; j++) {
                      if (kids[j].closest('[hidden]')) continue;
                      if (kids[i].contains(kids[j]) || kids[j].contains(kids[i])) continue;
                      if (kids[i].parentElement !== kids[j].parentElement) continue;
                      const b = kids[j].getBoundingClientRect();
                      const overlap = !(a.right <= b.left + 2 || b.right <= a.left + 2 || a.bottom <= b.top + 2 || b.bottom <= a.top + 2);
                      if (overlap) bad.push('overlap ' + (kids[i].id || kids[i].className) + ' / ' + (kids[j].id || kids[j].className));
                    }
                  }
                  scene.querySelectorAll('.card, .panel, .call, .code, .mini, .fact, .choice, .form').forEach((el) => {
                    if (el.closest('[hidden]')) return;
                    if (el.scrollHeight > el.clientHeight + 3 || el.scrollWidth > el.clientWidth + 3) {
                      bad.push('clip ' + (el.id || el.className));
                    }
                  });
                  return bad.slice(0, 12);
                }"""
            )
            early = {
                "array-zero": ["#copy-code", "#ask-code", "#array-copy", "#array-predict", "#array-lock", "#array-now", "#array-types"],
                "array-contract": ["#array-zero-panel", "#array-copy", "#array-predict", "#copy-code", "#ask-code"],
                "array-predict": ["#array-zero-panel", "#array-copy", "#array-lock", "#copy-code", "#array-code"],
                "array-answer": ["#array-types", "#copy-code", "#array-zero-panel", "#array-lock", "#array-code"],
                "slice-header": ["#hdr-t-wrap", "#slice-make", "#slice-note", "#slice-words", "#slice-now"],
                "slice-cap": ["#slice-diagram", "#slice-steps", "#slice-note"],
                "map": ["#map-order", "#map-ok", "#map-nil-row", "#map-nil-call"],
                "map-nil": ["#map-rows", "#map-ok", "#map-order", "#map-now"],
                "map-range": ["#map-code", "#map-ok", "#map-nil-row", "#map-nil-call", "#map-sort", "#map-now"],
                "struct": ["#prod-a", "#prod-p", "#tag-shelf-wrap", "#struct-literals", "#struct-tags-call", "#struct-map-copy", "#struct-copy-facts"],
                "struct-copy": ["#struct-steps", "#struct-form-call", "#struct-literals"],
                "safe-copy": ["#safe-limit-stage", "#safe-predict"],
                "safe-answer": ["#safe-pred-steps"],
                "choose": ["#choose-set", "#choose-table"],
                "trap-setup": ["#trap-note", "#trap-danger", "#trap-view", "#trap-windows"],
                "append-grow": ["#append-trace-panel", "#append-spec", "#append-rule-keep", "#append-rules", "#append-steps", "#append-side"],
                "append-answer": ["#append-steps", "#append-side", "#append-trace-panel"],
                "recap": ["#recap-list", "#recap-shelf-panel", "#recap-checks", "#recap-body"],
                "recap-append": ["#recap-body", "#recap-shelf-panel"],
                "recap-rest": ["#recap-body", "#recap-shelf-panel"],
                "recap-shelf": ["#recap-cards", "#recap-list"],
                "choose-set": ["#choose-four", "#choose-table", "#choose-session", "#set-why", "#set-note"],
            }
            future_lines = {
                "array-zero": ("#array-code", 1),
                "slice-header": ("#slice-code", 1),
                "slice-cap": ("#slice-code", 0),
                "map": ("#map-code", 0),
                "map-nil": ("#map-code", 7),
                "struct": ("#struct-code", 4),
                "struct-copy": ("#struct-code", 8),
                "trap-setup": ("#trap-code", 2),
                "safe-copy": ("#safe-copy-code", 3),
            }
            line_windows = {
                "map-nil": ("#map-code", 4, 7),
                "struct-copy": ("#struct-code", 7, 8),
            }
            if probe["name"] in early:
                leaked = page.evaluate(
                    """(sels) => sels.filter((sel) => {
                      const el = document.querySelector(sel);
                      return el && !el.hidden && getComputedStyle(el).display !== 'none';
                    })""",
                    early[probe["name"]],
                )
                if leaked:
                    overflow = overflow + ["early " + ", ".join(leaked)]
            if probe["name"] in future_lines:
                block, last_ready = future_lines[probe["name"]]
                leaked_lines = page.evaluate(
                    """([sel, lastReady]) => {
                      const block = document.querySelector(sel);
                      if (!block) return ['missing ' + sel];
                      return [...block.querySelectorAll('.ln')]
                        .filter((ln) => Number(ln.dataset.ln) > lastReady && !ln.hidden && getComputedStyle(ln).display !== 'none')
                        .map((ln) => ln.dataset.ln);
                    }""",
                    [block, last_ready],
                )
                if leaked_lines:
                    overflow = overflow + ["future-lines " + ",".join(leaked_lines)]
            if probe["name"] in line_windows:
                block, first_ready, last_ready = line_windows[probe["name"]]
                leaked_window = page.evaluate(
                    """([sel, firstReady, lastReady]) => {
                      const block = document.querySelector(sel);
                      if (!block) return ['missing ' + sel];
                      return [...block.querySelectorAll('.ln')]
                        .filter((ln) => {
                          const n = Number(ln.dataset.ln);
                          const visible = !ln.hidden && getComputedStyle(ln).display !== 'none';
                          return visible && (n < firstReady || n > lastReady);
                        })
                        .map((ln) => ln.dataset.ln);
                    }""",
                    [block, first_ready, last_ready],
                )
                if leaked_window:
                    overflow = overflow + ["window-lines " + ",".join(leaked_window)]
            if probe["name"] == "roadmap-lit":
                dim = page.evaluate(
                    """() => [...document.querySelectorAll('#road-cards > .card')]
                      .filter((card) => card.hidden || Number(card.style.opacity) < 0.99)
                      .map((card) => card.querySelector('h3')?.textContent || card.className)"""
                )
                if dim:
                    overflow = overflow + ["dim " + ", ".join(dim)]
            if probe["name"] == "recap-append":
                recap_cards = page.evaluate(
                    """() => [...document.querySelectorAll('#recap-cards .recap-card')]
                      .filter((card) => !card.hidden)
                      .map((card) => card.querySelector('h3')?.textContent || card.className)"""
                )
                if recap_cards != ["append"]:
                    overflow = overflow + ["recap-append-visible " + ", ".join(recap_cards)]
            if probe["name"] == "recap-rest":
                recap_cards = page.evaluate(
                    """() => [...document.querySelectorAll('#recap-cards .recap-card')]
                      .filter((card) => !card.hidden)
                      .map((card) => card.querySelector('h3')?.textContent || card.className)"""
                )
                if recap_cards != ["Struct"]:
                    overflow = overflow + ["recap-rest-visible " + ", ".join(recap_cards)]
            if probe["name"] == "map":
                map_rows = page.evaluate(
                    """() => [...document.querySelectorAll('#map-rows .pair')]
                      .filter((row) => !row.hidden)
                      .map((row) => row.textContent.replace(/\\s+/g, ' ').trim())"""
                )
                if len(map_rows) != 1 or "Ana" not in map_rows[0]:
                    overflow = overflow + ["map-visible " + ", ".join(map_rows)]
            if probe["name"] == "recap":
                recap_cards = page.evaluate(
                    """() => [...document.querySelectorAll('#recap-cards .recap-card')]
                      .filter((card) => !card.hidden)
                      .map((card) => card.querySelector('h3')?.textContent || card.className)"""
                )
                if recap_cards != ["Slice"]:
                    overflow = overflow + ["recap-visible " + ", ".join(recap_cards)]
            if probe["name"] == "roadmap":
                early_cards = page.evaluate(
                    """() => [...document.querySelectorAll('#road-cards > .card')]
                      .filter((card) => !card.hidden)
                      .map((card) => card.querySelector('h3')?.textContent || card.className)"""
                )
                if early_cards != ["Slice []T"]:
                    overflow = overflow + ["roadmap-visible " + ", ".join(early_cards)]
            if probe["name"] in ("open-first", "choose-first"):
                sel = "#open-cards > .card" if probe["name"] == "open-first" else "#choose-four > .card"
                early_cards = page.evaluate(
                    """(sel) => [...document.querySelectorAll(sel)]
                      .filter((card) => !card.hidden)
                      .map((card) => card.querySelector('h3')?.textContent || card.className)""",
                    sel,
                )
                if len(early_cards) != 1:
                    overflow = overflow + [probe["name"] + "-visible " + ", ".join(early_cards)]
            print(probe["name"], "overflow", overflow)
        browser.close()


if __name__ == "__main__":
    main()
