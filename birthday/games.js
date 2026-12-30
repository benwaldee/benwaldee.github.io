"use strict";
/* The six mini games. Each gets (box, api): api.state is the saved progress, api.save(), api.win(), api.tell(who, text). */
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const btn = (cls, txt, fn) => { const b = el("button", cls, txt); b.type = "button"; b.addEventListener("click", fn); return b; };

const GAMES = {};

/* ---- mini crossword ---- */
const CROSS = { rows: ["##LAP", "#PALE", "VAULT", "AWRY#", "TSA##"],
  a: { 1: "Sunni's favorite place to sit", 4: "Light, like baby pink", 5: "Bank's big safe", 6: "Off course, as plans", 7: "Airport screeners, for short" },
  d: { 1: "The darkest gray cat in this game", 2: "Teammate", 3: "What a purring cat wants you to do", 4: "Stormi's are white", 5: "Big tub" } };
GAMES.cross = { title: "Mini crossword", who: "laura", rule: "Tap a square and type. Tap again to switch direction.",
  start(box, api) {
    const R5 = CROSS.rows, st = api.state.g ? api.state : Object.assign(api.state, { g: Array(25).fill("") }), black = i => R5[i / 5 | 0][i % 5] === "#", sol = i => R5[i / 5 | 0][i % 5];
    const words = [], num = {}; let n = 0;
    for (let i = 0; i < 25; i++) { if (black(i)) continue; const r = i / 5 | 0, c = i % 5, A = (c === 0 || black(i - 1)) && c < 4 && !black(i + 1), D = (r === 0 || black(i - 5)) && r < 4 && !black(i + 5); if (A || D) num[i] = ++n; if (A) { const w = []; for (let j = i; j < r * 5 + 5 && !black(j); j++) w.push(j); words.push({ d: "a", n, w }); } if (D) { const w = []; for (let j = i; j < 25 && !black(j); j += 5) w.push(j); words.push({ d: "d", n, w }); } }
    words.sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : x.n - y.n);
    let cur = 0, at = words[0].w[0], done = false;
    const grid = el("div", "cw"), cells = []; 
    for (let i = 0; i < 25; i++) { const c = el("button", "cwc" + (black(i) ? " blk" : "")); c.type = "button"; if (!black(i)) { if (num[i]) c.append(el("i", "", num[i])); c.append(el("b")); c.setAttribute("aria-label", "Square " + (i + 1)); c.addEventListener("click", () => { if (done) return; const opts = words.map((w, k) => k).filter(k => words[k].w.includes(i)); if (i === at && opts.length > 1) cur = opts.find(k => k !== cur); else if (!opts.includes(cur)) cur = opts.find(k => words[k].d === words[cur].d) ?? opts[0]; at = i; Sound.fx("tap"); draw(); }); } else c.disabled = true; cells.push(c); grid.append(c); }
    const clue = el("div", "clue"), ctext = el("span"); const go = d => { cur = (cur + d + words.length) % words.length; at = words[cur].w.find(i => !st.g[i]) ?? words[cur].w[0]; Sound.fx("tap"); draw(); };
    const prev = btn("arr l", "", () => go(-1)), nx = btn("arr r", "", () => go(1)); prev.setAttribute("aria-label", "Previous clue"); nx.setAttribute("aria-label", "Next clue"); clue.append(prev, ctext, nx);
    const kb = el("div", "kb"); ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM<"].forEach(r => { const row = el("div", "kr"); for (const k of r) { const b = btn("key" + (k === "<" ? " del" : ""), k === "<" ? "Del" : k, () => type(k)); row.append(b); } kb.append(row); });
    function type(k) { if (done) return; const w = words[cur].w, p = w.indexOf(at);
      if (k === "<") { if (st.g[at]) st.g[at] = ""; else if (p > 0) { at = w[p - 1]; st.g[at] = ""; } Sound.fx("tap"); }
      else { st.g[at] = k; Sound.fx("put"); const later = w.slice(p + 1).find(i => !st.g[i]); if (later != null) at = later; else if (w.every(i => st.g[i])) { for (let q = 1; q <= words.length; q++) { const v = words[(cur + q) % words.length], e = v.w.find(i => !st.g[i]); if (e != null) { cur = (cur + q) % words.length; at = e; break; } } } else if (p < w.length - 1) at = w[p + 1]; }
      cells.forEach(c => c.classList.remove("bad")); api.save(); draw(); check(); }
    function check() { const open = [...Array(25).keys()].filter(i => !black(i)); if (open.some(i => !st.g[i])) return; const bad = open.filter(i => st.g[i] !== sol(i)); if (!bad.length) { done = true; cells.forEach((c, i) => setTimeout(() => c.classList.add("won"), i * 25)); api.win(); } else { Sound.fx("no"); api.tell("laura", bad.length === 1 ? "So close. One letter is off." : bad.length + " letters are off. Hint can help."); } }
    function draw() { const w = words[cur]; cells.forEach((c, i) => { if (black(i)) return; c.lastChild.textContent = st.g[i]; c.classList.toggle("in", w.w.includes(i)); c.classList.toggle("at", i === at); }); ctext.textContent = w.n + (w.d === "a" ? " Across: " : " Down: ") + CROSS[w.d][w.n]; }
    api.hint = () => { if (done) return; let i = st.g[at] === sol(at) ? [...Array(25).keys()].find(j => !black(j) && st.g[j] && st.g[j] !== sol(j)) ?? words[cur].w.concat([...Array(25).keys()].filter(j => !black(j))).find(j => st.g[j] !== sol(j)) : at; st.g[i] = sol(i); at = i; if (!words[cur].w.includes(i)) cur = words.findIndex(w => w.w.includes(i)); api.save(); draw(); check(); };
    api.solve = () => { for (let i = 0; i < 25; i++) if (!black(i)) st.g[i] = sol(i); draw(); check(); };
    const key = e => { if (!grid.isConnected) return document.removeEventListener("keydown", key); if (/^[a-z]$/i.test(e.key) && !e.metaKey && !e.ctrlKey) type(e.key.toUpperCase()); else if (e.key === "Backspace") type("<"); }; document.addEventListener("keydown", key);
    box.append(grid, clue, kb); draw();
  } };

