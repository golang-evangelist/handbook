const DURATION = 720;

const SCENES = [
  { id: "open", start: 0, end: 16, title: "Working with Collections", mode: "ROADMAP" },
  { id: "roadmap", start: 16, end: 54, title: "Four containers, four contracts", mode: "ROADMAP" },
  { id: "array", start: 54, end: 116, title: "Array: the egg carton", mode: "HOW IT WORKS" },
  { id: "slice", start: 116, end: 214, title: "Slice: a header over an array", mode: "HOW IT WORKS" },
  { id: "append", start: 214, end: 322, title: "append: when the shelf is full", mode: "HOW IT WORKS" },
  { id: "trap", start: 322, end: 412, title: "The shared shelf trap", mode: "TRAP" },
  { id: "safe", start: 412, end: 502, title: "Safe copies and the full slice expression", mode: "PRACTICE" },
  { id: "map", start: 502, end: 574, title: "Map: the cloakroom", mode: "ANALOGY" },
  { id: "struct", start: 574, end: 644, title: "Struct: a form with named boxes", mode: "HOW IT WORKS" },
  { id: "choose", start: 644, end: 688, title: "Sets, and choosing the right container", mode: "COMPARE" },
  { id: "recap", start: 688, end: 720, title: "Lesson recap", mode: "RECAP" },
];

