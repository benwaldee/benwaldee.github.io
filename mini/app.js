(() => {
"use strict";

/* ---------- storage helpers ---------- */
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  keys(prefix) { const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(prefix)) out.push(k); } } catch (e) {} return out; }
};
const SKEY = "mini:settings";
const settings = Object.assign({ skip: true, timer: true, dark: false, jump: true, autocheck: false }, LS.get(SKEY, {}));
const saveSettings = () => LS.set(SKEY, settings);

/* ---------- dom ---------- */
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const boardEl = $("#board");

/* ---------- data ---------- */
let BANK = null, PUZ = null, START = "2026-12-21";

/* ---------- puzzle state ---------- */
let P = null;          // parsed puzzle
let id = 1;            // 1-based puzzle number
let st = null;         // saved state
let sel = { r: 0, c: 0, dir: "A" };
let tickHandle = null, running = false, lastTick = 0;

function dayIndexToday() {
  const [y, m, d] = START.split("-").map(Number);
  const start = new Date(y, m - 1, d);
  const now = new Date(); const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((today - start) / 86400000);
  const n = PUZ.length;
  return ((days % n) + n) % n + 1;
}
function todayKey() { const t = new Date(); return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0"); }

function parse(num) {
  const raw = PUZ[num - 1];
  const [grid, idxStr] = raw.split("|");
  const n = Math.round(Math.sqrt(grid.length));
  const idx = idxStr ? idxStr.split(",").map(Number) : [];
  const cells = [];
  for (let r = 0; r < n; r++) { cells.push([]); for (let c = 0; c < n; c++) { const ch = grid[r * n + c]; cells[r].push({ r, c, block: ch === "#", ans: ch === "#" ? "" : ch, num: 0, a: -1, d: -1 }); } }
  const across = [], down = [];
  let num2 = 0;
  const open = (r, c) => r >= 0 && c >= 0 && r < n && c < n && !cells[r][c].block;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (!open(r, c)) continue;
    const sa = !open(r, c - 1) && open(r, c + 1);
    const sd = !open(r - 1, c) && open(r + 1, c);
    if (sa || sd) { num2++; cells[r][c].num = num2; }
    if (sa) { const cs = []; let k = c; while (open(r, k)) { cs.push([r, k]); k++; } across.push({ num: num2, dir: "A", cells: cs }); }
    if (sd) { const cs = []; let k = r; while (open(k, c)) { cs.push([k, c]); k++; } down.push({ num: num2, dir: "D", cells: cs }); }
  }
  const slots = across.concat(down);
  slots.forEach((s, i) => {
    s.i = i;
    s.answer = s.cells.map(([r, c]) => cells[r][c].ans).join("");
    const opts = BANK[s.answer] || ["(clue missing)"];
    s.clue = opts[(idx[i] || 0) % opts.length];
    s.cells.forEach(([r, c]) => { if (s.dir === "A") cells[r][c].a = i; else cells[r][c].d = i; });
  });
  return { n, cells, across, down, slots };
}

/* ---------- state ---------- */
function blankState() {
  const n = P.n; return { f: " ".repeat(n * n), rv: "0".repeat(n * n), ck: "0".repeat(n * n), wr: "0".repeat(n * n), t: 0, s: false, h: false, d: null, sel: null };
}
function loadState() { st = Object.assign(blankState(), LS.get("mini:p:" + id, {})); }
function saveState() {
  st.sel = [sel.r, sel.c, sel.dir];
  LS.set("mini:p:" + id, st); LS.set("mini:last", id);
}
const at = (s, i) => s[i];
const put = (s, i, ch) => s.slice(0, i) + ch + s.slice(i + 1);
const ci = (r, c) => r * P.n + c;
const letter = (r, c) => { const ch = st.f[ci(r, c)]; return ch === " " ? "" : ch; };
const locked = (r, c) => st.rv[ci(r, c)] === "1" || st.ck[ci(r, c)] === "1" || st.s;

