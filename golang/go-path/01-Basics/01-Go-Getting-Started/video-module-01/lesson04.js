(() => {
const DURATION = 720;

const SCENES = [
  { id: "l4-open", start: 0, end: 16, title: "Working with Collections", mode: "ROADMAP" },
  { id: "l4-roadmap", start: 16, end: 54, title: "Four containers, four contracts", mode: "ROADMAP" },
  { id: "l4-array", start: 54, end: 116, title: "Array: the egg carton", mode: "HOW IT WORKS" },
  { id: "l4-slice", start: 116, end: 214, title: "Slice: a header over an array", mode: "HOW IT WORKS" },
  { id: "l4-append", start: 214, end: 322, title: "append: when the shelf is full", mode: "HOW IT WORKS" },
  { id: "l4-trap", start: 322, end: 412, title: "The shared shelf trap", mode: "TRAP" },
  { id: "l4-safe", start: 412, end: 502, title: "Safe copies and the full slice expression", mode: "PRACTICE" },
  { id: "l4-map", start: 502, end: 574, title: "Map: the cloakroom", mode: "ANALOGY" },
  { id: "l4-struct", start: 574, end: 644, title: "Struct: a form with named boxes", mode: "HOW IT WORKS" },
  { id: "l4-choose", start: 644, end: 688, title: "Sets, and choosing the right container", mode: "COMPARE" },
  { id: "l4-recap", start: 688, end: 720, title: "Lesson recap", mode: "RECAP" },
];

const CUES = [
  [0.2, 5.0, "Lesson 01.04. Working with collections."],
  [5.0, 10.6, "Four containers. One question decides every trap."],
  [10.6, 16.0, "What is copied, and what is shared?"],
  [16.2, 23.5, "An array is a fixed carton. The length is part of the type."],
  [23.5, 31.5, "A slice is a small header. It points at a shelf of data."],
  [31.5, 39.5, "A map is a cloakroom. Hand over a key and get the value back."],
  [39.5, 47.5, "A struct is a form with named boxes."],
  [47.5, 54.0, "We start with the array, then spend most of the time on the slice."],
  [54.2, 62.0, "var a [3]int creates three slots, each holding zero."],
  [62.0, 70.0, "The length is written into the type. A [3]int always has three slots."],
  [70.0, 82.5, "Assignment copies every element. Changing the copy leaves the original alone."],
  [82.5, 94.0, "Use an array when length is the contract, like a 32-byte hash."],
  [94.0, 97.0, "Predict: can [3]int and [4]int be assigned to each other?"],
  [97.0, 102.0, "Pause and predict."],
  [102.0, 110.0, "No. Length is part of the type, so the compiler rejects it."],
  [110.0, 116.0, "For a growing list, you want a slice."],
  [116.2, 126.5, "A slice is not the data. It is a header over a backing array."],
  [126.5, 138.5, "The header holds three words: pointer, length, and capacity."],
  [138.5, 152.5, "Here the pointer sees element zero. Length is three. Capacity is eight."],
  [152.5, 166.5, "Length is how many you may read. Capacity is how far the shelf continues."],
  [166.5, 178.5, "Slicing copies the header. It does not copy the shelf."],
  [178.5, 192.5, "t := s[1:3] moves the pointer to element one. Length becomes two. Capacity becomes seven."],
  [192.5, 203.0, "Both headers now look at the same shelf."],
  [203.0, 214.0, "Change an element through one header, and the other header sees it."],
  [214.2, 224.5, "append adds elements. Always keep the header it returns."],
  [224.5, 236.0, "nums starts empty, with room for four."],
  [236.0, 252.0, "Each append writes into the next free slot. Length grows. Nothing moves."],
  [252.0, 264.0, "After four values, length equals capacity. The shelf is full."],
  [264.0, 278.0, "The fifth append needs a bigger shelf. Go copies the old values across."],
  [278.0, 290.0, "Then it writes 50, and hands you a new header. Capacity is now eight."],
  [290.0, 302.0, "The old variable must receive that new header: nums = append(nums, 50)."],
  [302.0, 309.0, "Predict: append(s, 3) without assignment. What does Println show?"],
  [309.0, 314.0, "Pause and predict."],
  [314.0, 322.0, "The slice stays [1 2]. The new header was discarded."],
  [322.2, 332.0, "A subslice can still share the original shelf."],
  [332.0, 342.0, "head is base[:3]. Length three, capacity five. tail starts at index three."],
  [342.0, 352.0, "We append 111 to head. Where does the new number go?"],
  [352.0, 357.0, "Keep the prediction. The answer comes after the timer."],
  [357.0, 370.0, "There is room, so Go writes 111 into slot three of the same shelf."],
  [370.0, 382.0, "tail was looking at 40. It now sees 111."],
  [382.0, 394.0, "head grew to length four. The shelf did not move."],
  [394.0, 412.0, "This is the shared shelf trap."],
  [412.2, 424.0, "When you need independence, copy the elements onto a new shelf."],
  [424.0, 438.0, "copy writes into a destination that already has length. Changing the copy leaves the source alone."],
  [438.0, 446.0, "A full slice expression can lock capacity: base[:3:3]."],
  [446.0, 454.0, "The third index locks capacity. Length and capacity are both three."],
  [454.0, 466.0, "The next append allocates. 111 lands on the new shelf. base stays untouched."],
  [466.0, 475.0, "Predict: a is [1 2 3 4]. b is a[:2:2]. We append 9 to b. What are a and b?"],
  [475.0, 480.0, "Pause and predict."],
  [480.0, 490.0, "a stays [1 2 3 4]. b becomes [1 2 9]."],
  [490.0, 502.0, "Capacity was locked, so append had to allocate a new shelf."],
  [502.2, 514.0, "A map is a cloakroom. You hand over a key and get the value back."],
  [514.0, 528.0, "Reading a missing key returns the zero value. Writing to a nil map panics."],
  [528.0, 540.0, "make builds the cloakroom. After that, writes are safe."],
  [540.0, 554.0, "Comma-ok separates a real zero from a missing key."],
  [554.0, 574.0, "Range order is random on purpose. Sort the keys when order matters."],
  [574.2, 586.0, "A struct is a form. Every field has a name and a type."],
  [586.0, 598.0, "Prefer named literals. They survive when a field is added."],
  [598.0, 610.0, "Assignment copies the fields. Price is independent."],
  [610.0, 624.0, "A slice field copies only the header. Both structs still share the tags."],
  [624.0, 644.0, "Changing alias.Tags[0] also changes p.Tags[0]."],
  [644.2, 645.7, "Growing list: slice."],
  [645.7, 647.1, "Lookup: map."],
  [647.1, 648.5, "Fixed width: array."],
  [648.5, 656.0, "Growing list: slice. Lookup: map. Fixed width: array. Schema: struct."],
  [656.0, 670.0, "A set is map[T]struct{}. Writing the same key twice does not grow the length."],
  [670.0, 688.0, "Before a third collection, ask whether you need order, lookup, or uniqueness."],
  [688.2, 700.0, "The vital few: a slice is a header over a shared array."],
  [700.0, 702.4, "Keep the result of append."],
  [702.4, 704.8, "Make a map before you write."],
  [704.8, 710.0, "A struct copy is shallow."],
  [710.0, 719.6, "In review, ask two things: is the append result saved, and what is shared?"],
];

const PREDICTS = [
  { start: 97.0, end: 102.0 },
  { start: 309.0, end: 314.0 },
  { start: 352.0, end: 357.0 },
  { start: 475.0, end: 480.0 },
];

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const span = (t, a, b) => ease(clamp((t - a) / Math.max(0.001, b - a)));

function sceneAt(t) {
  return SCENES.find((s) => t >= s.start && t < s.end) || SCENES[SCENES.length - 1];
}
function cueAt(t) {
  const hit = CUES.find((c) => t >= c[0] && t < c[1]);
  return hit ? hit[2] : "";
}
function codeBlock(name, lines) {
  const body = lines.map((line, i) => `<span class="ln" data-ln="${i}">${line}</span>`).join("");
  return `<div class="code"><div class="bar"><i class="dot r"></i><i class="dot y"></i><i class="dot g"></i><span>${name}</span></div><pre>${body}</pre></div>`;
}
function svgIcon(body) {
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
}
const ICONS = {
  egg: svgIcon(`<ellipse cx="32" cy="35" rx="15" ry="21" fill="#f6f1e4"/><ellipse cx="26" cy="27" rx="4.5" ry="6.5" fill="#fff"/>`),
  slice: svgIcon(`<rect x="9" y="12" width="46" height="40" rx="7" fill="#10283a" stroke="#7dd3fc" stroke-width="3.5"/><path d="M9 24h46" stroke="#7dd3fc" stroke-width="3.5"/><rect x="16" y="32" width="14" height="12" rx="3" fill="#32C7B0"/>`),
  map: svgIcon(`<path d="M20 16l12 9 12-9 11 9-6 7v24H15V32l-6-7z" fill="#c4b5fd"/><path d="M32 25v27" stroke="#4c3d8f" stroke-width="3"/><circle cx="32" cy="16" r="4" fill="#ede9fe"/>`),
  struct: svgIcon(`<rect x="14" y="12" width="36" height="42" rx="5" fill="#f3e2c0"/><rect x="24" y="8" width="16" height="10" rx="3" fill="#d7b27a"/><path d="M22 30h20M22 38h20M22 46h13" stroke="#8a6840" stroke-width="3" stroke-linecap="round"/>`),
  ticket: svgIcon(`<rect x="8" y="18" width="48" height="28" rx="6" fill="#c4b5fd"/><circle cx="8" cy="32" r="5" fill="#0b1220"/><circle cx="56" cy="32" r="5" fill="#0b1220"/>`),
  coat: svgIcon(`<path d="M22 14l10 8 10-8 10 8-5 6v28H17V28l-5-6z" fill="#5eead4"/>`),
  ban: svgIcon(`<circle cx="32" cy="32" r="20" fill="none" stroke="#fb7185" stroke-width="5"/><path d="M20 44L44 20" stroke="#fb7185" stroke-width="5" stroke-linecap="round"/>`),
  check: svgIcon(`<circle cx="32" cy="32" r="20" fill="#123528"/><path d="M20 33l8 8 16-18" fill="none" stroke="#34d399" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
  lock: svgIcon(`<rect x="16" y="28" width="32" height="24" rx="5" fill="#f5d000"/><path d="M24 28v-6a8 8 0 0 1 16 0v6" fill="none" stroke="#f5d000" stroke-width="5"/>`),
  truck: svgIcon(`<rect x="8" y="22" width="30" height="20" rx="3" fill="#7dd3fc"/><path d="M38 28h10l8 8v6H38z" fill="#38bdf8"/><circle cx="20" cy="46" r="5" fill="#e2e8f0"/><circle cx="46" cy="46" r="5" fill="#e2e8f0"/>`),
  think: svgIcon(`<circle cx="32" cy="32" r="20" fill="#f5d000"/><path d="M26 26a6 6 0 1 1 8 6c-2 1-3 2-3 5" fill="none" stroke="#3a2a00" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="44" r="2.4" fill="#3a2a00"/>`),
  ask: svgIcon(`<circle cx="32" cy="32" r="20" fill="#16324c"/><path d="M26 26a6 6 0 1 1 8 6c-2 1-3 2-3 5" fill="none" stroke="#f5d000" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="44" r="2.4" fill="#f5d000"/>`),
  alert: svgIcon(`<path d="M32 10l24 42H8z" fill="#fb7185"/><rect x="29" y="26" width="6" height="14" rx="2" fill="#1a1020"/><circle cx="32" cy="46" r="3" fill="#1a1020"/>`),
};
function ico(name, kind = "ico") {
  return `<span class="${kind}">${ICONS[name]}</span>`;
}
function cells(values, id, small) {
  return `<div class="shelf" id="${id}">${values.map((v, i) => {
    const empty = v === null || v === "";
    return `<div class="cell${small ? " sm" : ""}${empty ? " empty" : ""}" data-i="${i}">${empty ? "" : v}<span class="ix">${i}</span></div>`;
  }).join("")}</div>`;
}
function eggs(values, id) {
  return `<div class="carton" id="${id}">${values.map((v, i) => {
    const empty = v === null || v === "";
    return `<div class="eggslot${empty ? " empty" : ""}" data-i="${i}">${empty ? "" : v}<span class="ix">${i}</span></div>`;
  }).join("")}</div>`;
}
function headerBox(id, name, alt) {
  return `<div class="header${alt ? " alt" : ""}" id="${id}"><div class="name">${name}<span>slice header</span></div>
    <div class="kv"><span>ptr</span><b data-k="ptr">element 0</b></div>
    <div class="kv"><span>len</span><b data-k="len">0</b></div>
    <div class="kv"><span>cap</span><b data-k="cap">0</b></div></div>`;
}
function setHeader(id, ptr, len, cap) {
  const el = document.getElementById(id);
  if (!el) return;
  el.querySelector('[data-k="ptr"]').textContent = ptr;
  el.querySelector('[data-k="len"]').textContent = String(len);
  el.querySelector('[data-k="cap"]').textContent = String(cap);
}
function paintShelf(rootId, values, hot = -1, bad = -1) {
  const root = document.getElementById(rootId);
  if (!root) return;
  root.querySelectorAll(".cell, .eggslot").forEach((node, i) => {
    const v = values[i];
    const empty = v === null || v === undefined || v === "";
    node.classList.toggle("empty", empty);
    node.classList.toggle("hot", i === hot);
    node.classList.toggle("bad", i === bad);
    node.style.transform = "";
    node.style.opacity = "";
    const ix = node.dataset.i;
    node.innerHTML = `${empty ? "" : String(v)}<span class="ix">${ix}</span>`;
  });
}
function highlight(blockId, line) {
  const block = document.getElementById(blockId);
  if (!block) return;
  block.querySelectorAll(".ln").forEach((ln) => ln.classList.toggle("on", Number(ln.dataset.ln) === line));
}
function setBeat(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}
function setSteps(rootId, index) {
  const root = document.getElementById(rootId);
  if (!root) return;
  root.querySelectorAll(".step").forEach((step, i) => step.classList.toggle("on", i === index));
}
function shown(id, on) {
  const el = document.getElementById(id);
  if (el) el.hidden = !on;
}
function revealSteps(rootId, index) {
  const root = document.getElementById(rootId);
  if (!root) return;
  root.querySelectorAll(".step").forEach((step, i) => {
    step.hidden = i !== index;
    step.classList.toggle("on", i === index);
  });
}
function waitLines(blockId, lastReady, firstReady = 0) {
  const block = document.getElementById(blockId);
  if (!block) return;
  block.querySelectorAll(".ln").forEach((ln) => {
    const n = Number(ln.dataset.ln);
    ln.hidden = n < firstReady || n > lastReady;
    ln.classList.remove("wait");
  });
}
function stagePoint(el) {
  const stage = document.getElementById("stage").getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return { x: r.left - stage.left + r.width / 2, y: r.top - stage.top + r.height / 2, r };
}
function clearFx() {
  document.getElementById("fx").innerHTML = "";
  document.querySelectorAll("#links path").forEach((p) => p.remove());
}
function addLink(fromEl, toEl, color, bend, mode) {
  if (!fromEl || !toEl) return;
  const stage = document.getElementById("stage").getBoundingClientRect();
  const a = stagePoint(fromEl);
  const b = stagePoint(toEl);
  let x1;
  let y1;
  let x2;
  let y2;
  if (mode === "side") {
    const toRight = b.x >= a.x;
    x1 = (toRight ? a.r.right : a.r.left) - stage.left + (toRight ? 2 : -2);
    y1 = a.r.top - stage.top + a.r.height * 0.62;
    x2 = b.x;
    y2 = b.r.top - stage.top + 2;
  } else if (mode === "dock") {
    const toRight = b.x >= a.x;
    x1 = (toRight ? a.r.right : a.r.left) - stage.left + (toRight ? 6 : -6);
    y1 = a.r.top - stage.top + a.r.height * 0.58;
    x2 = (toRight ? b.r.left : b.r.right) - stage.left + (toRight ? -8 : 8);
    y2 = b.r.top - stage.top + b.r.height * 0.5;
  } else {
    x1 = a.x;
    y1 = a.r.bottom - stage.top - 4;
    x2 = b.x;
    y2 = b.r.top - stage.top + 2;
  }
  const mx = (x1 + x2) / 2 + (bend || 0);
  const my = (y1 + y2) / 2;
  const svg = document.getElementById("links");
  svg.insertAdjacentHTML("beforeend", `<path d="M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}" fill="none" stroke="${color}" stroke-width="3" marker-end="url(#arr-${color.replace("#", "")})"/>`);
}
function ensureMarkers() {
  const svg = document.getElementById("links");
  if (svg.dataset.ready) return;
  svg.innerHTML = `<defs>
    <marker id="arr-32C7B0" markerWidth="10" markerHeight="10" refX="8" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#32C7B0"/></marker>
    <marker id="arr-a78bfa" markerWidth="10" markerHeight="10" refX="8" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#a78bfa"/></marker>
    <marker id="arr-7dd3fc" markerWidth="10" markerHeight="10" refX="8" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#7dd3fc"/></marker>
  </defs>`;
  svg.dataset.ready = "1";
}
function fly(text, fromEl, toEl, p) {
  if (!fromEl || !toEl || p <= 0 || p >= 1) return;
  const a = stagePoint(fromEl);
  const b = stagePoint(toEl);
  const x = lerp(a.x, b.x, p);
  const y = lerp(a.y, b.y, p) - Math.sin(p * Math.PI) * 36;
  document.getElementById("fx").insertAdjacentHTML("beforeend", `<div class="token" style="left:${x}px;top:${y}px">${text}</div>`);
}
function dropInto(shelfId, index, p) {
  const cell = document.querySelector(`#${shelfId} .cell[data-i="${index}"], #${shelfId} .eggslot[data-i="${index}"]`);
  if (!cell) return;
  cell.style.transform = `translateY(${lerp(-28, 0, p)}px)`;
  cell.style.opacity = String(0.25 + 0.75 * p);
}
function pulseHot(shelfId, t) {
  const cell = document.querySelector(`#${shelfId} .cell.hot, #${shelfId} .eggslot.hot`);
  if (!cell) return;
  const s = 1 + 0.035 * Math.sin(t * 4.2);
  cell.style.transform = `scale(${s})`;
}
function placeBracket(id, shelfId, from, to) {
  const br = document.getElementById(id);
  const shelf = document.getElementById(shelfId);
  if (!br || !shelf) return;
  const cells = shelf.querySelectorAll(".cell");
  if (!cells[from] || !cells[to]) return;
  const a = cells[from].getBoundingClientRect();
  const b = cells[to].getBoundingClientRect();
  const parent = br.parentElement.getBoundingClientRect();
  br.style.width = `${b.right - a.left}px`;
  br.style.marginLeft = `${a.left - parent.left}px`;
  const label = document.getElementById(id + "-lb");
  if (label) {
    label.style.marginLeft = `${a.left - parent.left}px`;
    label.style.width = `${b.right - a.left}px`;
    label.style.textAlign = "center";
  }
}

function build() {
  document.getElementById("world").insertAdjacentHTML("beforeend", `
    <section class="scene" data-scene="l4-open">
      <div class="headrow">
        <div>
          <div class="hero-title">Working with Collections</div>
          <div class="hero-sub">Lesson 01.04 · arrays, slices, maps, and structs</div>
        </div>
        <div class="beat">One question decides every trap.</div>
      </div>
      <div class="board" style="grid-template-rows: 1fr auto">
        <div class="grid4" id="open-cards">
          <div class="card mini" data-r="0"><div class="barline tone-a"></div>${ico("egg")}<h3>Array [N]T</h3><p>Fixed length. N is part of the type.</p><div class="mini-shelf"><i>1</i><i>2</i><i>3</i></div><p><code>[3]int{1, 2, 3}</code></p></div>
          <div class="card mini" data-r="1"><div class="barline tone-s"></div>${ico("slice")}<h3>Slice []T</h3><p>A header over a shelf of data.</p><div class="mini-shelf"><i>1</i><i>2</i><i>3</i><i class="empty"></i></div><p><code>make([]int, 3, 8)</code></p></div>
          <div class="card mini" data-r="2"><div class="barline tone-m"></div>${ico("map")}<h3>Map map[K]V</h3><p>Lookup by key. A write needs make.</p><div class="mini-shelf"><i>"A"</i><i>30</i></div><p><code>ages["Ana"] = 30</code></p></div>
          <div class="card mini" data-r="3"><div class="barline tone-t"></div>${ico("struct")}<h3>Struct</h3><p>Named fields. A form, not a bag.</p><div class="mini-shelf"><i>ID</i><i>Name</i></div><p><code>User{ID: 1, Name: "Ana"}</code></p></div>
        </div>
        <div class="call" id="open-call">${ico("ask", "emo")}<div><h3>What is copied? What is shared?</h3><p>Most traps in this lesson come from a copied header and a shared shelf. Keep that question on screen.</p></div></div>
      </div>
    </section>

    <section class="scene" data-scene="l4-roadmap">
      <div class="headrow">
        <h2 class="scene-h">Four containers, four contracts</h2>
        <div class="beat" id="road-beat">An array is a fixed carton.</div>
      </div>
      <div class="board" style="grid-template-rows: 1fr auto">
        <div class="grid4" id="road-cards">
          <div class="card mini" data-r="0">
            <div class="barline tone-a"></div>
            ${ico("egg")}<h3>Array [N]T</h3>
            <p>An egg carton: exactly N slots, and N is part of the type.</p>
            <div class="mini-shelf"><i>0</i><i>0</i><i>0</i></div>
            <p><code>[3]int{1, 2, 3}</code></p>
            <div class="rule"><b>Contract:</b> length cannot change.<br><b>Copy:</b> assignment duplicates every slot.</div>
          </div>
          <div class="card mini" data-r="1">
            <div class="barline tone-s"></div>
            ${ico("slice")}<h3>Slice []T</h3>
            <p>A window over a shelf. A small header points at the data.</p>
            <div class="mini-shelf"><i>1</i><i>2</i><i>3</i><i class="empty"></i></div>
            <p><code>make([]int, 3, 8)</code></p>
            <div class="rule"><b>len</b> is the window.<br><b>cap</b> is how far the shelf continues.</div>
          </div>
          <div class="card mini" data-r="2">
            <div class="barline tone-m"></div>
            ${ico("map")}<h3>Map map[K]V</h3>
            <p>A cloakroom: hand over a ticket, get the value back.</p>
            <div class="mini-shelf"><i>"Ana"</i><i>30</i></div>
            <p><code>ages["Ana"] = 30</code></p>
            <div class="rule"><b>Read nil:</b> zero value.<br><b>Write nil:</b> panic. Call make first.</div>
          </div>
          <div class="card mini" data-r="3">
            <div class="barline tone-t"></div>
            ${ico("struct")}<h3>Struct</h3>
            <p>A form with named boxes, each with its own type.</p>
            <div class="mini-shelf"><i>ID</i><i>Name</i></div>
            <p><code>User{ID: 1, Name: "Ana"}</code></p>
            <div class="rule"><b>Named fields</b> survive a refactor.<br><b>Copy</b> is shallow for slice fields.</div>
          </div>
        </div>
        <div class="call" id="road-call">${ico("ask", "emo")}<div><h3>What is copied? What is shared?</h3><p>Array: the whole carton is copied. Slice: the header is copied, the shelf is shared. Map: the descriptor is copied. Struct: fields are copied, and a slice field copies only its header.</p></div></div>
      </div>
    </section>

    <section class="scene" data-scene="l4-array">
      <div class="headrow">
        <h2 class="scene-h">Array: the egg carton</h2>
        <div class="beat" id="array-beat">Every slot starts at the zero value.</div>
      </div>
      <div class="board" style="grid-template-columns: 1.02fr 0.98fr; grid-template-rows: 1fr">
        <div class="col fill">
          <div id="array-code">${codeBlock("arrays.go", [
            `<span class="kw">var</span> a [<span class="nm">3</span>]<span class="kw">int</span>              <span class="cm">// [0 0 0]</span>`,
            `b := [<span class="nm">3</span>]<span class="kw">int</span>{<span class="nm">1</span>, <span class="nm">2</span>, <span class="nm">3</span>}`,
            `c := [...]<span class="kw">int</span>{<span class="nm">1</span>, <span class="nm">2</span>}         <span class="cm">// compiler counts: [2]int</span>`,
          ])}</div>
          <div id="copy-code">${codeBlock("copy.go", [
            `fixed := [<span class="nm">3</span>]<span class="kw">int</span>{<span class="nm">1</span>, <span class="nm">2</span>, <span class="nm">3</span>}`,
            `copied := fixed`,
            `copied[<span class="nm">0</span>] = <span class="nm">99</span>`,
            `<span class="cm" id="array-copy-cm">// change only the copy</span>`,
          ])}</div>
          <div id="ask-code">${codeBlock("assign.go", [
            `fixed := [<span class="nm">3</span>]<span class="kw">int</span>{<span class="nm">1</span>, <span class="nm">2</span>, <span class="nm">3</span>}`,
            `<span class="kw">var</span> other [<span class="nm">4</span>]<span class="kw">int</span> = fixed  <span class="cm" id="array-ask-cm">// can these types be assigned?</span>`,
          ])}</div>
          <div class="steps" id="array-steps">
            <div class="step"><b>1</b><span>The type [3]int means exactly three ints.</span></div>
            <div class="step"><b>2</b><span>No initializer, so each slot gets the zero value 0.</span></div>
            <div class="step"><b>3</b><span>copied := fixed copies all three elements into a second carton.</span></div>
            <div class="step"><b>4</b><span>copied[0] = 99 changes only the copy. fixed stays [1 2 3].</span></div>
          </div>
          <div class="call" id="array-now">${ico("egg", "emo")}<div><h3>Three slots, all zero</h3><p>var a [3]int has no initializer, so Go fills every slot with 0. Length and capacity are both 3.</p></div></div>
        </div>
        <div class="col fill">
          <div class="panel fill roomy" id="array-zero-panel">
            <div class="kicker">ZERO VALUE CARTON</div>
            <div class="shelf-label">a [3]int · len and cap are both 3</div>
            <div class="shelf-wrap">${eggs([null, null, null], "array-zero")}</div>
          </div>
          <div class="panel fill roomy" id="array-copy">
            <div class="kicker">ASSIGNMENT COPIES EVERY SLOT</div>
            <div class="row">
              <div class="fill"><div class="shelf-label">fixed</div><div class="shelf-wrap">${eggs([1, 2, 3], "fixed-cells")}</div></div>
              <div class="fill"><div class="shelf-label">copied</div><div class="shelf-wrap">${eggs([null, null, null], "copied-cells")}</div></div>
            </div>
          </div>
          <div class="panel fill roomy" id="array-lock">
            <div class="kicker">LENGTH IS THE CONTRACT</div>
            <h3>Use an array when length is the contract</h3>
            <p class="stage-note">A 32-byte hash is [32]byte. An IPv4 address is [4]byte. The type itself refuses a fifth octet. For a growing list, use a slice.</p>
          </div>
          <div class="panel fill roomy" id="array-predict">
            <div class="kicker" id="array-ask-kicker">PREDICT</div>
            <h3 id="array-ask-title">Can [3]int and [4]int be assigned?</h3>
            <p class="stage-note" id="array-ask-text">Decide before the timer ends.</p>
          </div>
          <div class="call trap" id="array-types">${ico("ban", "emo")}<div><h3>Two array types</h3><p>Is [3]int the same type as [4]int? The answer waits for the predict.</p></div></div>
        </div>
      </div>
    </section>

    <section class="scene" data-scene="l4-slice">
      <div class="headrow">
        <h2 class="scene-h">Slice: a header over an array</h2>
        <div class="beat" id="slice-beat">The slice is not the data.</div>
      </div>
      <div class="board" style="grid-template-columns: 0.92fr 1.08fr; grid-template-rows: 1fr auto">
        <div class="col fill">
          <div id="slice-code">${codeBlock("slices.go", [
            `s := make([]<span class="kw">int</span>, <span class="nm">3</span>, <span class="nm">8</span>)   <span class="cm">// len=3, cap=8</span>`,
            `s[<span class="nm">0</span>], s[<span class="nm">1</span>], s[<span class="nm">2</span>] = <span class="nm">1</span>, <span class="nm">2</span>, <span class="nm">3</span>`,
            `t := s[<span class="nm">1</span>:<span class="nm">3</span>]               <span class="cm" id="slice-window-cm">// a new window</span>`,
            `t[<span class="nm">0</span>] = <span class="nm">9</span>                    <span class="cm" id="slice-write-cm">// write through t</span>`,
          ])}</div>
          <div class="steps" id="slice-steps">
            <div class="step"><b>1</b><span>make([]int, 3, 8) builds a shelf of 8 and a window of 3.</span></div>
            <div class="step"><b>2</b><span>ptr sees element 0. len is how many you may read.</span></div>
            <div class="step"><b>3</b><span>cap is how far append can walk before a new shelf.</span></div>
            <div class="step"><b>4</b><span>s[1:3] copies the header. The pointer moves to index 1.</span></div>
            <div class="step"><b>5</b><span>t[0] = 9 writes the shared slot. s[1] changes too.</span></div>
          </div>
          <div class="call" id="slice-now">${ico("slice", "emo")}<div><h3>The header is the slice</h3><p>make builds a shelf of 8 and a window of 3. The slice value is the header, not the numbers themselves.</p></div></div>
          <div class="panel" id="slice-forms">
            <div class="kicker">LITERAL VERSUS MAKE</div>
            <div class="grid2">
              <div class="card fact"><b>LITERAL</b><span>[]int{1, 2, 3}</span><small>len 3, cap 3. The shelf is exactly as long as the window.</small></div>
              <div class="card fact"><b>MAKE</b><span>make([]int, 3, 8)</span><small>len 3, cap 8. Five spare slots wait for append.</small></div>
            </div>
          </div>
        </div>
        <div class="col fill">
          <div class="panel fill roomy" id="slice-diagram">
            <div class="row" style="justify-content:space-between; align-items:flex-start">
              ${headerBox("hdr-s", "s")}
              <div id="hdr-t-wrap">${headerBox("hdr-t", "t := s[1:3]", true)}</div>
            </div>
            <div class="shelf-wrap" style="margin-top:18px; display:flex; justify-content:center">
              <div>
                ${cells([1, 2, 3, null, null, null, null, null], "slice-shelf")}
                <div class="bracket" id="len-br"></div>
                <div class="blabel" id="len-br-lb">len = 3</div>
                <div class="bracket cap" id="cap-br"></div>
                <div class="blabel cap" id="cap-br-lb">cap = 8 · the backing array</div>
              </div>
            </div>
            <div class="grid3" id="slice-words" style="margin-top:12px">
              <div class="card fact"><b>PTR</b><span id="slice-ptr">element 0</span><small>Where this window starts on the shelf.</small></div>
              <div class="card fact"><b>LEN</b><span id="slice-len">3</span><small>How many elements this view shows.</small></div>
              <div class="card fact"><b>CAP</b><span id="slice-cap">8</span><small>How far this header can grow in place.</small></div>
            </div>
          </div>
          <div class="panel fill roomy" id="slice-make">
            <div class="kicker">MAKE LEN VERSUS CAP</div>
            <div class="shelf-label">a := make([]int, 3) · len 3, cap 3</div>
            <div class="shelf-wrap">${cells([0, 0, 0], "make-len", true)}</div>
            <div class="shelf-label" style="margin-top:6px">b := make([]int, 0, 3) · len 0, cap 3</div>
            <div class="shelf-wrap">${cells([null, null, null], "make-cap", true)}</div>
            <p class="muted">len is how many you may read. cap is how far the shelf continues.</p>
          </div>
        </div>
        <div class="call" id="slice-note" style="grid-column: 1 / -1">${ico("slice", "emo")}<div><h3>Two headers, one shelf</h3><p>s[1:3] copies ptr, len, and cap. The elements stay on the same backing array.</p></div></div>
      </div>
    </section>

    <section class="scene" data-scene="l4-append">
      <div class="headrow">
        <h2 class="scene-h">append: when the shelf is full</h2>
        <div class="beat" id="append-beat">Always keep the header append returns.</div>
      </div>
      <div class="board" style="grid-template-columns: 0.95fr 1.05fr; grid-template-rows: 1fr auto">
        <div class="col fill">
          <div id="append-teach">${codeBlock("append.go", [
            `nums := make([]<span class="kw">int</span>, <span class="nm">0</span>, <span class="nm">4</span>)`,
            `nums = append(nums, <span class="nm">10</span>)  <span class="cm">// length grows, nothing moves</span>`,
            `// after four values, len == cap`,
            `nums = append(nums, <span class="nm">50</span>)  <span class="cm">// new shelf, keep the result</span>`,
          ])}</div>
          <div id="append-predict">${codeBlock("predict.go", [
            `s := []<span class="kw">int</span>{<span class="nm">1</span>, <span class="nm">2</span>}`,
            `append(s, <span class="nm">3</span>)`,
            `fmt.Println(s)`,
          ])}</div>
          <div class="steps" id="append-steps">
            <div class="step"><b>1</b><span id="append-step1">Start empty, with capacity 4. len is 0.</span></div>
            <div class="step"><b>2</b><span id="append-step2">Each append writes the next free slot. The shelf stays put.</span></div>
            <div class="step"><b>3</b><span id="append-step3">After 40, len equals cap. There is no spare slot.</span></div>
            <div class="step"><b>4</b><span id="append-step4">The fifth append allocates, copies, writes 50, returns a new header.</span></div>
          </div>
          <div class="call" id="append-answer">${ico("truck", "emo")}<div><h3>Moving house</h3><p>A bigger shelf at a new address. The old header still points at the old shelf until the variable receives the new header.</p></div></div>
          <div class="panel fill" id="append-trace-panel">
            <div class="kicker">MEMORY TRACE</div>
            <div class="trace" id="append-trace"></div>
          </div>
        </div>
        <div class="panel fill roomy" id="append-diagram">
          <div class="row" style="align-items:flex-start; justify-content:space-between">
            ${headerBox("hdr-n", "nums")}
            <div class="col" style="align-items:flex-end">
              <div class="pillstat" id="append-len-pill">len <b id="append-len">0</b></div>
              <div class="pillstat" id="append-cap-pill">cap <b id="append-cap">4</b></div>
              <div class="pillstat" id="append-state">shelf has room</div>
            </div>
          </div>
          <div class="shelf-label" id="append-cap-lb" style="margin-top:12px">shelf · make([]int, 0, 4)</div>
          <div class="shelf-wrap">${cells([null, null, null, null], "append-shelf")}</div>
          <div class="down" id="append-arrows" style="opacity:0; margin-top:10px">↓ ↓ ↓ ↓</div>
          <div id="append-new" style="margin-top:8px">
            <div class="shelf-label">new, bigger shelf · cap 8</div>
            <div class="shelf-wrap">${cells([null, null, null, null, null, null, null, null], "append-shelf2", true)}</div>
          </div>
          <p class="stage-note" id="append-note" style="margin-top:8px">Values drop into the next empty slot. The old slots do not move.</p>
          <div class="grid2" style="margin-top:10px" id="append-side">
            <div class="card fact"><b>VARIABLE</b><span id="append-var">nums holds the returned header</span><small id="append-var-note">The assignment is what keeps the new length.</small></div>
            <div class="card fact"><b>OLD SHELF</b><span id="append-old">still at the first address</span><small id="append-old-note">After growth, the previous header is stale unless replaced.</small></div>
          </div>
          <div class="call" id="append-spec" style="margin-top:10px">${ico("lock", "emo")}<div><h3>The spec does not promise 2×</h3><p>Growth often doubles a small shelf. Do not write code that depends on the exact new capacity.</p></div></div>
        </div>
        <div class="grid3" id="append-rules" style="grid-column: 1 / -1">
          <div class="card fact" id="append-rule-inplace"><b>IN PLACE</b><span id="append-rule-a">len &lt; cap</span><small id="append-rule-a-note">append writes the next slot and returns a header with a longer length.</small></div>
          <div class="card fact" id="append-rule-realloc"><b>REALLOCATE</b><span id="append-rule-b">len == cap</span><small id="append-rule-b-note">Go builds a bigger shelf, copies the old values, then writes the new one.</small></div>
          <div class="card fact" id="append-rule-keep"><b>KEEP IT</b><span id="append-rule-c">nums = append(...)</span><small id="append-rule-c-note">append returns a new header. The variable is not updated by itself.</small></div>
        </div>
      </div>
    </section>

    <section class="scene" data-scene="l4-trap">
      <div class="headrow">
        <h2 class="scene-h">The shared shelf trap</h2>
        <div class="beat" id="trap-beat">head and tail look at one shelf.</div>
      </div>
      <div class="board" style="grid-template-columns: 1.02fr 0.98fr; grid-template-rows: auto 1fr auto">
        <div id="trap-code">${codeBlock("shared.go", [
          `base := []<span class="kw">int</span>{<span class="nm">10</span>, <span class="nm">20</span>, <span class="nm">30</span>, <span class="nm">40</span>, <span class="nm">50</span>}`,
          `head := base[:<span class="nm">3</span>]          <span class="cm">// len 3, cap 5</span>`,
          `tail := base[<span class="nm">3</span>:]`,
          `head = append(head, <span class="nm">111</span>)`,
        ])}</div>
        <div class="row">
          ${headerBox("hdr-head", "head")}
          ${headerBox("hdr-tail", "tail", true)}
        </div>
        <div class="col fill">
          <div class="steps" id="trap-steps">
            <div class="step"><b>1</b><span>base owns a backing array of five elements.</span></div>
            <div class="step"><b>2</b><span>head := base[:3] keeps the same pointer, len 3, cap 5.</span></div>
            <div class="step"><b>3</b><span>tail := base[3:] starts at index 3 and sees 40, 50.</span></div>
            <div class="step"><b>4</b><span id="trap-step4">Where does append write 111?</span></div>
          </div>
          <div class="call trap" id="trap-note">${ico("think", "emo")}<div><h3>What do you expect?</h3><p>head has length 3 and capacity 5. Where does 111 land?</p></div></div>
          <div class="call" id="trap-danger">${ico("ask", "emo")}<div><h3>Read the spare room</h3><p>head can grow before a new shelf appears. Decide where the next write lands.</p></div></div>
        </div>
        <div class="panel fill roomy">
          <div class="shelf-label">base · one shelf</div>
          <div class="shelf-wrap">${cells([10, 20, 30, 40, 50], "trap-shelf")}</div>
          <div class="bracket-stack" id="trap-brackets">
            <div class="bracket" id="head-br"></div>
            <div class="blabel" id="head-br-lb">head · len 3, cap 5</div>
            <div class="bracket tail" id="tail-br"></div>
            <div class="blabel tail" id="tail-br-lb">tail · len 2</div>
          </div>
          <div id="trap-windows">
            <div class="kicker" style="margin-top:12px">THE TWO WINDOWS</div>
            <div class="views">
              <div><div class="shelf-label">head</div><div class="shelf-wrap">${cells([10, 20, 30, null], "trap-head", true)}</div></div>
              <div><div class="shelf-label">tail</div><div class="shelf-wrap">${cells([40, 50], "trap-tail", true)}</div></div>
            </div>
            <p class="muted" id="trap-window-note">Two windows. One shelf. Predict where 111 lands.</p>
          </div>
        </div>
        <div class="call" id="trap-view" style="grid-column: 1 / -1">${ico("ask", "emo")}<div><h3>A view is not a copy</h3><p>Returning base[:3] from a function hands the caller a window onto your buffer. Predict what an append on that window can touch.</p></div></div>
      </div>
    </section>

    <section class="scene" data-scene="l4-safe">
      <div class="headrow">
        <h2 class="scene-h">Safe copies and the full slice expression</h2>
        <div class="beat" id="safe-beat">Independence needs a second shelf.</div>
      </div>
      <div class="board" id="safe-copy-stage" style="grid-template-columns: 0.95fr 1.05fr">
        <div class="col fill">
          <div id="safe-copy-code">${codeBlock("copy.go", [
            `src := []<span class="kw">int</span>{<span class="nm">1</span>, <span class="nm">2</span>, <span class="nm">3</span>, <span class="nm">4</span>}`,
            `dst := make([]<span class="kw">int</span>, len(src))`,
            `copy(dst, src)`,
            `dst[<span class="nm">0</span>] = <span class="nm">99</span>`,
          ])}</div>
          <div class="steps" id="safe-copy-steps">
            <div class="step on"><b>1</b><span>dst is a new slice with its own shelf.</span></div>
            <div class="step"><b>2</b><span id="safe-copy-step2">copy moves values onto that shelf.</span></div>
            <div class="step"><b>3</b><span id="safe-copy-step3">Then change one slot on the copy.</span></div>
          </div>
          <div class="call good" id="safe-copy-call">${ico("check", "emo")}<div><h3>copy leaves src alone</h3><p>Watch whether a write on dst can reach src.</p></div></div>
        </div>
        <div class="panel fill roomy">
          <div class="kicker">COPY BUILDS A SECOND SHELF</div>
          <div class="shelf-label">src</div>
          <div class="shelf-wrap">${cells([1, 2, 3, 4], "src-shelf")}</div>
          <div class="shelf-label" style="margin-top:12px">dst · second shelf</div>
          <div class="shelf-wrap">${cells([null, null, null, null], "dst-shelf")}</div>
          <div class="card fact" id="safe-assign-note" style="margin-top:12px"><b>NOT A SLICE ASSIGNMENT</b><span>dst := src would share the shelf</span><small>copy is the operation that builds independence. Assignment only copies the header.</small></div>
        </div>
      </div>
      <div class="board" id="safe-limit-stage" style="grid-template-columns: 0.95fr 1.05fr">
        <div class="col fill">
          <div id="safe-limit-code">${codeBlock("limit.go", [
            `base := []<span class="kw">int</span>{<span class="nm">10</span>, <span class="nm">20</span>, <span class="nm">30</span>, <span class="nm">40</span>, <span class="nm">50</span>}`,
            `head := base[:<span class="nm">3</span>:<span class="nm">3</span>]   <span class="cm">// len 3, cap 3</span>`,
            `head = append(head, <span class="nm">111</span>)`,
          ])}</div>
          <div class="steps" id="safe-limit-steps">
            <div class="step on"><b>1</b><span id="safe-limit-step1">head := base[:3:3] builds a shorter window.</span></div>
            <div class="step"><b>2</b><span id="safe-limit-step2">Read len and cap after the third index.</span></div>
            <div class="step"><b>3</b><span id="safe-limit-step3">Then append 111 and watch base[3].</span></div>
          </div>
          <div class="call" id="safe-lock-call">${ico("lock", "emo")}<div><h3>Locked capacity</h3><p>After the third index, see whether append still writes into base.</p></div></div>
        </div>
        <div class="panel fill roomy">
          <div class="kicker">base[:3:3] LOCKS CAPACITY</div>
          <div class="shelf-label">base after head := base[:3:3]</div>
          <div class="shelf-wrap">${cells([10, 20, 30, 40, 50], "safe-base")}</div>
          <div class="shelf-label" style="margin-top:12px" id="safe-head-lb">head · capacity locked</div>
          <div class="shelf-wrap">${cells([10, 20, 30, null], "safe-head")}</div>
          <p class="stage-note" id="safe-limit-note" style="margin-top:12px">Watch the third index. It can change how far this window may grow.</p>
          <div class="card fact" id="safe-without" style="margin-top:12px"><b>WITHOUT THE THIRD INDEX</b><span id="safe-without-cap">base[:3] keeps the old capacity</span><small id="safe-without-note">Compare that window with base[:3:3] before the append runs.</small></div>
        </div>
      </div>
      <div class="board" id="safe-predict" style="grid-template-columns: 1.05fr 0.95fr; grid-template-rows: auto 1fr">
        <div>${codeBlock("predict.go", [
          `a := []<span class="kw">int</span>{<span class="nm">1</span>, <span class="nm">2</span>, <span class="nm">3</span>, <span class="nm">4</span>}`,
          `b := a[:<span class="nm">2</span>:<span class="nm">2</span>]`,
          `b = append(b, <span class="nm">9</span>)`,
          `fmt.Println(a, b)`,
        ])}</div>
        <div class="call" id="safe-answer">${ico("think", "emo")}<div><h3>What are a and b?</h3><p>Read the slice expression, then predict both printed slices.</p></div></div>
        <div class="panel"><div class="shelf-label">a</div><div class="shelf-wrap">${cells([1, 2, 3, 4], "pred-a")}</div><p class="muted" id="pred-a-note">a owns the original four elements.</p><div class="steps" style="margin-top:12px" id="safe-pred-steps"><div class="step on"><b>1</b><span>a owns four elements.</span></div><div class="step"><b>2</b><span>b := a[:2:2] shows two elements.</span></div><div class="step"><b>3</b><span id="safe-pred-step3">What happens to a when b grows?</span></div></div></div>
        <div class="panel"><div class="shelf-label" id="pred-b-lb">b · before append</div><div class="shelf-wrap">${cells([1, 2, null], "pred-b")}</div><p class="muted" id="pred-b-note">b shows two elements. Predict what append does next.</p><div class="call" id="pred-why" style="margin-top:12px">${ico("lock", "emo")}<div><h3>Why the third index matters</h3><p>a[:2] and a[:2:2] are not the same expression. Decide what append can touch.</p></div></div></div>
      </div>
    </section>

    <section class="scene" data-scene="l4-map">
      <div class="headrow">
        <h2 class="scene-h">Map: the cloakroom</h2>
        <div class="beat" id="map-beat">Hand over a ticket. Get the coat back.</div>
      </div>
      <div class="board" style="grid-template-columns: 0.9fr 1.1fr; grid-template-rows: 1fr auto">
        <div class="panel fill">
          <div class="kicker" id="map-kicker">CLOAKROOM</div>
          <div id="map-rows">
            <div class="pair"><div class="ticket">${ico("ticket", "mini-ico")} "Ana"</div><div class="arrow">→</div><div class="coat">${ico("coat", "mini-ico")} 30</div></div>
            <div class="pair"><div class="ticket">${ico("ticket", "mini-ico")} "Bob"</div><div class="arrow">→</div><div class="coat">${ico("coat", "mini-ico")} 25</div></div>
            <div class="pair"><div class="ticket">${ico("ticket", "mini-ico")} "Cleo"</div><div class="arrow">→</div><div class="coat">${ico("coat", "mini-ico")} 41</div></div>
          </div>
          <p class="stage-note" id="map-hash-note" style="margin-top:12px">Finding a coat takes about the same time for ten coats or ten million. That is a hash table.</p>
          <div class="row" id="map-nil-row" style="margin-top:12px">
            <div class="nilbox flex1" id="map-nil">nil map · no cloakroom</div>
            <div class="okbox flex1" id="map-made">make · writes are safe</div>
          </div>
          <div class="steps" id="map-steps" style="margin-top:12px">
            <div class="step on"><b>1</b><span>A key is a ticket. The value is the coat.</span></div>
            <div class="step"><b>2</b><span>m["Bob"] is missing, so the read returns 0, false.</span></div>
            <div class="step"><b>3</b><span>var ages map[...] is nil. A read is safe. A write panics.</span></div>
            <div class="step"><b>4</b><span>make allocates the table. After that, writes stick.</span></div>
          </div>
          <div class="card" id="map-ok" style="margin-top:12px">
            <div class="kicker">COMMA-OK</div>
            <div class="pair"><div class="ticket">"Ana" → 0</div><div class="coat">0, true</div></div>
            <div class="pair" style="margin-top:8px"><div class="ticket">"Bob"</div><div class="coat">0, false</div></div>
            <p class="muted" style="margin-top:8px">Zero can be a real score. The second value says whether the key exists.</p>
          </div>
        </div>
        <div class="col fill">
          <div id="map-code">${codeBlock("maps.go", [
            `m := <span class="kw">map</span>[<span class="kw">string</span>]<span class="kw">int</span>{<span class="st">"Ana"</span>: <span class="nm">30</span>}`,
            `v, ok := m[<span class="st">"Bob"</span>]     <span class="cm">// 0, false</span>`,
            `delete(m, <span class="st">"Ana"</span>)`,
            ``,
            `<span class="kw">var</span> ages <span class="kw">map</span>[<span class="kw">string</span>]<span class="kw">int</span>`,
            `fmt.Println(ages[<span class="st">"Ana"</span>]) <span class="cm">// 0, reading is fine</span>`,
            `<span class="cm">// ages["Ana"] = 30      // panic</span>`,
            `ages = make(<span class="kw">map</span>[<span class="kw">string</span>]<span class="kw">int</span>)`,
          ])}</div>
          <div class="panel fill" id="map-now">
            <div class="kicker">WHAT THIS BEAT SHOWS</div>
            <h3 id="map-now-title">A key is a ticket</h3>
            <p class="stage-note" id="map-now-text">Hand over "Ana" and the cloakroom returns 30. The lookup does not walk the list one coat at a time.</p>
          </div>
          <div class="panel fill" id="map-order">
            <div class="kicker">RANGE ORDER IS NOT A CONTRACT</div>
            <div class="pair" id="order-a"><div class="ticket">"Ana"</div><div class="arrow">→</div><div class="coat">30</div></div>
            <div class="pair" id="order-b" style="margin-top:8px"><div class="ticket">"Cleo"</div><div class="arrow">→</div><div class="coat">41</div></div>
            <div class="pair" id="order-c" style="margin-top:8px"><div class="ticket">"Bob"</div><div class="arrow">→</div><div class="coat">25</div></div>
            <p class="muted" style="margin-top:10px">A second run can print these pairs in another order. Collect the keys and sort them when the output must be stable.</p>
            <div class="card" id="map-sort" style="margin-top:10px">
              <div class="kicker">STABLE OUTPUT</div>
              <p><code>keys := slices.Sorted(maps.Keys(m))</code></p>
              <p class="muted" style="margin-top:6px">Sort the keys, then print. A test that assumes range order will flake.</p>
            </div>
          </div>
        </div>
        <div class="call trap" id="map-nil-call" style="grid-column: 1 / -1">${ico("ban", "emo")}<div><h3>A nil map</h3><p>A cloakroom that does not exist. Asking is polite and returns 0. Hanging a coat is a panic.</p></div></div>
        <div class="call good" id="map-ok-call" style="grid-column: 1 / -1">${ico("check", "emo")}<div><h3>Comma-ok</h3><p>scores["Ana"] can be 0, true. scores["Bob"] is 0, false. The second value is the signal.</p></div></div>
      </div>
    </section>

    <section class="scene" data-scene="l4-struct">
      <div class="headrow">
        <h2 class="scene-h">Struct: a form with named boxes</h2>
        <div class="beat" id="struct-beat">The compiler knows every field and its type.</div>
      </div>
      <div class="board" style="grid-template-columns: 1.05fr 0.95fr; grid-template-rows: 1fr auto">
        <div class="col fill">
          <div id="struct-code">${codeBlock("struct.go", [
            `<span class="kw">type</span> Product <span class="kw">struct</span> {`,
            `    SKU   <span class="kw">string</span>`,
            `    Price <span class="kw">int</span>`,
            `    Tags  []<span class="kw">string</span>`,
            `}`,
            `p := Product{SKU: <span class="st">"KB-01"</span>, Price: <span class="nm">4599</span>, Tags: []<span class="kw">string</span>{<span class="st">"usb"</span>}}`,
            `alias := p`,
            `alias.Price = <span class="nm">1</span>`,
            `alias.Tags[<span class="nm">0</span>] = <span class="st">"changed"</span>`,
          ])}</div>
          <div class="steps" id="struct-steps">
            <div class="step"><b>1</b><span>Product is a form: SKU, Price, and a Tags slice.</span></div>
            <div class="step"><b>2</b><span>Named fields survive when a field is added.</span></div>
            <div class="step"><b>3</b><span>alias := p copies every field, including the Tags header.</span></div>
            <div class="step"><b>4</b><span>alias.Price = 1 changes only the copy.</span></div>
            <div class="step"><b>5</b><span>alias.Tags[0] writes the shared backing array.</span></div>
          </div>
          <div class="call" id="struct-now">${ico("struct", "emo")}<div><h3>Named boxes</h3><p>SKU is a string. Price is an int. Tags is a slice. The compiler knows each field and its type.</p></div></div>
          <div class="grid2" id="struct-literals">
            <div class="card"><span class="tag no">brittle</span> User{1, "Ana"}<p class="muted" style="margin-top:6px">A positional literal needs every field, in order. Adding a field breaks it.</p></div>
            <div class="card"><span class="tag ok">safe</span> User{ID: 1, Name: "Ana"}<p class="muted" style="margin-top:6px">Named fields survive when a field is added or reordered.</p></div>
          </div>
        </div>
        <div class="panel fill">
          <div class="row" style="align-items:center">
            <div class="col fill">
              <div class="form" id="prod-schema"><b>Product</b><div>SKU string</div><div>Price int</div><div>Tags []string</div></div>
              <div class="form" id="prod-p"><b>p</b><div>SKU "KB-01"</div><div>Price <span id="p-price">4599</span></div><div>Tags header →</div></div>
              <div class="form" id="prod-a"><b>alias</b><div>SKU "KB-01"</div><div>Price <span id="a-price">4599</span></div><div>Tags header →</div></div>
            </div>
            <div class="tagshelf" id="tag-shelf-wrap"><div class="muted">one backing array</div><div id="tag-val" style="font-size:26px; font-weight:800; margin-top:8px">"usb"</div></div>
          </div>
          <div class="call" id="struct-form-call" style="margin-top:12px">${ico("struct", "emo")}<div><h3>A form, not a bag</h3><p id="tag-note">Every field has a name and a type. The compiler checks both.</p></div></div>
          <div class="grid2" id="struct-copy-facts" style="margin-top:12px">
            <div class="card fact"><b>PRICE</b><span id="struct-price-fact">both 4599</span><small>The int field is copied. Changing alias.Price leaves p.Price alone.</small></div>
            <div class="card fact"><b>TAGS</b><span id="struct-tags-fact">both see "usb"</span><small>The slice header is copied. The backing array is shared.</small></div>
          </div>
          <div class="call trap" id="struct-tags-call" style="margin-top:12px">${ico("alert", "emo")}<div><h3>Independent tags need a new slice</h3><p>Copy the elements before you mutate them: append([]string(nil), p.Tags...).</p></div></div>
        </div>
        <div class="call trap" id="struct-map-copy" style="grid-column: 1 / -1">${ico("alert", "emo")}<div><h3>A map of structs returns a copy</h3><p>it := index["A"]; it.Qty = 5 does not write back. The map still holds the old Item. Assign the struct back, or store pointers.</p></div></div>
      </div>
    </section>

    <section class="scene" data-scene="l4-choose">
      <div class="headrow">
        <h2 class="scene-h">Sets, and choosing the right container</h2>
        <div class="beat" id="choose-beat">One need, one structure.</div>
      </div>
      <div class="board" id="choose-board" style="grid-template-rows: auto 1fr auto">
        <div class="grid4" id="choose-four">
          <div class="card mini"><div class="barline tone-s"></div>${ico("slice")}<h3>Slice</h3><p>Growing list, order, duplicates.</p><div class="mini-shelf"><i>u1</i><i>u2</i><i>u1</i></div><p><code>[]string{"u1","u2"}</code></p></div>
          <div class="card mini"><div class="barline tone-m"></div>${ico("map")}<h3>Map</h3><p>Lookup by key.</p><div class="mini-shelf"><i>"A"</i><i>30</i></div><p><code>map[string]Route</code></p></div>
          <div class="card mini"><div class="barline tone-a"></div>${ico("egg")}<h3>Array</h3><p>Fixed width, like [32]byte.</p><div class="mini-shelf"><i>0</i><i>0</i><i>0</i></div><p><code>[32]byte</code></p></div>
          <div class="card mini"><div class="barline tone-t"></div>${ico("struct")}<h3>Struct</h3><p>A fixed field schema.</p><div class="mini-shelf"><i>ID</i><i>Name</i></div><p><code>User{ID, Name}</code></p></div>
        </div>
        <div class="row" id="choose-set">
          <div class="col fill">
            <div id="set-code">${codeBlock("set.go", [
              `seen := make(<span class="kw">map</span>[<span class="kw">string</span>]<span class="kw">struct</span>{})`,
              `seen[<span class="st">"u1"</span>] = <span class="kw">struct</span>{}{}`,
              `seen[<span class="st">"u1"</span>] = <span class="kw">struct</span>{}{}`,
              `_, ok := seen[<span class="st">"u1"</span>]`,
              `fmt.Println(len(seen), ok) <span class="cm" id="set-out">// printed after both writes</span>`,
            ])}</div>
            <div class="panel fill" id="choose-session">
              <div class="kicker">A SESSION USES MORE THAN ONE CONTAINER</div>
              <div class="grid3">
                <div class="card fact"><b>UserIDs</b><span>slice</span><small>Ordered list. Duplicates are allowed until you build a set.</small></div>
                <div class="card fact"><b>Meta</b><span>map</span><small>Lookup by key, such as role → admin.</small></div>
                <div class="card fact"><b>seen</b><span>set</span><small>Unique IDs. Writing u1 twice leaves len unchanged.</small></div>
              </div>
            </div>
          </div>
          <div class="panel fill" style="width:560px">
            <div class="kicker">A GUEST LIST</div>
            <div class="pair" id="set-row"><div class="ticket">"u1"</div><div class="arrow">→</div><div class="coat" id="set-len">len 1</div></div>
            <p class="muted" id="set-note" style="margin-top:8px">Writing a name twice changes nothing. The empty struct stores presence only.</p>
            <div class="steps" id="set-steps" style="margin-top:8px">
              <div class="step on"><b>1</b><span>First write inserts "u1". Length becomes 1.</span></div>
              <div class="step" id="set-step2"><b>2</b><span>Second write finds the same key. Length stays 1.</span></div>
            </div>
            <div class="card" id="set-why" style="margin-top:8px">
              <div class="kicker">WHY struct{}{}</div>
              <p>The key is the set member. The value carries no data.</p>
              <div class="mini-shelf"><i>"u1"</i><i>"u2"</i><i>"u1"</i></div>
              <p class="muted" style="margin-top:6px">Input length 3. Set length 2. A slice would keep both copies of "u1".</p>
            </div>
          </div>
        </div>
        <div class="col" id="choose-table">
          <div class="choice"><b>Need</b><span>Choose</span><span>Why</span></div>
          <div class="choice"><b>Order</b><span>slice</span><code>[]string{"u1","u2"}</code></div>
          <div class="choice"><b>Lookup</b><span>map</span><code>map[string]Route</code></div>
          <div class="choice"><b>Fixed width</b><span>array</span><code>[32]byte</code></div>
          <div class="choice"><b>Schema</b><span>struct</span><code>User{ID, Name}</code></div>
          <div class="choice"><b>Unique</b><span>set</span><code>map[string]struct{}</code></div>
        </div>
      </div>
    </section>

    <section class="scene" data-scene="l4-recap">
      <div class="headrow">
        <h2 class="scene-h">Lesson recap</h2>
        <div class="beat">Ask what is copied, and what is shared.</div>
      </div>
      <div class="board" id="recap-board" style="grid-template-rows: 1fr">
        <div class="grid4" id="recap-cards">
          <div class="card recap-card"><div class="barline tone-s"></div>${ico("slice")}<h3>Slice</h3><p>A header over a shared array. Copying the header does not copy the shelf.</p></div>
          <div class="card recap-card"><div class="barline tone-a"></div>${ico("truck")}<h3>append</h3><p>Keep the returned header. A full shelf means a new address.</p></div>
          <div class="card recap-card"><div class="barline tone-m"></div>${ico("map")}<h3>Map</h3><p>make builds the cloakroom. A nil map panics on write.</p></div>
          <div class="card recap-card"><div class="barline tone-t"></div>${ico("struct")}<h3>Struct</h3><p>Fields copy. A slice or map field still shares its data.</p></div>
        </div>
        <div class="row" id="recap-body">
          <div class="card fill" id="recap-vital">
            <h3 id="recap-vital-title" style="color:var(--warn); margin-bottom:8px">The vital few</h3>
            <ul class="recap" id="recap-list">
              <li>A slice is a header over a shared array.</li>
              <li><span style="font-family:JetBrains Mono, monospace">s = append(s, x)</span> — keep the result.</li>
              <li>Make a map before you write.</li>
              <li>A struct copy is shallow when a field is a slice or a map.</li>
              <li>Lock capacity or copy when a view must stay independent.</li>
            </ul>
            <div class="panel" id="recap-shelf-panel" style="margin-top:16px">
              <div class="kicker">ONE SHELF, TWO HEADERS</div>
              <div class="shelf-wrap">${cells([1, 9, 3, null, null], "recap-shelf", true)}</div>
              <p class="muted">s sees three elements. t := s[1:3] sees 9 and 3 on the same shelf.</p>
            </div>
          </div>
          <div class="col" id="recap-checks" style="width:520px">
            <div class="call">${ico("check", "emo")}<div><h3>Two review checks</h3><p>Is the append result saved? What is shared?</p></div></div>
            <div class="call">${ico("ask", "emo")}<div><h3>A third cheap check</h3><p>Does a test range over a map and assume order? Sort the keys before the assert.</p></div></div>
          </div>
        </div>
      </div>
    </section>
  `);
}

function showScene(id) {
  document.querySelectorAll(".scene").forEach((el) => {
    el.classList.toggle("on", el.dataset.scene === id);
  });
}
function modeClass(mode) {
  if (mode === "TRAP") return "mode trap";
  if (mode === "PRACTICE") return "mode practice";
  if (mode === "ANALOGY") return "mode analogy";
  if (mode === "RECAP") return "mode recap";
  if (mode === "COMPARE") return "mode compare";
  return "mode";
}

function updateOpen(local) {
  document.querySelectorAll("#open-cards > .card").forEach((card, i) => {
    const p = span(local, i === 0 ? 0.15 : 0.8 + i * 1.7, i === 0 ? 1.1 : 2.0 + i * 1.7);
    card.hidden = p <= 0.02;
    card.style.opacity = String(p);
    card.style.transform = `translateY(${lerp(16, 0, p)}px)`;
  });
  const lit = [...document.querySelectorAll("#open-cards > .card")].filter((card) => !card.hidden).length;
  document.getElementById("open-cards").style.gridTemplateColumns = `repeat(${Math.max(1, lit)}, 1fr)`;
  document.getElementById("open-cards").dataset.lit = String(Math.max(1, lit));
  shown("open-call", local >= 10);
}
function updateRoadmap(local) {
  const beats = [
    "An array is a fixed carton.",
    "A slice is a window over a shelf.",
    "A map is a cloakroom.",
    "A struct is a form with named boxes.",
  ];
  const roadGather = local >= 31.5;
  const roadNow = local > 23.5 ? 3 : local > 15.5 ? 2 : local > 7.5 ? 1 : local > 0.4 ? 0 : -1;
  document.querySelectorAll("#road-cards > .card").forEach((card, i) => {
    const on = roadGather ? local > [0.4, 7.5, 15.5, 23.5][i] : i === roadNow;
    card.hidden = !on;
    card.style.opacity = "1";
    card.style.transform = "none";
    card.style.borderColor = on ? "var(--accent)" : "var(--line)";
    if (on) setBeat("road-beat", beats[i]);
    const rule = card.querySelector(".rule");
    if (rule) rule.hidden = !on;
  });
  const lit = [...document.querySelectorAll("#road-cards > .card")].filter((card) => !card.hidden).length;
  document.getElementById("road-cards").style.gridTemplateColumns = `repeat(${Math.max(1, lit)}, 1fr)`;
  document.getElementById("road-cards").dataset.lit = String(Math.max(1, lit));
  if (local >= 31.5) setBeat("road-beat", "We start with the array, then the slice.");
  shown("road-call", local >= 31.5);
}
function updateArray(local) {
  const zeros = [null, null, null];
  const n = Math.min(3, Math.floor(span(local, 1, 6) * 3 + 0.001));
  for (let i = 0; i < n; i++) zeros[i] = 0;
  paintShelf("array-zero", zeros, n > 0 ? n - 1 : -1);
  if (n > 0 && n < 3) dropInto("array-zero", n - 1, span(local, 1 + (n - 1) * 1.4, 2.2 + (n - 1) * 1.4));
  highlight("array-code", local < 8 ? 0 : local < 12 ? 1 : 2);
  waitLines("array-code", local < 8 ? 0 : local < 12 ? 1 : 2);

  const copyBeat = local >= 16 && local < 29;
  const contractBeat = local >= 29 && local < 40;
  const predictBeat = local >= 40;
  const teachBeat = !copyBeat && !contractBeat && !predictBeat;
  shown("array-code", !copyBeat && !predictBeat);
  shown("copy-code", copyBeat);
  shown("ask-code", predictBeat);
  shown("array-zero-panel", teachBeat);
  shown("array-copy", copyBeat);
  shown("array-lock", contractBeat);
  shown("array-predict", predictBeat);
  shown("array-types", false);
  shown("array-steps", teachBeat || copyBeat);
  waitLines("copy-code", local < 18 ? 0 : local < 24 ? 1 : local < 29 ? 2 : 3);

  paintShelf("fixed-cells", [1, 2, 3]);
  if (local < 18) paintShelf("copied-cells", [null, null, null]);
  else if (local < 24) {
    const filled = Math.min(3, Math.floor(span(local, 18, 23) * 3 + 0.001));
    const vals = [null, null, null];
    for (let i = 0; i < filled; i++) vals[i] = i + 1;
    paintShelf("copied-cells", vals, filled ? filled - 1 : -1);
    if (copyBeat && filled > 0 && filled <= 3) {
      const p = span(local, 18 + (filled - 1) * 1.6, 19.4 + (filled - 1) * 1.6);
      fly(String(filled), document.querySelector(`#fixed-cells .eggslot[data-i="${filled - 1}"]`), document.querySelector(`#copied-cells .eggslot[data-i="${filled - 1}"]`), p);
    }
  } else {
    paintShelf("copied-cells", [99, 2, 3], 0);
    dropInto("copied-cells", 0, span(local, 24, 26));
  }
  highlight("copy-code", local < 18 ? 0 : local < 24 ? 1 : local < 27 ? 2 : 3);
  const step = local < 8 ? 1 : local < 16 ? 0 : local < 24 ? 2 : 3;
  revealSteps("array-steps", step);
  const now = document.getElementById("array-now");
  shown("array-now", false);
  if (copyBeat) now.innerHTML = `${ico("egg", "emo")}<div><h3>A second carton</h3><p>copied := fixed duplicates every slot. The two cartons do not share memory.</p></div>`;
  else if (contractBeat) now.innerHTML = `${ico("lock", "emo")}<div><h3>Length is the contract</h3><p>Use an array when the width is part of the API, like [32]byte. A growing list wants a slice.</p></div>`;
  else if (local >= 10) now.innerHTML = `${ico("egg", "emo")}<div><h3>The 3 is part of the type</h3><p>A [3]int always has three slots. The compiler counts [...]int{1, 2} as [2]int.</p></div>`;
  else now.innerHTML = `${ico("egg", "emo")}<div><h3>Three slots, all zero</h3><p>var a [3]int has no initializer, so Go fills every slot with 0. Length and capacity are both 3.</p></div>`;
  const beats = [
    "Every slot starts at the zero value.",
    "The type carries the length.",
    "Assignment copies every element.",
    "Use an array when length is the contract.",
  ];
  setBeat("array-beat", local >= 43 && local < 48 ? "Predict, then check the type rule." : local >= 48 ? "No. Length is part of the type." : beats[Math.min(3, local < 10 ? 0 : local < 16 ? 1 : local < 28 ? 2 : 3)]);
  const copyCm = document.getElementById("array-copy-cm");
  if (copyCm) copyCm.textContent = local >= 24 ? "// fixed is still [1 2 3]" : "// change only the copy";
  const answered = local >= 48;
  document.getElementById("array-ask-kicker").textContent = answered ? "ANSWER" : "PREDICT";
  document.getElementById("array-ask-title").textContent = answered ? "No. Length is part of the type." : "Can [3]int and [4]int be assigned?";
  document.getElementById("array-ask-text").textContent = answered
    ? "[3]int and [4]int are different types, so the compiler rejects the assignment."
    : "Decide before the timer ends.";
  const askCm = document.getElementById("array-ask-cm");
  if (askCm) askCm.textContent = answered ? "// compiler rejects this" : "// can these types be assigned?";
  highlight("ask-code", 1);
  waitLines("ask-code", 1);
  const types = document.getElementById("array-types");
  if (local >= 48) types.innerHTML = `${ico("ban", "emo")}<div><h3>[3]int is not [4]int</h3><p>Different types. They cannot be assigned to each other. The compiler rejects <code>var other [4]int = fixed</code>.</p></div>`;
  else types.innerHTML = `${ico("ban", "emo")}<div><h3>Two array types</h3><p>Is [3]int the same type as [4]int? The answer waits for the predict.</p></div>`;
  pulseHot("array-zero", local);
  pulseHot("copied-cells", local);
}
function updateSlice(local) {
  const filled = [null, null, null, null, null, null, null, null];
  const n = Math.min(3, Math.floor(span(local, 8, 18) * 3 + 0.001));
  for (let i = 0; i < n; i++) filled[i] = i + 1;
  const shared = local > 86;
  if (shared) filled[1] = 9;
  const writeCm = document.getElementById("slice-write-cm");
  if (writeCm) writeCm.textContent = shared ? "// s[1] becomes 9 too" : "// write through t";
  const windowCm = document.getElementById("slice-window-cm");
  if (windowCm) windowCm.textContent = local > 52 ? "// len=2, cap=7, same shelf" : "// a new window";
  paintShelf("slice-shelf", local < 8 ? [null, null, null, null, null, null, null, null] : filled, shared ? 1 : n === 3 ? 0 : Math.max(0, n - 1));
  if (n > 0 && n < 3 && local < 22) dropInto("slice-shelf", n - 1, span(local, 8 + (n - 1) * 2.4, 9.8 + (n - 1) * 2.4));
  if (shared) dropInto("slice-shelf", 1, span(local, 86, 88.2));
  setHeader("hdr-s", "element 0", 3, 8);
  const sliceBeat = local >= 50;
  const makeBeat = local >= 36 && local < 50;
  shown("hdr-t-wrap", sliceBeat);
  shown("slice-forms", false);
  shown("slice-make", makeBeat);
  shown("slice-diagram", !makeBeat);
  shown("slice-note", local >= 76);
  shown("slice-now", false);
  shown("slice-words", false);
  shown("slice-steps", !makeBeat && local < 76);
  const sliceNow = document.getElementById("slice-now");
  if (local >= 36) sliceNow.innerHTML = `${ico("slice", "emo")}<div><h3>Length is not capacity</h3><p>len is how many you may read. cap is how far the shelf continues. make([]int, 3) and make([]int, 0, 3) are different starts.</p></div>`;
  else if (local >= 22) sliceNow.innerHTML = `${ico("slice", "emo")}<div><h3>Three words</h3><p>ptr sees element 0. len is 3. cap is 8. Those three words are the whole slice header.</p></div>`;
  else sliceNow.innerHTML = `${ico("slice", "emo")}<div><h3>The header is the slice</h3><p>make builds a shelf of 8 and a window of 3. The slice value is the header, not the numbers themselves.</p></div>`;
  setHeader("hdr-t", "element 1", 2, 7);
  const tWindow = local > 52;
  placeBracket("len-br", "slice-shelf", tWindow ? 1 : 0, tWindow ? 2 : 2);
  placeBracket("cap-br", "slice-shelf", tWindow ? 1 : 0, 7);
  document.getElementById("len-br-lb").textContent = tWindow ? "s len = 3 · t starts at index 1, len 2" : "len = 3";
  document.getElementById("cap-br-lb").textContent = tWindow ? "t cap = 7 · same backing array" : "cap = 8 · the backing array";
  highlight("slice-code", makeBeat ? 0 : local < 10 ? 0 : local < 50 ? 1 : local < 86 ? 2 : 3);
  waitLines("slice-code", makeBeat ? 0 : local < 10 ? 0 : local < 50 ? 1 : local < 86 ? 2 : 3);
  if (!makeBeat && local > 10) addLink(document.getElementById("hdr-s"), document.querySelector('#slice-shelf .cell[data-i="0"]'), "#32C7B0", -40);
  if (!makeBeat && sliceBeat) addLink(document.getElementById("hdr-t"), document.querySelector('#slice-shelf .cell[data-i="1"]'), "#a78bfa", 40);
  const step = local < 22 ? 0 : local < 36 ? 1 : local < 50 ? 2 : local < 86 ? 3 : 4;
  revealSteps("slice-steps", step);
  const beats = [
    "make builds the shelf and the window.",
    "ptr, len, and cap are the whole header.",
    "Capacity is how far the shelf continues.",
    "Slicing copies the header, not the shelf.",
    "A write through t is visible through s.",
  ];
  setBeat("slice-beat", beats[step]);
  document.getElementById("slice-ptr").textContent = tWindow ? "s: 0 · t: 1" : "element 0";
  document.getElementById("slice-len").textContent = tWindow ? "s: 3 · t: 2" : "3";
  document.getElementById("slice-cap").textContent = tWindow ? "s: 8 · t: 7" : "8";
  const note = document.getElementById("slice-note");
  if (shared) note.innerHTML = `${ico("alert", "emo")}<div><h3>t[0] = 9 also changed s[1]</h3><p>Both headers look at the same shelf. The write is shared until a later append reallocates.</p></div>`;
  else note.innerHTML = `${ico("slice", "emo")}<div><h3>Two headers, one shelf</h3><p>s[1:3] copies ptr, len, and cap. The elements stay on the same backing array.</p></div>`;
  pulseHot("slice-shelf", local);
}
function updateAppend(local) {
  const pred = local > 88;
  shown("append-teach", !pred);
  shown("append-predict", pred);
  const vals = [null, null, null, null];
  const filled = local < 22 ? 0 : Math.min(4, Math.floor((local - 22) / 3.6) + 1);
  for (let i = 0; i < filled; i++) vals[i] = (i + 1) * 10;
  const showNew = local > 52 && !pred;
  shown("append-new", showNew);
  document.getElementById("append-arrows").style.opacity = String(showNew ? span(local, 52, 55) : 0);
  shown("append-side", false);
  shown("append-spec", local >= 80 && local < 88);
  shown("append-answer", pred);
  shown("append-trace-panel", false);
  shown("append-steps", !pred && local < 22);
  shown("append-rule-inplace", false);
  shown("append-rule-realloc", false);
  shown("append-rule-keep", false);
  shown("append-rules", false);
  shown("append-len-pill", false);
  shown("append-cap-pill", false);
  const headerName = document.querySelector("#hdr-n .name");
  if (headerName) headerName.childNodes[0].textContent = pred ? "s" : "nums";
  if (pred) {
    const answered = local > 100;
    setHeader("hdr-n", "element 0", 2, 2);
    paintShelf("append-shelf", [1, 2, null, null], -1);
    document.getElementById("append-shelf").querySelectorAll(".cell").forEach((c, i) => {
      if (i > 1) c.classList.add("ghost");
    });
    document.getElementById("append-len").textContent = "2";
    document.getElementById("append-cap").textContent = "2";
    document.getElementById("append-state").innerHTML = answered ? "header discarded" : "predict";
    document.getElementById("append-cap-lb").textContent = "s · the Println view";
    document.getElementById("append-note").textContent = answered
      ? "Println shows [1 2]. The append result was never stored."
      : "s still shows two slots. What does Println print?";
    document.getElementById("append-var").textContent = answered ? "s still holds [1 2]" : "what does s hold after this line?";
    document.getElementById("append-old").textContent = answered ? "the new header was discarded" : "where did the new header go?";
    document.getElementById("append-var-note").textContent = answered ? "The assignment is what keeps the new length." : "Read the second line before you guess.";
    document.getElementById("append-old-note").textContent = answered ? "After growth, the previous header is stale unless replaced." : "Compare the header s holds with what append produced.";
    highlight("append-predict", local < 94 ? 0 : local < 100 ? 1 : 2);
  } else if (!showNew) {
    setHeader("hdr-n", filled ? "element 0" : "nil", filled, 4);
    paintShelf("append-shelf", vals, filled > 0 ? filled - 1 : -1);
    if (filled > 0 && filled <= 4 && local < 40) dropInto("append-shelf", filled - 1, span(local, 22 + (filled - 1) * 3.6, 23.4 + (filled - 1) * 3.6));
    document.getElementById("append-shelf").querySelectorAll(".cell").forEach((c) => c.classList.toggle("hot", local > 40 && local < 52));
    document.getElementById("append-len").textContent = String(filled);
    document.getElementById("append-cap").textContent = "4";
    document.getElementById("append-state").innerHTML = filled === 4 ? "shelf is full" : "shelf has room";
    document.getElementById("append-note").textContent = "Values drop into the next empty slot. The old slots do not move.";
    document.getElementById("append-var").textContent = "nums holds the returned header";
    document.getElementById("append-old").textContent = "still at the first address";
    document.getElementById("append-var-note").textContent = "The assignment is what keeps the new length.";
    document.getElementById("append-old-note").textContent = "After growth, the previous header is stale unless replaced.";
  } else {
    paintShelf("append-shelf", [10, 20, 30, 40]);
    const grown = [null, null, null, null, null, null, null, null];
    const moved = Math.min(4, Math.floor(span(local, 54, 66) * 4 + 0.001));
    for (let i = 0; i < moved; i++) grown[i] = (i + 1) * 10;
    if (local > 68) grown[4] = 50;
    paintShelf("append-shelf2", grown, local > 68 ? 4 : moved ? moved - 1 : -1);
    if (moved > 0 && moved <= 4 && local < 67) {
      const i = moved - 1;
      const p = span(local, 54 + i * 2.6, 55.8 + i * 2.6);
      fly(String((i + 1) * 10), document.querySelector(`#append-shelf .cell[data-i="${i}"]`), document.querySelector(`#append-shelf2 .cell[data-i="${i}"]`), p);
    }
    if (local > 68) dropInto("append-shelf2", 4, span(local, 68, 70));
    setHeader("hdr-n", "element 0", local > 68 ? 5 : 4, 8);
    document.getElementById("append-len").textContent = local > 68 ? "5" : "4";
    document.getElementById("append-cap").textContent = "8";
    document.getElementById("append-state").innerHTML = "new shelf";
    document.getElementById("append-note").textContent = "The old values fly to the new shelf. Then 50 is written. Keep the new header.";
    document.getElementById("append-var").textContent = "nums now points at the new shelf";
    document.getElementById("append-old").textContent = "the old shelf is left behind";
    document.getElementById("append-var-note").textContent = "The assignment is what keeps the new length.";
    document.getElementById("append-old-note").textContent = "After growth, the previous header is stale unless replaced.";
  }
  if (!pred) {
    if (!showNew) addLink(document.getElementById("hdr-n"), document.querySelector('#append-shelf .cell[data-i="0"]'), "#32C7B0", 0, "dock");
    else addLink(document.getElementById("hdr-n"), document.querySelector('#append-shelf2 .cell[data-i="0"]'), "#32C7B0", -70);
  } else {
    addLink(document.getElementById("hdr-n"), document.querySelector('#append-shelf .cell[data-i="0"]'), "#32C7B0", 0, "dock");
  }
  const teachLine = local < 22 ? 0 : local < 40 ? 1 : local < 52 ? 2 : 3;
  document.getElementById("append-teach").querySelectorAll(".ln").forEach((ln) => ln.classList.toggle("on", Number(ln.dataset.ln) === teachLine));
  waitLines("append-teach", teachLine);
  waitLines("append-predict", 2);
  const step = pred ? (local > 100 ? 3 : 2) : local < 22 ? 0 : local < 40 ? 1 : local < 52 ? 2 : 3;
  revealSteps("append-steps", step);
  if (pred && local > 100) {
    document.getElementById("append-step1").textContent = "s starts as [1 2].";
    document.getElementById("append-step2").textContent = "append returns a new header with 3.";
    document.getElementById("append-step3").textContent = "Nobody stores that header.";
    document.getElementById("append-step4").textContent = "Println still shows [1 2].";
  } else if (pred) {
    document.getElementById("append-step1").textContent = "s starts as [1 2].";
    document.getElementById("append-step2").textContent = "The next line calls append(s, 3).";
    document.getElementById("append-step3").textContent = "Read what the second line does with the result.";
    document.getElementById("append-step4").textContent = "Predict what Println shows.";
  } else {
    document.getElementById("append-step1").textContent = "Start empty, with capacity 4. len is 0.";
    document.getElementById("append-step2").textContent = "Each append writes the next free slot. The shelf stays put.";
    document.getElementById("append-step3").textContent = "After 40, len equals cap. There is no spare slot.";
    document.getElementById("append-step4").textContent = "The fifth append allocates, copies, writes 50, returns a new header.";
  }
  const trace = document.getElementById("append-trace");
  if (pred) {
    const answered = local > 100;
    trace.innerHTML = `
      <div data-tr="0"><b>start</b><span>s holds [1 2]</span><span>len 2</span></div>
      <div data-tr="1"><b>append</b><span>${answered ? "returns a new header" : "what does append return?"}</span><span>${answered ? "[1 2 3]" : "?"}</span></div>
      <div data-tr="2"><b>store</b><span>${answered ? "nobody stores it" : "is the result kept?"}</span><span>${answered ? "s unchanged" : "?"}</span></div>
      <div data-tr="3"><b>Println</b><span>${answered ? "shows the old header" : "what does it print?"}</span><span>${answered ? "[1 2]" : "?"}</span></div>`;
  } else {
    trace.innerHTML = `
      <div data-tr="0"><b>start</b><span>len 0 · cap 4</span><span>[]</span></div>
      <div data-tr="1"><b>append 10</b><span>len 1 · cap 4</span><span>[10]</span></div>
      <div data-tr="2"><b>append 40</b><span>len 4 · cap 4</span><span>[10 20 30 40]</span></div>
      <div data-tr="3"><b>append 50</b><span>len 5 · cap 8</span><span>new shelf</span></div>`;
  }
  const traceOn = pred ? (local > 100 ? 3 : 0) : local < 22 ? 0 : local < 40 ? 1 : local < 52 ? 2 : 3;
  trace.querySelectorAll("div").forEach((row) => {
    const i = Number(row.dataset.tr);
    row.hidden = pred ? (! (local > 100) && i > 0) : i > traceOn;
    row.classList.toggle("on", i === traceOn);
  });
  const beats = [
    "nums starts empty, with room for four.",
    "Length grows. Nothing moves.",
    "Length equals capacity. The shelf is full.",
    "A full shelf means a new address.",
  ];
  setBeat("append-beat", pred ? "Predict, then check the kept header." : beats[step]);
  const ans = document.getElementById("append-answer");
  if (pred && local > 100) ans.innerHTML = `${ico("check", "emo")}<div><h3>Answer</h3><p>Println shows [1 2]. append returned a new header, and nobody kept it.</p></div>`;
  else if (pred) ans.innerHTML = `${ico("think", "emo")}<div><h3>What happens?</h3><p>Predict before the timer ends. Read the three lines, then say what Println shows.</p></div>`;
  else ans.innerHTML = `${ico("truck", "emo")}<div><h3>Moving house</h3><p>A bigger shelf at a new address. The old header still points at the old shelf until the variable receives the new header.</p></div>`;
  const hideRules = pred && local <= 100;
  document.getElementById("append-rule-a").textContent = hideRules ? "did this write stay put?" : "len < cap";
  document.getElementById("append-rule-a-note").textContent = hideRules ? "Read len and cap on s before you guess." : "append writes the next slot and returns a header with a longer length.";
  document.getElementById("append-rule-b").textContent = hideRules ? "did the shelf have to move?" : "len == cap";
  document.getElementById("append-rule-b-note").textContent = hideRules ? "A full shelf and a short shelf do not behave the same." : "Go builds a bigger shelf, copies the old values, then writes the new one.";
  document.getElementById("append-rule-c").textContent = hideRules ? "was the result stored?" : "nums = append(...)";
  document.getElementById("append-rule-c-note").textContent = hideRules ? "Look at the second line. Predict what Println can still see." : "append returns a new header. The variable is not updated by itself.";
  pulseHot("append-shelf", local);
  pulseHot("append-shelf2", local);
}
function updateTrap(local) {
  const wrote = local > 35;
  setHeader("hdr-head", "element 0", wrote ? 4 : 3, 5);
  setHeader("hdr-tail", "element 3", 2, 2);
  paintShelf("trap-shelf", wrote ? [10, 20, 30, 111, 50] : [10, 20, 30, 40, 50], wrote ? 3 : -1, wrote ? 3 : -1);
  paintShelf("trap-head", wrote ? [10, 20, 30, 111] : [10, 20, 30, null], wrote ? 3 : -1);
  paintShelf("trap-tail", wrote ? [111, 50] : [40, 50], wrote ? 0 : -1, wrote ? 0 : -1);
  document.getElementById("trap-step4").textContent = wrote
    ? "append sees spare capacity, so 111 lands in base[3]."
    : "Where does append write 111?";
  document.getElementById("trap-window-note").textContent = wrote
    ? "head grew to [10 20 30 111]. tail now starts at 111."
    : "Two windows. One shelf. Predict where 111 lands.";
  if (wrote) dropInto("trap-shelf", 3, span(local, 35, 37.2));
  placeBracket("head-br", "trap-shelf", 0, wrote ? 3 : 2);
  placeBracket("tail-br", "trap-shelf", 3, 4);
  document.getElementById("trap-brackets").classList.toggle("overlap", wrote);
  document.getElementById("head-br-lb").textContent = wrote ? "head · len 4, cap 5" : "head · len 3, cap 5";
  highlight("trap-code", local < 10 ? 0 : local < 20 ? 1 : local < 30 ? 2 : 3);
  waitLines("trap-code", local < 10 ? 0 : local < 20 ? 2 : local < 30 ? 2 : 3);
  shown("hdr-tail", local >= 10);
  shown("head-br", local >= 10);
  shown("head-br-lb", local >= 10);
  shown("tail-br", local >= 10);
  shown("tail-br-lb", local >= 10);
  shown("trap-windows", false);
  shown("trap-note", local >= 20 && local < 60);
  shown("trap-steps", local < 20 || (wrote && local < 48));
  shown("trap-danger", wrote && local >= 60 && local < 72);
  shown("trap-view", wrote && local >= 72);
  if (local >= 10) addLink(document.getElementById("hdr-head"), document.querySelector('#trap-shelf .cell[data-i="0"]'), "#32C7B0", 0);
  if (local >= 10) addLink(document.getElementById("hdr-tail"), document.querySelector('#trap-shelf .cell[data-i="3"]'), "#a78bfa", 0);
  const step = local < 10 ? 0 : local < 20 ? 1 : local < 30 ? 2 : 3;
  revealSteps("trap-steps", wrote ? 3 : step);
  const beats = [
    "base owns one shelf of five.",
    "head is a window on the first three.",
    "tail starts at index three.",
    "111 landed in the shared slot.",
  ];
  setBeat("trap-beat", wrote ? beats[3] : local >= 20 ? "Where does append write 111?" : beats[step]);
  const note = document.getElementById("trap-note");
  if (wrote) {
    note.innerHTML = `${ico("alert", "emo")}<div><h3>tail[0] was 40. It is now 111.</h3><p>append saw spare capacity, so it wrote into the same shelf. head is now length 4.</p></div>`;
    document.getElementById("trap-danger").innerHTML = `${ico("alert", "emo")}<div><h3>Capacity left is the danger</h3><p>head could still grow by 2 without a new shelf. That spare room is why append overwrote tail.</p></div>`;
    document.getElementById("trap-view").innerHTML = `${ico("alert", "emo")}<div><h3>A view is not a copy</h3><p>Returning base[:3] from a function hands the caller a window onto your buffer. If that caller appends, your later elements can change.</p></div>`;
  } else {
    note.innerHTML = `${ico("think", "emo")}<div><h3>What do you expect?</h3><p>head has length 3 and capacity 5. Where does 111 land?</p></div>`;
  }
  pulseHot("trap-shelf", local);
}
function updateSafe(local) {
  const copyStage = local < 26;
  const limitStage = local >= 26 && local < 54;
  const predict = local >= 54;
  shown("safe-copy-stage", copyStage);
  shown("safe-limit-stage", limitStage);
  shown("safe-predict", predict);
  if (copyStage) {
    const copiedN = local < 12 ? 0 : Math.min(4, Math.floor(span(local, 12, 20) * 4 + 0.001));
    const dst = [null, null, null, null];
    for (let i = 0; i < copiedN; i++) dst[i] = i + 1;
    if (local >= 22) dst[0] = 99;
    paintShelf("src-shelf", [1, 2, 3, 4]);
    paintShelf("dst-shelf", dst, local >= 22 ? 0 : copiedN ? copiedN - 1 : -1);
    if (copiedN > 0 && copiedN <= 4 && local < 22) {
      const i = copiedN - 1;
      fly(String(i + 1), document.querySelector(`#src-shelf .cell[data-i="${i}"]`), document.querySelector(`#dst-shelf .cell[data-i="${i}"]`), span(local, 12 + i * 1.8, 13.4 + i * 1.8));
    }
    if (local >= 22) dropInto("dst-shelf", 0, span(local, 22, 24));
    highlight("safe-copy-code", local < 8 ? 0 : local < 14 ? 1 : local < 22 ? 2 : 3);
    waitLines("safe-copy-code", local < 8 ? 0 : local < 14 ? 1 : local < 22 ? 2 : 3);
    revealSteps("safe-copy-steps", local < 14 ? 0 : local < 22 ? 1 : 2);
    shown("safe-copy-call", local >= 22);
    shown("safe-assign-note", false);
    shown("safe-copy-steps", local < 22);
    document.getElementById("safe-copy-step2").textContent = local >= 14 ? "copy moves the four values across." : "copy moves values onto that shelf.";
    document.getElementById("safe-copy-step3").textContent = local >= 22 ? "dst[0] = 99 stays on the second shelf." : "Then change one slot on the copy.";
    document.getElementById("safe-copy-call").innerHTML = local >= 22
      ? `${ico("check", "emo")}<div><h3>copy leaves src alone</h3><p>dst[0] = 99 does not touch src[0]. The two shelves are independent.</p></div>`
      : `${ico("check", "emo")}<div><h3>copy leaves src alone</h3><p>Watch whether a write on dst can reach src.</p></div>`;
    setBeat("safe-beat", "copy writes onto a second shelf.");
    pulseHot("dst-shelf", local);
  } else if (limitStage) {
    const locked = local >= 34;
    const allocated = local >= 42;
    paintShelf("safe-base", [10, 20, 30, 40, 50]);
    if (!allocated) {
      paintShelf("safe-head", locked ? [10, 20, 30, null] : [null, null, null, null], locked ? 2 : -1);
      document.getElementById("safe-head-lb").textContent = locked ? "head · len 3, cap 3" : "head · not built yet";
    } else {
      const moved = Math.min(3, Math.floor(span(local, 42, 49) * 3 + 0.001));
      const head = [null, null, null, null];
      const srcVals = [10, 20, 30];
      for (let i = 0; i < moved; i++) head[i] = srcVals[i];
      if (local > 49) head[3] = 111;
      paintShelf("safe-head", head, local > 49 ? 3 : moved ? moved - 1 : -1);
      if (moved > 0 && moved <= 3 && local < 49.4) {
        const i = moved - 1;
        fly(String(srcVals[i]), document.querySelector(`#safe-base .cell[data-i="${i}"]`), document.querySelector(`#safe-head .cell[data-i="${i}"]`), span(local, 42 + i * 2.1, 43.6 + i * 2.1));
      }
      if (local > 49) dropInto("safe-head", 3, span(local, 49, 51));
      document.getElementById("safe-head-lb").textContent = "head · new shelf · len 4";
    }
    highlight("safe-limit-code", local < 34 ? 0 : local < 42 ? 1 : 2);
    waitLines("safe-limit-code", local < 34 ? 0 : local < 42 ? 1 : 2);
    revealSteps("safe-limit-steps", local < 34 ? 0 : local < 42 ? 1 : 2);
    shown("safe-limit-steps", local < 49);
    shown("safe-limit-note", false);
    shown("safe-lock-call", local >= 42);
    shown("safe-without", local >= 34 && local < 42);
    document.getElementById("safe-limit-note").textContent = local < 34
      ? "Watch the third index. It can change how far this window may grow."
      : local < 42
        ? "The third index forces cap to 3. Length and capacity now match."
        : "append had to allocate. 111 is on the new shelf. base[3] stays 40.";
    document.getElementById("safe-limit-step1").textContent = local >= 34 ? "head still points at base, but cap is 3." : "head := base[:3:3] builds a shorter window.";
    document.getElementById("safe-limit-step2").textContent = local >= 42 ? "append sees len == cap, so it allocates." : "Read len and cap after the third index.";
    document.getElementById("safe-limit-step3").textContent = local >= 49 ? "111 lands on the new shelf. base[3] stays 40." : "Then append 111 and watch base[3].";
    document.getElementById("safe-without-cap").textContent = local >= 42 ? "base[:3] keeps cap 5" : "base[:3] keeps the old capacity";
    document.getElementById("safe-without-note").textContent = local >= 42
      ? "Then append can write 111 into base[3], the same trap as the previous scene."
      : "Compare that window with base[:3:3] before the append runs.";
    document.getElementById("safe-lock-call").innerHTML = local >= 49
      ? `${ico("lock", "emo")}<div><h3>Locked capacity protects base</h3><p>append on head reallocates. 111 is not written into base[3].</p></div>`
      : `${ico("lock", "emo")}<div><h3>Locked capacity</h3><p>After the third index, see whether append still writes into base.</p></div>`;
    setBeat("safe-beat", local < 34 ? "base[:3:3] locks capacity to 3." : local < 42 ? "Length and capacity are both three." : "append had to allocate. base is untouched.");
    pulseHot("safe-head", local);
  } else {
    const answered = local > 68;
    paintShelf("pred-a", [1, 2, 3, 4]);
    paintShelf("pred-b", answered ? [1, 2, 9] : [1, 2, null], answered ? 2 : -1);
    document.getElementById("safe-pred-step3").textContent = answered
      ? "append cannot write a[2], so a stays unchanged."
      : "What happens to a when b grows?";
    document.getElementById("pred-a-note").textContent = answered
      ? "Without the trailing :2, append could overwrite a[2]."
      : "a owns the original four elements.";
    document.getElementById("pred-b-note").textContent = answered
      ? "Capacity 2 means the next append must build a new shelf."
      : "b shows two elements. Predict what append does next.";
    document.getElementById("pred-why").innerHTML = answered
      ? `${ico("lock", "emo")}<div><h3>Why the third index matters</h3><p>a[:2] would keep capacity 4. Then append(b, 9) could overwrite a[2]. The full expression a[:2:2] closes that door.</p></div>`
      : `${ico("lock", "emo")}<div><h3>Why the third index matters</h3><p>a[:2] and a[:2:2] are not the same expression. Decide what append can touch.</p></div>`;
    document.getElementById("pred-b-lb").textContent = answered ? "b · new shelf after append" : "b · before append";
    const ans = document.getElementById("safe-answer");
    if (answered) {
      ans.innerHTML = `${ico("check", "emo")}<div><h3>a stays [1 2 3 4]</h3><p>b becomes [1 2 9] on a new shelf. The original was not overwritten.</p></div>`;
      dropInto("pred-b", 2, span(local, 68, 70));
    } else {
      ans.innerHTML = `${ico("think", "emo")}<div><h3>What are a and b?</h3><p>Read the slice expression, then predict both printed slices.</p></div>`;
    }
    revealSteps("safe-pred-steps", answered ? 2 : 1);
    shown("safe-pred-steps", false);
    shown("pred-why", answered);
    setBeat("safe-beat", answered ? "a is unchanged. b grew on a new shelf." : "Predict a and b before the timer ends.");
    pulseHot("pred-b", local);
  }
}
function updateMap(local) {
  document.querySelectorAll("#map-rows .pair").forEach((row, i) => {
    const ready = local >= 50 ? local >= 50.4 + i * 0.4 : i === 0 && local >= 1.2;
    row.hidden = !ready;
    row.style.opacity = "1";
    row.style.transform = "";
  });
  if (local < 12) waitLines("map-code", 0, 0);
  else if (local < 20) waitLines("map-code", 1, 0);
  else if (local < 26) waitLines("map-code", 6, 4);
  else if (local < 38) waitLines("map-code", 7, 4);
  else if (local < 50) waitLines("map-code", 1, 0);
  else waitLines("map-code", 0, 0);
  highlight("map-code", local < 12 ? 0 : local < 20 ? 1 : local < 26 ? 5 : local < 38 ? 7 : local < 50 ? 1 : 0);
  document.getElementById("map-nil").style.opacity = String(local < 26 ? 1 : 0.45);
  document.getElementById("map-made").style.opacity = String(local >= 26 ? 1 : 0.45);
  shown("map-code", local < 50);
  shown("map-rows", local < 20 || local >= 50);
  shown("map-kicker", local < 20 || local >= 50);
  shown("map-nil-row", local >= 20 && local < 38);
  shown("map-nil-call", false);
  shown("map-ok", local >= 38 && local < 50);
  shown("map-ok-call", false);
  shown("map-order", local >= 50);
  shown("map-sort", local >= 62);
  shown("map-now", false);
  shown("map-steps", false);
  shown("map-hash-note", false);
  const beats = [
    "A key is a ticket. The value is the coat.",
    "A missing key reads as the zero value.",
    "A nil map panics on write.",
    "make builds the cloakroom.",
    "Comma-ok separates a real zero from a missing key.",
    "Range order is random on purpose.",
  ];
  const step = local < 12 ? 0 : local < 20 ? 1 : local < 26 ? 2 : local < 38 ? 3 : local < 50 ? 4 : 5;
  setBeat("map-beat", beats[step]);
  revealSteps("map-steps", Math.min(3, local < 12 ? 0 : local < 26 ? 1 : local < 38 ? 2 : 3));
  const mapNow = [
    ["A key is a ticket", "Hand over \"Ana\" and the cloakroom returns 30. The lookup does not walk the coats one by one."],
    ["A missing key reads as zero", "m[\"Bob\"] is absent, so the read returns 0. That zero is not proof the key exists."],
    ["A nil map has no cloakroom", "Reading a nil map returns 0. Writing to it panics, because there is no table to store the pair."],
    ["make builds the table", "After make, writes stick. The cloakroom exists, so hanging a coat is safe."],
    ["Comma-ok is the signal", "0, true means the key is present and the score is zero. 0, false means the key is missing."],
  ];
  const now = mapNow[Math.min(4, step)];
  document.getElementById("map-now-title").textContent = now[0];
  document.getElementById("map-now-text").textContent = now[1];
  if (local > 52) {
    const order = Math.floor(local * 1.7) % 3;
    const rows = [...document.querySelectorAll("#map-rows .pair")];
    rows.forEach((row, i) => {
      row.style.order = String((i + order) % 3);
    });
  }
}
function updateStruct(local) {
  shown("prod-schema", local < 12);
  shown("prod-p", local >= 12);
  shown("prod-a", local >= 24);
  shown("tag-shelf-wrap", local >= 12);
  shown("struct-literals", local >= 12 && local < 24);
  shown("struct-copy-facts", local >= 32 && local < 44);
  shown("struct-tags-call", local >= 44 && local < 50);
  shown("struct-map-copy", local >= 50);
  shown("struct-now", false);
  shown("struct-form-call", false);
  shown("struct-steps", local >= 12 && local < 32);
  document.getElementById("a-price").textContent = local > 32 ? "1" : "4599";
  document.getElementById("p-price").textContent = "4599";
  const changed = local > 44;
  document.getElementById("tag-val").textContent = changed ? '"changed"' : '"usb"';
  document.getElementById("tag-note").textContent = changed
    ? "alias.Tags[0] changed, and p.Tags[0] changed with it."
    : local >= 24
      ? "Price is copied. The tags header still points at one shelf."
      : "Every field has a name and a type. The compiler checks both.";
  document.getElementById("struct-price-fact").textContent = local > 32 ? "p 4599 · alias 1" : "both 4599";
  document.getElementById("struct-tags-fact").textContent = changed ? 'both see "changed"' : 'both see "usb"';
  const line = local < 12 ? 0 : local < 24 ? 5 : local < 32 ? 6 : local < 44 ? 7 : 8;
  highlight("struct-code", line);
  if (local < 12) waitLines("struct-code", 4, 0);
  else if (local < 24) waitLines("struct-code", 5, 5);
  else if (local < 32) waitLines("struct-code", 7, 5);
  else if (local < 44) waitLines("struct-code", 8, 6);
  else if (local < 50) waitLines("struct-code", 8, 7);
  else waitLines("struct-code", 8, 5);
  const step = local < 12 ? 0 : local < 24 ? 1 : local < 32 ? 2 : local < 44 ? 3 : 4;
  revealSteps("struct-steps", step);
  if (local >= 12) addLink(document.getElementById("prod-p"), document.getElementById("tag-shelf-wrap"), "#7dd3fc", 0);
  if (local >= 24) addLink(document.getElementById("prod-a"), document.getElementById("tag-shelf-wrap"), "#a78bfa", 0);
  const beats = [
    "Every field has a name and a type.",
    "Named literals survive a new field.",
    "Price is copied. The original stays 4599.",
    "The tags shelf is shared.",
  ];
  const beat = local < 12 ? 0 : local < 24 ? 1 : local < 36 ? 2 : 3;
  setBeat("struct-beat", beats[beat]);
}
function updateChoose(local) {
  shown("choose-set", local >= 12 && local < 26);
  shown("choose-table", local >= 26);
  shown("choose-four", local < 12);
  document.querySelectorAll("#choose-four > .card").forEach((card, i) => {
    card.hidden = local < 12 && local < 0.3 + i * 1.4;
  });
  const chooseLit = [...document.querySelectorAll("#choose-four > .card")].filter((card) => !card.hidden).length;
  document.getElementById("choose-four").style.gridTemplateColumns = `repeat(${Math.max(1, chooseLit)}, 1fr)`;
  document.getElementById("choose-four").dataset.lit = String(Math.max(1, chooseLit));
  const chooseBoard = document.getElementById("choose-board");
  chooseBoard.style.gridTemplateRows = "1fr";
  const pulse = 0.92 + 0.08 * Math.sin(local * 2.2);
  document.getElementById("set-len").style.transform = `scale(${local > 8 ? pulse : 1})`;
  highlight("set-code", local < 16 ? 0 : local < 20 ? 1 : local < 24 ? 2 : local < 32 ? 3 : 4);
  waitLines("set-code", local < 16 ? 0 : local < 20 ? 1 : local < 24 ? 2 : local < 32 ? 3 : 4);
  revealSteps("set-steps", local >= 20 ? 1 : 0);
  shown("set-steps", true);
  shown("set-note", false);
  shown("choose-session", false);
  shown("set-why", false);
  const setLen = document.getElementById("set-len");
  if (setLen) setLen.textContent = local < 16 ? "len 0" : "len 1";
  document.querySelectorAll("#choose-table .choice").forEach((row, i) => {
    row.hidden = local < 26 + Math.max(0, i - 1) * 2.2;
  });
  const setOut = document.getElementById("set-out");
  if (setOut) setOut.textContent = local > 24 ? "// 1 true" : "// printed after both writes";
  setBeat("choose-beat", local < 12 ? "One need, one structure." : local < 26 ? "The second write does not grow the set." : "Ask whether you need order, lookup, or uniqueness.");
}
function updateRecap(local) {
  const sliceBeat = local < 12;
  const restBeat = local >= 12 && local < 22;
  const reviewBeat = local >= 22;
  paintShelf("recap-shelf", [1, 9, 3, null, null], local > 22 ? 1 : -1);
  shown("recap-cards", sliceBeat || restBeat);
  shown("recap-body", reviewBeat);
  const restNow = local < 14.4 ? 1 : local < 16.8 ? 2 : 3;
  document.querySelectorAll("#recap-cards .recap-card").forEach((card, i) => {
    const on = sliceBeat ? i === 0 : restBeat && i === restNow;
    card.hidden = !on;
    card.style.opacity = "1";
    card.style.transform = "none";
  });
  const lit = [...document.querySelectorAll("#recap-cards .recap-card")].filter((card) => !card.hidden).length;
  document.getElementById("recap-cards").style.gridTemplateColumns = `repeat(${Math.max(1, lit)}, 1fr)`;
  document.getElementById("recap-cards").dataset.lit = String(Math.max(1, lit));
  shown("recap-vital", reviewBeat);
  shown("recap-vital-title", false);
  shown("recap-list", false);
  shown("recap-shelf-panel", reviewBeat);
  shown("recap-checks", reviewBeat);
  const checks = document.querySelectorAll("#recap-checks .call");
  if (checks[1]) checks[1].hidden = local < 26;
}
function updateTimer(t) {
  const timer = document.getElementById("timer");
  const hit = PREDICTS.find((p) => t >= p.start && t < p.end);
  if (!hit) {
    timer.classList.remove("on");
    return;
  }
  timer.classList.add("on");
  const left = hit.end - t;
  timer.querySelector("b").textContent = String(left <= 0.2 ? 0 : Math.min(5, Math.ceil(left)));
}

