/* Deterministic module renderer. window.loadStoryboard(sb, plan) + window.renderAt(t). */
(function () {
  let SB = null, PLAN = null, scenes = [];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function $(id) { return document.getElementById(id); }

  function highlight(line) {
    let s = esc(line.replace(/\t/g, "  "));
    s = s.replace(/(\/\/.*)$/g, '<span class="cm">$1</span>');
    s = s.replace(/(&quot;.*?&quot;|".*?"|`.*?`)/g, '<span class="str">$1</span>');
    s = s.replace(/\b(package|import|func|var|const|type|struct|map|chan|go|defer|return|if|else|for|range|switch|case|default|break|continue|fallthrough)\b/g, '<span class="kw">$1</span>');
    s = s.replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="num">$1</span>');
    return s;
  }

  function svgIcon(kind) {
    const c = 'fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"';
    const icons = {
      car: '<svg viewBox="0 0 160 90"><path ' + c + ' d="M18 58h124l-12-26H48z"/><circle cx="46" cy="64" r="10" ' + c + '/><circle cx="116" cy="64" r="10" ' + c + '/></svg>',
      ship: '<svg viewBox="0 0 160 90"><path ' + c + ' d="M18 52h124l-14 22H34z"/><path ' + c + ' d="M48 52V24h40l18 28"/><path ' + c + ' d="M70 24V12"/></svg>',
      bike: '<svg viewBox="0 0 160 90"><circle cx="40" cy="60" r="16" ' + c + '/><circle cx="120" cy="60" r="16" ' + c + '/><path ' + c + ' d="M40 60l28-30h30l22 30M68 30l14 30"/></svg>',
      van: '<svg viewBox="0 0 180 90"><rect x="16" y="24" width="96" height="36" rx="6" ' + c + '/><path ' + c + ' d="M112 34h28l16 16v10h-44z"/><circle cx="48" cy="68" r="10" ' + c + '/><circle cx="136" cy="68" r="10" ' + c + '/></svg>',
      book: '<svg viewBox="0 0 180 120"><path ' + c + ' d="M18 22 H78 V102 H18 Z"/><path ' + c + ' d="M102 22 H162 V102 H102 Z"/><path ' + c + ' d="M78 22 C90 34 90 90 78 102"/><path ' + c + ' d="M102 22 C90 34 90 90 102 102"/><path ' + c + ' d="M30 42 H66 M30 58 H66 M114 42 H150 M114 58 H150"/></svg>',
      house: '<svg viewBox="0 0 160 110"><path ' + c + ' d="M24 52 L80 16 L136 52 V96 H24 Z"/><rect x="68" y="64" width="24" height="32" ' + c + '/></svg>',
      sw: '<svg viewBox="0 0 90 140"><rect x="24" y="10" width="42" height="120" rx="21" ' + c + '/><circle cx="45" cy="42" r="14" ' + c + '/></svg>',
      alarm: '<svg viewBox="0 0 160 100"><path ' + c + ' d="M36 74h88l-12-40a32 32 0 0 0-64 0z"/><path ' + c + ' d="M80 22v-10M40 36l-12-8M120 36l12-8"/></svg>',
      shield: '<svg viewBox="0 0 120 120"><path ' + c + ' d="M60 12 L104 28 V62 C104 88 84 104 60 112 C36 104 16 88 16 62 V28 Z"/></svg>',
      mic: '<svg viewBox="0 0 120 120"><rect x="44" y="16" width="32" height="52" rx="16" ' + c + '/><path ' + c + ' d="M32 58a28 28 0 0 0 56 0M60 86v16M44 102h32"/></svg>',
      disc: '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="40" ' + c + '/><circle cx="60" cy="60" r="10" ' + c + '/></svg>',
      drawer: '<svg viewBox="0 0 140 110"><rect x="18" y="18" width="104" height="76" rx="8" ' + c + '/><path ' + c + ' d="M18 52h104"/><circle cx="70" cy="36" r="4" ' + c + '/><circle cx="70" cy="72" r="4" ' + c + '/></svg>',
      gate: '<svg viewBox="0 0 140 110"><path ' + c + ' d="M20 90 V30 H120 V90"/><path ' + c + ' d="M40 90 V48 H100 V90"/><circle cx="88" cy="70" r="4" ' + c + '/></svg>',
      machine: '<svg viewBox="0 0 140 140"><rect x="28" y="12" width="84" height="116" rx="10" ' + c + '/><rect x="42" y="28" width="56" height="36" rx="4" ' + c + '/><rect x="46" y="92" width="48" height="18" rx="3" ' + c + '/></svg>',
      plates: '<svg viewBox="0 0 160 120"><ellipse cx="80" cy="88" rx="52" ry="12" ' + c + '/><ellipse cx="80" cy="68" rx="52" ry="12" ' + c + '/><ellipse cx="80" cy="48" rx="52" ry="12" ' + c + '/></svg>',
      basket: '<svg viewBox="0 0 150 110"><path ' + c + ' d="M28 40 H122 L112 92 H38 Z"/><path ' + c + ' d="M48 40 C48 18 102 18 102 40"/></svg>',
      wrench: '<svg viewBox="0 0 140 110"><path ' + c + ' d="M28 78 L78 28"/><circle cx="96" cy="28" r="16" ' + c + '/><path ' + c + ' d="M88 20 L104 36"/></svg>',
      ticket: '<svg viewBox="0 0 150 100"><rect x="18" y="18" width="114" height="64" rx="8" ' + c + '/><path ' + c + ' d="M50 18 v64"/><circle cx="34" cy="50" r="6" ' + c + '/></svg>',
      coins: '<svg viewBox="0 0 150 100"><ellipse cx="48" cy="62" rx="28" ry="12" ' + c + '/><ellipse cx="48" cy="50" rx="28" ry="12" ' + c + '/><ellipse cx="102" cy="58" rx="28" ry="12" ' + c + '/></svg>',
      socket: '<svg viewBox="0 0 120 120"><rect x="22" y="22" width="76" height="76" rx="12" ' + c + '/><circle cx="46" cy="60" r="7" ' + c + '/><circle cx="74" cy="60" r="7" ' + c + '/></svg>',
      tree: '<svg viewBox="0 0 160 120"><circle cx="80" cy="22" r="12" ' + c + '/><circle cx="40" cy="70" r="12" ' + c + '/><circle cx="120" cy="70" r="12" ' + c + '/><path ' + c + ' d="M80 34 L40 58 M80 34 L120 58"/></svg>',
      bricks: '<svg viewBox="0 0 160 110"><rect x="18" y="58" width="54" height="34" rx="4" ' + c + '/><rect x="86" y="58" width="54" height="34" rx="4" ' + c + '/><rect x="52" y="18" width="54" height="34" rx="4" ' + c + '/></svg>',
      road: '<svg viewBox="0 0 280 120"><path ' + c + ' d="M16 78 H264"/><path ' + c + ' d="M16 42 H264"/><path ' + c + ' d="M48 60 H78 M108 60 H138 M168 60 H198 M228 60 H250"/><path ' + c + ' d="M70 42 V96"/><path ' + c + ' d="M150 42 V96"/></svg>',
      waiter: '<svg viewBox="0 0 120 120"><circle cx="60" cy="28" r="12" ' + c + '/><path ' + c + ' d="M60 40 v36 M40 58 h40 M48 100 l12-24 12 24"/></svg>',
      question: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" ' + c + '/><path ' + c + ' d="M40 40 a12 12 0 1 1 14 12 v8"/><circle cx="50" cy="72" r="3" fill="currentColor"/></svg>',
      keys: '<svg viewBox="0 0 140 90"><rect x="12" y="22" width="116" height="50" rx="8" ' + c + '/><path ' + c + ' d="M28 40 h12 M48 40 h12 M68 40 h12 M88 40 h12 M38 56 h64"/></svg>',
      voice: '<svg viewBox="0 0 120 100"><path ' + c + ' d="M24 28 h52 a16 16 0 0 1 0 32 H48 L28 78 V60 H24 a16 16 0 0 1 0-32z"/></svg>',
      back: '<svg viewBox="0 0 120 120"><path ' + c + ' d="M86 38 A34 34 0 1 1 60 26"/><path ' + c + ' d="M60 12 L60 40 L86 26 Z"/></svg>',
      shop: '<svg viewBox="0 0 420 220"><path ' + c + ' d="M40 96 H380 V196 H40 Z"/><path ' + c + ' d="M28 96 L70 36 H350 L392 96"/><path ' + c + ' d="M70 36 L92 96 M140 36 L148 96 M210 36 V96 M280 36 L272 96 M350 36 L328 96"/><rect x="78" y="124" width="70" height="72" ' + c + '/><rect x="176" y="118" width="68" height="50" ' + c + '/><rect x="272" y="118" width="68" height="50" ' + c + '/><circle cx="210" cy="168" r="8" ' + c + '/></svg>',
      carton: '<svg viewBox="0 0 280 160"><rect x="24" y="36" width="232" height="96" rx="16" ' + c + '/><circle cx="78" cy="84" r="22" ' + c + '/><circle cx="140" cy="84" r="22" ' + c + '/><circle cx="202" cy="84" r="22" ' + c + '/></svg>'
    };
    return icons[kind] || icons.question;
  }

  function artFor(sceneId) {
    const map = {
      "00-intro.learn": "question",
      "01-core.why": "van",
      "01-core.design": "drawer",
      "01-core.compile": "book",
      "01-core.predict-types": "gate",
      "01-core.runbuild": "mic",
      "01-core.gc": "book",
      "01-core.goroutines": "waiter",
      "01-core.predict-go": "gate",
      "01-core.parts": "bricks",
      "02-core.layers": "tree",
      "02-core.init": "ticket",
      "02-core.layout": "gate",
      "02-core.predict-import": "house",
      "02-core.locks": "drawer",
      "02-core.daily": "keys",
      "02-core.deps": "shield",
      "03-core.zero": "ticket",
      "03-core.bool": "sw",
      "03-core.numbers": "coins",
      "03-core.predict-conv": "coins",
      "03-core.floats": "coins",
      "03-core.strings": "book",
      "03-core.consts": "ticket",
      "03-core.pointers": "house",
      "03-core.predict-copy": "house",
      "05-core.func": "machine",
      "05-core.errors": "basket",
      "05-core.variadic": "basket",
      "05-core.defer": "plates",
      "05-core.methods": "ticket",
      "05-core.embed": "bricks",
      "06-core.guard": "road",
      "06-core.switch": "gate",
      "06-core.loops": "wrench",
      "06-core.predict-break": "house",
      "06-core.panic": "alarm",
      "11-deep.compat": "socket",
      "11-deep.toolchain": "machine",
      "12-deep.gopath": "drawer",
      "13-deep.more-types": "book",
      "14-deep.make": "basket",
      "15-deep.deferloop": "plates",
      "16-deep.machine": "road",
      "16-deep.habits": "keys"
    };
    if (map[sceneId]) return map[sceneId];
    if (/^00-intro/.test(sceneId)) return "shop";
    if (/^01-core|^11-deep/.test(sceneId)) return "van";
    if (/^02-core|^12-deep/.test(sceneId)) return "tree";
    if (/^03-core|^13-deep/.test(sceneId)) return "coins";
    if (/^04-core|^14-deep/.test(sceneId)) return "basket";
    if (/^05-core|^15-deep/.test(sceneId)) return "machine";
    if (/^06-core|^16-deep/.test(sceneId)) return "road";
    if (/^07-recap|^17-end|^10-deep/.test(sceneId)) return "book";
    return null;
  }

  function iconForText(text) {
    const t = String(text || "").toLowerCase();
    if (/^01\.01|introduction/.test(t)) return "van";
    if (/^01\.02|starting a project/.test(t)) return "tree";
    if (/^01\.03|primitive/.test(t)) return "coins";
    if (/^01\.04|collection/.test(t)) return "carton";
    if (/^01\.05|functions and methods/.test(t)) return "machine";
    if (/^01\.06|program flow/.test(t)) return "road";
    if (/predict|question/.test(t)) return "question";
    if (/type along|keyboard|gofmt|format/.test(t)) return "keys";
    if (/say it|explain/.test(t)) return "voice";
    if (/come back|review/.test(t)) return "back";
    if (/c \/ c\+\+|race/.test(t)) return "car";
    if (/java|cargo|ship/.test(t)) return "ship";
    if (/python|bicycle/.test(t)) return "bike";
    if (/go:|delivery|van/.test(t)) return "van";
    if (/go run|rehearsal/.test(t)) return "mic";
    if (/go build|album/.test(t)) return "disc";
    if (/airport|security|shield/.test(t)) return "shield";
    if (/bool|switch|true/.test(t)) return "sw";
    if (/pointer|house|address/.test(t)) return "house";
    if (/panic|alarm/.test(t)) return "alarm";
    if (/defer|plate/.test(t)) return "plates";
    if (/func|vending|machine/.test(t)) return "machine";
    if (/error|courier|parcel/.test(t)) return "basket";
    if (/internal|gate|lock/.test(t)) return "gate";
    if (/drawer|lowercase/.test(t)) return "drawer";
    if (/loop|for |wrench/.test(t)) return "wrench";
    if (/guard|road/.test(t)) return "road";
    if (/\b(shop|prices?|orders?|accounts?)\b/.test(t) && !/order data|folder/.test(t)) return "shop";
    if (/binary|compile|runtime/.test(t)) return "disc";
    if (/concurren|goroutine|waiter/.test(t)) return "waiter";
    if (/language|library|string|book/.test(t)) return "book";
    if (/explicit|error|basket/.test(t)) return "basket";
    if (/slice|array|carton|collection/.test(t)) return "carton";
    if (/map|cloak/.test(t)) return "drawer";
    if (/struct|form|field/.test(t)) return "ticket";
    if (/const|iota|ticket/.test(t)) return "ticket";
    if (/module|import|tree|path/.test(t)) return "tree";
    if (/\b(zero|coins?|numbers?|int|float|int64)\b/.test(t)) return "coins";
    if (/alias|byte|rune/.test(t)) return "book";
    return null;
  }

  function applyAccent(plan) {
    const accent = plan.accent || "#38BDF8";
    document.documentElement.style.setProperty("--accent", accent);
    const dots = $("dots");
    dots.innerHTML = "";
    const n = Number(plan.lessonNumber || 0);
    const fillAll = plan.segment === "07-recap" || plan.segment === "17-end";
    for (let i = 1; i <= 6; i++) {
      const d = document.createElement("div");
      d.className = "dot" + ((fillAll || i === n) ? " on" : "");
      dots.appendChild(d);
    }
    $("lnum").textContent = plan.lessonNumber ? String(plan.lessonNumber).padStart(2, "0") : "M1";
    const label = plan.moduleLabel || "BASIC / MODULE.01";
    $("lctx").textContent = plan.lessonNumber && !/\/ 06/.test(label)
      ? (label + " · 0" + plan.lessonNumber + " / 06")
      : label;
  }

  function codePanel(panel, sp) {
    const wrap = document.createElement("div");
    wrap.className = "codepanel hidden";
    wrap.dataset.panel = panel.panel;
    wrap.dataset.el = "panel-" + panel.panel;
    if ((panel.opts || []).indexOf("hidden") >= 0) wrap.dataset.never = "1";
    const font = (sp.geometry && sp.geometry.fontPx) || 30;
    const lh = (sp.geometry && sp.geometry.lineHeight) || 1.45;
    let decl = 0;
    (panel.opts || []).forEach(function (o) {
      const m = /^decl=(\d+)$/.exec(o);
      if (m) decl = Number(m[1]);
    });
    const lines = String(panel.show || "").replace(/\n$/, "").split("\n");
    wrap.innerHTML = '<div class="codebar"><span class="dots3"><i></i><i></i><i></i></span><span>' + esc(panel.file || "main.go") + '</span></div><pre class="code" style="font-size:' + font + "px;line-height:" + lh + '">' +
      lines.map(function (ln, i) {
        const div = decl && i === decl ? " divline" : "";
        return '<div class="cline' + div + '" data-line="' + (i + 1) + '"><span class="ln">' + (i + 1) + "</span><span>" + highlight(ln) + "</span></div>";
      }).join("") + "</pre>";
    return wrap;
  }

  function terminalEl() {
    const term = document.createElement("div");
    term.className = "term hidden";
    term.dataset.el = "term";
    term.innerHTML = '<div class="tl">terminal</div><div class="tout"></div>';
    return term;
  }

  function buildScene(sp, sbScene) {
    const root = document.createElement("div");
    root.className = "scene" + (sp.layout === "divider" ? " divider" : "") + (sp.layout === "title" ? " titlelay" : "");
    root.dataset.id = sp.id;
    const stackedFlow = (sp.steps || []).some(function (st) {
      return (st.actions || []).some(function (a) { return /^C\d$/.test(a.pos || ""); });
    });
    if (stackedFlow) root.dataset.stacked = "1";
    const layout = sp.layout || "split";
    const body = document.createElement("div");
    body.className = "layout-" + layout;
    body.style.height = "100%";
    body.style.position = "relative";
    const panels = sp.code || [];
    const termRight = sp.geometry && /right column/.test(sp.geometry.terminal || "");
    const leftPct = (sp.geometry && sp.geometry.columns && /(\d+)%/.exec(sp.geometry.columns)) ? RegExp.$1 : "46";

    if (layout === "title" || layout === "divider") {
      body.innerHTML = '<div class="' + (layout === "divider" ? "divider-wrap" : "title-wrap") + '" data-slot="center"></div>';
    } else if (layout === "split") {
      body.innerHTML = '<div class="split" style="grid-template-columns:minmax(0,' + leftPct + 'fr) minmax(0,' + (100 - Number(leftPct)) + 'fr)"><div class="colstack" data-slot="left"></div><div class="colstack" data-slot="right"><div data-slot="bottom"></div></div></div>';
    } else if (layout === "compare") {
      body.innerHTML = '<div class="lead" data-slot="T"></div><div class="compare"><div class="colstack" data-slot="left"></div><div class="colstack" data-slot="right"></div></div><div class="colstack" data-slot="bottom"></div>';
    } else if (layout === "grid2x2") {
      body.innerHTML = '<div class="lead" data-slot="T"></div><div class="grid2" data-slot="grid"></div><div data-slot="bottom"></div>';
    } else if (layout === "grid2x3" || layout === "columns3") {
      const hasCode = panels.length > 0;
      if (hasCode && layout === "columns3") {
        body.innerHTML = '<div class="split" style="grid-template-columns:minmax(0,45fr) minmax(0,55fr)"><div class="colstack" data-slot="left"></div><div class="colstack" data-slot="grid"><div class="lead" data-slot="T"></div><div data-slot="bottom"></div></div></div>';
      } else {
        body.innerHTML = '<div class="lead" data-slot="T"></div><div class="grid3" data-slot="grid"></div><div data-slot="bottom"></div>';
      }
    } else if (layout === "flow" || layout === "timeline") {
      body.innerHTML = '<div class="flowlay"><div class="lead" data-slot="T"></div><div class="flowbody' + (panels.length ? " has-code" : "") + '"><div class="colstack" data-slot="left"></div><div><div class="flowrow" data-slot="flow"></div><div class="midstack" data-slot="mid"></div></div><div class="rightstack" data-slot="right"></div></div><div class="colstack" data-slot="stack"></div><div data-slot="bottom"></div></div>';
    } else if (layout === "nested") {
      body.innerHTML = '<div class="lead" data-slot="T"></div><div class="nested" data-slot="outer"><div class="innerrow"><div class="inner" data-slot="inner-L"></div><div class="inner" data-slot="inner-R"></div></div></div><div data-slot="bottom"></div>';
    } else if (layout === "table") {
      body.innerHTML = '<table class="dec"><thead data-slot="head"></thead><tbody data-slot="rows"></tbody></table><div data-slot="bottom"></div>';
    } else if (layout === "recap") {
      body.innerHTML = '<div class="recap" data-slot="recap"></div><div data-slot="bottom"></div>';
    } else if (layout === "quiz") {
      body.innerHTML = '<div class="lead" data-slot="T"></div><div data-slot="quiz"></div>';
      for (let r = 1; r <= 3; r++) {
        const row = document.createElement("div");
        row.className = "quizrow";
        row.innerHTML = '<div data-slot="row' + r + '"></div><div data-slot="row' + r + '-R"></div>';
        body.querySelector('[data-slot="quiz"]').appendChild(row);
      }
    } else {
      body.innerHTML = '<div class="colstack" data-slot="stack"></div>';
    }

    const artKind = artFor(sp.id);
    const predict = /predict/i.test(sp.phaseTag || "") || /predict/.test(sp.id || "");
    const artLayouts = { split: 1, compare: 1, table: 1, quiz: 1, nested: 1 };
    const skipArt = sp.id === "03-core.zero";
    const hasCards = (sp.steps || []).some(function (st) {
      return (st.actions || []).some(function (a) { return a.op === "card" || a.op === "warn" || a.op === "bad" || a.op === "ok"; });
    });
    const cardCount = (sp.steps || []).reduce(function (n, st) {
      return n + (st.actions || []).filter(function (a) { return a.op === "card" || a.op === "warn" || a.op === "bad" || a.op === "ok"; }).length;
    }, 0);
    if (predict && (layout === "split" || layout === "compare")) {
      const art = document.createElement("div");
      art.className = "predict-art";
      art.dataset.illu = "1";
      art.dataset.predict = "1";
      art.style.opacity = "0";
      art.innerHTML = svgIcon("question");
      const host = body.querySelector('[data-slot="right"]') || body;
      host.insertBefore(art, host.firstChild);
    } else if (artKind && artLayouts[layout] && !skipArt && sp.id !== "06-core.guard" && !(panels.length && cardCount >= 2)) {
      const art = document.createElement("div");
      art.className = panels.length ? "art" : "scene-art";
      art.dataset.illu = "1";
      art.style.opacity = "0";
      art.style.color = "var(--accent)";
      art.innerHTML = svgIcon(artKind);
      if (panels.length) {
        art.style.minHeight = "220px";
        const svg = art.querySelector("svg");
        if (svg) svg.style.height = "220px";
      }
      const host = body.querySelector('[data-slot="right"]') || body;
      if (layout === "split" || layout === "compare") host.insertBefore(art, host.firstChild);
      else if (layout === "nested") {
        const outer = body.querySelector('[data-slot="outer"]');
        if (outer) outer.insertBefore(art, outer.firstChild);
        else body.appendChild(art);
      } else {
        const bottom = body.querySelector('[data-slot="bottom"]');
        if (bottom && bottom.parentNode) bottom.parentNode.insertBefore(art, bottom);
        else body.appendChild(art);
      }
    }

    panels.forEach(function (panel) {
      const wrap = codePanel(panel, sp);
      let left = body.querySelector('[data-slot="left"]') || body;
      if (layout === "compare" && panel.panel === "B") left = body.querySelector('[data-slot="right"]') || left;
      left.appendChild(wrap);
    });

    if (panels.length || layout === "split") {
      const term = terminalEl();
      const host = termRight ? (body.querySelector('[data-slot="right"]') || body) : (body.querySelector('[data-slot="left"]') || body);
      host.appendChild(term);
    }

    if (layout === "timeline") {
      const fb = body.querySelector(".flowbody");
      if (fb) fb.style.display = "none";
      const stack = body.querySelector('[data-slot="stack"]');
      if (stack) { stack.style.flex = "1"; stack.style.gap = "12px"; stack.style.marginTop = "16px"; }
    }
    root.appendChild(body);
    root._plan = sp;
    root._sb = sbScene;
    return root;
  }

  function placeOrdered(parent, el, pos) {
    const rank = function (p) {
      const m = /^(?:R|L|C|S|B)?(\d+)$/.exec(p || "");
      return m ? Number(m[1]) : 0;
    };
    const mine = rank(pos);
    const kids = [...parent.children].filter(function (n) { return n.dataset && n.dataset.pos; });
    const next = kids.find(function (n) { return rank(n.dataset.pos) > mine; });
    const bottom = parent.querySelector(':scope > [data-slot="bottom"]');
    if (next) parent.insertBefore(el, next);
    else if (bottom) parent.insertBefore(el, bottom);
    else parent.appendChild(el);
  }

  function slotFor(sceneEl, pos) {
    const p = String(pos || "");
    const named = sceneEl.querySelector('[data-el="' + p + '"]');
    if (named && !/^row/.test(p)) return named;
    const direct = sceneEl.querySelector('[data-slot="' + p + '"]');
    if (direct) return direct;
    if (/^cell|^col/.test(p)) return sceneEl.querySelector('[data-slot="grid"]') || sceneEl.querySelector('[data-slot="recap"]') || sceneEl;
    if (p === "T" || p === "C-top" || p === "T-right") return sceneEl.querySelector('[data-slot="T"]') || sceneEl.querySelector('[data-slot="center"]') || sceneEl;
    const center = sceneEl.querySelector('[data-slot="center"]');
    if (center && (p === "C" || /^C-/.test(p))) return center;
    const flow = sceneEl.querySelector('[data-slot="flow"]');
    const coded = !!sceneEl.querySelector(".codepanel");
    const stacked = sceneEl.dataset.stacked === "1";
    if (/^S\d$/.test(p)) return flow || sceneEl;
    if (/^C\d$/.test(p) || p === "C") return sceneEl.querySelector('[data-slot="mid"]') || flow || sceneEl;
    if (/^R\d*$/.test(p)) return sceneEl.querySelector('[data-slot="right"]') || flow || sceneEl;
    if (/^L\d*$/.test(p)) return sceneEl.querySelector('[data-slot="left"]') || flow || sceneEl;
    if (p === "outer") return sceneEl.querySelector('[data-slot="outer"]') || sceneEl;
    if (p === "inner-L" || p === "inner-R") return sceneEl.querySelector('[data-slot="' + p + '"]') || sceneEl;
    if (/^B/.test(p)) return sceneEl.querySelector('[data-slot="bottom"]') || sceneEl;
    if (p === "stack-top" || p === "stack-bottom") return sceneEl.querySelector('[data-slot="right"]') || sceneEl;
    if (/^row/.test(p)) return sceneEl.querySelector('[data-slot="' + p + '"]') || sceneEl.querySelector('[data-slot="stack"]') || sceneEl;
    if (/^C-/.test(p)) return sceneEl.querySelector('[data-slot="center"]') || sceneEl;
    return sceneEl.querySelector('[data-slot="stack"]') || sceneEl.querySelector('[data-slot="right"]') || sceneEl.querySelector('[data-slot="center"]') || sceneEl;
  }

  function setReveal(el, t, start, dur) {
    if (!el) return;
    const p = ease((t - start) / (dur || 0.35));
    el.style.opacity = String(p);
    el.style.transform = "translateY(" + ((1 - p) * 12).toFixed(2) + "px)";
  }

  function cueTime(scene, cueId) {
    const cues = scene.cues || [];
    for (let i = 0; i < cues.length; i++) if (cues[i].id === cueId) return cues[i].start || 0;
    return 0;
  }

  function actionsOf(planScene, sbScene) {
    const out = [];
    (planScene.steps || []).forEach(function (st) {
      const start = cueTime(sbScene, st.cue);
      (st.actions || []).forEach(function (a) { out.push({ a: a, at: start + (a.delay || 0) }); });
    });
    return out;
  }

  function textOf(a) { return (a.text || []).join(" "); }
  function titleOf(el) {
    const h = el && (el.querySelector("h3") || el.querySelector(".nt"));
    return h ? h.textContent : "";
  }

  function addExtra(el, text) {
    if (!el || !text) return;
    let box = el.querySelector(".extras");
    if (!box) { box = document.createElement("div"); box.className = "extras"; el.appendChild(box); }
    if (![...box.children].some(function (n) { return n.textContent === text; })) {
      const line = document.createElement("div");
      line.className = "extra-line";
      line.textContent = text;
      box.appendChild(line);
    }
  }

  function applyAction(sceneEl, item, t) {
    const a = item.a;
    const at = item.at;
    const on = t >= at;
    const op = a.op;
    if (op === "code" || op === "swap") {
      sceneEl.querySelectorAll(".codepanel").forEach(function (p) {
        if (p.dataset.never === "1") return;
        if (op === "swap" && p.dataset.panel === a.old) {
          const fade = t < at ? 1 : (1 - ease((t - at) / 0.4));
          p.style.opacity = String(fade);
          if (t >= at + 0.4) p.classList.add("hidden");
        }
        if (p.dataset.panel === a.panel) { p.classList.remove("hidden"); setReveal(p, t, at, 0.35); }
      });
      if (op === "swap") {
        const term = sceneEl.querySelector('[data-el="term"]');
        if (term && on) { term.querySelector(".tout").innerHTML = ""; term.querySelector(".tout").dataset.lines = ""; }
      }
      return;
    }
    if (op === "hl") {
      if (!on) return;
      const panel = sceneEl.querySelector('.codepanel[data-panel="' + a.panel + '"]');
      if (!panel) return;
      const want = String(a.lines || "").split(/[^0-9]+/).filter(Boolean).map(Number);
      panel.querySelectorAll(".cline").forEach(function (ln) {
        const n = Number(ln.dataset.line);
        ln.className = "cline" + (ln.classList.contains("divline") ? " divline" : "") + (want.indexOf(n) >= 0 ? (a.mode === "coral" ? " coral" : a.mode === "amber" ? " amber" : " active") : " dim");
      });
      return;
    }
    if (op === "out" || op === "fail") {
      const term = sceneEl.querySelector('[data-el="term"]');
      if (!term || !on) return;
      term.classList.remove("hidden");
      term.style.opacity = "1";
      if (op === "fail") term.classList.add("err");
      const line = textOf(a);
      const box = term.querySelector(".tout");
      if (box.dataset.lines == null) box.dataset.lines = "";
      const key = at + "|" + line;
      if (box.dataset.lines.indexOf(key) < 0) {
        box.dataset.lines += key + "\n";
        const div = document.createElement("div");
        div.textContent = line;
        box.appendChild(div);
      }
      return;
    }
    if (op === "countdown") return;
    if (op === "anim") { if (on) applyAnim(sceneEl, a, t, at); return; }
    if (op === "arrow") { if (on) drawArrow(sceneEl, a, t, at); return; }
    if (op === "hide" || op === "set" || op === "focus") {
      const target = sceneEl.querySelector('[data-el="' + a.id + '"]');
      if (!target) return;
      if (op === "hide") target.style.opacity = on ? String(1 - ease((t - at) / 0.3)) : target.style.opacity;
      if (op === "set") {
        const nt = target.querySelector(".nt") || target.querySelector("h3") || target;
        if (!target.dataset.before) target.dataset.before = nt.textContent;
        nt.textContent = on ? (a.after || textOf(a)) : target.dataset.before;
      }
      if (op === "focus") {
        sceneEl.querySelectorAll(".focus").forEach(function (n) { n.classList.remove("focus"); });
        if (on) target.classList.add("focus");
      }
      return;
    }
    if (op === "head") {
      const head = sceneEl.querySelector('[data-slot="head"]');
      if (!head) return;
      if (!head.dataset.built) {
        head.innerHTML = "<tr>" + (a.text || []).map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") + "</tr>";
        head.dataset.built = "1";
      }
      head.style.opacity = on ? "1" : "0";
      return;
    }
    if (op === "row") {
      const tb = sceneEl.querySelector('[data-slot="rows"]');
      if (!tb) return;
      let tr = tb.querySelector('[data-el="' + a.id + '"]');
      if (!tr) {
        tr = document.createElement("tr");
        tr.dataset.el = a.id;
        tr.innerHTML = (a.text || []).map(function (c) { return "<td>" + esc(c) + "</td>"; }).join("");
        tb.appendChild(tr);
      }
      setReveal(tr, t, at, 0.3);
      if (on) {
        tb.querySelectorAll("tr").forEach(function (r) { r.classList.remove("spot"); });
        tr.classList.add("spot");
      }
      return;
    }
    if (op === "item") {
      const col = sceneEl.querySelector('[data-el="' + a.id + '"]');
      if (!col || !on) return;
      let ul = col.querySelector("ul");
      if (!ul) { ul = document.createElement("ul"); col.appendChild(ul); }
      const label = textOf(a);
      if (![...ul.children].some(function (li) { return li.textContent === label; })) {
        const li = document.createElement("li");
        li.textContent = label;
        li.dataset.at = String(at);
        ul.appendChild(li);
      }
      [...ul.children].forEach(function (li) {
        if (li.textContent !== label) return;
        if (t < at) { li.style.opacity = "0"; return; }
        setReveal(li, t, at, 0.3);
      });
      return;
    }

    const id = a.id || (op + "-" + at);
    let el = sceneEl.querySelector('[data-el="' + id + '"]');
    if (!el && on) {
      const cls = op === "card" || op === "warn" || op === "bad" || op === "ok" ? "card" : op === "q" ? "qcard" : op === "note" || op === "alert" ? "callout" : "node";
      el = document.createElement("div");
      el.dataset.el = id;
      el.className = cls;
      el.style.opacity = "0";
      if (op === "warn") el.classList.add("amber");
      if (op === "bad" || op === "alert") el.classList.add("coral");
      if (op === "ok") el.classList.add("ok");
      if (op === "card" || op === "warn" || op === "bad" || op === "ok") {
        const title = (a.text || [])[0] || "";
        const body = (a.text || []).slice(1).join(" ");
        const layoutName = sceneEl._plan && sceneEl._plan.layout;
        const dense = layoutName === "split";
        const ic = (layoutName === "timeline" || dense) ? null : (iconForText(title) || iconForText(title + " " + body));
        el.innerHTML = (ic ? '<div class="ico">' + svgIcon(ic) + "</div>" : "") + (title ? "<h3>" + esc(title) + "</h3>" : "") + (body ? "<p>" + esc(body) + "</p>" : "");
      } else if (op === "node") {
        const title = (a.text || [])[0] || "";
        const titleLay = sceneEl._plan && (sceneEl._plan.layout === "title" || sceneEl._plan.layout === "divider");
        const splitish = sceneEl._plan && (sceneEl._plan.layout === "split" || sceneEl._plan.layout === "compare");
        const nested = sceneEl._plan && sceneEl._plan.layout === "nested";
        const flowish = sceneEl._plan && sceneEl._plan.layout === "flow";
        const ic = titleLay || splitish || nested || flowish || a.pos === "T" || a.pos === "C-top" || /^B/.test(a.pos || "") ? null : (sceneEl.dataset.id === "01-core.compile" && /Binary/.test(title) ? "book" : sceneEl.dataset.id === "01-core.gc" && /Order data|Old receipt|receipt/.test(title) ? "book" : sceneEl.dataset.id === "01-core.gc" && /Garbage/.test(title) ? "basket" : iconForText(title));
        el.dataset.before = title;
        el.innerHTML = (ic && title !== "?" ? '<div class="ico">' + svgIcon(ic) + "</div>" : "") + '<div class="nt">' + esc(title) + "</div>" + ((a.text || [])[1] ? '<div class="nb">' + esc(a.text[1]) + "</div>" : "");
      } else {
        el.textContent = op === "q" ? ("Pause & Predict: " + textOf(a)) : (textOf(a) || "");
      }
      let parent = slotFor(sceneEl, a.pos);
      if (op === "note" || op === "alert") parent = sceneEl.querySelector('[data-slot="bottom"]') || parent;
      if (op === "card" && /^col/.test(a.pos || "") && sceneEl.querySelector('[data-slot="recap"]')) parent = sceneEl.querySelector('[data-slot="recap"]');
      el.dataset.pos = a.pos || "";
      if (a.pos === "outer") parent.insertBefore(el, parent.firstChild);
      else placeOrdered(parent, el, a.pos);
      const lesson = /^(01\.0[1-6])/.exec(titleOf(el));
      if (lesson) {
        const colors = { "01.01": "#39C6F4", "01.02": "#4F8FF7", "01.03": "#8585F4", "01.04": "#32C7B0", "01.05": "#AD91F5", "01.06": "#70B7E8" };
        el.style.borderColor = colors[lesson[1]];
        const ico = el.querySelector(".ico");
        if (ico) ico.style.color = colors[lesson[1]];
      }
    }
    if (!el) return;
    if (op === "hide") {
      el.style.opacity = on ? String(1 - ease((t - at) / 0.3)) : el.style.opacity;
      return;
    }
    if (op === "set") {
      const nt = el.querySelector(".nt") || el.querySelector("h3") || el;
      if (!el.dataset.before) el.dataset.before = nt.textContent;
      nt.textContent = on ? (a.after || textOf(a)) : el.dataset.before;
    }
    if (op === "focus") {
      sceneEl.querySelectorAll(".focus").forEach(function (n) { n.classList.remove("focus"); });
      if (on) el.classList.add("focus");
    }
    if (op === "anim") { applyAnim(sceneEl, a, t, at); return; }
    if (op === "arrow" && on) { drawArrow(sceneEl, a, t, at); return; }
    if (["card", "node", "note", "warn", "bad", "ok", "q", "alert"].indexOf(op) >= 0) setReveal(el, t, at, 0.35);
  }

  function quotesOf(desc) {
    const quotes = [];
    String(desc || "").replace(/"([^"]+)"/g, function (_, q) { quotes.push(q); return _; });
    return quotes;
  }

  function targetOf(sceneEl, desc) {
    const m = /\[([^\]]+)\]/.exec(desc || "");
    return m ? sceneEl.querySelector('[data-el="' + m[1] + '"]') : null;
  }

  function applyAnim(sceneEl, a, t, at) {
    const desc = a.desc || "";
    const quotes = quotesOf(desc);
    if (/Fill the left 80%|show pareto bar/.test(desc)) {
      let bar = sceneEl.querySelector('[data-el="pareto-bar"]');
      if (!bar) {
        bar = document.createElement("div");
        bar.className = "barwrap";
        bar.dataset.el = "pareto-bar";
        bar.innerHTML = "<i></i>";
        const lead = sceneEl.querySelector('[data-slot="T"]');
        if (lead && lead.parentNode) lead.parentNode.insertBefore(bar, lead.nextSibling);
        else sceneEl.appendChild(bar);
      }
      bar.style.opacity = "1";
      if (/Fill the left 80%/.test(desc)) {
        bar.querySelector("i").style.width = (t < at ? 0 : 80 * ease((t - at) / 0.6)).toFixed(2) + "%";
        return;
      }
    }
    if (/Flash a small shield/.test(desc)) {
      const svg = sceneEl.querySelector("svg.arrows");
      if (svg && t >= at) {
        let sh = svg.querySelector('[data-el="shield-flash"]');
        if (!sh) {
          sh = document.createElementNS("http://www.w3.org/2000/svg", "g");
          sh.dataset.el = "shield-flash";
          sh.innerHTML = '<path d="M0 -16 L14 -10 V2 C14 12 6 18 0 22 C-6 18 -14 12 -14 2 V-10 Z" fill="none" stroke="#F59E0B" stroke-width="3"></path>';
          svg.appendChild(sh);
        }
        const lab = svg.querySelector('[data-el$="-lab"]');
        const x = lab ? Number(lab.getAttribute("x") || 900) : 900;
        const y = lab ? Number(lab.getAttribute("y") || 220) + 36 : 250;
        sh.setAttribute("transform", "translate(" + x + " " + y + ")");
        sh.style.opacity = String(0.35 + 0.65 * Math.abs(Math.sin((t - at) * 6)));
      }
      return;
    }
    if (/Pulse the phase tag/.test(desc)) {
      $("phase").classList.toggle("pulse", t >= at && t < at + 0.8);
      return;
    }
    if (/Pulse the lesson progress dots/.test(desc)) {
      document.querySelectorAll(".dot").forEach(function (d) { d.classList.toggle("pulse", t >= at && t < at + 0.9); });
      return;
    }
    if (/Draw (five|seven) wagons|Highlight wagons/.test(desc)) {
      drawWagons(sceneEl, desc, t, at);
      return;
    }
    if (/cursor hops across the wagons|Ghost cursor steps through/.test(desc)) {
      moveWagonCursor(sceneEl, desc, t, at);
      return;
    }
    if (/beside the output/.test(desc) && quotes.length) {
      const term = sceneEl.querySelector('[data-el="term"]');
      if (term && t >= at) addExtra(term, quotes[0].replace(/\\n/g, " "));
      return;
    }
    if (/scoreboard tiles/.test(desc)) {
      let board = sceneEl.querySelector('[data-el="scoreboard"]');
      if (!board) {
        board = document.createElement("div");
        board.className = "scoreboard";
        board.dataset.el = "scoreboard";
        board.innerHTML = '<div class="tile" data-tile="bool"> </div><div class="tile" data-tile="int"> </div><div class="tile" data-tile="string"> </div><div class="tile" data-tile="ptr"> </div>';
        (sceneEl.querySelector('[data-slot="right"]') || sceneEl).appendChild(board);
      }
      setReveal(board, t, at, 0.35);
      return;
    }
    if (/straight horizontal road/.test(desc)) {
      let road = sceneEl.querySelector('[data-el="guard-road"]');
      if (!road) {
        road = document.createElement("div");
        road.className = "road";
        road.dataset.el = "guard-road";
        road.innerHTML = '<div class="lane"></div><div class="dot" style="left:18px"></div><div style="position:absolute;left:48px;top:78px;font-size:22px">errNotOK</div><div style="position:absolute;left:210px;top:78px;font-size:22px">errInvalid</div><div style="position:absolute;right:12px;top:8px;font-size:22px;font-weight:800">charge()</div>';
        (sceneEl.querySelector('[data-slot="right"]') || sceneEl).appendChild(road);
      }
      setReveal(road, t, at, 0.35);
      return;
    }
    if (/green dot travels/.test(desc)) {
      const road = sceneEl.querySelector('[data-el="guard-road"] .dot');
      if (road && t >= at) road.style.left = (18 + 520 * ease((t - at) / 1.2)).toFixed(1) + "px";
      return;
    }
    if (/diagonal strike/.test(desc)) {
      const old = sceneEl.querySelector('[data-el="old"]');
      if (old && t >= at) old.classList.add("strike");
      return;
    }
    if (/one waiter icon hopping/.test(desc)) {
      let box = sceneEl.querySelector('[data-el="waiters"]');
      if (!box) {
        box = document.createElement("div");
        box.dataset.el = "waiters";
        box.className = "art waiters";
        box.style.color = "var(--accent)";
        box.style.display = "flex";
        box.innerHTML = '<div style="flex:1;text-align:center">' + svgIcon("waiter") + '<div style="font-size:22px;font-weight:700;color:var(--text)">One waiter, many tables</div></div><div style="flex:1;text-align:center">' + svgIcon("waiter") + svgIcon("waiter") + svgIcon("waiter") + '<div style="font-size:22px;font-weight:700;color:var(--text)">Several waiters at once</div></div>';
        const bottom = sceneEl.querySelector('[data-slot="bottom"]') || sceneEl;
        const callout = bottom.querySelector(".callout, .note");
        if (callout) bottom.insertBefore(box, callout);
        else bottom.appendChild(box);
      }
      setReveal(box, t, at, 0.35);
      return;
    }

    if (/Attach a price tag/.test(desc)) {
      const chip = [...sceneEl.querySelectorAll(".chip")].find(function (n) { return n.childNodes[0] && n.childNodes[0].textContent === "Prices"; })
        || [...sceneEl.querySelectorAll(".chip")].find(function (n) { return /^Prices/.test(n.textContent); });
      if (chip && t >= at && !chip.querySelector(".tag")) {
        const tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = quotes[0] || "2000 cents";
        chip.appendChild(tag);
      }
      return;
    }
    if (/small arrow links the core bar/.test(desc)) {
      let lab = sceneEl.querySelector('[data-el="postpone-label"]');
      if (!lab) {
        lab = document.createElement("div");
        lab.dataset.el = "postpone-label";
        lab.className = "callout";
        lab.textContent = quotes[0] || "Safe to postpone";
        const bar = sceneEl.querySelector('[data-el="pareto-bar"]');
        if (bar && bar.parentNode) bar.parentNode.insertBefore(lab, bar.nextSibling);
        else sceneEl.appendChild(lab);
      }
      setReveal(lab, t, at, 0.35);
      return;
    }
    if (/Fill the left 80%/.test(desc) || sceneEl.querySelector('[data-el="bar"]')) {
      /* bar is created below when the fill action runs; keep going */
    }

    const add = /^(Add to|Add under|Add a muted|Add a chip|Add a lock icon|Add "|Show a small line|Show "|Add )/.test(desc);
    if (add) {
      const target = targetOf(sceneEl, desc) || sceneEl.querySelector('[data-el="sub"]') || sceneEl.querySelector('[data-el="shop"]');
      if (target && t >= at) quotes.slice(0, 1).forEach(function (q) { addExtra(target, q); });
      if (target) return;
    }

    const lineHint = /(?:line|Line)\s+(\d+)/.exec(desc);
    if (lineHint && quotes.length) {
      const panel = [...sceneEl.querySelectorAll(".codepanel")].find(function (p) { return !p.classList.contains("hidden"); }) || sceneEl.querySelector(".codepanel");
      if (panel) {
        let hint = panel.querySelector('[data-hint="' + lineHint[1] + '"]');
        if (!hint) {
          hint = document.createElement("div");
          hint.className = "codehint";
          hint.dataset.hint = lineHint[1];
          hint.textContent = quotes[quotes.length - 1];
          panel.appendChild(hint);
        }
        setReveal(hint, t, at, 0.3);
      }
      if (/Underline|Glow/.test(desc) && t >= at) markCode(sceneEl, quotes[0]);
      return;
    }
    if (/^Underline /.test(desc) && quotes.length) {
      if (t >= at) markCode(sceneEl, quotes[0]);
      return;
    }
    if (/return arrow/.test(desc)) {
      drawReturnArrow(sceneEl, t, at, quotes[0] || "");
      return;
    }
    if (/Highlight the "8"/.test(desc)) return;

    if (/Pulse|Spotlight|highlight|Underline|Glow|Flash|Sweep|outline|arrow|Underline/i.test(desc) && !quotes.length) return;

    const wantsChips = /chip|pill|Pills appear/i.test(desc);
    if (!wantsChips) {
      const target = targetOf(sceneEl, desc);
      if (target && quotes.length && t >= at) quotes.forEach(function (q) { addExtra(target, q); });
      if (quotes.length) return;
    }

    const key = "anim-" + desc.length + "-" + desc.slice(0, 28).replace(/\W/g, "");
    let box = sceneEl.querySelector('[data-el="' + key + '"]');
    if (!box) {
      box = document.createElement("div");
      box.dataset.el = key;
      box.className = "chiprow";
      box.style.display = "flex";
      box.style.flexWrap = "wrap";
      box.style.justifyContent = "center";
      box.style.width = "100%";
      if (quotes.length) {
        box.innerHTML = quotes.map(function (q, i) {
          return '<span class="chip lit" data-chip="' + i + '" style="opacity:0">' + esc(q) + "</span>";
        }).join("");
      } else return;
      const target = targetOf(sceneEl, desc);
      const host = target && target.parentNode ? target.parentNode : (sceneEl.querySelector('[data-slot="bottom"]') || sceneEl.querySelector('[data-slot="center"]') || sceneEl);
      if (target && target.parentNode) target.parentNode.insertBefore(box, target.nextSibling);
      else host.appendChild(box);
    }
    const chips = box.querySelectorAll("[data-chip]");
    if (chips.length && /one by one|light up left to right/.test(desc)) {
      chips.forEach(function (chip, i) { setReveal(chip, t, at + i * 0.18, 0.25); });
      box.style.opacity = "1";
      } else {
      setReveal(box, t, at, 0.35);
      chips.forEach(function (chip) { chip.style.opacity = "1"; });
    }
    const lessonColors = { "01.01": "#39C6F4", "01.02": "#4F8FF7", "01.03": "#8585F4", "01.04": "#32C7B0", "01.05": "#AD91F5", "01.06": "#70B7E8" };
    box.querySelectorAll(".chip").forEach(function (chip) {
      const key = (chip.textContent || "").trim().slice(0, 5);
      if (lessonColors[key]) {
        chip.style.borderColor = lessonColors[key];
        chip.style.color = lessonColors[key];
      }
    });
  }

  function moveWagonCursor(sceneEl, desc, t, at) {
    const row = sceneEl.querySelector('[data-el="wagons7"]');
    if (!row || t < at) return;
    let cur = row.querySelector(".wagon-cursor");
    if (!cur) {
      cur = document.createElement("div");
      cur.className = "wagon-cursor";
      cur.style.cssText = "position:absolute;width:18px;height:18px;border-radius:50%;background:#F59E0B;box-shadow:0 0 12px #F59E0B;pointer-events:none;";
      row.style.position = "relative";
      row.appendChild(cur);
    }
    const wagons = [...row.querySelectorAll(".wagon")];
    if (!wagons.length) return;
    const stops = /Ghost cursor/.test(desc) ? [0, 1, 2, 3, 4, 5, 6] : [0, 1, 3, 6];
    const span = /Ghost cursor/.test(desc) ? 3.2 : 2.4;
    const p = Math.min(0.999, Math.max(0, (t - at) / span));
    const idx = stops[Math.min(stops.length - 1, Math.floor(p * stops.length))];
    const box = wagons[idx].getBoundingClientRect();
    const host = row.getBoundingClientRect();
    cur.style.left = (box.left - host.left + box.width / 2 - 9) + "px";
    cur.style.top = (box.bottom - host.top - 10) + "px";
    cur.style.opacity = "1";
  }

  function drawWagons(sceneEl, desc, t, at) {
    const seven = /seven/.test(desc);
    const key = seven ? "wagons7" : "wagons5";
    let box = sceneEl.querySelector('[data-el="' + key + '"]');
    if (!box) {
      box = document.createElement("div");
      box.className = "wagonrow";
      box.dataset.el = key;
      const vals = seven ? ["n", "é", "·", "€", "·", "·", "!"] : ["99", "97", "102", "195", "169"];
      const labels = seven ? ["n", "é", "", "€", "", "", "!"] : ["c", "a", "f", "é", ""];
      box.innerHTML = vals.map(function (v, i) {
        return '<div class="wagon" data-w="' + i + '"><div style="font-size:22px;font-weight:800;min-height:28px">' + labels[i] + '</div><div class="box">' + v + '</div><div class="ix">' + i + "</div></div>";
      }).join("");
      (sceneEl.querySelector('[data-slot="right"]') || sceneEl).appendChild(box);
    }
    setReveal(box, t, at, 0.35);
    if (/Highlight wagons 3 and 4/.test(desc) && t >= at) {
      box.querySelectorAll(".wagon").forEach(function (w) {
        const i = Number(w.dataset.w);
        w.classList.toggle("hot", i === 3 || i === 4);
      });
    }
  }

  function drawArrow(sceneEl, a, t, at) {
    let svg = sceneEl.querySelector("svg.arrows");
    if (!svg) {
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.classList.add("arrows");
      svg.setAttribute("viewBox", "0 0 1792 746");
      svg.innerHTML = '<defs><marker id="ah" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="currentColor"></path></marker></defs>';
      svg.style.color = "var(--accent)";
      sceneEl.appendChild(svg);
    }
    const id = "arr-" + a.src + "-" + a.dst;
    let line = svg.querySelector('[data-el="' + id + '"]');
    if (!line) {
      line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.dataset.el = id;
      line.setAttribute("stroke", "var(--accent)");
      line.setAttribute("stroke-width", "4");
      line.setAttribute("marker-end", "url(#ah)");
      svg.appendChild(line);
    }
    const A = sceneEl.querySelector('[data-el="' + a.src + '"]');
    const B = sceneEl.querySelector('[data-el="' + a.dst + '"]');
    if (!A || !B) return;
    if (Number(A.style.opacity || 0) < 0.4 || Number(B.style.opacity || 0) < 0.4) {
      line.style.opacity = "0";
      const oldLab = svg.querySelector('[data-el="' + id + '-lab"]');
      if (oldLab) oldLab.style.opacity = "0";
      return;
    }
    const sr = sceneEl.getBoundingClientRect();
    const ar = A.getBoundingClientRect();
    const br = B.getBoundingClientRect();
    if (sr.width < 10) return;
    svg.setAttribute("viewBox", "0 0 " + sr.width + " " + sr.height);
    const sideBySide = br.left >= ar.right - 4 || ar.left >= br.right - 4;
    const stacked = !sideBySide && ar.left < br.right - 8 && br.left < ar.right - 8;
    let x1, y1, x2, y2;
    const gapDown = stacked && br.top >= ar.bottom - 2 ? br.top - ar.bottom : 999;
    const gapUp = stacked && ar.top >= br.bottom - 2 ? ar.top - br.bottom : 999;
    if (stacked && gapDown <= 56) {
      const x = ((Math.max(ar.left, br.left) + Math.min(ar.right, br.right)) / 2) - sr.left;
      x1 = x; y1 = ar.bottom - sr.top + 2;
      x2 = x; y2 = Math.max(y1 + 8, br.top - sr.top - 6);
    } else if (stacked && gapUp <= 56) {
      const x = ((Math.max(ar.left, br.left) + Math.min(ar.right, br.right)) / 2) - sr.left;
      x1 = x; y1 = ar.top - sr.top - 2;
      x2 = x; y2 = Math.min(y1 - 8, br.bottom - sr.top + 6);
    } else if (stacked) {
      const leftGap = Math.min(ar.left, br.left) - sr.left;
      const rightGap = sr.width - (Math.max(ar.right, br.right) - sr.left);
      const useLeft = leftGap >= rightGap && leftGap >= 78;
      if (!line.dataset.lane) {
        const n = Number(svg.dataset.lanes || 0);
        line.dataset.lane = String(n);
        svg.dataset.lanes = String(n + 1);
      }
      const lane = Number(line.dataset.lane) * 28;
      const x = useLeft
        ? Math.max(16, leftGap - 36 - lane)
        : Math.min(sr.width - 16, Math.max(ar.right, br.right) - sr.left + 36 + lane);
      line.dataset.side = useLeft ? "left" : "right";
      x1 = x; y1 = ar.top + ar.height / 2 - sr.top;
      x2 = x; y2 = br.top + br.height / 2 - sr.top;
    } else if (sideBySide && br.left >= ar.right - 4) {
      const y = ((ar.top + ar.height / 2) + (br.top + br.height / 2)) / 2 - sr.top;
      x1 = ar.right - sr.left + 8; y1 = y;
      x2 = br.left - sr.left - 14; y2 = y;
    } else if (sideBySide && ar.left >= br.right - 4) {
      const y = ((ar.top + ar.height / 2) + (br.top + br.height / 2)) / 2 - sr.top;
      x1 = ar.left - sr.left - 8; y1 = y;
      x2 = br.right - sr.left + 14; y2 = y;
    } else if (br.top >= ar.bottom - 8) {
      x1 = ar.left + ar.width / 2 - sr.left; y1 = ar.bottom - sr.top + 4;
      x2 = br.left + br.width / 2 - sr.left; y2 = br.top - sr.top - 8;
    } else if (ar.top >= br.bottom - 8) {
      x1 = ar.left + ar.width / 2 - sr.left; y1 = ar.top - sr.top - 4;
      x2 = br.left + br.width / 2 - sr.left; y2 = br.bottom - sr.top + 8;
    } else {
      x1 = (ar.left + ar.width / 2) - sr.left; y1 = ar.bottom - sr.top + 4;
      x2 = (br.left + br.width / 2) - sr.left; y2 = br.top - sr.top - 8;
    }
    line.setAttribute("x1", x1); line.setAttribute("y1", y1);
    line.setAttribute("x2", x2); line.setAttribute("y2", y2);
    line.style.opacity = String(ease((t - at) / 0.5));
    if (a.text && a.text[0]) {
      let lab = svg.querySelector('[data-el="' + id + '-lab"]');
      if (!lab) {
        lab = document.createElementNS("http://www.w3.org/2000/svg", "text");
        lab.dataset.el = id + "-lab";
        lab.setAttribute("fill", "#EDF4FF");
        lab.setAttribute("font-size", "22");
        lab.setAttribute("font-weight", "700");
        svg.appendChild(lab);
      }
      const vertical = Math.abs(x2 - x1) < 28;
      if (vertical && line.dataset.side === "left") {
        lab.setAttribute("x", Math.max(8, x1 - 10));
        lab.setAttribute("text-anchor", "end");
      } else if (vertical && line.dataset.side === "right") {
        lab.setAttribute("x", Math.min(sr.width - 8, x1 + 10));
        lab.setAttribute("text-anchor", "start");
      } else if (vertical) {
        const labelW = Math.max(90, (a.text[0] || "").length * 13);
        if (x1 + 16 + labelW < sr.width - 8) {
          lab.setAttribute("x", x1 + 14);
          lab.setAttribute("text-anchor", "start");
        } else {
          lab.setAttribute("x", Math.max(8, x1 - 14));
          lab.setAttribute("text-anchor", "end");
        }
      } else {
        lab.setAttribute("x", (x1 + x2) / 2);
        lab.setAttribute("text-anchor", "middle");
      }
      lab.setAttribute("y", vertical ? (y1 + y2) / 2 + 6 : Math.min(y1, y2) - 16);
      lab.textContent = a.text[0];
      lab.style.opacity = line.style.opacity;
    }
  }

  function markCode(sceneEl, snippet) {
    if (!snippet) return;
    sceneEl.querySelectorAll(".cline span:last-child").forEach(function (span) {
      if (span.dataset.raw == null) span.dataset.raw = span.innerHTML;
      const raw = span.textContent || "";
      if (raw.indexOf(snippet) < 0) return;
      const safe = esc(snippet);
      if (span.innerHTML.indexOf(safe) >= 0) span.innerHTML = span.innerHTML.replace(safe, '<span class="uline">' + safe + "</span>");
    });
  }

  function drawReturnArrow(sceneEl, t, at, label) {
    const A = sceneEl.querySelector('[data-el="b"]');
    const B = sceneEl.querySelector('[data-el="f"]');
    if (!A || !B) return;
    let svg = sceneEl.querySelector("svg.arrows");
    if (!svg) {
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.classList.add("arrows");
      svg.innerHTML = '<defs><marker id="ah" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="currentColor"></path></marker></defs>';
      svg.style.color = "var(--accent)";
      sceneEl.appendChild(svg);
    }
    const sr = sceneEl.getBoundingClientRect();
    svg.setAttribute("viewBox", "0 0 " + sr.width + " " + sr.height);
    let path = svg.querySelector('[data-el="return-arrow"]');
    if (!path) {
      path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.dataset.el = "return-arrow";
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", "var(--accent)");
      path.setAttribute("stroke-width", "4");
      path.setAttribute("marker-end", "url(#ah)");
      svg.appendChild(path);
    }
    const ar = A.getBoundingClientRect();
    const br = B.getBoundingClientRect();
    const y = Math.max(ar.bottom, br.bottom) - sr.top + 18;
    const x1 = ar.left + ar.width / 2 - sr.left;
    const x2 = br.left + br.width / 2 - sr.left;
    path.setAttribute("d", "M" + x1 + " " + (ar.bottom - sr.top + 4) + " V" + y + " H" + x2 + " V" + (br.bottom - sr.top + 10));
    path.style.opacity = String(ease((t - at) / 0.45));
    if (label) {
      let lab = svg.querySelector('[data-el="return-lab"]');
      if (!lab) {
        lab = document.createElementNS("http://www.w3.org/2000/svg", "text");
        lab.dataset.el = "return-lab";
        lab.setAttribute("fill", "#EDF4FF");
        lab.setAttribute("font-size", "22");
        lab.setAttribute("font-weight", "700");
        lab.setAttribute("text-anchor", "middle");
        svg.appendChild(lab);
      }
      lab.setAttribute("x", (x1 + x2) / 2);
      lab.setAttribute("y", y + 26);
      lab.textContent = label;
      lab.style.opacity = path.style.opacity;
    }
  }

  function resetTerminals(sceneEl) {
    const term = sceneEl.querySelector('[data-el="term"] .tout');
    if (term) { term.innerHTML = ""; term.dataset.lines = ""; }
    const termBox = sceneEl.querySelector('[data-el="term"]');
    if (termBox) termBox.classList.remove("err");
  }

  function stageSvg(kind) {
    const c = 'fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"';
    if (kind === "restaurant") {
      let tables = "";
      for (let i = 0; i < 8; i++) {
        const x = 36 + i * 90;
        tables += '<rect x="' + x + '" y="18" width="68" height="46" rx="8" ' + c + "></rect>";
      }
      function waiter(x) {
        return '<g transform="translate(' + x + ' 168)"><circle cx="28" cy="16" r="12" ' + c + '></circle><path d="M28 28 v34 M10 44 h36 M16 86 l12-24 12 24" ' + c + "></path></g>";
      }
      return '<svg viewBox="0 0 760 280">' + tables +
        '<rect x="160" y="96" width="440" height="42" rx="10" ' + c + "></rect>" +
        '<text x="380" y="124" text-anchor="middle" fill="#EDF4FF" font-size="22" font-weight="700">Go scheduler</text>' +
        waiter(150) + waiter(330) + waiter(510) +
        "</svg>";
    }
    if (kind === "library") {
      return '<svg viewBox="0 0 760 280">' +
        '<rect x="30" y="40" width="150" height="190" rx="12" ' + c + "></rect>" +
        '<text x="105" y="145" text-anchor="middle" fill="#EDF4FF" font-size="22" font-weight="700">Reader</text>' +
        '<rect x="250" y="36" width="70" height="200" rx="6" ' + c + "></rect>" +
        '<rect x="340" y="36" width="70" height="200" rx="6" ' + c + "></rect>" +
        '<rect x="430" y="36" width="70" height="200" rx="6" ' + c + "></rect>" +
        '<path d="M560 150 h120 l-16 70 H576 z" ' + c + "></path>" +
        '<path d="M590 150 C590 110 650 110 650 150" ' + c + "></path>" +
        "</svg>";
    }
    if (kind === "airport") {
      return svgIcon("shield").replace("<svg", '<svg width="280" height="280"');
    }
    if (kind === "parts") {
      return svgIcon("bricks").replace("<svg", '<svg width="320" height="250"');
    }
    return svgIcon(kind);
  }

  function shownInScene(el) {
    let n = el;
    while (n && n.nodeType === 1) {
      const st = getComputedStyle(n);
      if (st.display === "none" || st.visibility === "hidden" || Number(st.opacity) < 0.2) return false;
      if (n.classList && n.classList.contains("scene")) break;
      n = n.parentElement;
    }
    return true;
  }

  function layoutOverflow(sceneEl) {
    const box = sceneEl.getBoundingClientRect();
    let worst = 0;
    sceneEl.querySelectorAll(".card, .node, .callout, .term, .codepanel, .tile, .qcard, .wagon, .cline, .tout, h3, p, .nt").forEach(function (el) {
      if (!shownInScene(el)) return;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      worst = Math.max(worst, r.bottom - (box.bottom - 1), r.right - (box.right - 1));
    });
    return worst;
  }

  function resetFit(sceneEl) {
    sceneEl.querySelectorAll("pre.code").forEach(function (pre) {
      if (pre.dataset.lh0) pre.style.lineHeight = pre.dataset.lh0;
    });
    sceneEl.querySelectorAll(".cline").forEach(function (ln) {
      if (ln.dataset.fitHide === "1") {
        ln.style.display = "";
        ln.dataset.fitHide = "0";
      }
    });
    const term = sceneEl.querySelector('[data-el="term"]');
    if (term && term.dataset.home) {
      const home = sceneEl.querySelector(term.dataset.home);
      if (home && term.parentNode !== home) home.appendChild(term);
    }
    sceneEl.querySelectorAll(".colstack, .midstack, .rightstack, [data-slot='right']").forEach(function (el) {
      el.style.gap = "";
    });
    sceneEl.querySelectorAll(".card, .node").forEach(function (el) {
      el.style.padding = "";
    });
    sceneEl.querySelectorAll("[data-fit-home]").forEach(function (el) {
      const home = sceneEl.querySelector('[data-slot="' + el.dataset.fitHome + '"]');
      if (home && el.parentNode !== home) home.appendChild(el);
    });
    const bottom = sceneEl.querySelector('.layout-compare > [data-slot="bottom"]');
    if (bottom) {
      bottom.style.display = "";
      bottom.style.gridTemplateColumns = "";
      bottom.style.gap = "";
    }
  }

  function columnFree(col, limit, skip) {
    let bottom = col.getBoundingClientRect().top;
    [...col.children].forEach(function (ch) {
      if (ch === skip || getComputedStyle(ch).display === "none") return;
      bottom = Math.max(bottom, ch.getBoundingClientRect().bottom);
    });
    return limit - bottom;
  }

  function contentCollides(sceneEl) {
    const els = [...sceneEl.querySelectorAll(".card, .node, .callout, .term, .wagon, .scene-art, .art")].filter(shownInScene);
    for (let i = 0; i < els.length; i++) {
      const a = els[i].getBoundingClientRect();
      if (a.width < 2 || a.height < 2) continue;
      for (let j = i + 1; j < els.length; j++) {
        if (els[i].contains(els[j]) || els[j].contains(els[i])) continue;
        const b = els[j].getBoundingClientRect();
        const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (x > 8 && y > 8) return true;
      }
    }
    return false;
  }

  function fitCompareBottom(sceneEl) {
    const layout = sceneEl.querySelector(".layout-compare");
    const bottom = layout && layout.querySelector(':scope > [data-slot="bottom"]');
    if (!bottom || !bottom.children.length) return;
    const kids = [...bottom.children].filter(function (el) { return shownInScene(el); });
    if (kids.length >= 2) {
      bottom.style.display = "grid";
      bottom.style.gridTemplateColumns = "repeat(" + Math.min(kids.length, 3) + ", minmax(0, 1fr))";
      bottom.style.gap = "12px";
    }
    if (layoutOverflow(sceneEl) <= 1 && !contentCollides(sceneEl)) return;
    const left = sceneEl.querySelector('[data-slot="left"]');
    const limit = sceneEl.getBoundingClientRect().bottom - 2;
    if (!left) return;
    kids.forEach(function (el) {
      if (columnFree(left, limit, null) < el.getBoundingClientRect().height + 8) return;
      el.dataset.fitHome = "bottom";
      left.appendChild(el);
    });
  }

  function fitWagons(sceneEl) {
    const row = sceneEl.querySelector(".wagonrow");
    if (!row || !shownInScene(row)) return;
    const left = sceneEl.querySelector('[data-slot="left"]');
    const limit = sceneEl.getBoundingClientRect().bottom - 2;
    if (!left) return;
    if (columnFree(left, limit, null) < row.getBoundingClientRect().height + 8) return;
    row.dataset.fitHome = "right";
    left.appendChild(row);
  }

  function fitScene(sceneEl) {
    if (!sceneEl || sceneEl.classList.contains("divider") || sceneEl.classList.contains("titlelay")) return;
    resetFit(sceneEl);
    sceneEl.querySelectorAll(".predict-art, .qcard").forEach(function (el) {
      el.style.display = Number(el.style.opacity || 0) < 0.05 ? "none" : "";
    });
    if (layoutOverflow(sceneEl) <= 1) return;

    sceneEl.querySelectorAll(".colstack, .midstack, .rightstack, [data-slot='right']").forEach(function (el) {
      el.style.gap = "8px";
    });
    if (layoutOverflow(sceneEl) <= 1) return;

    const steps = ["1.32", "1.22", "1.14"];
    for (let i = 0; i < steps.length; i++) {
      sceneEl.querySelectorAll("pre.code").forEach(function (pre) {
        if (!pre.dataset.lh0) pre.dataset.lh0 = pre.style.lineHeight || getComputedStyle(pre).lineHeight;
        pre.style.lineHeight = steps[i];
      });
      if (layoutOverflow(sceneEl) <= 1) return;
    }

    const term = sceneEl.querySelector('[data-el="term"]');
    const limit = sceneEl.getBoundingClientRect().bottom - 2;
    if (term && !term.classList.contains("hidden") && term.getBoundingClientRect().bottom > limit) {
      if (!term.dataset.home) {
        const slot = term.parentElement && term.parentElement.getAttribute("data-slot");
        term.dataset.home = slot ? '[data-slot="' + slot + '"]' : "";
      }
      const left = sceneEl.querySelector('[data-slot="left"]');
      const right = sceneEl.querySelector('[data-slot="right"]');
      const need = term.getBoundingClientRect().height + 8;
      const dest = term.parentElement === left ? right : left;
      if (dest && columnFree(dest, limit, term) >= need) dest.appendChild(term);
      if (layoutOverflow(sceneEl) <= 1) return;
    }

    sceneEl.querySelectorAll(".card, .node").forEach(function (el) {
      el.style.padding = "10px 14px";
    });
    if (layoutOverflow(sceneEl) <= 1 && !contentCollides(sceneEl)) return;

    fitCompareBottom(sceneEl);
    if (layoutOverflow(sceneEl) <= 1 && !contentCollides(sceneEl)) return;

    fitWagons(sceneEl);
    if (layoutOverflow(sceneEl) <= 1 && !contentCollides(sceneEl)) return;

    sceneEl.querySelectorAll(".codepanel").forEach(function (panel) {
      if (panel.classList.contains("hidden") || getComputedStyle(panel).display === "none") return;
      const lines = [...panel.querySelectorAll(".cline")];
      if (lines.length < 8) return;
      let active = lines.findIndex(function (ln) { return ln.classList.contains("active") || ln.classList.contains("coral") || ln.classList.contains("amber"); });
      if (active < 0) active = lines.length - 1;
      const keep = 12;
      let start = Math.max(0, active - Math.floor(keep / 2));
      let end = Math.min(lines.length, start + keep);
      start = Math.max(0, end - keep);
      lines.forEach(function (ln, idx) {
        if (idx < start || idx >= end) {
          ln.style.display = "none";
          ln.dataset.fitHide = "1";
        }
      });
    });
  }

  function fitGoroutines(sceneEl, sc, t) {
    const cues = sc.cues || [];
    let start = sc.start;
    for (let i = 0; i < cues.length; i++) if (cues[i].id === "01-core.goroutines.c2") start = cues[i].start || start;
    if (t < start) return;
    sceneEl.querySelectorAll(".midstack .node").forEach(function (n) { n.style.display = "none"; });
    sceneEl.querySelectorAll("svg.arrows").forEach(function (n) { n.style.opacity = "0"; });
    const flow = sceneEl.querySelector(".flowbody");
    if (flow) flow.style.display = "none";
    let box = sceneEl.querySelector('[data-el="restaurant"]');
    if (!box) {
      box = document.createElement("div");
      box.dataset.el = "restaurant";
      box.className = "stagepic";
      box.innerHTML = stageSvg("restaurant");
      const host = sceneEl.querySelector(".flowlay") || sceneEl;
      const bottom = sceneEl.querySelector('[data-slot="bottom"]');
      if (bottom && bottom.parentNode === host) host.insertBefore(box, bottom);
      else host.appendChild(box);
    }
    box.style.width = "100%";
    box.style.minHeight = "250px";
    box.style.marginTop = "8px";
    const svg = box.querySelector("svg");
    if (svg) { svg.style.width = "100%"; svg.style.height = "250px"; }
    const lay = sceneEl.querySelector(".flowlay");
    if (lay) lay.style.justifyContent = "flex-start";
    setReveal(box, t, start, 0.35);
    const card = sceneEl.querySelector('[data-el="cc"]');
    if (card) card.style.marginTop = "12px";
    const waiters = sceneEl.querySelector('[data-el="waiters"]');
    if (waiters && Number(waiters.style.opacity || 0) > 0.2 && svg) {
      svg.style.height = "150px";
      box.style.minHeight = "150px";
      const ico = card && card.querySelector(".ico");
      if (ico) ico.style.display = "none";
      if (card) card.style.marginTop = "6px";
    } else if (card) {
      const ico = card.querySelector(".ico");
      if (ico) ico.style.display = "";
    }
  }

  function paintStage(sceneEl, sc, t) {
    const id = sceneEl.dataset.id;
    const cues = sc.cues || [];
    function cueAt(suffix) {
      for (let i = 0; i < cues.length; i++) if ((cues[i].id || "").slice(-suffix.length) === suffix || cues[i].id === id + suffix) return cues[i].start || 0;
      return 0;
    }
    let kind = null, start = sc.start, host = null;
    if (id === "01-core.predict-types") {
      const silent = cues.find(function (c) { return c.silent; });
      if (silent && t >= silent.end) { kind = "airport"; start = silent.end; host = sceneEl.querySelector('[data-slot="right"]') || sceneEl; }
    }
    if (id === "01-core.gc") {
      const cue = cues.find(function (c) { return c.id === "01-core.gc.c1"; });
      if (cue && t >= (cue.start || 0)) {
        kind = "library";
        start = cue.start || 0;
        host = sceneEl.querySelector('[data-slot="mid"]') || sceneEl.querySelector(".flowbody") || sceneEl;
      }
    }
    if (!kind || !host) return;
    let pic = sceneEl.querySelector('[data-el="stagepic"]');
    if (!pic) {
      pic = document.createElement("div");
      pic.className = "stagepic";
      pic.dataset.el = "stagepic";
      pic.innerHTML = stageSvg(kind);
      host.appendChild(pic);
    }
    setReveal(pic, t, start, 0.35);
    const svg = pic.querySelector("svg");
    if (svg && t >= start) svg.style.transform = "translateY(" + (Math.sin((t - start) * 1.5) * 4).toFixed(2) + "px)";
  }

  window.loadStoryboard = function (sb, plan) {
    SB = sb;
    PLAN = plan || {};
    applyAccent(PLAN);
    const host = $("scenes");
    host.innerHTML = "";
    scenes = [];
    const planScenes = PLAN.scenes || [];
    (sb.scenes || []).forEach(function (sbScene, i) {
      const sp = planScenes[i] || { id: sbScene.id, layout: "split", steps: [], code: [], cues: sbScene.cues };
      const el = buildScene(sp, sbScene);
      host.appendChild(el);
      scenes.push(el);
    });
  };

  window.renderAt = function (t) {
    if (!SB) return;
    const total = SB.totalDuration || 1;
    $("fill").style.width = (clamp(t / total, 0, 1) * 100).toFixed(3) + "%";
    let active = 0;
    scenes.forEach(function (el, i) {
      const sc = SB.scenes[i];
      let op = 0;
      if (t >= sc.start && t <= sc.end + 0.001) {
        active = i;
        const fadeIn = i === 0 ? 1 : clamp((t - sc.start) / 0.45, 0, 1);
        const fadeOut = i === scenes.length - 1 ? 1 : clamp((sc.end - t) / 0.45, 0, 1);
        op = Math.min(fadeIn, fadeOut);
      }
      el.style.opacity = String(op);
    });
    const sc = SB.scenes[active];
    const plan = scenes[active]._plan;
    const divider = plan.layout === "divider" || plan.layout === "title" || plan.phaseTag === "LESSON DIVIDER" || plan.phaseTag === "TITLE";
    $("header").style.opacity = divider ? "0" : "1";
    $("title").textContent = sc.title || plan.title || "";
    const tag = sc.phaseTag || plan.phaseTag || "";
    $("phase").textContent = tag;
    $("phase").className = "phase" + (tag === "PREDICT" ? " predict" : tag.indexOf("VITAL") >= 0 ? " vital" : tag === "RECAP" ? " recap" : "");

    let lines = null;
    (SB.subtitles || []).forEach(function (c) {
      if (t >= c.start && t < c.end) lines = c.lines;
    });
    $("subtext").innerHTML = lines ? lines.map(esc).join("<br>") : "";

    const sceneEl = scenes[active];
    sceneEl.querySelectorAll(".codepanel").forEach(function (p) {
      if (p.dataset.never === "1") return;
      p.classList.add("hidden");
      p.style.opacity = "0";
    });
    resetTerminals(sceneEl);
    sceneEl.querySelectorAll(".wagonrow").forEach(function (row) {
      row.style.opacity = "0";
    });
    const termBox = sceneEl.querySelector('[data-el="term"]');
    if (termBox) {
      termBox.classList.add("hidden");
      termBox.style.opacity = "0";
      termBox.classList.remove("err");
    }
    sceneEl.querySelectorAll(".cline").forEach(function (ln) {
      ln.className = "cline" + (ln.classList.contains("divline") ? " divline" : "");
      const span = ln.querySelector("span:last-child");
      if (span && span.dataset.raw != null) span.innerHTML = span.dataset.raw;
    });
    sceneEl.querySelectorAll(".codehint").forEach(function (h) { h.style.opacity = "0"; });
    sceneEl.querySelectorAll(".node").forEach(function (n) {
      if (!n.dataset.before) return;
      const nt = n.querySelector(".nt");
      if (nt) nt.textContent = n.dataset.before;
    });
    const acts = actionsOf(plan, sc);
    acts.forEach(function (item) { applyAction(sceneEl, item, t); });
    if (sceneEl.dataset.id === "01-core.goroutines") fitGoroutines(sceneEl, sc, t);
    acts.forEach(function (item) {
      if (item.a.op === "arrow" && t >= item.at) drawArrow(sceneEl, item.a, t, item.at);
    });

    const ill = sceneEl.querySelector("[data-illu]");
    if (ill && t >= sc.start + 0.15) {
      setReveal(ill, t, sc.start + 0.1, 0.4);
      const svg = ill.querySelector("svg");
      if (svg) svg.style.transform = "translateY(" + (Math.sin((t - sc.start) * 1.4) * 4).toFixed(2) + "px)";
    }
    const shopNode = sceneEl.querySelector('[data-el="shop"]');
    if (shopNode) {
      let shopArt = sceneEl.querySelector('[data-el="shop-art"]');
      if (!shopArt) {
        shopArt = document.createElement("div");
        shopArt.className = "shop-art";
        shopArt.dataset.el = "shop-art";
        shopArt.innerHTML = svgIcon("shop");
        shopNode.parentNode.insertBefore(shopArt, shopNode);
      }
      shopArt.style.opacity = shopNode.style.opacity || "0";
    }
    if (sceneEl.dataset.id === "00-intro.pareto") {
      const barNode = sceneEl.querySelector('[data-el="bar"]');
      if (barNode && Number(barNode.style.opacity || 0) > 0.05) {
        applyAnim(sceneEl, { desc: "show pareto bar" }, t, sc.start);
      }
    }
    paintStage(sceneEl, sc, t);
    const board = sceneEl.querySelector('[data-el="scoreboard"]');
    if (board) {
      const flips = { z1: ["bool", "false"], z2: ["int", "0"], z3: ["string", '""'], z4: ["ptr", "nil"] };
      Object.keys(flips).forEach(function (id) {
        const node = sceneEl.querySelector('[data-el="' + id + '"]');
        const tile = board.querySelector('[data-tile="' + flips[id][0] + '"]');
        if (tile && node && Number(node.style.opacity || 0) > 0.6) tile.textContent = flips[id][1];
      });
    }

    let cd = null;
    (sc.cues || []).forEach(function (c) {
      if (c.silent && t >= c.start && t < c.end) cd = c;
    });
    const cdEl = $("countdown");
    if (cd) {
      cdEl.style.display = "flex";
      const left = Math.max(0, cd.end - t);
      const span = Math.max(0.001, cd.end - cd.start);
      $("cdn").textContent = String(Math.max(1, Math.ceil(left)));
      const circ = 2 * Math.PI * 26;
      $("arc").style.strokeDasharray = String(circ);
      $("arc").style.strokeDashoffset = String(circ * (1 - left / span));
    } else {
      cdEl.style.display = "none";
    }

    const silentIdx = (sc.cues || []).findIndex(function (c) { return c.silent; });
    if (silentIdx >= 0 && t >= sc.cues[silentIdx].end) {
      sceneEl.querySelectorAll(".qcard").forEach(function (q) { q.style.opacity = "0"; });
      sceneEl.querySelectorAll(".predict-art").forEach(function (q) { q.style.opacity = "0"; });
    }
    fitScene(sceneEl);
    acts.forEach(function (item) {
      if (item.a.op === "arrow" && t >= item.at) drawArrow(sceneEl, item.a, t, item.at);
    });
  };
})();