const CUES = [
  [0.2, 5.0, "Lesson 01.04. Working with collections."],
  [5.0, 10.6, "Four containers. One question decides every trap."],
  [10.6, 16.0, "What is copied, and what is shared?"],
  [16.2, 23.5, "An array is a fixed carton. The length is part of the type."],
  [23.5, 31.5, "A slice is a small header. It points at a shelf of data."],
  [31.5, 39.5, "A map is a cloakroom. A struct is a form with named boxes."],
  [39.5, 47.5, "Keep asking the same question for each one."],
  [47.5, 54.0, "We start with the array, then spend most of the time on the slice."],
  [54.2, 62.0, "var a [3]int creates three slots, each holding zero."],
  [62.0, 70.5, "The length is written into the type. A [3]int always has three slots."],
  [70.5, 82.5, "Assignment copies every element. Changing the copy leaves the original alone."],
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
  [644.2, 656.0, "Growing list: slice. Lookup: map. Fixed width: array. Schema: struct."],
  [656.0, 670.0, "A set is map[T]struct{}. Writing the same key twice does not grow the length."],
  [670.0, 688.0, "Before a third collection, ask whether you need order, lookup, or uniqueness."],
  [688.2, 700.0, "The vital few: a slice is a header over a shared array."],
  [700.0, 710.0, "Keep the result of append. Make a map before you write. A struct copy is shallow."],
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
  document.getElementById("world").innerHTML = `
    <section class="scene" data-scene="open">
      <div class="headrow">
        <div>
          <div class="hero-title">Working with Collections</div>
          <div class="hero-sub">Lesson 01.04 · arrays, slices, maps, and structs</div>
        </div>
        <div class="beat">One question decides every trap.</div>
      </div>
      <div class="board" style="grid-template-rows: 1.35fr auto auto">
        <div class="grid4" id="open-cards">
          <div class="card mini" data-r="0"><div class="barline tone-a"></div><div class="stack">${ico("egg")}<h3>Array [N]T</h3><p>Fixed length. The length is part of the type, so [3]int and [4]int are different types.</p><div class="mini-shelf"><i>1</i><i>2</i><i>3</i></div><p><code>[3]int{1, 2, 3}</code></p></div><p>var a [3]int starts as [0 0 0]. len and cap are both 3.</p><div class="copypic"><div class="mini-shelf"><i>1</i><i>2</i><i>3</i></div><span>copy</span><div class="mini-shelf"><i>99</i><i>2</i><i>3</i></div></div><p>The original carton stays [1 2 3].</p><div class="card fact"><b>ZERO VALUE</b><span>[0 0 0]</span><small>No initializer means every slot starts at zero.</small></div><div class="rule"><b>Copied:</b> every slot.<br><b>Shared:</b> nothing. The copy is a second carton.<br><b>Trap:</b> [3]int cannot become [4]int.</div></div>
          <div class="card mini" data-r="1"><div class="barline tone-s"></div><div class="stack">${ico("slice")}<h3>Slice []T</h3><p>A header: pointer, length, capacity. Two headers can share one backing array.</p><div class="mini-shelf"><i>1</i><i>2</i><i>3</i><i class="empty"></i><i class="empty"></i></div><p><code>s := make([]int, 3, 8)</code></p></div><p>s[1:3] copies ptr, len, and cap. The backing array stays put.</p><div class="copypic"><div class="mini-shelf"><i>s</i><i>t</i></div><span>share</span><div class="mini-shelf"><i>1</i><i>9</i><i>3</i></div></div><p>A write through t is visible through s.</p><div class="card fact"><b>HEADER</b><span>ptr, len, cap</span><small>Three words. The elements live on the shelf.</small></div><div class="rule"><b>Copied:</b> the header.<br><b>Shared:</b> the shelf, until append reallocates.<br><b>Trap:</b> append without assignment drops the new header.</div></div>
          <div class="card mini" data-r="2"><div class="barline tone-m"></div><div class="stack">${ico("map")}<h3>Map map[K]V</h3><p>Lookup by key. The zero value is nil. A write needs make or a literal.</p><div class="mini-shelf"><i>"A"</i><i>30</i></div><p><code>ages["Ana"] = 30</code></p></div><p>A missing key reads as 0. Comma-ok says whether the key exists.</p><div class="copypic"><div class="mini-shelf"><i>m</i><i>n</i></div><span>same</span><div class="mini-shelf"><i>"A"</i><i>30</i></div></div><p>n := m still names one cloakroom.</p><div class="card fact"><b>NIL</b><span>read 0, write panic</span><small>make builds the table before the first write.</small></div><div class="rule"><b>Copied:</b> the descriptor.<br><b>Shared:</b> the same hash table.<br><b>Trap:</b> a write to a nil map panics.</div></div>
          <div class="card mini" data-r="3"><div class="barline tone-t"></div><div class="stack">${ico("struct")}<h3>Struct</h3><p>Named fields. Assignment copies the form. A slice field still shares its shelf.</p><div class="mini-shelf"><i>SKU</i><i>Qty</i></div><p><code>User{ID: 1, Name: "Ana"}</code></p></div><p>Named fields survive a new field. Positional literals do not.</p><div class="copypic"><div class="mini-shelf"><i>p</i><i>alias</i></div><span>tags</span><div class="mini-shelf"><i>usb</i></div></div><p>Price copies. The tags shelf stays shared.</p><div class="card fact"><b>LITERAL</b><span>named fields</span><small>User{ID: 1, Name: "Ana"} survives a new field.</small></div><div class="rule"><b>Copied:</b> each field.<br><b>Shared:</b> a slice or map field's data.<br><b>Trap:</b> a shallow copy looks independent and is not.</div></div>
        </div>
        <div class="grid3">
          <div class="card fact"><b>VALUE</b><span>Array and struct copy their contents.</span><small>Changing the copy does not change the original fields.</small></div>
          <div class="card fact"><b>HEADER</b><span>A slice copy is only three words.</span><small>ptr, len, and cap. The shelf stays where it is.</small></div>
          <div class="card fact"><b>DESCRIPTOR</b><span>A map copy still names the same table.</span><small>Writes through either name land in one cloakroom.</small></div>
        </div>
        <div class="call">${ico("ask", "emo")}<div><h3>What is copied? What is shared?</h3><p>Most bugs in this lesson come from the slice header, append, and a shared backing array. Keep that question on screen.</p></div></div>
      </div>
    </section>

    <section class="scene" data-scene="roadmap">
      <div class="headrow">
        <h2 class="scene-h">Four containers, four contracts</h2>
        <div class="beat" id="road-beat">An array is a fixed carton.</div>
      </div>
      <div class="board" style="grid-template-rows: 1fr auto">
        <div class="grid4" id="road-cards">
          <div class="card mini" data-r="0">
            <div class="barline tone-a"></div>
            <div class="stack">${ico("egg")}<h3>Array [N]T</h3>
            <p>An egg carton: exactly N slots, and N is part of the type.</p>
            <div class="mini-shelf"><i>0</i><i>0</i><i>0</i></div>
            <p><code>[3]int{1, 2, 3}</code></p></div>
            <p>Declare it with no values and every slot is the zero value.</p>
            <div class="copypic"><div class="mini-shelf"><i>1</i><i>2</i><i>3</i></div><span>copy</span><div class="mini-shelf"><i>99</i><i>2</i><i>3</i></div></div>
            <p>copied[0] = 99 leaves the original carton alone.</p>
            <div class="card fact"><b>ZERO VALUE</b><span>var a [3]int is [0 0 0]</span><small>len and cap are both 3. There is no separate header.</small></div>
            <p>A 32-byte digest is [32]byte because the width is the contract.</p>
            <div class="card fact"><b>COMPARE</b><span>array copies every slot</span><small>A slice assignment copies only the header. The shelf stays shared.</small></div>
            <div class="rule"><b>Contract:</b> length cannot change.<br><b>Copy:</b> assignment duplicates every slot.<br><b>Use it</b> when N is part of the API, like [32]byte.</div>
          </div>
          <div class="card mini" data-r="1">
            <div class="barline tone-s"></div>
            <div class="stack">${ico("slice")}<h3>Slice []T</h3>
            <p>A window over a shelf. A small header points at the data.</p>
            <div class="mini-shelf"><i>1</i><i>2</i><i>3</i><i class="empty"></i></div>
            <p><code>s := make([]int, 3, 8)</code></p></div>
            <p>Two slices can point at the same shelf. A write through one is visible to the other.</p>
            <div class="copypic"><div class="mini-shelf"><i>s</i><i>t</i></div><span>one shelf</span><div class="mini-shelf"><i>1</i><i>9</i><i>3</i></div></div>
            <p>t := s[1:3] moves the pointer. It does not copy 2 and 3.</p>
            <div class="card fact"><b>HEADER</b><span>ptr · len · cap</span><small>Assignment copies these three words. The shelf stays put.</small></div>
            <p>make([]int, 0, 8) is empty and ready. append grows the length.</p>
            <div class="card fact"><b>WINDOW</b><span>s[1:3] shares the shelf</span><small>The pointer moves. The elements are not copied.</small></div>
            <div class="rule"><b>len</b> is the window.<br><b>cap</b> is how far the shelf continues.<br><b>append</b> may move the shelf to a new address.</div>
          </div>
          <div class="card mini" data-r="2">
            <div class="barline tone-m"></div>
            <div class="stack">${ico("map")}<h3>Map map[K]V</h3>
            <p>A cloakroom: hand over a ticket, get the value back.</p>
            <div class="mini-shelf"><i>"Ana"</i><i>30</i></div>
            <p><code>ages["Ana"] = 30</code></p></div>
            <p>Range order is random. Sort the keys when a report or a test needs stability.</p>
            <div class="copypic"><div class="mini-shelf"><i>m</i><i>n</i></div><span>same table</span><div class="mini-shelf"><i>"A"</i><i>30</i></div></div>
            <p>A second name does not build a second cloakroom.</p>
            <div class="card fact"><b>NIL MAP</b><span>read 0, write panic</span><small>make or a literal builds the table before the first write.</small></div>
            <p>delete on a missing key is a no-op. The map stays usable.</p>
            <div class="card fact"><b>COMMA-OK</b><span>0, false means missing</span><small>A stored zero still reports true. The second value is the signal.</small></div>
            <div class="rule"><b>Read nil:</b> zero value.<br><b>Write nil:</b> panic. Call make first.<br><b>Comma-ok</b> separates a real zero from a missing key.</div>
          </div>
          <div class="card mini" data-r="3">
            <div class="barline tone-t"></div>
            <div class="stack">${ico("struct")}<h3>Struct</h3>
            <p>A form with named boxes, each with its own type.</p>
            <div class="mini-shelf"><i>ID</i><i>Name</i></div>
            <p><code>User{ID: 1, Name: "Ana"}</code></p></div>
            <p>A map of structs returns a copy. Changing that copy does not write back.</p>
            <div class="copypic"><div class="mini-shelf"><i>p</i><i>alias</i></div><span>tags</span><div class="mini-shelf"><i>usb</i></div></div>
            <p>alias.Price can change alone. alias.Tags[0] cannot.</p>
            <div class="card fact"><b>LITERAL</b><span>prefer named fields</span><small>User{ID: 1, Name: "Ana"} survives a new field. Positional form does not.</small></div>
            <p>Exported fields start with a capital letter. Unexported fields stay inside the package.</p>
            <div class="card fact"><b>SHALLOW</b><span>slice fields stay shared</span><small>Price can change alone. A tags write is visible on both forms.</small></div>
            <div class="rule"><b>Named fields</b> survive a refactor.<br><b>Copy</b> is shallow for slice fields.<br><b>Schema</b> beats map[string]any.</div>
          </div>
        </div>
        <div class="call">${ico("ask", "emo")}<div><h3>What is copied? What is shared?</h3><p>Array: the whole carton is copied. Slice: the header is copied, the shelf is shared. Map: the descriptor is copied. Struct: fields are copied, and a slice field copies only its header.</p></div></div>
      </div>
    </section>

    <section class="scene" data-scene="array">
      <div class="headrow">
        <h2 class="scene-h">Array: the egg carton</h2>
        <div class="beat" id="array-beat">Every slot starts at the zero value.</div>
      </div>
      <div class="board" style="grid-template-columns: 1.05fr 0.95fr; grid-template-rows: 1fr auto">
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
          <div class="steps" id="array-steps">
            <div class="step"><b>1</b><span>The type [3]int means exactly three ints.</span></div>
            <div class="step"><b>2</b><span>No initializer, so each slot gets the zero value 0.</span></div>
            <div class="step"><b>3</b><span>copied := fixed copies all three elements into a second carton.</span></div>
            <div class="step"><b>4</b><span>copied[0] = 99 changes only the copy. fixed stays [1 2 3].</span></div>
          </div>
          <div class="call trap" id="array-predict">${ico("think", "emo")}<div><h3>Predict</h3><p>Can [3]int and [4]int be assigned to each other? Decide before the timer ends.</p></div></div>
          <div class="panel fill">
            <div class="kicker">ARRAY COPY VERSUS SLICE COPY</div>
            <div class="grid2">
              <div class="card fact"><b>ARRAY</b><span>every slot is copied</span><small>fixed stays [1 2 3] after copied[0] = 99.</small></div>
              <div class="card fact"><b>SLICE</b><span>only the header is copied</span><small>t := s shares the shelf. A write is visible to both.</small></div>
            </div>
            <p class="muted" style="margin-top:8px">An array is the data. A slice is a window onto data that lives somewhere else.</p>
          </div>
        </div>
        <div class="col">
          <div class="panel">
            <div class="kicker">ZERO VALUE CARTON</div>
            <div class="shelf-label">a [3]int · len and cap are both 3</div>
            <div class="shelf-wrap">${eggs([null, null, null], "array-zero")}</div>
            <p class="muted" style="margin-top:8px">An array is a value. There is no separate header pointing somewhere else.</p>
          </div>
          <div class="call trap" id="array-types">${ico("ban", "emo")}<div><h3>Two array types</h3><p>Is [3]int the same type as [4]int? The answer waits for the predict.</p></div></div>
          <div class="panel" id="array-copy">
            <div class="kicker">ASSIGNMENT COPIES EVERY SLOT</div>
            <div class="row">
              <div class="fill"><div class="shelf-label">fixed</div><div class="shelf-wrap">${eggs([1, 2, 3], "fixed-cells")}</div></div>
              <div class="fill"><div class="shelf-label">copied</div><div class="shelf-wrap">${eggs([null, null, null], "copied-cells")}</div></div>
            </div>
          </div>
        </div>
        <div class="call" id="array-lock" style="grid-column: 1 / -1">${ico("lock", "emo")}<div><h3>Use an array when length is the contract</h3><p>A 32-byte hash is [32]byte. An IPv4 address is [4]byte. The type itself refuses a fifth octet. For a growing list, use a slice.</p></div></div>
      </div>
    </section>

    <section class="scene" data-scene="slice">
      <div class="headrow">
        <h2 class="scene-h">Slice: a header over an array</h2>
        <div class="beat" id="slice-beat">The slice is not the data.</div>
      </div>
      <div class="board" style="grid-template-columns: 0.92fr 1.08fr; grid-template-rows: 1fr auto auto">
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
        <div class="call">${ico("ask", "emo")}<div><h3>Header, not the shelf</h3><p>Assigning a slice copies three words. The elements stay in the backing array until you copy them yourself.</p></div></div>
        <div class="panel fill">
          <div class="kicker">LITERAL VERSUS MAKE</div>
          <div class="grid2">
            <div class="card fact"><b>LITERAL</b><span>[]int{1, 2, 3}</span><small>len 3, cap 3. The shelf is exactly as long as the window.</small></div>
            <div class="card fact"><b>MAKE</b><span>make([]int, 3, 8)</span><small>len 3, cap 8. Five spare slots wait for append.</small></div>
          </div>
          <p class="muted" style="margin-top:8px">make([]int, 0, 3) starts empty. append then writes the first real value, not a surprise zero.</p>
        </div>
        </div>
        <div class="col">
        <div class="panel">
          <div class="row" style="justify-content:space-between; align-items:flex-start">
            ${headerBox("hdr-s", "s")}
            <div id="hdr-t-wrap">${headerBox("hdr-t", "t := s[1:3]", true)}</div>
          </div>
          <div class="shelf-wrap" style="margin-top:16px; display:flex; justify-content:center">
            <div>
              ${cells([1, 2, 3, null, null, null, null, null], "slice-shelf")}
              <div class="bracket" id="len-br"></div>
              <div class="blabel" id="len-br-lb">len = 3</div>
              <div class="bracket cap" id="cap-br"></div>
              <div class="blabel cap" id="cap-br-lb">cap = 8 · the backing array</div>
            </div>
          </div>
          <div class="grid3" style="margin-top:8px">
            <div class="card fact"><b>PTR</b><span id="slice-ptr">element 0</span><small>Where this window starts on the shelf.</small></div>
            <div class="card fact"><b>LEN</b><span id="slice-len">3</span><small>How many elements this view shows.</small></div>
            <div class="card fact"><b>CAP</b><span id="slice-cap">8</span><small>How far this header can grow in place.</small></div>
          </div>
        </div>
        <div class="panel">
          <div class="kicker">MAKE LEN VERSUS CAP</div>
          <div class="shelf-label">a := make([]int, 3) · len 3, cap 3</div>
          <div class="shelf-wrap">${cells([0, 0, 0], "make-len", true)}</div>
          <div class="shelf-label" style="margin-top:6px">b := make([]int, 0, 3) · len 0, cap 3</div>
          <div class="shelf-wrap">${cells([null, null, null], "make-cap", true)}</div>
          <p class="muted">append adds after the current length. a becomes [0 0 0 9]. b becomes [9].</p>
        </div>
        </div>
        <div class="call" id="slice-note" style="grid-column: 1 / -1">${ico("slice", "emo")}<div><h3>Two headers, one shelf</h3><p>make([]int, 3) starts with three zeros. make([]int, 0, 3) is empty and ready for append. Mixing those two forms is a common source of surprise zeros.</p></div></div>
      </div>
    </section>

    <section class="scene" data-scene="append">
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
          <div id="append-predict" style="display:none">${codeBlock("predict.go", [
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
          <div class="panel fill">
            <div class="kicker">MEMORY TRACE</div>
            <div class="trace" id="append-trace">
              <div data-tr="0"><b>start</b><span>len 0 · cap 4</span><span>[]</span></div>
              <div data-tr="1"><b>append 10</b><span>len 1 · cap 4</span><span>[10]</span></div>
              <div data-tr="2"><b>append 40</b><span>len 4 · cap 4</span><span>[10 20 30 40]</span></div>
              <div data-tr="3"><b>append 50</b><span>len 5 · cap 8</span><span>new shelf</span></div>
            </div>
          </div>
        </div>
        <div class="panel">
          <div class="row" style="align-items:flex-start; justify-content:space-between">
            ${headerBox("hdr-n", "nums")}
            <div class="col" style="align-items:flex-end">
              <div class="pillstat">len <b id="append-len">0</b></div>
              <div class="pillstat">cap <b id="append-cap">4</b></div>
              <div class="pillstat" id="append-state">shelf has room</div>
            </div>
          </div>
          <div class="shelf-label" id="append-cap-lb" style="margin-top:12px">shelf · make([]int, 0, 4)</div>
          <div class="shelf-wrap">${cells([null, null, null, null], "append-shelf")}</div>
          <div class="down" id="append-arrows" style="opacity:0; margin-top:10px">↓ ↓ ↓ ↓</div>
          <div id="append-new" style="margin-top:8px; opacity:0">
            <div class="shelf-label">new, bigger shelf · cap 8</div>
            <div class="shelf-wrap">${cells([null, null, null, null, null, null, null, null], "append-shelf2", true)}</div>
          </div>
          <p class="muted" id="append-note" style="margin-top:8px">Values drop into the next empty slot. The old slots do not move.</p>
          <div class="grid2" style="margin-top:10px" id="append-side">
            <div class="card fact"><b>VARIABLE</b><span id="append-var">nums holds the returned header</span><small id="append-var-note">The assignment is what keeps the new length.</small></div>
            <div class="card fact"><b>OLD SHELF</b><span id="append-old">still at the first address</span><small id="append-old-note">After growth, the previous header is stale unless replaced.</small></div>
          </div>
          <div class="call" style="margin-top:10px">${ico("lock", "emo")}<div><h3>The spec does not promise 2×</h3><p>Growth often doubles a small shelf. Do not write code that depends on the exact new capacity.</p></div></div>
        </div>
        <div class="grid3" style="grid-column: 1 / -1">
          <div class="card fact"><b>IN PLACE</b><span id="append-rule-a">len &lt; cap</span><small id="append-rule-a-note">append writes the next slot and returns a header with a longer length.</small></div>
          <div class="card fact"><b>REALLOCATE</b><span id="append-rule-b">len == cap</span><small id="append-rule-b-note">Go builds a bigger shelf, copies the old values, then writes the new one.</small></div>
          <div class="card fact"><b>KEEP IT</b><span id="append-rule-c">nums = append(...)</span><small id="append-rule-c-note">append returns a new header. The variable is not updated by itself.</small></div>
        </div>
      </div>
    </section>

    <section class="scene" data-scene="trap">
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
          <div class="card fact"><b>BEFORE</b><span>head [10 20 30] · tail [40 50]</span><small>Two windows. One shelf. Read len and cap before you guess.</small></div>
          <div class="card fact"><b>AFTER</b><span id="trap-after">waiting for the append</span><small id="trap-after-note">Predict where 111 will land.</small></div>
          <div class="call trap" id="trap-note">${ico("think", "emo")}<div><h3>What do you expect?</h3><p>head has length 3 and capacity 5. Where does 111 land?</p></div></div>
          <div class="call" id="trap-danger">${ico("ask", "emo")}<div><h3>Read the spare room</h3><p>head can grow before a new shelf appears. Decide where the next write lands.</p></div></div>
        </div>
        <div class="panel">
          <div class="shelf-label">base · one shelf</div>
          <div class="shelf-wrap">${cells([10, 20, 30, 40, 50], "trap-shelf")}</div>
          <div class="bracket-stack" id="trap-brackets">
            <div class="bracket" id="head-br"></div>
            <div class="blabel" id="head-br-lb">head · len 3, cap 5</div>
            <div class="bracket tail" id="tail-br"></div>
            <div class="blabel tail" id="tail-br-lb">tail · len 2</div>
          </div>
          <div class="grid2" style="margin-top:12px">
            <div class="card fact"><b>HEAD WINDOW</b><span id="trap-head-win">indices 0..2, cap 5</span><small id="trap-head-note">len is 3. cap is 5. The next index is still on this shelf.</small></div>
            <div class="card fact"><b>TAIL WINDOW</b><span>indices 3..4</span><small id="trap-tail-note">tail starts at index 3. Read what it sees before you guess.</small></div>
          </div>
          <div class="kicker" style="margin-top:12px">THE TWO WINDOWS</div>
          <div class="views">
            <div><div class="shelf-label">head</div><div class="shelf-wrap">${cells([10, 20, 30, null], "trap-head", true)}</div></div>
            <div><div class="shelf-label">tail</div><div class="shelf-wrap">${cells([40, 50], "trap-tail", true)}</div></div>
          </div>
          <p class="muted" id="trap-window-note">Two windows. One shelf. Predict where 111 lands.</p>
        </div>
        <div class="call" id="trap-view" style="grid-column: 1 / -1">${ico("ask", "emo")}<div><h3>A view is not a copy</h3><p>Returning base[:3] from a function hands the caller a window onto your buffer. Predict what an append on that window can touch.</p></div></div>
      </div>
    </section>

    <section class="scene" data-scene="safe">
      <div class="headrow">
        <h2 class="scene-h">Safe copies and the full slice expression</h2>
        <div class="beat" id="safe-beat">Independence needs a second shelf.</div>
      </div>
      <div class="board" id="safe-teach" style="grid-template-columns: 1fr 1fr; grid-template-rows: auto 1fr auto">
        <div id="safe-copy-code">${codeBlock("copy.go", [
          `src := []<span class="kw">int</span>{<span class="nm">1</span>, <span class="nm">2</span>, <span class="nm">3</span>, <span class="nm">4</span>}`,
          `dst := make([]<span class="kw">int</span>, len(src))`,
          `copy(dst, src)`,
          `dst[<span class="nm">0</span>] = <span class="nm">99</span>`,
        ])}</div>
        <div id="safe-limit-code">${codeBlock("limit.go", [
          `base := []<span class="kw">int</span>{<span class="nm">10</span>, <span class="nm">20</span>, <span class="nm">30</span>, <span class="nm">40</span>, <span class="nm">50</span>}`,
          `head := base[:<span class="nm">3</span>:<span class="nm">3</span>]   <span class="cm">// len 3, cap 3</span>`,
          `head = append(head, <span class="nm">111</span>)`,
        ])}</div>
        <div class="panel">
          <div class="kicker">COPY BUILDS A SECOND SHELF</div>
          <div class="shelf-label">src</div>
          <div class="shelf-wrap">${cells([1, 2, 3, 4], "src-shelf")}</div>
          <div class="shelf-label" style="margin-top:8px">dst · second shelf</div>
          <div class="shelf-wrap">${cells([null, null, null, null], "dst-shelf")}</div>
          <p class="muted">copy writes min(len(dst), len(src)) elements. dst must already have length.</p>
          <div class="steps" id="safe-copy-steps" style="margin-top:10px">
            <div class="step on"><b>1</b><span>dst is a new slice with its own shelf.</span></div>
            <div class="step"><b>2</b><span id="safe-copy-step2">copy moves values onto that shelf.</span></div>
            <div class="step"><b>3</b><span id="safe-copy-step3">Then change one slot on the copy.</span></div>
          </div>
          <div class="card fact" style="margin-top:10px"><b>NOT A SLICE ASSIGNMENT</b><span>dst := src would share the shelf</span><small>copy is the operation that builds independence. Assignment only copies the header.</small></div>
        </div>
        <div class="panel">
          <div class="kicker">base[:3:3] LOCKS CAPACITY</div>
          <div class="shelf-label">base after head := base[:3:3]</div>
          <div class="shelf-wrap">${cells([10, 20, 30, 40, 50], "safe-base")}</div>
          <div class="shelf-label" style="margin-top:8px" id="safe-head-lb">head · capacity locked</div>
          <div class="shelf-wrap">${cells([10, 20, 30, null], "safe-head")}</div>
          <p class="muted" id="safe-limit-note">Watch the third index. It can change how far this window may grow.</p>
          <div class="steps" id="safe-limit-steps" style="margin-top:10px">
            <div class="step on"><b>1</b><span id="safe-limit-step1">head := base[:3:3] builds a shorter window.</span></div>
            <div class="step"><b>2</b><span id="safe-limit-step2">Read len and cap after the third index.</span></div>
            <div class="step"><b>3</b><span id="safe-limit-step3">Then append 111 and watch base[3].</span></div>
          </div>
          <div class="card fact" style="margin-top:10px"><b>WITHOUT THE THIRD INDEX</b><span id="safe-without-cap">base[:3] keeps the old capacity</span><small id="safe-without-note">Compare that window with base[:3:3] before the append runs.</small></div>
        </div>
        <div class="call good" id="safe-copy-call">${ico("check", "emo")}<div><h3>copy leaves src alone</h3><p>Watch whether a write on dst can reach src.</p></div></div>
        <div class="call" id="safe-lock-call">${ico("lock", "emo")}<div><h3>Locked capacity</h3><p>After the third index, see whether append still writes into base.</p></div></div>
      </div>
      <div class="board" id="safe-predict" style="display:none; grid-template-columns: 1.05fr 0.95fr; grid-template-rows: auto 1fr">
        <div>${codeBlock("predict.go", [
          `a := []<span class="kw">int</span>{<span class="nm">1</span>, <span class="nm">2</span>, <span class="nm">3</span>, <span class="nm">4</span>}`,
          `b := a[:<span class="nm">2</span>:<span class="nm">2</span>]`,
          `b = append(b, <span class="nm">9</span>)`,
          `fmt.Println(a, b)`,
        ])}</div>
        <div class="call" id="safe-answer">${ico("think", "emo")}<div><h3>What are a and b?</h3><p>Read the slice expression, then predict both printed slices.</p></div></div>
        <div class="panel"><div class="shelf-label">a</div><div class="shelf-wrap">${cells([1, 2, 3, 4], "pred-a")}</div><p class="muted" id="pred-a-note">a owns the original four elements.</p><div class="steps" style="margin-top:12px" id="safe-pred-steps"><div class="step on"><b>1</b><span>a owns four elements.</span></div><div class="step"><b>2</b><span>b := a[:2:2] shows two elements.</span></div><div class="step"><b>3</b><span id="safe-pred-step3">What happens to a when b grows?</span></div></div><div class="kicker" style="margin-top:12px">COMPARE WITH A PLAIN SLICE</div><div class="shelf-label">a[:2]</div><div class="shelf-wrap">${cells([1, 2, 3, 4], "pred-trap")}</div><p class="muted" id="pred-trap-note">Compare this with a plain a[:2]. What would append be allowed to touch?</p></div>
        <div class="panel"><div class="shelf-label" id="pred-b-lb">b · before append</div><div class="shelf-wrap">${cells([1, 2, null], "pred-b")}</div><p class="muted" id="pred-b-note">b shows two elements. Predict what append does next.</p><div class="call" id="pred-why" style="margin-top:12px">${ico("lock", "emo")}<div><h3>Why the third index matters</h3><p>a[:2] and a[:2:2] are not the same expression. Decide what append can touch.</p></div></div><div class="grid2" style="margin-top:12px"><div class="card fact"><b>a[:2]</b><span id="pred-plain-cap">read the capacity</span><small id="pred-plain-note">The window is short. Check how far the shelf continues.</small></div><div class="card fact"><b>a[:2:2]</b><span id="pred-lock-cap">read the third index</span><small id="pred-lock-note">Decide whether this window can grow in place.</small></div></div><div class="card fact" style="margin-top:12px"><b>KEEP THE RESULT</b><span>b = append(b, 9)</span><small id="pred-keep-note">The code assigns the result back to b. Predict both printed slices.</small></div></div>
      </div>
    </section>

    <section class="scene" data-scene="map">
      <div class="headrow">
        <h2 class="scene-h">Map: the cloakroom</h2>
        <div class="beat" id="map-beat">Hand over a ticket. Get the coat back.</div>
      </div>
      <div class="board" style="grid-template-columns: 0.9fr 1.1fr; grid-template-rows: 1fr auto auto">
        <div class="panel">
          <div class="kicker">CLOAKROOM</div>
          <div id="map-rows">
            <div class="pair"><div class="ticket">${ico("ticket", "mini-ico")} "Ana"</div><div class="arrow">→</div><div class="coat">${ico("coat", "mini-ico")} 30</div></div>
            <div class="pair"><div class="ticket">${ico("ticket", "mini-ico")} "Bob"</div><div class="arrow">→</div><div class="coat">${ico("coat", "mini-ico")} 25</div></div>
            <div class="pair"><div class="ticket">${ico("ticket", "mini-ico")} "Cleo"</div><div class="arrow">→</div><div class="coat">${ico("coat", "mini-ico")} 41</div></div>
          </div>
          <p class="muted" style="margin-top:10px">Finding a coat takes about the same time for ten coats or ten million. That is a hash table.</p>
          <div class="row" style="margin-top:10px">
            <div class="nilbox flex1" id="map-nil">nil map · no cloakroom</div>
            <div class="okbox flex1" id="map-made">make · writes are safe</div>
          </div>
          <div class="steps" id="map-steps" style="margin-top:12px">
            <div class="step on"><b>1</b><span>m["Bob"] is missing, so the read returns 0, false.</span></div>
            <div class="step"><b>2</b><span>delete removes a key. A missing key is a no-op.</span></div>
            <div class="step"><b>3</b><span>var ages map[...] is nil. A read is safe. A write panics.</span></div>
            <div class="step"><b>4</b><span>make allocates the table. After that, writes stick.</span></div>
          </div>
          <div class="card" style="margin-top:10px">
            <div class="kicker">COMMA-OK</div>
            <div class="pair"><div class="ticket">"Ana" → 0</div><div class="coat">0, true</div></div>
            <div class="pair" style="margin-top:8px"><div class="ticket">"Bob"</div><div class="coat">0, false</div></div>
            <p class="muted" style="margin-top:8px">Zero can be a real score. The second value says whether the key exists.</p>
          </div>
        </div>
        <div class="col">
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
        <div class="panel" id="map-order">
          <div class="kicker">RANGE ORDER IS NOT A CONTRACT</div>
          <div class="pair" id="order-a"><div class="ticket">"Ana"</div><div class="arrow">→</div><div class="coat">30</div></div>
          <div class="pair" id="order-b" style="margin-top:8px"><div class="ticket">"Cleo"</div><div class="arrow">→</div><div class="coat">41</div></div>
          <div class="pair" id="order-c" style="margin-top:8px"><div class="ticket">"Bob"</div><div class="arrow">→</div><div class="coat">25</div></div>
          <p class="muted" style="margin-top:10px">A second run can print these pairs in another order. Collect the keys and sort them when the output must be stable.</p>
          <div class="card" style="margin-top:10px">
            <div class="kicker">STABLE OUTPUT</div>
            <p><code>keys := slices.Sorted(maps.Keys(m))</code></p>
            <p class="muted" style="margin-top:6px">Sort the keys, then print. A test that assumes range order will flake.</p>
          </div>
        </div>
        </div>
        <div class="call trap">${ico("ban", "emo")}<div><h3>A nil map</h3><p>A cloakroom that does not exist. Asking is polite and returns 0. Hanging a coat is a panic.</p></div></div>
        <div class="call good">${ico("check", "emo")}<div><h3>Comma-ok</h3><p>scores["Ana"] can be 0, true. scores["Bob"] is 0, false. The second value is the signal. A key must be comparable: no slice, map, or function.</p></div></div>
        <div class="grid3" style="grid-column: 1 / -1">
          <div class="card fact"><b>READ NIL</b><span>returns the zero value</span><small>ages["Ana"] is 0. No panic.</small></div>
          <div class="card fact"><b>WRITE NIL</b><span>panic</span><small>There is no table to store the pair.</small></div>
          <div class="card fact"><b>RANGE</b><span>order is random</span><small>Sort the keys when a test or a report needs a stable order.</small></div>
        </div>
      </div>
    </section>

    <section class="scene" data-scene="struct">
      <div class="headrow">
        <h2 class="scene-h">Struct: a form with named boxes</h2>
        <div class="beat" id="struct-beat">The compiler knows every field and its type.</div>
      </div>
      <div class="board" style="grid-template-columns: 1.05fr 0.95fr; grid-template-rows: 1fr auto auto">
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
          <div class="step"><b>2</b><span>alias := p copies every field, including the Tags header.</span></div>
          <div class="step"><b>3</b><span>alias.Price = 1 changes only the copy.</span></div>
          <div class="step"><b>4</b><span>alias.Tags[0] writes the shared backing array.</span></div>
        </div>
        <div class="call">${ico("struct", "emo")}<div><h3>Photocopy the form</h3><p>The paper is copied. If a field is a sticky note pointing at a shelf, both forms still point at that shelf.</p></div></div>
        <div class="grid2">
          <div class="card fact"><b>PRICE</b><span>copied value</span><small>alias.Price = 1 leaves p.Price at 4599.</small></div>
          <div class="card fact"><b>TAGS</b><span>copied header</span><small>Both structs still share one backing array.</small></div>
        </div>
        </div>
        <div class="panel">
          <div class="row" style="align-items:center">
            <div class="col fill">
              <div class="form" id="prod-p"><b>p</b><div>SKU "KB-01"</div><div>Price <span id="p-price">4599</span></div><div>Tags header →</div></div>
              <div class="form" id="prod-a"><b>alias</b><div>SKU "KB-01"</div><div>Price <span id="a-price">4599</span></div><div>Tags header →</div></div>
            </div>
            <div class="tagshelf"><div class="muted">one backing array</div><div id="tag-val" style="font-size:26px; font-weight:800; margin-top:8px">"usb"</div></div>
          </div>
          <div class="call" style="margin-top:10px">${ico("struct", "emo")}<div><h3>A form, not a bag</h3><p id="tag-note">Price is copied. The tags header still points at one shelf.</p></div></div>
          <div class="grid2" style="margin-top:10px">
            <div class="card fact"><b>PRICE</b><span id="struct-price-fact">both 4599</span><small>The int field is copied. Changing alias.Price leaves p.Price alone.</small></div>
            <div class="card fact"><b>TAGS</b><span id="struct-tags-fact">both see "usb"</span><small>The slice header is copied. The backing array is shared.</small></div>
          </div>
          <div class="call trap" style="margin-top:10px">${ico("alert", "emo")}<div><h3>Independent tags need a new slice</h3><p>Copy the elements before you mutate them: append([]string(nil), p.Tags...).</p></div></div>
        </div>
        <div class="card"><span class="tag no">brittle</span> User{1, "Ana"}<p class="muted" style="margin-top:6px">A positional literal needs every field, in order. Adding a field breaks it.</p></div>
        <div class="card"><span class="tag ok">safe</span> User{ID: 1, Name: "Ana"}<p class="muted" style="margin-top:6px">Named fields survive when a field is added or reordered.</p></div>
        <div class="call trap" style="grid-column: 1 / -1">${ico("alert", "emo")}<div><h3>A map of structs returns a copy</h3><p>it := index["A"]; it.Qty = 5 does not write back. The map still holds the old Item. Assign the struct back, or store pointers.</p></div></div>
      </div>
    </section>

    <section class="scene" data-scene="choose">
      <div class="headrow">
        <h2 class="scene-h">Sets, and choosing the right container</h2>
        <div class="beat" id="choose-beat">One need, one structure.</div>
      </div>
      <div class="board" style="grid-template-rows: auto 1fr auto">
        <div class="grid4">
          <div class="card mini"><div class="barline tone-s"></div>${ico("slice")}<h3>Slice</h3><p>Growing list, order, duplicates.</p></div>
          <div class="card mini"><div class="barline tone-m"></div>${ico("map")}<h3>Map</h3><p>Lookup by key.</p></div>
          <div class="card mini"><div class="barline tone-a"></div>${ico("egg")}<h3>Array</h3><p>Fixed width, like [32]byte.</p></div>
          <div class="card mini"><div class="barline tone-t"></div>${ico("struct")}<h3>Struct</h3><p>A fixed field schema.</p></div>
        </div>
        <div class="row">
          <div class="col fill">
            <div id="set-code">${codeBlock("set.go", [
              `seen := make(<span class="kw">map</span>[<span class="kw">string</span>]<span class="kw">struct</span>{})`,
              `seen[<span class="st">"u1"</span>] = <span class="kw">struct</span>{}{}`,
              `seen[<span class="st">"u1"</span>] = <span class="kw">struct</span>{}{}`,
              `_, ok := seen[<span class="st">"u1"</span>]`,
              `fmt.Println(len(seen), ok) <span class="cm" id="set-out">// printed after both writes</span>`,
            ])}</div>
            <div class="panel fill">
              <div class="kicker">A SESSION USES MORE THAN ONE CONTAINER</div>
              <div class="grid3">
                <div class="card fact"><b>UserIDs</b><span>slice</span><small>Ordered list. Duplicates are allowed until you build a set.</small></div>
                <div class="card fact"><b>Meta</b><span>map</span><small>Lookup by key, such as role → admin.</small></div>
                <div class="card fact"><b>seen</b><span>set</span><small>Unique IDs. Writing u1 twice leaves len unchanged.</small></div>
              </div>
              <p class="muted" style="margin-top:8px">Before a third collection, ask whether you need order, lookup, or uniqueness.</p>
            </div>
          </div>
          <div class="panel fill" style="width:560px">
            <div class="kicker">A GUEST LIST</div>
            <div class="pair" id="set-row"><div class="ticket">"u1"</div><div class="arrow">→</div><div class="coat" id="set-len">len 1</div></div>
            <p class="muted" style="margin-top:8px">Writing a name twice changes nothing. The empty struct stores presence only.</p>
            <div class="steps" style="margin-top:8px">
              <div class="step on"><b>1</b><span>First write inserts "u1". Length becomes 1.</span></div>
              <div class="step" id="set-step2"><b>2</b><span>Second write finds the same key. Length stays 1.</span></div>
            </div>
            <div class="card" style="margin-top:8px">
              <div class="kicker">WHY struct{}{}</div>
              <p>The key is the set member. The value carries no data.</p>
              <div class="mini-shelf"><i>"u1"</i><i>"u2"</i><i>"u1"</i></div>
              <p class="muted" style="margin-top:6px">Input length 3. Set length 2. A slice would keep both copies of "u1".</p>
            </div>
          </div>
        </div>
        <div class="col">
          <div class="choice"><b>Need</b><span>Choose</span><span>Why</span></div>
          <div class="choice"><b>Order</b><span>slice</span><code>[]string{"u1","u2"}</code></div>
          <div class="choice"><b>Lookup</b><span>map</span><code>map[string]Route</code></div>
          <div class="choice"><b>Fixed width</b><span>array</span><code>[32]byte</code></div>
          <div class="choice"><b>Schema</b><span>struct</span><code>User{ID, Name}</code></div>
          <div class="choice"><b>Unique</b><span>set</span><code>map[string]struct{}</code></div>
        </div>
      </div>
    </section>

    <section class="scene" data-scene="recap">
      <div class="headrow">
        <h2 class="scene-h">Lesson recap</h2>
        <div class="beat">Ask what is copied, and what is shared.</div>
      </div>
      <div class="board" style="grid-template-rows: auto 1fr">
        <div class="grid4" id="recap-cards">
          <div class="card recap-card"><div class="barline tone-s"></div>${ico("slice")}<h3>Slice</h3><p>A header over a shared array. Copying the header does not copy the shelf.</p></div>
          <div class="card recap-card"><div class="barline tone-a"></div>${ico("truck")}<h3>append</h3><p>Keep the returned header. A full shelf means a new address.</p></div>
          <div class="card recap-card"><div class="barline tone-m"></div>${ico("map")}<h3>Map</h3><p>make builds the cloakroom. A nil map panics on write.</p></div>
          <div class="card recap-card"><div class="barline tone-t"></div>${ico("struct")}<h3>Struct</h3><p>Fields copy. A slice or map field still shares its data.</p></div>
        </div>
        <div class="row">
          <div class="card fill">
            <h3 style="color:var(--warn); margin-bottom:8px">The vital few</h3>
            <ul class="recap" id="recap-list">
              <li>A slice is a header over a shared array.</li>
              <li><span style="font-family:JetBrains Mono, monospace">s = append(s, x)</span> — keep the result.</li>
              <li>Make a map before you write.</li>
              <li>A struct copy is shallow when a field is a slice or a map.</li>
              <li>Lock capacity or copy when a view must stay independent.</li>
            </ul>
            <div class="grid2" style="margin-top:16px">
              <div class="card fact"><b>SLICE COPY</b><span>header only</span><small>ptr, len, cap. The shelf is shared.</small></div>
              <div class="card fact"><b>ARRAY COPY</b><span>every element</span><small>The second carton is independent.</small></div>
              <div class="card fact"><b>MAP WRITE</b><span>needs make</span><small>A nil map panics on assignment.</small></div>
              <div class="card fact"><b>STRUCT COPY</b><span>fields, not depth</span><small>A slice field still shares its shelf.</small></div>
            </div>
            <div class="panel" style="margin-top:12px">
              <div class="kicker">ONE SHELF, TWO HEADERS</div>
              <div class="shelf-wrap">${cells([1, 9, 3, null, null], "recap-shelf", true)}</div>
              <p class="muted">s sees three elements. t := s[1:3] sees 9 and 3 on the same shelf.</p>
              <p class="muted" style="margin-top:6px">copy or a full slice expression is how a view becomes independent.</p>
            </div>
          </div>
          <div class="col" style="width:520px">
            <div class="call">${ico("check", "emo")}<div><h3>Two review checks</h3><p>Is the append result saved? What is shared?</p></div></div>
            <div class="call">${ico("ask", "emo")}<div><h3>A third cheap check</h3><p>Does a test range over a map and assume order? Sort the keys before the assert.</p></div></div>
          <div class="card fill">
            <div class="kicker">FIVE CHOICES</div>
            <p>Growing list: slice. Lookup: map. Fixed width: array. Schema: struct. Unique set: map[T]struct{}.</p>
            <div class="choice" style="margin-top:8px"><b>Order</b><span>slice</span><code>[]string</code></div>
            <div class="choice" style="margin-top:4px"><b>Lookup</b><span>map</span><code>map[K]V</code></div>
            <div class="choice" style="margin-top:4px"><b>Fixed</b><span>array</span><code>[32]byte</code></div>
            <div class="choice" style="margin-top:4px"><b>Schema</b><span>struct</span><code>User</code></div>
            <div class="choice" style="margin-top:4px"><b>Unique</b><span>set</span><code>map[T]struct{}</code></div>
          </div>
          </div>
        </div>
      </div>
    </section>
  `;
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
    const p = span(local, 1.2 + i * 0.7, 2.4 + i * 0.7);
    card.style.opacity = String(0.25 + 0.75 * p);
    card.style.transform = `translateY(${lerp(16, 0, p)}px)`;
  });
}
function updateRoadmap(local) {
  const beats = [
    "An array is a fixed carton.",
    "A slice is a window over a shelf.",
    "A map is a cloakroom.",
    "A struct is a form with named boxes.",
  ];
  document.querySelectorAll("#road-cards > .card").forEach((card, i) => {
    const on = local > 1.5 + i * 7;
    card.style.opacity = on ? "1" : "0.42";
    card.style.transform = `translateY(${on ? 0 : 8}px)`;
    card.style.borderColor = on ? "var(--accent)" : "var(--line)";
    if (on) setBeat("road-beat", beats[i]);
  });
}
function updateArray(local) {
  const zeros = [null, null, null];
  const n = Math.min(3, Math.floor(span(local, 1, 6) * 3 + 0.001));
  for (let i = 0; i < n; i++) zeros[i] = 0;
  paintShelf("array-zero", zeros, n > 0 ? n - 1 : -1);
  if (n > 0 && n < 3) dropInto("array-zero", n - 1, span(local, 1 + (n - 1) * 1.4, 2.2 + (n - 1) * 1.4));
  highlight("array-code", local < 10 ? 0 : local < 18 ? 1 : 2);
  const copyOn = span(local, 16, 18.5);
  document.getElementById("array-copy").style.opacity = String(0.35 + 0.65 * copyOn);
  paintShelf("fixed-cells", [1, 2, 3]);
  if (local < 20) paintShelf("copied-cells", [null, null, null]);
  else if (local < 30) {
    const filled = Math.min(3, Math.floor(span(local, 20, 28) * 3 + 0.001));
    const vals = [null, null, null];
    for (let i = 0; i < filled; i++) vals[i] = i + 1;
    paintShelf("copied-cells", vals, filled ? filled - 1 : -1);
    if (filled > 0 && filled <= 3) {
      const p = span(local, 20 + (filled - 1) * 2.2, 21.6 + (filled - 1) * 2.2);
      fly(String(filled), document.querySelector(`#fixed-cells .eggslot[data-i="${filled - 1}"]`), document.querySelector(`#copied-cells .eggslot[data-i="${filled - 1}"]`), p);
    }
  } else {
    paintShelf("copied-cells", [99, 2, 3], 0);
    dropInto("copied-cells", 0, span(local, 30, 32));
  }
  highlight("copy-code", local < 22 ? 0 : local < 30 ? 1 : local < 36 ? 2 : 3);
  document.getElementById("array-lock").style.opacity = String(0.4 + 0.6 * span(local, 28, 32));
  const step = local < 10 ? 0 : local < 20 ? 1 : local < 30 ? 2 : 3;
  setSteps("array-steps", step);
  const beats = [
    "Every slot starts at the zero value.",
    "The type carries the length.",
    "Assignment copies every element.",
    "Use an array when length is the contract.",
  ];
  setBeat("array-beat", local >= 43 && local < 48 ? "Predict, then check the type rule." : local >= 48 ? "No. Length is part of the type." : beats[step]);
  const copyCm = document.getElementById("array-copy-cm");
  if (copyCm) copyCm.textContent = local >= 30 ? "// fixed is still [1 2 3]" : "// change only the copy";
  const pred = document.getElementById("array-predict");
  if (local >= 48) pred.innerHTML = `${ico("check", "emo")}<div><h3>Answer</h3><p>No. [3]int and [4]int are different types. Length is part of the type, so the compiler rejects the assignment.</p></div>`;
  else if (local >= 40) pred.innerHTML = `${ico("think", "emo")}<div><h3>Predict</h3><p>Can [3]int and [4]int be assigned to each other? Decide before the timer ends.</p></div>`;
  else pred.innerHTML = `${ico("think", "emo")}<div><h3>Coming up</h3><p>After the copy, we ask whether [3]int and [4]int are the same type.</p></div>`;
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
  const tOn = span(local, 50, 54);
  const wrap = document.getElementById("hdr-t-wrap");
  wrap.style.opacity = String(tOn);
  wrap.style.visibility = tOn > 0.05 ? "visible" : "hidden";
  setHeader("hdr-t", "element 1", 2, 7);
  const tWindow = local > 52;
  placeBracket("len-br", "slice-shelf", tWindow ? 1 : 0, tWindow ? 2 : 2);
  placeBracket("cap-br", "slice-shelf", tWindow ? 1 : 0, 7);
  document.getElementById("len-br-lb").textContent = tWindow ? "s len = 3 · t starts at index 1, len 2" : "len = 3";
  document.getElementById("cap-br-lb").textContent = tWindow ? "t cap = 7 · same backing array" : "cap = 8 · the backing array";
  highlight("slice-code", local < 22 ? 0 : local < 50 ? 1 : local < 86 ? 2 : 3);
  if (local > 10) addLink(document.getElementById("hdr-s"), document.querySelector('#slice-shelf .cell[data-i="0"]'), "#32C7B0", -40);
  if (tOn > 0.6) addLink(document.getElementById("hdr-t"), document.querySelector('#slice-shelf .cell[data-i="1"]'), "#a78bfa", 40);
  const step = local < 22 ? 0 : local < 36 ? 1 : local < 50 ? 2 : local < 86 ? 3 : 4;
  setSteps("slice-steps", step);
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
  else note.innerHTML = `${ico("slice", "emo")}<div><h3>Two headers, one shelf</h3><p>make([]int, 3) starts with three zeros. make([]int, 0, 3) is empty and ready for append. Mixing those two forms is a common source of surprise zeros.</p></div>`;
  pulseHot("slice-shelf", local);
}
function updateAppend(local) {
  const pred = local > 88;
  document.getElementById("append-teach").style.display = pred ? "none" : "block";
  document.getElementById("append-predict").style.display = pred ? "block" : "none";
  const vals = [null, null, null, null];
  const filled = local < 22 ? 0 : Math.min(4, Math.floor((local - 22) / 3.6) + 1);
  for (let i = 0; i < filled; i++) vals[i] = (i + 1) * 10;
  const showNew = local > 52 && !pred;
  document.getElementById("append-new").style.opacity = String(pred ? 0 : span(local, 52, 55));
  document.getElementById("append-arrows").style.opacity = String(pred ? 0 : span(local, 52, 55));
  const headerName = document.querySelector("#hdr-n .name");
  if (headerName) headerName.childNodes[0].textContent = pred ? "s" : "nums";
  if (pred) {
    const answered = local > 100;
    setHeader("hdr-n", "element 0", 2, 2);
    paintShelf("append-shelf", answered ? [1, 2, null, null] : [1, 2, null, null], -1);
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
  const step = pred ? (local > 100 ? 3 : 2) : local < 22 ? 0 : local < 40 ? 1 : local < 52 ? 2 : 3;
  setSteps("append-steps", step);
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
  trace.querySelectorAll("div").forEach((row) => row.classList.toggle("on", Number(row.dataset.tr) === traceOn));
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
  document.getElementById("trap-tail-note").textContent = wrote
    ? "tail[0] is the same slot as base[3], and that slot is now 111."
    : "tail starts at index 3. Read what it sees before you guess.";
  if (wrote) dropInto("trap-shelf", 3, span(local, 35, 37.2));
  placeBracket("head-br", "trap-shelf", 0, wrote ? 3 : 2);
  placeBracket("tail-br", "trap-shelf", 3, 4);
  document.getElementById("trap-brackets").classList.toggle("overlap", wrote);
  document.getElementById("head-br-lb").textContent = wrote ? "head · len 4, cap 5" : "head · len 3, cap 5";
  highlight("trap-code", local < 10 ? 0 : local < 20 ? 1 : local < 35 ? 2 : 3);
  addLink(document.getElementById("hdr-head"), document.querySelector('#trap-shelf .cell[data-i="0"]'), "#32C7B0", 0);
  addLink(document.getElementById("hdr-tail"), document.querySelector('#trap-shelf .cell[data-i="3"]'), "#a78bfa", 0);
  const step = local < 10 ? 0 : local < 20 ? 1 : local < 35 ? 2 : 3;
  setSteps("trap-steps", step);
  const beats = [
    "base owns one shelf of five.",
    "head is a window on the first three.",
    "tail starts at index three.",
    "111 landed in the shared slot.",
  ];
  setBeat("trap-beat", beats[step]);
  const note = document.getElementById("trap-note");
  if (wrote) {
    note.innerHTML = `${ico("alert", "emo")}<div><h3>tail[0] was 40. It is now 111.</h3><p>append saw spare capacity, so it wrote into the same shelf. head is now length 4.</p></div>`;
    document.getElementById("trap-after").textContent = "tail [111 50]";
    document.getElementById("trap-after-note").textContent = "head is [10 20 30 111]. The shelf did not move.";
    document.getElementById("trap-head-win").textContent = "indices 0..3, cap 5";
    document.getElementById("trap-head-note").textContent = "111 now occupies index 3.";
    document.getElementById("trap-danger").innerHTML = `${ico("alert", "emo")}<div><h3>Capacity left is the danger</h3><p>head could still grow by 2 without a new shelf. That spare room is why append overwrote tail.</p></div>`;
    document.getElementById("trap-view").innerHTML = `${ico("alert", "emo")}<div><h3>A view is not a copy</h3><p>Returning base[:3] from a function hands the caller a window onto your buffer. If that caller appends, your later elements can change.</p></div>`;
  } else {
    note.innerHTML = `${ico("think", "emo")}<div><h3>What do you expect?</h3><p>head has length 3 and capacity 5. Where does 111 land?</p></div>`;
    document.getElementById("trap-after").textContent = "waiting for the append";
    document.getElementById("trap-after-note").textContent = "Predict where 111 will land.";
    document.getElementById("trap-head-win").textContent = "indices 0..2, cap 5";
    document.getElementById("trap-head-note").textContent = "len is 3. cap is 5. Compare those two numbers before you guess.";
    document.getElementById("trap-danger").innerHTML = `${ico("ask", "emo")}<div><h3>Read len and cap</h3><p>head shows length 3 and capacity 5. Decide where the next write lands.</p></div>`;
    document.getElementById("trap-view").innerHTML = `${ico("ask", "emo")}<div><h3>A view is not a copy</h3><p>Returning base[:3] from a function hands the caller a window onto your buffer. Predict what an append on that window can touch.</p></div>`;
  }
  pulseHot("trap-shelf", local);
}
function updateSafe(local) {
  const predict = local >= 54;
  document.getElementById("safe-teach").style.display = predict ? "none" : "grid";
  document.getElementById("safe-predict").style.display = predict ? "grid" : "none";
  if (!predict) {
    const copiedN = local < 14 ? 0 : Math.min(4, Math.floor(span(local, 14, 26) * 4 + 0.001));
    const dst = [null, null, null, null];
    for (let i = 0; i < copiedN; i++) dst[i] = i + 1;
    if (local >= 28) dst[0] = 99;
    paintShelf("src-shelf", [1, 2, 3, 4]);
    paintShelf("dst-shelf", dst, local >= 28 ? 0 : copiedN ? copiedN - 1 : -1);
    if (copiedN > 0 && copiedN <= 4 && local < 27) {
      const i = copiedN - 1;
      fly(String(i + 1), document.querySelector(`#src-shelf .cell[data-i="${i}"]`), document.querySelector(`#dst-shelf .cell[data-i="${i}"]`), span(local, 14 + i * 2.4, 15.8 + i * 2.4));
    }
    if (local >= 28) dropInto("dst-shelf", 0, span(local, 28, 30));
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
    highlight("safe-copy-code", local < 12 ? 0 : local < 20 ? 2 : 3);
    highlight("safe-limit-code", local < 34 ? -1 : local < 42 ? 1 : 2);
    setSteps("safe-copy-steps", local < 14 ? 0 : local < 28 ? 1 : 2);
    document.getElementById("safe-copy-step2").textContent = local >= 14 ? "copy moves the four values across." : "copy moves values onto that shelf.";
    document.getElementById("safe-copy-step3").textContent = local >= 28 ? "dst[0] = 99 stays on the second shelf." : "Then change one slot on the copy.";
    document.getElementById("safe-copy-call").innerHTML = local >= 28
      ? `${ico("check", "emo")}<div><h3>copy leaves src alone</h3><p>dst[0] = 99 does not touch src[0]. The two shelves are independent.</p></div>`
      : `${ico("check", "emo")}<div><h3>copy leaves src alone</h3><p>Watch whether a write on dst can reach src.</p></div>`;
    const limitStep = local < 34 ? 0 : local < 42 ? 1 : 2;
    setSteps("safe-limit-steps", limitStep);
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
    setBeat("safe-beat", local < 34 ? "copy writes onto a second shelf." : local < 42 ? "base[:3:3] locks capacity to 3." : "append had to allocate. base is untouched.");
    pulseHot("dst-shelf", local);
    pulseHot("safe-head", local);
  } else {
    const answered = local > 68;
    paintShelf("pred-a", [1, 2, 3, 4]);
    paintShelf("pred-b", answered ? [1, 2, 9] : [1, 2, null], answered ? 2 : -1);
    paintShelf("pred-trap", answered ? [1, 2, 9, 4] : [1, 2, 3, 4], answered ? 2 : -1, answered ? 2 : -1);
    document.getElementById("safe-pred-step3").textContent = answered
      ? "append cannot write a[2], so a stays unchanged."
      : "What happens to a when b grows?";
    document.getElementById("pred-trap-note").textContent = answered
      ? "Without the lock, that append would have written 9 into a[2]."
      : "Compare this with a plain a[:2]. What would append be allowed to touch?";
    document.getElementById("pred-a-note").textContent = answered
      ? "Without the trailing :2, append could overwrite a[2]."
      : "a owns the original four elements.";
    document.getElementById("pred-b-note").textContent = answered
      ? "Capacity 2 means the next append must build a new shelf."
      : "b shows two elements. Predict what append does next.";
    document.getElementById("pred-why").innerHTML = answered
      ? `${ico("lock", "emo")}<div><h3>Why the third index matters</h3><p>a[:2] would keep capacity 4. Then append(b, 9) could overwrite a[2]. The full expression a[:2:2] closes that door.</p></div>`
      : `${ico("lock", "emo")}<div><h3>Why the third index matters</h3><p>a[:2] and a[:2:2] are not the same expression. Decide what append can touch.</p></div>`;
    document.getElementById("pred-plain-cap").textContent = answered ? "cap may be 4" : "read the capacity";
    document.getElementById("pred-plain-note").textContent = answered ? "append can write into a[2]." : "The window is short. Check how far the shelf continues.";
    document.getElementById("pred-lock-cap").textContent = answered ? "cap is 2" : "read the third index";
    document.getElementById("pred-lock-note").textContent = answered ? "append must allocate a new shelf." : "Decide whether this window can grow in place.";
    document.getElementById("pred-keep-note").textContent = answered ? "b received the new header. a was left alone." : "The code assigns the result back to b. Predict both printed slices.";
    document.getElementById("pred-b-lb").textContent = answered ? "b · new shelf after append" : "b · before append";
    const ans = document.getElementById("safe-answer");
    if (answered) {
      ans.innerHTML = `${ico("check", "emo")}<div><h3>a stays [1 2 3 4]</h3><p>b becomes [1 2 9] on a new shelf. The original was not overwritten.</p></div>`;
      dropInto("pred-b", 2, span(local, 68, 70));
    } else {
      ans.innerHTML = `${ico("think", "emo")}<div><h3>What are a and b?</h3><p>Read the slice expression, then predict both printed slices.</p></div>`;
    }
    setBeat("safe-beat", answered ? "a is unchanged. b grew on a new shelf." : "Predict a and b before the timer ends.");
    pulseHot("pred-b", local);
  }
}
function updateMap(local) {
  document.querySelectorAll("#map-rows .pair").forEach((row, i) => {
    const p = span(local, 1 + i * 1.5, 2.4 + i * 1.5);
    row.style.opacity = String(0.2 + 0.8 * p);
    row.style.transform = `translateX(${lerp(-20, 0, p)}px)`;
  });
  highlight("map-code", local < 12 ? 0 : local < 26 ? 1 : local < 38 ? 5 : local < 50 ? 6 : 7);
  document.getElementById("map-nil").style.opacity = String(local < 38 ? 1 : 0.45);
  document.getElementById("map-made").style.opacity = String(local > 48 ? 1 : 0.45);
  const beats = [
    "A key is a ticket. The value is the coat.",
    "A missing key reads as the zero value.",
    "A nil map panics on write.",
    "make builds the cloakroom.",
    "Range order is random on purpose.",
  ];
  const step = local < 12 ? 0 : local < 26 ? 1 : local < 38 ? 2 : local < 50 ? 3 : 4;
  setBeat("map-beat", beats[step]);
  setSteps("map-steps", Math.min(3, step));
  if (local > 52) {
    const order = Math.floor(local * 1.7) % 3;
    const rows = [...document.querySelectorAll("#map-rows .pair")];
    rows.forEach((row, i) => {
      row.style.order = String((i + order) % 3);
    });
  }
}
function updateStruct(local) {
  document.getElementById("prod-a").style.opacity = String(0.35 + 0.65 * span(local, 22, 26));
  document.getElementById("a-price").textContent = local > 32 ? "1" : "4599";
  document.getElementById("p-price").textContent = "4599";
  const changed = local > 44;
  document.getElementById("tag-val").textContent = changed ? '"changed"' : '"usb"';
  document.getElementById("tag-note").textContent = changed
    ? "alias.Tags[0] changed, and p.Tags[0] changed with it."
    : "Price is copied. The tags header still points at one shelf.";
  document.getElementById("struct-price-fact").textContent = local > 32 ? "p 4599 · alias 1" : "both 4599";
  document.getElementById("struct-tags-fact").textContent = changed ? 'both see "changed"' : 'both see "usb"';
  highlight("struct-code", local < 14 ? 0 : local < 26 ? 5 : local < 38 ? 7 : 8);
  setSteps("struct-steps", local < 14 ? 0 : local < 26 ? 1 : local < 44 ? 2 : 3);
  addLink(document.getElementById("prod-p"), document.querySelector(".tagshelf"), "#7dd3fc", 0);
  if (local > 24) addLink(document.getElementById("prod-a"), document.querySelector(".tagshelf"), "#a78bfa", 0);
  const beats = [
    "Every field has a name and a type.",
    "Named literals survive a new field.",
    "Price is copied. The original stays 4599.",
    "The tags shelf is shared.",
  ];
  const step = local < 14 ? 0 : local < 26 ? 1 : local < 44 ? 2 : 3;
  setBeat("struct-beat", beats[step]);
}
function updateChoose(local) {
  const pulse = 0.92 + 0.08 * Math.sin(local * 2.2);
  document.getElementById("set-len").style.transform = `scale(${local > 8 ? pulse : 1})`;
  highlight("set-code", local < 8 ? 0 : local < 16 ? 1 : local < 24 ? 2 : local < 32 ? 3 : 4);
  document.getElementById("set-step2").classList.toggle("on", local > 16);
  document.querySelector('[data-scene="choose"] .steps .step').classList.toggle("on", local <= 16);
  const setOut = document.getElementById("set-out");
  if (setOut) setOut.textContent = local > 24 ? "// 1 true" : "// printed after both writes";
  setBeat("choose-beat", local < 16 ? "The first write puts u1 on the list." : "The second write does not grow the set.");
}
function updateRecap(local) {
  paintShelf("recap-shelf", [1, 9, 3, null, null], local > 8 ? 1 : -1);
  document.querySelectorAll("#recap-cards .recap-card").forEach((card, i) => {
    const p = span(local, 0.4 + i * 0.7, 1.6 + i * 0.7);
    card.style.opacity = String(0.2 + 0.8 * p);
    card.style.transform = `translateY(${lerp(16, 0, p)}px)`;
  });
  document.querySelectorAll("#recap-list li").forEach((li, i) => {
    const p = span(local, 4 + i * 1.4, 5.2 + i * 1.4);
    li.style.opacity = String(0.15 + 0.85 * p);
    li.style.transform = `translateX(${lerp(-14, 0, p)}px)`;
  });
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
  if (scene.id === "open") updateOpen(local);
  if (scene.id === "roadmap") updateRoadmap(local);
  if (scene.id === "array") updateArray(local);
  if (scene.id === "slice") updateSlice(local);
  if (scene.id === "append") updateAppend(local);
  if (scene.id === "trap") updateTrap(local);
  if (scene.id === "safe") updateSafe(local);
  if (scene.id === "map") updateMap(local);
  if (scene.id === "struct") updateStruct(local);
  if (scene.id === "choose") updateChoose(local);
  if (scene.id === "recap") updateRecap(local);
}

function boot() {
  build();
  window.DURATION = DURATION;
  window.render = render;
  window.PROBES = () => ([
    { name: "open", t: 8 },
    { name: "roadmap", t: 36 },
    { name: "roadmap-lit", t: 50 },
    { name: "array-zero", t: 64 },
    { name: "array-copy", t: 88 },
    { name: "array-predict", t: 99 },
    { name: "array-answer", t: 106 },
    { name: "slice-header", t: 140 },
    { name: "slice-share", t: 206 },
    { name: "append-fill", t: 246 },
    { name: "append-grow", t: 286 },
    { name: "append-predict", t: 311 },
    { name: "append-answer", t: 318 },
    { name: "trap-predict", t: 354 },
    { name: "trap-reveal", t: 372 },
    { name: "safe-copy", t: 440 },
    { name: "safe-alloc", t: 464 },
    { name: "safe-predict", t: 477 },
    { name: "safe-answer", t: 488 },
    { name: "map", t: 530 },
    { name: "map-range", t: 562 },
    { name: "struct", t: 620 },
    { name: "choose", t: 666 },
    { name: "recap", t: 704 },
  ]);
  render(0);
  if (!new URLSearchParams(location.search).has("capture")) {
    const t0 = performance.now();
    const tick = (now) => {
      render(((now - t0) / 1000) % DURATION);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

document.fonts.ready.then(boot);