/* ---------- render ---------- */
let cellEls = [];
function buildBoard() {
  boardEl.innerHTML = ""; cellEls = [];
  boardEl.style.setProperty("--n", P.n);
  document.documentElement.style.setProperty("--n", P.n);
  boardEl.classList.toggle("solved", !!st.s);
  for (let r = 0; r < P.n; r++) { cellEls.push([]); for (let c = 0; c < P.n; c++) {
    const cell = P.cells[r][c]; const el = document.createElement("div");
    el.className = "cell" + (cell.block ? " block" : "");
    if (!cell.block) {
      if (cell.num) { const nm = document.createElement("span"); nm.className = "num"; nm.textContent = cell.num; el.appendChild(nm); }
      const l = document.createElement("span"); l.className = "ltr"; el.appendChild(l);
      el.addEventListener("pointerdown", (e) => { e.preventDefault(); tapCell(r, c); });
    }
    boardEl.appendChild(el); cellEls[r].push(el);
  } }
  buildLists();
}
function buildLists() {
  const mk = (arr, ol) => { ol.innerHTML = ""; arr.forEach((s) => {
    const li = document.createElement("li"); li.dataset.slot = s.i;
    li.innerHTML = "<b></b><span></span>"; li.children[0].textContent = s.num; li.children[1].textContent = s.clue;
    li.addEventListener("click", () => { const [r, c] = firstEmptyOr(s); sel = { r, c, dir: s.dir }; render(); });
    ol.appendChild(li); }); };
  mk(P.across, $("#list-across")); mk(P.down, $("#list-down"));
}
function curSlot() { const cell = P.cells[sel.r][sel.c]; const i = sel.dir === "A" ? cell.a : cell.d; return P.slots[i]; }
function render() {
  const slot = curSlot();
  const inWord = new Set(slot.cells.map(([r, c]) => ci(r, c)));
  for (let r = 0; r < P.n; r++) for (let c = 0; c < P.n; c++) {
    const cell = P.cells[r][c]; if (cell.block) continue;
    const el = cellEls[r][c]; const i = ci(r, c);
    el.classList.toggle("sel", !st.s && r === sel.r && c === sel.c);
    el.classList.toggle("word", !st.s && inWord.has(i) && !(r === sel.r && c === sel.c));
    el.classList.toggle("revealed", st.rv[i] === "1");
    el.classList.toggle("confirmed", st.ck[i] === "1" && st.rv[i] !== "1");
    el.classList.toggle("wrong", st.wr[i] === "1" && letter(r, c) !== "");
    el.lastChild.textContent = letter(r, c);
  }
  $("#cb-num").textContent = slot.num + (slot.dir === "A" ? "A" : "D");
  $("#cb-text").textContent = slot.clue;
  const cell = P.cells[sel.r][sel.c]; const cross = sel.dir === "A" ? cell.d : cell.a;
  $$(".lists li").forEach((li) => {
    const i = +li.dataset.slot; const s = P.slots[i];
    li.classList.toggle("active", i === slot.i);
    li.classList.toggle("cross", i === cross);
    li.classList.toggle("done", s.cells.every(([r, c]) => letter(r, c)));
  });
  const act = $(`.lists li[data-slot="${slot.i}"]`); if (act && act.scrollIntoViewIfNeeded) act.scrollIntoViewIfNeeded(false);
  $("#ac-toggle").classList.toggle("on", !!settings.autocheck);
}
function renderMeta() {
  const today = dayIndexToday();
  const d = new Date(); const label = id === today ? d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" }) : "From the archive";
  $("#puz-meta").textContent = "Puzzle #" + id.toLocaleString() + " · " + label;
}
function fmt(t) { t = Math.floor(t); const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s).padStart(2, "0"); }
function renderTimer() { $("#timer-text").textContent = fmt(st.t); $("#timer").classList.toggle("off", !settings.timer); }

/* ---------- timer ---------- */
function startTimer() {
  if (st.s || running) return;
  running = true; lastTick = performance.now();
  $("#paused").classList.add("hidden");
  tickHandle = setInterval(() => { const now = performance.now(); st.t += (now - lastTick) / 1000; lastTick = now; renderTimer(); if (Math.floor(st.t) % 5 === 0) saveState(); }, 250);
}
function stopTimer() { if (!running) return; running = false; clearInterval(tickHandle); const now = performance.now(); st.t += (now - lastTick) / 1000; renderTimer(); saveState(); }
function pause() { if (st.s) return; stopTimer(); $("#paused").classList.remove("hidden"); }