/* ---- color pour ---- */
const TINT = ["#f0609a", "#ffd672", "#6fcf9f", "#7fc0f7", "#a884ee", "#f2924a"];
const POUR = [[0, 1, 2, 3], [4, 0, 5, 1], [2, 4, 3, 5], [1, 5, 0, 2], [3, 4, 1, 0], [5, 3, 4, 2], [], []];
const pourTop = t => { let n = 0; const c = t[t.length - 1]; while (n < t.length && t[t.length - 1 - n] === c) n++; return [c, n]; };
const pourOK = (T, a, b) => a !== b && T[a].length && T[b].length < 4 && (!T[b].length || pourTop(T[b])[0] === pourTop(T[a])[0]);
const pourDo = (T, a, b) => { const U = T.map(t => t.slice()), [c, n] = pourTop(U[a]); let k = Math.min(n, 4 - U[b].length); while (k--) { U[a].pop(); U[b].push(c); } return U; };
const pourWon = T => T.every(t => !t.length || (t.length === 4 && t.every(c => c === t[0])));
function pourSolve(T0) { const seen = new Set(); let left = 60000; const go = (T, path) => { if (pourWon(T)) return path; const k = T.map(t => t.join("")).sort().join("|"); if (seen.has(k) || --left < 0) return null; seen.add(k); const mv = []; for (let a = 0; a < T.length; a++) { if (!T[a].length) continue; const [, n] = pourTop(T[a]); if (n === 4) continue; let usedEmpty = false; for (let b = 0; b < T.length; b++) { if (!pourOK(T, a, b)) continue; if (!T[b].length) { if (usedEmpty || n === T[a].length) continue; usedEmpty = true; } mv.push([T[b].length ? (n <= 4 - T[b].length ? 0 : 2) : 1, a, b]); } } mv.sort((x, y) => x[0] - y[0]); for (const [, a, b] of mv) { const r = go(pourDo(T, a, b), path.concat([[a, b]])); if (r) return r; } return null; }; return go(T0, []); }
GAMES.pour = { title: "Unmix the colors", who: "sunni", rule: "Tap a tube, then tap where to pour. Only matching colors stack.",
  start(box, api) {
    const st = api.state.T ? api.state : Object.assign(api.state, { T: POUR.map(t => t.slice()), H: [] }); let sel = -1, done = false, busy = false;
    const rack = el("div", "rack"), tubes = st.T.map((_, i) => { const b = btn("tube", "", () => tap(i)); b.setAttribute("aria-label", "Tube " + (i + 1)); for (let k = 0; k < 4; k++) b.append(el("span", "liq")); rack.append(b); return b; });
    function draw() { st.T.forEach((t, i) => { [...tubes[i].children].forEach((s, k) => { const c = t[k]; s.style.background = c == null ? "transparent" : TINT[c]; s.classList.toggle("top", k === t.length - 1); }); tubes[i].classList.toggle("sel", i === sel); tubes[i].classList.toggle("full", t.length === 4 && t.every(c => c === t[0])); }); undo.disabled = !st.H.length; }
    function pour(a, b) { st.H.push(st.T.map(t => t.slice())); const A = tubes[a].getBoundingClientRect(), B = tubes[b].getBoundingClientRect(), right = B.left >= A.left; busy = true; tubes[a].style.transform = `translate(${B.left - A.left + (right ? -34 : 34)}px,${B.top - A.top - 46}px) rotate(${right ? 58 : -58}deg)`; tubes[a].classList.add("fly");
      setTimeout(() => { st.T = pourDo(st.T, a, b); api.save(); Sound.fx("pour"); sel = -1; draw(); }, 230);
      setTimeout(() => { tubes[a].style.transform = ""; }, 520);
      setTimeout(() => { tubes[a].classList.remove("fly"); busy = false; const t = st.T[b]; if (t.length === 4 && t.every(c => c === t[0])) Sound.fx("good"); if (pourWon(st.T)) { done = true; api.win(); } else if (!st.T.some((_, x) => st.T.some((_, y) => pourOK(st.T, x, y)))) api.tell("laura", "Stuck. Undo a few, no one saw."); }, 740); }
    function tap(i) { if (done || busy) return; if (sel < 0) { if (st.T[i].length) { sel = i; Sound.fx("tap"); } } else if (i === sel) { sel = -1; Sound.fx("tap"); } else if (pourOK(st.T, sel, i)) { return pour(sel, i); } else { Sound.fx("no"); sel = st.T[i].length ? i : -1; } draw(); }
    const undo = btn("small", "Undo", () => { if (busy || done || !st.H.length) return; st.T = st.H.pop(); sel = -1; api.save(); Sound.fx("tap"); draw(); }), again = btn("small", "Start over", () => { if (busy || done) return; st.T = POUR.map(t => t.slice()); st.H = []; sel = -1; api.save(); Sound.fx("tap"); draw(); });
    api.hint = () => { if (done || busy) return; const p = pourSolve(st.T); if (p && p.length) { sel = p[0][0]; draw(); pour(...p[0]); } else api.tell("stormi", "No way out from here. Tap Undo a few times and ask again."); };
    api.solve = () => { st.T = POUR.map((_, i) => i < 6 ? [i, i, i, i] : []); draw(); done = true; api.win(); };
    const row = el("div", "row"); row.append(undo, again); box.append(rack, row); draw();
  } };