function render(t) {
  t = clamp(t, 0, DURATION - 0.001);
  const scene = sceneAt(t);
  const local = t - scene.start;
  ensureMarkers();
  clearFx();
  ensureMarkers();
  showScene(scene.id);
  document.getElementById("chip").textContent = `Lesson 01.04 — ${scene.title}`;
  const mode = document.getElementById("mode");
  mode.textContent = scene.mode;
  mode.className = modeClass(scene.mode);
  document.getElementById("subs").textContent = cueAt(t);
  document.getElementById("bar").style.width = `${(t / DURATION) * 100}%`;
  updateTimer(t);
  if (scene.id === "l4-open") updateOpen(local);
  if (scene.id === "l4-roadmap") updateRoadmap(local);
  if (scene.id === "l4-array") updateArray(local);
  if (scene.id === "l4-slice") updateSlice(local);
  if (scene.id === "l4-append") updateAppend(local);
  if (scene.id === "l4-trap") updateTrap(local);
  if (scene.id === "l4-safe") updateSafe(local);
  if (scene.id === "l4-map") updateMap(local);
  if (scene.id === "l4-struct") updateStruct(local);
  if (scene.id === "l4-choose") updateChoose(local);
  if (scene.id === "l4-recap") updateRecap(local);
}

window.Lesson04 = {
  DURATION,
  SCENES,
  CUES,
  PREDICTS,
  build,
  render,
};
})();