/* ---------- navigation inside grid ---------- */
function firstEmptyOr(s) { for (const [r, c] of s.cells) if (!letter(r, c)) return [r, c]; return s.cells[0]; }
function slotFilled(s) { return s.cells.every(([r, c]) => letter(r, c)); }
function orderedSlots() { return P.slots; }
function nextSlot(from, delta, wantEmpty) {
  const list = orderedSlots(); const n = list.length; let i = from.i;
  for (let k = 0; k < n; k++) { i = (i + delta + n) % n; if (!wantEmpty || !slotFilled(list[i])) return list[i]; }
  return null;
}
function tapCell(r, c) {
  if (P.cells[r][c].block) return;
  if (r === sel.r && c === sel.c) toggleDir();
  else {
    let dir = sel.dir; const cell = P.cells[r][c];
    if (dir === "A" && cell.a < 0) dir = "D"; if (dir === "D" && cell.d < 0) dir = "A";
    sel = { r, c, dir };
  }
  startTimer(); render();
}
function toggleDir() { const cell = P.cells[sel.r][sel.c]; const nd = sel.dir === "A" ? "D" : "A"; if ((nd === "A" ? cell.a : cell.d) >= 0) sel.dir = nd; render(); }
function goSlot(s, pickEmpty = true) { const [r, c] = pickEmpty ? firstEmptyOr(s) : s.cells[0]; sel = { r, c, dir: s.dir }; render(); }

function advance() {
  const s = curSlot(); const pos = s.cells.findIndex(([r, c]) => r === sel.r && c === sel.c);
  if (settings.skip) {
    for (let k = pos + 1; k < s.cells.length; k++) { const [r, c] = s.cells[k]; if (!letter(r, c)) { sel.r = r; sel.c = c; return; } }
    for (let k = 0; k < pos; k++) { const [r, c] = s.cells[k]; if (!letter(r, c)) { sel.r = r; sel.c = c; return; } }
    if (settings.jump) { const ns = nextSlot(s, 1, true); if (ns) { goSlot(ns); return; } }
    if (pos + 1 < s.cells.length) { [sel.r, sel.c] = s.cells[pos + 1]; }
  } else {
    if (pos + 1 < s.cells.length) { [sel.r, sel.c] = s.cells[pos + 1]; }
    else if (settings.jump) { const ns = nextSlot(s, 1, false); if (ns) goSlot(ns, false); }
  }
}
function type(ch) {
  if (st.s) return;
  startTimer();
  const { r, c } = sel; const i = ci(r, c);
  if (!locked(r, c)) {
    st.f = put(st.f, i, ch);
    st.wr = put(st.wr, i, settings.autocheck && ch !== P.cells[r][c].ans ? "1" : "0");
    if (settings.autocheck && ch === P.cells[r][c].ans) { st.ck = put(st.ck, i, "1"); st.h = true; }
  }
  advance(); render(); saveState(); checkDone();
}
function backspace() {
  if (st.s) return;
  startTimer();
  const { r, c } = sel;
  if (letter(r, c) && !locked(r, c)) { st.f = put(st.f, ci(r, c), " "); st.wr = put(st.wr, ci(r, c), "0"); render(); saveState(); return; }
  const s = curSlot(); const pos = s.cells.findIndex(([a, b]) => a === r && b === c);
  let tr, tc;
  if (pos > 0) [tr, tc] = s.cells[pos - 1];
  else { const ps = nextSlot(s, -1, false); if (!ps) return; [tr, tc] = ps.cells[ps.cells.length - 1]; sel.dir = ps.dir; }
  sel.r = tr; sel.c = tc;
  if (!locked(tr, tc)) { st.f = put(st.f, ci(tr, tc), " "); st.wr = put(st.wr, ci(tr, tc), "0"); }
  render(); saveState();
}
function arrow(dr, dc) {
  const want = dc !== 0 ? "A" : "D";
  const cell = P.cells[sel.r][sel.c];
  if (sel.dir !== want && (want === "A" ? cell.a : cell.d) >= 0) { sel.dir = want; render(); return; }
  let r = sel.r + dr, c = sel.c + dc;
  while (r >= 0 && c >= 0 && r < P.n && c < P.n) {
    if (!P.cells[r][c].block) { sel.r = r; sel.c = c; const nc = P.cells[r][c]; if ((sel.dir === "A" ? nc.a : nc.d) < 0) sel.dir = sel.dir === "A" ? "D" : "A"; break; }
    r += dr; c += dc;
  }
  render();
}