/* ---- cat pairs ---- */
GAMES.pairs = { title: "Get the bow back", who: "stormi", rule: "Flip two cards at a time and find all 8 pairs.",
  start(box, api) {
    const kinds = ["sunni", "stormi", "laura", "bow", "yarn", "fish", "cake", "heart"], st = api.state;
    if (!st.o) { st.o = kinds.concat(kinds); for (let i = 15; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[st.o[i], st.o[j]] = [st.o[j], st.o[i]]; } st.f = []; api.save(); }
    let up = [], done = false; const grid = el("div", "pairs"), cards = st.o.map((k, i) => { const b = btn("card", "", () => flip(i)); const f = el("span", "face"); f.append(pic(IC[k], 2)); const bk = el("span", "back"); bk.append(pic(IC.paw, 2)); b.append(bk, f); grid.append(b); return b; });
    const draw = () => cards.forEach((c, i) => { const u = up.includes(i), m = st.f.includes(i); c.classList.toggle("up", u || m); c.classList.toggle("got", m); c.setAttribute("aria-label", u || m ? st.o[i] : "Card " + (i + 1)); });
    function flip(i) { if (done || st.f.includes(i) || up.includes(i)) return; if (up.length === 2) up = []; up.push(i); Sound.fx("tap");
      if (up.length === 2) { const [a, b] = up; if (st.o[a] === st.o[b]) { st.f.push(a, b); up = []; api.save(); Sound.fx("good"); if (CATS[st.o[a]]) Sound.fx("meow", st.o[a]); if (st.f.length === 16) { done = true; setTimeout(api.win, 350); } } else setTimeout(() => { if (up[0] === a && up[1] === b) { up = []; draw(); } }, 950); } draw(); }
    api.hint = () => { if (done) return; const a = up.length === 1 ? up[0] : st.o.findIndex((_, i) => !st.f.includes(i)), b = st.o.findIndex((k, i) => i !== a && k === st.o[a]); if (up.length !== 1) { up = []; flip(a); } setTimeout(() => flip(b), 300); };
    api.solve = () => { st.f = [...Array(16).keys()]; draw(); done = true; api.win(); };
    box.append(grid); draw();
  } };

/* ---- 6x6 sudoku ---- */
const SUDO = { p: "200361016250020010060040500000002030", s: "254361316254425613163542531426642135" };
GAMES.sudoku = { title: "Mini sudoku", who: "sunni", rule: "Fill in 1 to 6. No repeats in any row, column or box.",
  start(box, api) {
    const st = api.state.g ? api.state : Object.assign(api.state, { g: [...SUDO.p].map(Number) }), fixed = i => SUDO.p[i] !== "0"; let at = [...SUDO.p].findIndex(c => c === "0"), done = false;
    const boxOf = i => ((i / 6 | 0) / 2 | 0) * 2 + ((i % 6) / 3 | 0), peers = (a, b) => a !== b && ((a / 6 | 0) === (b / 6 | 0) || a % 6 === b % 6 || boxOf(a) === boxOf(b));
    const grid = el("div", "sud"), cells = st.g.map((_, i) => { const c = btn("sc", "", () => { if (done) return; at = i; Sound.fx("tap"); draw(); }); if ((boxOf(i) + (boxOf(i) / 2 | 0)) % 2) c.classList.add("alt"); if (fixed(i)) c.classList.add("fix"); if (i % 6 === 2) c.classList.add("br"); if ((i / 6 | 0) % 2 === 1 && i < 30) c.classList.add("bb"); c.setAttribute("aria-label", "Row " + ((i / 6 | 0) + 1) + " column " + (i % 6 + 1)); grid.append(c); return c; });
    function put(v) { if (done || fixed(at)) return Sound.fx("no"); st.g[at] = v; Sound.fx(v ? "put" : "tap"); api.save(); draw(); if (st.g.every(x => x)) { if (st.g.join("") === SUDO.s) { done = true; cells.forEach((c, i) => setTimeout(() => c.classList.add("won"), i * 18)); api.win(); } else { Sound.fx("no"); api.tell("laura", "Something repeats. Look for the red ones."); } } }
    const pad = el("div", "pad"); for (let v = 1; v <= 6; v++) pad.append(btn("num", v, () => put(v))); pad.append(btn("num del", "Del", () => put(0)));
    function draw() { cells.forEach((c, i) => { const v = st.g[i]; c.textContent = v || ""; c.classList.toggle("at", i === at); c.classList.toggle("near", i !== at && peers(i, at)); c.classList.toggle("same", !!v && i !== at && v === st.g[at]); c.classList.toggle("bad", !!v && st.g.some((w, j) => w === v && peers(i, j))); }); [...pad.children].slice(0, 6).forEach((b, k) => b.classList.toggle("used", st.g.filter(x => x === k + 1).length >= 6)); }
    api.hint = () => { if (done) return; const w = i => st.g[i] !== +SUDO.s[i]; let i = w(at) ? at : st.g.findIndex((v, j) => v && w(j)); if (i < 0) i = st.g.findIndex((_, j) => w(j)); at = i; put(+SUDO.s[i]); };
    api.solve = () => { st.g = [...SUDO.s].map(Number); at = [...SUDO.p].findIndex(c => c === "0"); put(+SUDO.s[at]); };
    const key = e => { if (!grid.isConnected) return document.removeEventListener("keydown", key); if (/^[1-6]$/.test(e.key)) put(+e.key); else if (e.key === "Backspace") put(0); }; document.addEventListener("keydown", key);
    box.append(grid, pad); draw();
  } };