/* ---------- check / reveal / clear ---------- */
function cellsFor(scope) {
  if (scope === "square") return [[sel.r, sel.c]];
  if (scope === "word") return curSlot().cells;
  const all = []; for (let r = 0; r < P.n; r++) for (let c = 0; c < P.n; c++) if (!P.cells[r][c].block) all.push([r, c]); return all;
}
function check(scope) {
  let wrong = 0;
  cellsFor(scope).forEach(([r, c]) => { const i = ci(r, c); const l = letter(r, c); if (!l) return;
    if (l === P.cells[r][c].ans) { st.ck = put(st.ck, i, "1"); st.wr = put(st.wr, i, "0"); } else { st.wr = put(st.wr, i, "1"); wrong++; } });
  st.h = true; render(); saveState();
  if (!wrong) toast(scope === "puzzle" ? "Everything filled in is correct" : "Looks good!");
}
function reveal(scope) {
  if (scope === "puzzle" && !confirm("Reveal the whole puzzle?")) return;
  cellsFor(scope).forEach(([r, c]) => { const i = ci(r, c); if (letter(r, c) !== P.cells[r][c].ans) { st.f = put(st.f, i, P.cells[r][c].ans); st.rv = put(st.rv, i, "1"); } st.wr = put(st.wr, i, "0"); });
  st.h = true; render(); saveState(); checkDone();
}
function clear(scope) {
  if (scope === "reset") {
    if (!confirm("Clear the puzzle and reset the timer?")) return;
    stopTimer(); st = blankState(); boardEl.classList.remove("solved"); sel = { ...firstSel() }; render(); renderTimer(); saveState(); startTimer(); return;
  }
  cellsFor(scope === "word" ? "word" : "puzzle").forEach(([r, c]) => { const i = ci(r, c); if (st.rv[i] === "1" || st.ck[i] === "1") return; st.f = put(st.f, i, " "); st.wr = put(st.wr, i, "0"); });
  render(); saveState();
}

/* ---------- completion ---------- */
function checkDone() {
  if (st.s) return;
  let full = true, right = true;
  for (let r = 0; r < P.n; r++) for (let c = 0; c < P.n; c++) { const cell = P.cells[r][c]; if (cell.block) continue; const l = letter(r, c); if (!l) full = false; else if (l !== cell.ans) right = false; }
  if (!full) return;
  if (right) {
    stopTimer(); st.s = true; st.d = todayKey(); saveState();
    boardEl.classList.add("solved"); render();
    setTimeout(() => showModal({
      emoji: st.h ? "👍" : "🎉",
      title: st.h ? "Solved!" : "Congratulations!",
      sub: "You solved Puzzle #" + id.toLocaleString() + " in " + fmt(st.t) + (st.h ? ", with a little help." : ".") + streakLine(),
      actions: [["Next puzzle", () => { hideModal(); open(nextUnsolved(id)); }, true], ["Admire the grid", hideModal]]
    }), 650);
  } else {
    showModal({ emoji: "🤔", title: "Almost there!", sub: "At least one square’s amiss. Keep at it!", actions: [["Keep trying", hideModal, true]] });
  }
}
function streakLine() { const s = computeStats(); return s.streak > 1 ? "<br>You’re on a " + s.streak + "-day streak." : ""; }

/* ---------- modal / toast ---------- */
function showModal({ emoji, title, sub, actions }) {
  $("#modal-emoji").textContent = emoji; $("#modal-title").textContent = title; $("#modal-sub").innerHTML = sub;
  const box = $("#modal-actions"); box.innerHTML = "";
  actions.forEach(([label, fn, dark]) => { const b = document.createElement("button"); b.className = "pill" + (dark ? " dark" : ""); b.textContent = label; b.onclick = fn; box.appendChild(b); });
  $("#modal").classList.remove("hidden");
}
function hideModal() { $("#modal").classList.add("hidden"); }
let toastT = 0;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.remove("hidden"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.add("hidden"), 1600); }