/* ---- nonogram ---- */
const NONO = [".X......X.", "XXX....XXX", "XXXXXXXXXX", "XXXXXXXXXX", "XX..XX..XX", "XX..XX..XX", "XXXXXXXXXX", "XXXX..XXXX", ".XXXXXXXX.", "..XXXXXX.."];
/* what it turns into: g = Laura gray, d = dark, y = eye, n = nose, k = cheek */
const NPIC = ["pgppppppgp", "gigppppgig", "gggggggggg", "gggggggggg", "ggyeggyegg", "ggyeggyegg", "gkggggggkg", "gggglnlggg".replace("lnl", "nng"), "pggddddggp", "ppggggggpp"], NCOL = { p: "#ffe3ee", g: "#646173", i: "#a9788f", y: "#ffd672", e: "#221d2e", n: "#f07f9c", k: "#b5708f", d: "#4a4759" };
const runs = a => { const r = []; let n = 0; for (const v of a) { if (v) n++; else if (n) { r.push(n); n = 0; } } if (n) r.push(n); return r.length ? r : [0]; };
GAMES.nono = { title: "Hidden picture", who: "laura", rule: "Numbers are how many in a row to fill. Drag to fill faster.",
  start(box, api) {
    const S = NONO.length, sol = NONO.join("").split("").map(c => c === "X" ? 1 : 0), st = api.state.g ? api.state : Object.assign(api.state, { g: Array(S * S).fill(0) }); let mode = 1, done = false, paint = null, lock = null, first = 0, prev = 0;
    const row = (g, r) => g.slice(r * S, r * S + S), col = (g, c) => [...Array(S).keys()].map(r => g[r * S + c]), one = a => a.map(v => v === 1);
    const wrap = el("div", "nono"), cc = [], rc = [], cells = []; wrap.append(el("div", "nx"));
    for (let c = 0; c < S; c++) { const d = el("div", "nt"); runs(col(sol, c)).forEach(n => d.append(el("span", "", n))); cc.push(d); wrap.append(d); }
    for (let r = 0; r < S; r++) { const d = el("div", "nl"); runs(row(sol, r)).forEach(n => d.append(el("span", "", n))); rc.push(d); wrap.append(d); for (let c = 0; c < S; c++) { const i = r * S + c, b = el("div", "nc" + (c === 4 ? " br" : "") + (r === 4 ? " bb" : "")); b.dataset.i = i; cells.push(b); wrap.append(b); } }
    const hit = e => { const t = document.elementFromPoint(e.clientX, e.clientY); return t && t.dataset && t.dataset.i != null && wrap.contains(t) ? +t.dataset.i : -1; };
    const set = i => { if (st.g[i] === paint) return; if (paint && st.g[i] && i !== first) return; st.g[i] = paint; Sound.fx(paint === 1 ? "put" : "tap"); draw(); };
    wrap.addEventListener("pointerdown", e => { if (done) return; const i = hit(e); if (i < 0) return; e.preventDefault(); first = prev = i; lock = null; paint = st.g[i] === mode ? 0 : mode; set(i); });
    const drag = e => { if (paint === null || done) return; let i = hit(e); if (i < 0 || i === first && lock === null) return; if (lock === null) lock = (i / S | 0) === (first / S | 0) ? "r" : "c"; i = lock === "r" ? (first / S | 0) * S + i % S : (i / S | 0) * S + first % S; const step = lock === "r" ? 1 : S; for (let k = prev; ; k += i > prev ? step : -step) { if (paint !== 0 || st.g[k] === mode) set(k); if (k === i) break; } prev = i; }; wrap.addEventListener("pointermove", drag); // fast swipes fill every square on the way
    const end = () => { if (paint === null) return; paint = null; api.save(); check(); }; wrap.addEventListener("pointerup", e => { drag(e); end(); }); wrap.addEventListener("pointercancel", end); wrap.addEventListener("pointerleave", end);
    function check() { if (done || !sol.every((v, i) => (st.g[i] === 1) === !!v)) return; done = true; wrap.classList.add("won"); cells.forEach((c, i) => setTimeout(() => { c.style.background = NCOL[NPIC[i / S | 0][i % S]]; }, (i % S + (i / S | 0)) * 45)); setTimeout(api.win, 700); }
    function draw() { cells.forEach((c, i) => { c.classList.toggle("on", st.g[i] === 1); c.classList.toggle("x", st.g[i] === 2); }); for (let k = 0; k < S; k++) { cc[k].classList.toggle("ok", runs(one(col(st.g, k))).join() === runs(col(sol, k)).join()); rc[k].classList.toggle("ok", runs(one(row(st.g, k))).join() === runs(row(sol, k)).join()); } }
    const fill = btn("small on", "Fill", () => pick(1)), mark = btn("small", "Mark X", () => pick(2)), pick = m => { mode = m; Sound.fx("tap"); fill.classList.toggle("on", m === 1); mark.classList.toggle("on", m === 2); };
    const clear = btn("small", "Clear", () => { if (done) return; st.g.fill(0); api.save(); draw(); Sound.fx("tap"); });
    api.hint = () => { if (done) return; const wrong = st.g.findIndex((v, i) => v === 1 && !sol[i] || v === 2 && sol[i]); if (wrong >= 0) { st.g[wrong] = sol[wrong] ? 1 : 2; api.tell("laura", "That square was wrong. Fixed it."); } else { let best = -1, bn = 99; for (let r = 0; r < S; r++) { const miss = row(sol, r).filter((v, c) => v && st.g[r * S + c] !== 1).length; if (miss && miss < bn) { bn = miss; best = r; } } if (best >= 0) for (let c = 0; c < S; c++) st.g[best * S + c] = sol[best * S + c] ? 1 : 2; } Sound.fx("good"); api.save(); draw(); check(); };
    api.solve = () => { st.g = sol.slice(); draw(); check(); };
    const bar = el("div", "row"); bar.append(fill, mark, clear); box.append(wrap, bar); draw(); check();
  } };

/* ---- candles ---- */
GAMES.candles = { title: "Light the cake", who: "laura", rule: "Each tap flips a candle and the ones beside it. Light all 9.",
  start(box, api) {
    const nb = i => [i, i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i - 3, i + 3].filter(j => j >= 0 && j < 9), flipAll = (g, i) => { g = g.slice(); nb(i).forEach(j => g[j] ^= 1); return g; };
    const START = [0, 5, 7].reduce(flipAll, Array(9).fill(1)), st = api.state.g ? api.state : Object.assign(api.state, { g: START.slice() }); let phase = st.g.every(v => v) ? 1 : 0;
    const top = el("div", "caketop"), cs = st.g.map((_, i) => { const b = btn("cand", "", () => tap(i)); b.append(pic(IC.off, 3, "off"), pic(IC.lit1, 3, "lit a"), pic(IC.lit2, 3, "lit b")); top.append(b); return b; });
    const wish = btn("big", "Make a wish, then blow", () => { if (phase !== 1) return; phase = 2; Sound.fx("blow"); cs.forEach((c, i) => setTimeout(() => c.classList.remove("on"), 120 + i * 60)); setTimeout(api.win, 900); }); wish.style.visibility = "hidden";
    const solve = () => { let best = null; for (let m = 0; m < 512; m++) { let g = st.g; const p = []; for (let i = 0; i < 9; i++) if (m >> i & 1) { g = flipAll(g, i); p.push(i); } if (g.every(v => v) && (!best || p.length < best.length)) best = p; } return best; };
    function draw() { cs.forEach((c, i) => { c.classList.toggle("on", !!st.g[i]); c.classList.remove("glow"); c.setAttribute("aria-label", "Candle " + (i + 1) + (st.g[i] ? ", lit" : ", out")); }); if (phase === 1) wish.style.visibility = ""; }
    function tap(i) { if (phase) return; st.g = flipAll(st.g, i); api.save(); Sound.fx("flame"); if (st.g.every(v => v)) { phase = 1; Sound.fx("good"); api.tell("stormi", "They're all lit! Wish time."); } draw(); }
    api.hint = () => { if (phase) return; const p = solve(); draw(); cs[p[0]].classList.add("glow"); api.tell("laura", "Tap the one that's glowing."); };
    api.solve = () => { st.g.fill(1); phase = 1; draw(); wish.click(); };
    box.append(top, wish); draw();
  } };