/* ---------- open puzzle ---------- */
function firstSel() { const s = P.across[0] || P.down[0]; const [r, c] = s.cells[0]; return { r, c, dir: s.dir }; }
function open(num) {
  if (running) stopTimer();
  num = Math.max(1, Math.min(PUZ.length, num | 0));
  id = num; P = parse(id); loadState();
  sel = st.sel && P.cells[st.sel[0]] && P.cells[st.sel[0]][st.sel[1]] && !P.cells[st.sel[0]][st.sel[1]].block ? { r: st.sel[0], c: st.sel[1], dir: st.sel[2] } : firstSel();
  const cell = P.cells[sel.r][sel.c]; if ((sel.dir === "A" ? cell.a : cell.d) < 0) sel.dir = sel.dir === "A" ? "D" : "A";
  buildBoard(); render(); renderMeta(); renderTimer(); saveState();
  $("#paused").classList.add("hidden");
  if (!st.s) startTimer();
}
function nextUnsolved(from) { for (let k = 1; k <= PUZ.length; k++) { const n = ((from - 1 + k) % PUZ.length) + 1; const s = LS.get("mini:p:" + n, null); if (!s || !s.s) return n; } return from; }

/* ---------- keyboard ---------- */
function buildKeyboard() {
  const rows = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"]; const kb = $("#keyboard");
  rows.forEach((row, ri) => {
    const d = document.createElement("div"); d.className = "krow";
    row.split("").forEach((ch) => { const k = document.createElement("button"); k.className = "key"; k.textContent = ch; k.addEventListener("pointerdown", (e) => { e.preventDefault(); type(ch); }); d.appendChild(k); });
    if (ri === 2) { const b = document.createElement("button"); b.className = "key wide"; b.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M21 5H9l-6 7 6 7h12z"/><path d="M12 9l6 6M18 9l-6 6"/></svg>'; b.setAttribute("aria-label", "Delete"); b.addEventListener("pointerdown", (e) => { e.preventDefault(); backspace(); }); d.appendChild(b); }
    kb.appendChild(d);
  });
}
document.addEventListener("keydown", (e) => {
  if (!P || !$("#modal").classList.contains("hidden") && e.key !== "Escape") { if (e.key === "Enter") { const b = $("#modal-actions .pill"); if (b) b.click(); } return; }
  if (document.activeElement && document.activeElement.tagName === "INPUT") return;
  if (anySheetOpen()) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key;
  if (/^[a-zA-Z]$/.test(k)) { e.preventDefault(); type(k.toUpperCase()); }
  else if (k === "Backspace" || k === "Delete") { e.preventDefault(); backspace(); }
  else if (k === "ArrowLeft") { e.preventDefault(); arrow(0, -1); }
  else if (k === "ArrowRight") { e.preventDefault(); arrow(0, 1); }
  else if (k === "ArrowUp") { e.preventDefault(); arrow(-1, 0); }
  else if (k === "ArrowDown") { e.preventDefault(); arrow(1, 0); }
  else if (k === " ") { e.preventDefault(); toggleDir(); }
  else if (k === "Tab" || k === "Enter") { e.preventDefault(); const ns = nextSlot(curSlot(), e.shiftKey ? -1 : 1, settings.skip && !e.shiftKey); if (ns) goSlot(ns); }
  else if (k === "Escape") { pause(); }
});

/* ---------- menus ---------- */
function closeMenus() { $$(".dropdown").forEach((d) => d.classList.remove("show")); $$(".tool").forEach((t) => t.classList.remove("open")); }
$$(".tool").forEach((b) => b.addEventListener("click", (e) => {
  e.stopPropagation(); const m = $("#menu-" + b.dataset.menu); const was = m.classList.contains("show"); closeMenus(); if (!was) { m.classList.add("show"); b.classList.add("open"); }
}));
document.addEventListener("click", closeMenus);
$$(".dropdown button").forEach((b) => b.addEventListener("click", (e) => {
  e.stopPropagation(); closeMenus(); const a = b.dataset.act;
  if (a === "autocheck") { settings.autocheck = !settings.autocheck; saveSettings(); if (settings.autocheck) check("puzzle"); render(); return; }
  const [kind, scope] = a.split("-");
  if (st.s && kind !== "clear") return;
  if (kind === "check") check(scope); else if (kind === "reveal") reveal(scope); else clear(scope);
}));
$("#timer").addEventListener("click", () => { if (running) pause(); else if (!st.s) startTimer(); });
$("#btn-resume").addEventListener("click", startTimer);
$("#cluebar .cluebar-text").addEventListener("click", toggleDir);
$("#prev-clue").addEventListener("click", () => { const ns = nextSlot(curSlot(), -1, false); if (ns) goSlot(ns); });
$("#next-clue").addEventListener("click", () => { const ns = nextSlot(curSlot(), 1, false); if (ns) goSlot(ns); });
document.addEventListener("visibilitychange", () => { if (document.hidden) { if (running) { stopTimer(); $("#paused").classList.remove("hidden"); } } });

/* ---------- drawer & sheets ---------- */
const drawer = $("#drawer"), scrim = $("#scrim");
function openDrawer() { drawer.classList.add("open"); scrim.classList.remove("hidden"); }
function closeDrawer() { drawer.classList.remove("open"); scrim.classList.add("hidden"); }
$("#btn-menu").addEventListener("click", openDrawer);
scrim.addEventListener("click", closeDrawer);
function anySheetOpen() { return $$(".sheet").some((s) => !s.classList.contains("hidden")); }
let resumeAfterSheet = false;
function openSheet(name) { resumeAfterSheet = running; if (running) stopTimer(); $("#sheet-" + name).classList.remove("hidden"); }
function closeSheets() { $$(".sheet").forEach((s) => s.classList.add("hidden")); if (resumeAfterSheet && !st.s) startTimer(); }
$$("[data-close]").forEach((b) => b.addEventListener("click", closeSheets));
$$(".drawer-item").forEach((b) => b.addEventListener("click", () => {
  closeDrawer(); const n = b.dataset.nav;
  if (n === "today") open(dayIndexToday());
  else if (n === "next") open(nextUnsolved(id));
  else if (n === "random") { let t = 0, k; do { k = 1 + Math.floor(Math.random() * PUZ.length); t++; } while (t < 50 && (LS.get("mini:p:" + k, {}) || {}).s); open(k); }
  else if (n === "archive") { arcPage = Math.floor((id - 1) / 100); renderArchive(); openSheet("archive"); }
  else if (n === "stats") { renderStats(); openSheet("stats"); }
  else if (n === "settings") { openSheet("settings"); }
}));
$("#btn-stats").addEventListener("click", () => { renderStats(); openSheet("stats"); });

/* archive */
let arcPage = 0;
function renderArchive() {
  const per = 100, pages = Math.ceil(PUZ.length / per); arcPage = Math.max(0, Math.min(pages - 1, arcPage));
  const a = arcPage * per + 1, b = Math.min(PUZ.length, a + per - 1);
  $("#pg-label").textContent = "#" + a.toLocaleString() + " – #" + b.toLocaleString();
  const g = $("#archive-grid"); g.innerHTML = ""; const today = dayIndexToday();
  for (let k = a; k <= b; k++) {
    const s = LS.get("mini:p:" + k, null); const el = document.createElement("button"); el.className = "arc";
    if (s && s.s) el.classList.add(s.h ? "blue" : "gold"); else if (s && (s.t > 2 || (s.f && s.f.trim()))) el.classList.add("half");
    if (k === today) el.classList.add("today");
    el.innerHTML = "<span>" + k + "</span>" + (s && s.s ? "<small>" + fmt(s.t) + "</small>" : "");
    el.addEventListener("click", () => { closeSheets(); open(k); });
    g.appendChild(el);
  }
}
$("#pg-prev").addEventListener("click", () => { arcPage--; renderArchive(); });
$("#pg-next").addEventListener("click", () => { arcPage++; renderArchive(); });
$("#jump-go").addEventListener("click", () => { const v = parseInt($("#jump").value, 10); if (v >= 1 && v <= PUZ.length) { closeSheets(); open(v); } else toast("Pick 1 – " + PUZ.length.toLocaleString()); });
$("#jump").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#jump-go").click(); });

/* stats */
function computeStats() {
  const solved = []; let started = 0;
  LS.keys("mini:p:").forEach((k) => { const s = LS.get(k, null); if (!s) return; started++; if (s.s) solved.push(s); });
  const clean = solved.filter((s) => !s.h);
  const times = clean.map((s) => s.t).sort((a, b) => a - b);
  const days = new Set(solved.map((s) => s.d).filter(Boolean));
  const dkey = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  let streak = 0; const cur = new Date(); if (!days.has(dkey(cur))) cur.setDate(cur.getDate() - 1);
  while (days.has(dkey(cur))) { streak++; cur.setDate(cur.getDate() - 1); }
  const sorted = [...days].sort(); let best = 0, run = 0, prev = null;
  sorted.forEach((d) => { const t = new Date(d + "T12:00:00"); if (prev && Math.round((t - prev) / 86400000) === 1) run++; else run = 1; best = Math.max(best, run); prev = t; });
  return { solved: solved.length, clean: clean.length, started, streak, bestStreak: best, best: times[0], avg: times.length ? times.reduce((a, b) => a + b, 0) / times.length : null, times: clean.map((s) => s.t) };
}
function renderStats() {
  const s = computeStats();
  const bucket = [[30, "< 0:30"], [60, "< 1:00"], [120, "< 2:00"], [300, "< 5:00"], [Infinity, "5:00+"]];
  const counts = bucket.map(() => 0); s.times.forEach((t) => { const i = bucket.findIndex(([m]) => t < m); counts[i]++; });
  const max = Math.max(1, ...counts);
  $("#stats-body").innerHTML =
    `<div class="stat-row"><div class="stat"><b>${s.solved}</b><span>Solved</span></div><div class="stat"><b>${s.clean}</b><span>No help</span></div><div class="stat"><b>${s.streak}</b><span>Day streak</span></div></div>` +
    `<div class="stat-row"><div class="stat"><b>${s.best != null ? fmt(s.best) : "–"}</b><span>Best time</span></div><div class="stat"><b>${s.avg != null ? fmt(s.avg) : "–"}</b><span>Average</span></div><div class="stat"><b>${s.bestStreak}</b><span>Best streak</span></div></div>` +
    `<div class="stat-sec">Solve times (no help)</div><div class="bars">` + bucket.map(([, l], i) => `<div class="bar"><span>${l}</span><i style="width:${(counts[i] / max) * 70}%"></i><span>${counts[i]}</span></div>`).join("") + `</div>` +
    `<div class="stat-sec">Progress</div><p style="color:var(--muted);font-size:14px">${s.solved.toLocaleString()} of ${PUZ.length.toLocaleString()} puzzles solved.</p>`;
}

/* settings */
function applySettings() {
  document.body.classList.toggle("dark", !!settings.dark);
  document.querySelector('meta[name="theme-color"]').setAttribute("content", settings.dark ? "#121212" : "#ffffff");
  $("#set-skip").checked = settings.skip; $("#set-timer").checked = settings.timer; $("#set-dark").checked = settings.dark; $("#set-jump").checked = settings.jump;
  if (st) renderTimer();
}
[["#set-skip", "skip"], ["#set-timer", "timer"], ["#set-dark", "dark"], ["#set-jump", "jump"]].forEach(([s, k]) => $(s).addEventListener("change", (e) => { settings[k] = e.target.checked; saveSettings(); applySettings(); }));

/* ---------- boot ---------- */
async function boot() {
  applySettings(); buildKeyboard();
  try {
    const res = await fetch("data/puzzles.json"); const data = await res.json();
    BANK = data.bank; PUZ = data.puzzles; START = data.start || START;
  } catch (e) { $("#puz-meta").textContent = "Couldn’t load puzzles. Open once with internet."; return; }
  $("#drawer-foot").textContent = PUZ.length.toLocaleString() + " puzzles · works offline";
  const params = new URLSearchParams(location.search); const q = parseInt(params.get("p"), 10);
  const last = LS.get("mini:last", null);
  const today = dayIndexToday();
  const seenToday = LS.get("mini:seen", null);
  let start = today;
  if (q) start = q; else if (seenToday === todayKey() && last) start = last;
  LS.set("mini:seen", todayKey());
  open(start);
}
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").then(() => { $("#offline-note").textContent = "Saved for offline play. Your progress is stored on this device."; })
      .catch(() => { $("#offline-note").textContent = "Offline mode isn’t available in this browser."; });
  });
}
boot();
})();
