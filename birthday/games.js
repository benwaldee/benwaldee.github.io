"use strict";
/* The six mini games. Each gets (box, api): api.state is the saved progress, api.save(), api.win(), api.tell(who, text). */
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const btn = (cls, txt, fn) => { const b = el("button", cls, txt); b.type = "button"; b.addEventListener("click", fn); return b; };

/* Squares with fractional sizes make grid lines drift apart, so every board gets a whole-pixel square (a multiple of `step`). */
function snap(grid, step = 1) { grid.style.removeProperty("--c"); const p = el("i"); p.style.cssText = "position:absolute;visibility:hidden;width:var(--c)"; grid.append(p); const w = p.getBoundingClientRect().width; p.remove(); if (w) grid.style.setProperty("--c", Math.max(step, Math.floor((w + .01) / step) * step) + "px"); grid.style.translate = ""; const q = grid.getBoundingClientRect().left; grid.style.translate = -(q - Math.floor(q)) + "px 0"; }
const GAMES = {};

/* ---- mini crossword ---- */
const CROSS = { rows: ["##VIOLIN#", "#####A###", "#####PCS#", "#ABBY#H#B", "##R###E#U", "MAE#T#E#N", "E#WHEATON", "O###A#A#Y", "WISH##H##"],
  clue: { VIOLIN: "Instrument you most want to play", PCS: "Your high school, for short", ABBY: "The villain of \"Dance Moms\"", MAE: "Your middle name", WHEATON: "Where you and Ben met", WISH: "Make one before you blow out the candles",
    LAP: "Sunni's favorite spot: your ___", CHEETAH: "Sunni's old name", BREW: "Your favorite coffee: cold ___", BUNNY: "The book you just finished", TEA: "Hot drink you do not like", MEOW: "\"Good morning,\" in cat" } };
GAMES.cross = { title: "Mini crossword", who: "stormi", rule: "Tap a square and type. Tap again to switch direction.",
  start(box, api) {
    const R5 = CROSS.rows, N = 9, NN = 81, all = [...Array(NN).keys()], st = api.state.g ? api.state : Object.assign(api.state, { g: Array(81).fill("") }), black = i => R5[i / N | 0][i % N] === "#", sol = i => R5[i / N | 0][i % N];
    const words = [], num = {}; let n = 0;
    for (let i = 0; i < NN; i++) { if (black(i)) continue; const r = i / N | 0, c = i % N, A = (c === 0 || black(i - 1)) && c < N - 1 && !black(i + 1), D = (r === 0 || black(i - N)) && r < N - 1 && !black(i + N); if (A || D) num[i] = ++n; if (A) { const w = []; for (let j = i; j < r * N + N && !black(j); j++) w.push(j); words.push({ d: "a", n, w }); } if (D) { const w = []; for (let j = i; j < NN && !black(j); j += N) w.push(j); words.push({ d: "d", n, w }); } }
    words.sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : x.n - y.n);
    let cur = 0, at = words[0].w[0], done = false;
    const grid = el("div", "cw"), cells = []; 
    for (let i = 0; i < NN; i++) { const c = el("button", "cwc" + (black(i) ? " blk" : "")); c.type = "button"; if (!black(i)) { if (num[i]) c.append(el("i", "", num[i])); c.append(el("b")); c.setAttribute("aria-label", "Square " + (i + 1)); c.addEventListener("click", () => { if (done) return; const opts = words.map((w, k) => k).filter(k => words[k].w.includes(i)); if (i === at && opts.length > 1) cur = opts.find(k => k !== cur); else if (!opts.includes(cur)) cur = opts.find(k => words[k].d === words[cur].d) ?? opts[0]; at = i; Sound.fx("tap"); draw(); }); } else c.disabled = true; cells.push(c); grid.append(c); }
    const clue = el("div", "clue"), ctext = el("span"); const go = d => { cur = (cur + d + words.length) % words.length; at = words[cur].w.find(i => !st.g[i]) ?? words[cur].w[0]; Sound.fx("tap"); draw(); };
    const prev = btn("arr l", "", () => go(-1)), nx = btn("arr r", "", () => go(1)); prev.setAttribute("aria-label", "Previous clue"); nx.setAttribute("aria-label", "Next clue"); clue.append(prev, ctext, nx);
    const kb = el("div", "kb"); ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM<"].forEach(r => { const row = el("div", "kr"); for (const k of r) { const b = btn("key" + (k === "<" ? " del" : ""), k === "<" ? "Del" : k, () => type(k)); row.append(b); } kb.append(row); });
    function type(k) { if (done) return; const w = words[cur].w, p = w.indexOf(at);
      if (k === "<") { if (st.g[at]) st.g[at] = ""; else if (p > 0) { at = w[p - 1]; st.g[at] = ""; } Sound.fx("tap"); }
      else { st.g[at] = k; Sound.fx("put"); const later = w.slice(p + 1).find(i => !st.g[i]); if (later != null) at = later; else if (w.every(i => st.g[i])) { for (let q = 1; q <= words.length; q++) { const v = words[(cur + q) % words.length], e = v.w.find(i => !st.g[i]); if (e != null) { cur = (cur + q) % words.length; at = e; break; } } } else if (p < w.length - 1) at = w[p + 1]; }
      cells.forEach(c => c.classList.remove("bad")); api.save(); draw(); check(); }
    function check() { const open = all.filter(i => !black(i)); if (open.some(i => !st.g[i])) return; const bad = open.filter(i => st.g[i] !== sol(i)); if (!bad.length) { done = true; cells.forEach((c, i) => setTimeout(() => c.classList.add("won"), i * 8)); api.win(); } else { Sound.fx("no"); api.tell("stormi", bad.length === 1 ? "So close. One letter is off." : bad.length + " letters are off. Hint can help."); } }
    function draw() { const w = words[cur]; cells.forEach((c, i) => { if (black(i)) return; c.lastChild.textContent = st.g[i]; c.classList.toggle("in", w.w.includes(i)); c.classList.toggle("at", i === at); }); ctext.textContent = w.n + (w.d === "a" ? " Across: " : " Down: ") + CROSS.clue[w.w.map(sol).join("")]; }
    api.hint = () => { if (done) return; let i = st.g[at] === sol(at) ? all.find(j => !black(j) && st.g[j] && st.g[j] !== sol(j)) ?? words[cur].w.concat(all.filter(j => !black(j))).find(j => st.g[j] !== sol(j)) : at; st.g[i] = sol(i); at = i; if (!words[cur].w.includes(i)) cur = words.findIndex(w => w.w.includes(i)); api.save(); draw(); check(); };
    api.solve = () => { for (let i = 0; i < NN; i++) if (!black(i)) st.g[i] = sol(i); draw(); check(); };
    const key = e => { if (!grid.isConnected) return document.removeEventListener("keydown", key); if (/^[a-z]$/i.test(e.key) && !e.metaKey && !e.ctrlKey) type(e.key.toUpperCase()); else if (e.key === "Backspace") type("<"); }; document.addEventListener("keydown", key);
    box.append(grid, clue, kb); api.fit = () => snap(grid); draw();
  } };

/* ---- color pour ---- */
const TINT = ["#f0609a", "#ffd672", "#6fcf9f", "#7fc0f7", "#a884ee", "#f2924a"];
const POUR = [[0, 1, 2, 3], [4, 0, 5, 1], [2, 4, 3, 5], [1, 5, 0, 2], [3, 4, 1, 0], [5, 3, 4, 2], [], []];
const pourTop = t => { let n = 0; const c = t[t.length - 1]; while (n < t.length && t[t.length - 1 - n] === c) n++; return [c, n]; };
const pourOK = (T, a, b) => a !== b && T[a].length && T[b].length < 4 && (!T[b].length || pourTop(T[b])[0] === pourTop(T[a])[0]);
const pourDo = (T, a, b) => { const U = T.map(t => t.slice()), [c, n] = pourTop(U[a]); let k = Math.min(n, 4 - U[b].length); while (k--) { U[a].pop(); U[b].push(c); } return U; };
const pourWon = T => T.every(t => !t.length || (t.length === 4 && t.every(c => c === t[0])));
function pourSolve(T0) { const seen = new Set(); let left = 60000; const go = (T, path) => { if (pourWon(T)) return path; const k = T.map(t => t.join("")).sort().join("|"); if (seen.has(k) || --left < 0) return null; seen.add(k); const mv = []; for (let a = 0; a < T.length; a++) { if (!T[a].length) continue; const [, n] = pourTop(T[a]); if (n === 4) continue; let usedEmpty = false; for (let b = 0; b < T.length; b++) { if (!pourOK(T, a, b)) continue; if (!T[b].length) { if (usedEmpty || n === T[a].length) continue; usedEmpty = true; } mv.push([T[b].length ? (n <= 4 - T[b].length ? 0 : 2) : 1, a, b]); } } mv.sort((x, y) => x[0] - y[0]); for (const [, a, b] of mv) { const r = go(pourDo(T, a, b), path.concat([[a, b]])); if (r) return r; } return null; }; return go(T0, []); }
/* Tubes are drawn pixel by pixel. In a tilted tube the lowest pixels fill first, so the liquid always stays level like the real thing. */
const pourGame = (title, who, POUR) => ({ title, who, rule: "Tap a tube, then tap where to pour. Only matching colors stack.",
  start(box, api) {
    const st = api.state.T ? api.state : Object.assign(api.state, { T: POUR.map(t => t.slice()), H: [] }); let sel = -1, done = false, act = null, back = null, sparks = [], lift = Array(8).fill(0);
    const rack = el("div", "rack"), tubes = st.T.map((_, i) => { const b = btn("tube", "", () => tap(i)); rack.append(b); return b; });
    const Q = 2, UP = 130, cv = el("canvas", "tubes px"), x = cv.getContext("2d"); rack.append(cv);
    let TW = 20, TH = 58, cap = [], inner = [];
    const inside = (u, v) => u >= -TW / 2 && u < TW / 2 && v >= 0 && v < TH && !(v < 1 && Math.abs(u + .5) > TW / 2 - 4) && !(v < 2 && Math.abs(u + .5) > TW / 2 - 2) && !(v < 4 && Math.abs(u + .5) > TW / 2 - 1);
    function measure() { cv.width = Math.ceil(rack.clientWidth / Q); cv.height = Math.ceil((rack.clientHeight + UP) / Q); cv.style.width = cv.width * Q + "px"; cv.style.height = cv.height * Q + "px"; cv.style.top = -UP + "px"; TH = Math.round(tubes[0].offsetHeight / Q) - 3; TW = 20;
      inner = []; for (let v = 0; v < TH; v++) for (let u = -TW / 2; u < TW / 2; u++) if (inside(u + .5, v + .5)) inner.push([u + .5, v + .5]);
      cap = []; for (let d = 0; d <= 110; d++) { const a = d * Math.PI / 180, lip = TH * Math.cos(a) - TW / 2 * Math.sin(a); let n = 0; for (const [u, v] of inner) if (v * Math.cos(a) - u * Math.sin(a) <= lip) n++; cap.push(n / inner.length); } }
    const FILL = .225, angleFor = vol => { let d = 0; while (d < 109 && cap[d + 1] >= vol * FILL - .002) d++; return vol <= .01 ? 100 : d; };
    const home = i => [Math.round((tubes[i].offsetLeft + tubes[i].offsetWidth / 2) / Q), Math.round((tubes[i].offsetTop + UP) / Q) + TH - Math.round(lift[i])];
    const layers = t => { const r = []; for (const c of t) r.length && r[r.length - 1][0] === c ? r[r.length - 1][1]++ : r.push([c, 1]); return r; };
    /* px,py = bottom centre when upright; deg = lean, dir = 1 leans right */
    function drawTube(bx, by, deg, dir, lay, wob) {
      const a = deg * Math.PI / 180, co = Math.cos(a), si = Math.sin(a), pts = [], r = TH + TW; let total = 0; for (const l of lay) total += l[1];
      const x0 = Math.floor(bx - r), x1 = Math.ceil(bx + r), y0 = Math.floor(by - r), y1 = Math.ceil(by + TW);
      const loc = (X, Y) => { const dx = (X + .5 - bx) * dir, dy = by - Y - .5; return [dx * co - dy * si, dx * si + dy * co]; };
      const isIn = (X, Y) => inside(...loc(X, Y));
      const hold = []; for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) { const [u, v] = loc(X, Y); if (inside(u, v)) hold.push([X, Y, u, v]); else if (v < TH && (isIn(X - 1, Y) || isIn(X + 1, Y) || isIn(X, Y - 1) || isIn(X, Y + 1))) pts.push([X, Y]); }
      x.fillStyle = "rgba(255,255,255,.62)"; for (const [X, Y] of hold) x.fillRect(X, Y, 1, 1);
      const order = hold.map(p => [p, -p[1] + (wob ? Math.sin(p[0] * .7 + tick * .8) * wob : 0)]).sort((p, q) => p[1] - q[1]); let k = 0, vol = 0;
      for (const [c, n] of lay) { vol += n; const end = Math.round(vol * FILL * order.length); x.fillStyle = TINT[c]; for (; k < order.length && (k < end || k && order[k][1] - order[k - 1][1] < .01); k++) x.fillRect(order[k][0][0], order[k][0][1], 1, 1); }
      x.fillStyle = "rgba(255,255,255,.4)"; for (const [X, Y, u, v] of hold) if (u * dir > -TW / 2 + 2 && u * dir < -TW / 2 + 5 && v > 5 && v < TH - 5) x.fillRect(X, Y, 1, 1);
      x.fillStyle = C.ink; for (const [X, Y] of pts) x.fillRect(X, Y, 1, 1);
      for (let u = -TW / 2 - 2; u <= TW / 2 + 1; u += .5) { if (Math.abs(u + .5) < TW / 2 - .5) continue; for (let v = TH - 1; v <= TH + .5; v += .5) x.fillRect(Math.floor(bx + dir * ((u + .5) * co + v * si)), Math.floor(by - (v * co - (u + .5) * si)), 1, 1); }
    }
    const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, mix = (p, q, t) => p + (q - p) * t;
    function frame(now) {
      if (!cv.isConnected) return; requestAnimationFrame(frame); if (Math.ceil(rack.clientWidth / Q) !== cv.width || Math.round(tubes[0].offsetHeight / Q) - 3 !== TH) measure();
      x.clearRect(0, 0, cv.width, cv.height); st.T.forEach((_, i) => { lift[i] += ((i === sel && !act ? 7 : 0) - lift[i]) * .35; });
      let fillB = 0, wob = 0, S = null;
      if (act) { const { a, b, n, c, t0 } = act, V0 = st.T[a].length, t = now - t0, MOVE = 260, POURT = 190 + 210 * n, [ax, ay] = home(a), [tx, ty] = home(b), dir = act.dir;
        const pose = (deg, k) => { const r = deg * Math.PI / 180, lx = TW / 2 * Math.cos(r) + TH * Math.sin(r), ly = TH * Math.cos(r) - TW / 2 * Math.sin(r); return [mix(ax, tx - dir * (lx + 1), k), mix(ay, ty - TH - 6 + ly, k)]; }; // lip sits just above the other tube
        let deg, k, left = V0; if (t < MOVE) { k = ease(Math.max(0, t / MOVE)); deg = angleFor(V0) * k; } else { const p = Math.min(1, (t - MOVE) / POURT); k = 1; left = V0 - n * p; fillB = Math.max(0, Math.min(n, n * (p - .08) / .92)); deg = angleFor(left); wob = p < 1 ? 1 : 0; S = p < 1 ? [tx - dir, ty] : null; if (!act.snd) { act.snd = 1; Sound.fx("pour", n); } }
        const [px, py] = pose(deg, k), lay = layers(st.T[a]); if (left < V0) lay[lay.length - 1][1] -= V0 - left; act.view = [px, py, deg, dir, lay];
        if (t >= MOVE + POURT) { st.T = pourDo(st.T, a, b); api.save(); back = { i: a, t0: now, px, py, deg, dir }; act = null; fillB = 0; S = null; act = null; settle(b); } }
      st.T.forEach((t, i) => { if (act && i === act.a || back && i === back.i) return; const [hx, hy] = home(i), lay = layers(t), tgt = act && i === act.b; if (tgt && fillB > 0) { if (lay.length) lay[lay.length - 1][1] += fillB; else lay.push([act.c, fillB]); }
        if (tgt && S) { const lvl = Math.round((t.length + fillB) * FILL * TH), top = hy - TH - 6, sy = hy - lvl; drawTube(hx, hy, 0, 1, lay, wob); x.fillStyle = TINT[act.c]; for (let y = top; y < sy + 1; y++) x.fillRect(S[0] - 1, y, y < top + 6 ? 4 : 3, 1); x.fillStyle = "rgba(255,255,255,.45)"; for (let y = top; y < sy; y++) if ((y - tick * 3 % 14 + 28) % 14 < 4) x.fillRect(S[0], y, 1, 1); if (tick % 3 === 0) sparks.push({ x: S[0], y: sy - 1, vx: (Math.random() - .5) * 1.4, vy: -.9 - Math.random() * .7, c: TINT[act.c], l: 9 }); }
        else drawTube(hx, hy, 0, 1, lay, 0); });
      if (back) { const t = (now - back.t0) / 260, k = ease(Math.min(1, t)), [hx, hy] = home(back.i); drawTube(mix(back.px, hx, k), mix(back.py, hy, k), back.deg * (1 - k), back.dir, layers(st.T[back.i]), 0); if (t >= 1) back = null; }
      if (act && act.view) drawTube(...act.view, 0);
      sparks = sparks.filter(p => --p.l > 0); for (const p of sparks) { p.x += p.vx; p.y += p.vy; p.vy += .16; x.fillStyle = p.c; x.fillRect(Math.round(p.x), Math.round(p.y), p.s || 1, p.s || 1); }
      rack.dataset.busy = act || back ? "1" : "";
    }
    function settle(b) { const t = st.T[b]; if (t.length === 4 && t.every(c => c === t[0])) { Sound.fx("good"); const [hx, hy] = home(b); for (let i = 0; i < 16; i++) sparks.push({ x: hx, y: hy - TH, vx: (Math.random() - .5) * 3, vy: -1 - Math.random() * 1.6, c: [C.butter, C.white, C.hot][i % 3], l: 26, s: 2 }); }
      label(); if (pourWon(st.T)) { done = true; setTimeout(api.win, 350); } else if (!st.T.some((_, p) => st.T.some((_, q) => pourOK(st.T, p, q)))) api.tell("stormi", "Stuck. Undo a few, no one saw."); }
    const NAMES = ["pink", "yellow", "green", "blue", "purple", "orange"], label = () => { tubes.forEach((b, i) => b.setAttribute("aria-label", "Tube " + (i + 1) + ": " + (st.T[i].map(c => NAMES[c]).reverse().join(", ") || "empty") + (i === sel ? ", selected" : ""))); undo.disabled = !st.H.length; };
    function pour(a, b) { back = null; const [c, n] = pourTop(st.T[a]); st.H.push(st.T.map(t => t.slice())); const A = home(a)[0], B = home(b)[0]; act = { a, b, c, n: Math.min(n, 4 - st.T[b].length), t0: performance.now(), dir: B > A || B === A && B > cv.width / 2 ? 1 : -1 }; sel = -1; rack.dataset.busy = "1"; label(); }
    function tap(i) { if (done || act) return; if (sel < 0) { if (st.T[i].length) { sel = i; Sound.fx("tap"); } } else if (i === sel) { sel = -1; Sound.fx("tap"); } else if (pourOK(st.T, sel, i)) return pour(sel, i); else { Sound.fx("no"); sel = st.T[i].length ? i : -1; } label(); }
    const undo = btn("small", "Undo", () => { if (act || done || !st.H.length) return; st.T = st.H.pop(); sel = -1; api.save(); Sound.fx("tap"); label(); }), again = btn("small", "Start over", () => { if (act || done) return; st.T = POUR.map(t => t.slice()); st.H = []; sel = -1; api.save(); Sound.fx("tap"); label(); });
    api.hint = () => { if (done || act) return; const p = pourSolve(st.T); if (p && p.length) pour(...p[0]); else api.tell("laura", "No way out from here. Tap Undo a few times and ask again."); };
    api.solve = () => { st.T = POUR.map((_, i) => i < 6 ? [i, i, i, i] : []); done = true; api.win(); };
    const row = el("div", "row"); row.append(undo, again); box.append(rack, row); label(); measure(); requestAnimationFrame(frame);
  } });
GAMES.pour = pourGame("Unmix the colors", "sunni", POUR);

/* ---- cat pairs ---- */
GAMES.pairs = { title: "Get the bow back", who: "laura", rule: "Flip two cards at a time and find all 8 pairs.",
  start(box, api) {
    const kinds = ["sunni", "laura", "stormi", "bow", "yarn", "fish", "cake", "heart"], st = api.state;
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
    function put(v) { if (done || fixed(at)) return Sound.fx("no"); st.g[at] = v; Sound.fx(v ? "put" : "tap"); api.save(); draw(); if (st.g.every(x => x)) { if (st.g.join("") === SUDO.s) { done = true; cells.forEach((c, i) => setTimeout(() => c.classList.add("won"), i * 18)); api.win(); } else { Sound.fx("no"); api.tell("stormi", "Something repeats. Look for the red ones."); } } }
    const pad = el("div", "pad"); for (let v = 1; v <= 6; v++) pad.append(btn("num", v, () => put(v))); pad.append(btn("num del", "Del", () => put(0)));
    function draw() { cells.forEach((c, i) => { const v = st.g[i]; c.textContent = v || ""; c.classList.toggle("at", i === at); c.classList.toggle("near", i !== at && peers(i, at)); c.classList.toggle("same", !!v && i !== at && v === st.g[at]); c.classList.toggle("bad", !!v && st.g.some((w, j) => w === v && peers(i, j))); }); [...pad.children].slice(0, 6).forEach((b, k) => b.classList.toggle("used", st.g.filter(x => x === k + 1).length >= 6)); }
    api.hint = () => { if (done) return; const w = i => st.g[i] !== +SUDO.s[i]; let i = w(at) ? at : st.g.findIndex((v, j) => v && w(j)); if (i < 0) i = st.g.findIndex((_, j) => w(j)); at = i; put(+SUDO.s[i]); };
    api.solve = () => { st.g = [...SUDO.s].map(Number); at = [...SUDO.p].findIndex(c => c === "0"); put(+SUDO.s[at]); };
    const key = e => { if (!grid.isConnected) return document.removeEventListener("keydown", key); if (/^[1-6]$/.test(e.key)) put(+e.key); else if (e.key === "Backspace") put(0); }; document.addEventListener("keydown", key);
    box.append(grid, pad); api.fit = () => snap(grid); draw();
  } };

/* ---- nonogram ---- */
const NONO = [".X......X.", "XXX....XXX", "XXXXXXXXXX", "XXXXXXXXXX", "XX..XX..XX", "XX..XX..XX", "XXXXXXXXXX", "XXXX..XXXX", ".XXXXXXXX.", "..XXXXXX.."];
/* what it turns into: g = Stormi gray, d = dark, y = eye, n = nose, k = cheek */
const NPIC = ["pgppppppgp", "gigppppgig", "gggggggggg", "gggggggggg", "ggyeggyegg", "ggyeggyegg", "gkggggggkg", "gggglnlggg".replace("lnl", "nng"), "pggddddggp", "ppggggggpp"];
const NONO2 = ["XX......XX", "XXXX..XXXX", "XXXXXXXXXX", "XXXXXXXXXX", "XXXXXXXXXX", "XXX.XX.XXX", "...XXXX...", "..XXXXXX..", ".XXX..XXX.", ".XX....XX."];
const NPIC2 = ["qhppppppqh", "qhhhpphhhq", "qhbhwwhbhq", "qhbbwwbbhq", "qhbhwwhbhq", "qhhpqqphhq", "ppphqqhppp", "pphhqqhhpp", "pqhhpphhqp", "pqhpppphqp"];
const NCOL = { h: "#f0609a", q: "#ff8db9", b: "#b8326f", w: "#ffd672", p: "#ffe3ee", g: "#646173", i: "#a9788f", y: "#ffd672", e: "#221d2e", n: "#f07f9c", k: "#b5708f", d: "#4a4759" };
const runs = a => { const r = []; let n = 0; for (const v of a) { if (v) n++; else if (n) { r.push(n); n = 0; } } if (n) r.push(n); return r.length ? r : [0]; };
const nonoGame = (title, who, NONO, NPIC) => ({ title, who, rule: "Numbers are how many in a row to fill. Drag to fill faster.",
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
    api.hint = () => { if (done) return; const wrong = st.g.findIndex((v, i) => v === 1 && !sol[i] || v === 2 && sol[i]); if (wrong >= 0) { st.g[wrong] = sol[wrong] ? 1 : 2; api.tell("stormi", "That square was wrong. Fixed it."); } else { let best = -1, bn = 99; for (let r = 0; r < S; r++) { const miss = row(sol, r).filter((v, c) => v && st.g[r * S + c] !== 1).length; if (miss && miss < bn) { bn = miss; best = r; } } if (best >= 0) for (let c = 0; c < S; c++) st.g[best * S + c] = sol[best * S + c] ? 1 : 2; } Sound.fx("good"); api.save(); draw(); check(); };
    api.solve = () => { st.g = sol.slice(); draw(); check(); };
    const bar = el("div", "row"); bar.append(fill, mark, clear); box.append(wrap, bar); api.fit = () => snap(wrap); draw(); check();
  } });
GAMES.nono = nonoGame("Hidden picture", "stormi", NONO, NPIC);
GAMES.nono2 = nonoGame("Find the last bow", "stormi", NONO2, NPIC2);

/* ---- candles ---- */
GAMES.candles = { title: "Light the cake", who: "stormi", rule: "Each tap flips a candle and the ones beside it. Light all 9.",
  start(box, api) {
    const nb = i => [i, i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i - 3, i + 3].filter(j => j >= 0 && j < 9), flipAll = (g, i) => { g = g.slice(); nb(i).forEach(j => g[j] ^= 1); return g; };
    const START = [0, 5, 7].reduce(flipAll, Array(9).fill(1)), st = api.state.g ? api.state : Object.assign(api.state, { g: START.slice() }); let phase = st.g.every(v => v) ? 1 : 0;
    const top = el("div", "caketop"), cs = st.g.map((_, i) => { const b = btn("cand", "", () => tap(i)); b.append(pic(IC.off, 3, "off"), pic(IC.lit1, 3, "lit a"), pic(IC.lit2, 3, "lit b")); top.append(b); return b; });
    const wish = btn("big", "Make a wish, then blow", () => { if (phase !== 1) return; phase = 2; Sound.fx("blow"); cs.forEach((c, i) => setTimeout(() => c.classList.remove("on"), 120 + i * 60)); setTimeout(api.win, 900); }); wish.style.visibility = "hidden";
    const solve = () => { let best = null; for (let m = 0; m < 512; m++) { let g = st.g; const p = []; for (let i = 0; i < 9; i++) if (m >> i & 1) { g = flipAll(g, i); p.push(i); } if (g.every(v => v) && (!best || p.length < best.length)) best = p; } return best; };
    function draw() { cs.forEach((c, i) => { c.classList.toggle("on", !!st.g[i]); c.classList.remove("glow"); c.setAttribute("aria-label", "Candle " + (i + 1) + (st.g[i] ? ", lit" : ", out")); }); if (phase === 1) wish.style.visibility = ""; }
    function tap(i) { if (phase) return; st.g = flipAll(st.g, i); api.save(); Sound.fx("flame"); if (st.g.every(v => v)) { phase = 1; Sound.fx("good"); api.tell("laura", "They're all lit! Wish time."); } draw(); }
    api.hint = () => { if (phase) return; const p = solve(); draw(); cs[p[0]].classList.add("glow"); api.tell("stormi", "Tap the one that's glowing."); };
    api.solve = () => { st.g.fill(1); phase = 1; draw(); wish.click(); };
    box.append(top, wish); draw();
  } };

/* ---- which cup ---- */
GAMES.cups = { title: "Which cup?", who: "sunni", rule: "Watch the bow, then tap the cup it's under. 3 rounds.",
  start(box, api) {
    const st = api.state; st.r = st.r || 0; const table = el("div", "table"), bow = el("div", "prize"); bow.append(pic(IC.bow, 2)); let at = [0, 1, 2], under = 1, live = false, over = false;
    const cups = [0, 1, 2].map(i => { const b = btn("cup", "", () => guess(i)); b.append(pic(IC.cup, 3)); b.setAttribute("aria-label", "Cup"); return b; }), dots = el("div", "dots"); table.append(bow, ...cups); box.append(table, dots);
    const X = k => table.clientWidth * (k * 2 + 1) / 6, wait = ms => new Promise(r => setTimeout(r, ms)), put = i => { cups[i].style.left = X(at[i]) + "px"; }, up = (i, v) => cups[i].classList.toggle("up", v);
    const mark = () => { dots.replaceChildren(...[0, 1, 2].map(i => el("i", i < st.r ? "on" : ""))); };
    async function swap(a, b, ms) { const xa = X(at[a]), xb = X(at[b]);[at[a], at[b]] = [at[b], at[a]]; const mv = (c, d, y) => c.animate([{ transform: "translate(0,0)" }, { transform: `translate(${d / 2}px,${y}px)` }, { transform: `translate(${d}px,0)` }], { duration: ms, easing: "ease-in-out" }); cups[a].style.zIndex = 3; cups[b].style.zIndex = 1; Sound.fx("tap"); mv(cups[a], xb - xa, 22); await mv(cups[b], xa - xb, -22).finished.catch(() => {}); put(a); put(b); }
    async function round() { live = false; mark(); cups.forEach((c, i) => { put(i); up(i, false); }); under = Math.random() * 3 | 0; bow.style.left = X(at[under]) + "px"; bow.style.opacity = 1; await wait(500); up(under, true); Sound.fx("good"); await wait(950); up(under, false); await wait(350); bow.style.opacity = 0; const n = [5, 7, 9][st.r], ms = [430, 340, 270][st.r]; let la = -1; for (let k = 0; k < n; k++) { if (!box.isConnected) return; let a = Math.random() * 3 | 0, b = (a + 1 + (Math.random() * 2 | 0)) % 3; if (a + b === la) b = 3 - a - b; la = a + b; await swap(a, b, ms); await wait(45); } live = true; }
    async function guess(i) { if (!live || over) return; live = false; bow.style.left = X(at[under]) + "px"; bow.style.opacity = 1; up(i, true); cups.forEach(c => c.classList.remove("wig")); if (i === under) { Sound.fx("good"); st.r++; api.save(); mark(); await wait(900); up(i, false); if (st.r >= 3) { over = true; return api.win(); } await wait(300); round(); } else { Sound.fx("no"); api.tell("sunni", "Hee hee. Nope! Try that one again."); await wait(500); up(under, true); await wait(1000); up(i, false); up(under, false); await wait(300); round(); } }
    api.hint = () => { if (live) { cups[under].classList.add("wig"); } }; api.solve = () => { over = true; st.r = 3; mark(); api.win(); };
    requestAnimationFrame(() => { cups.forEach((_, i) => put(i)); round(); });
  } };

/* ---- do you speak cat ---- */
GAMES.simon = { title: "Do you speak cat?", who: "laura", rule: "Watch who meows, then tap the cats in the same order.",
  start(box, api) {
    const st = api.state, ids = ["sunni", "stormi", "laura"]; if (!st.q || st.q[0] !== 0 || st.q[3] !== 0) { const a = 1 + (Math.random() * 2 | 0); st.q = [0, a, 3 - a, 0, 1 + (Math.random() * 2 | 0)]; st.n = 2; api.save(); }
    let k = 0, live = false, over = false, run = 0; const row = el("div", "choir"), dots = el("div", "dots"), cs = ids.map((id, i) => { const b = btn("singer", "", () => tap(i)); b.append(pic(SPR[id].head, 4), pic(SPR[id].headTalk, 4, "m"), el("span", "", CATS[id].name)); b.querySelector("span").style.background = CATS[id].tag; row.append(b); return b; }), msg = el("p", "turn"); box.append(row, msg, dots);
    const wait = ms => new Promise(r => setTimeout(r, ms)), sing = i => { Sound.fx("meow", ids[i]); cs[i].classList.add("on"); setTimeout(() => cs[i].classList.remove("on"), 420); }, mark = () => dots.replaceChildren(...Array.from({ length: st.n }, (_, i) => el("i", i < k ? "on" : "")));
    async function play() { const me = ++run; live = false; k = 0; mark(); msg.textContent = "Listen..."; await wait(800); for (let i = 0; i < st.n; i++) { if (me !== run || !box.isConnected) return; sing(st.q[i]); await wait(680); } if (me !== run) return; live = true; msg.textContent = "Your turn!"; }
    async function tap(i) { if (!live || over) return; sing(i); if (st.q[k] !== i) { live = false; Sound.fx("no"); api.tell("stormi", "That was a very rude word in cat. Again."); await wait(900); return play(); } k++; mark(); if (k === st.n) { live = false; if (st.n === st.q.length) { over = true; msg.textContent = "Purrfect!"; await wait(500); return api.win(); } st.n++; api.save(); msg.textContent = "Purrfect!"; Sound.fx("good"); await wait(700); play(); } }
    api.hint = () => { if (!over) play(); }; api.solve = () => { over = true; run++; api.win(); }; play();
  } };

/* ---- string lights ---- */
GAMES.lights = { title: "Fix the string lights", who: "sunni", rule: "Tap a piece to turn it. Connect every bulb to the plug.",
  start(box, api) {
    const N = 4, NN = 16, D = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]], st = api.state, turn = (m, n) => { while (n--) m = (m << 1 | m >> 3) & 15; return m; }, SRC = 5;
    if (!st.m || st.m.length !== NN) { let m; do { m = Array(NN).fill(0); const seen = new Set([SRC]), stack = [SRC]; while (stack.length) { const i = stack[Math.random() < .45 ? stack.length - 1 : Math.random() * stack.length | 0], x = i % N, y = i / N | 0, o = D.filter(([a, b]) => x + a >= 0 && x + a < N && y + b >= 0 && y + b < N && !seen.has(i + a + b * N)); if (!o.length) { stack.splice(stack.indexOf(i), 1); continue; } const [a, b, f, t] = o[Math.random() * o.length | 0], j = i + a + b * N; m[i] |= f; m[j] |= t; seen.add(j); stack.push(j); } } while (m.includes(15) || m.filter(v => [1, 2, 4, 8].includes(v)).length < 5); st.m = m; st.t = m.map(() => Math.random() < .35 ? 0 : 1 + (Math.random() * 3 | 0)); if (st.t.filter(v => v).length < 8) st.t.fill(1, 0, 8); api.save(); }
    const now = i => turn(st.m[i], st.t[i] % 4); let over = false; const grid = el("div", "wires"), tiles = st.m.map((m, i) => { const b = btn("wire", "", () => { if (over) return; st.t[i]++; Sound.fx("put"); api.save(); draw(); }); b.setAttribute("aria-label", "Piece " + (i + 1)); b.append(art(m, i === SRC, 0), art(m, i === SRC, 1)); grid.append(b); return b; });
    function art(m, src, lit) { const [c, x] = mk(21, 21), w = lit ? C.gold : "#8a6b9c", hi = lit ? "#fff0b8" : "#b79fc9"; for (const [a, b, f] of D) if (m & f) { if (a) { R(x, a > 0 ? 9 : 0, 9, 12, 3, w); } else R(x, 9, b > 0 ? 9 : 0, 3, 12, w); } for (const [a, b, f] of D) if (m & f) { if (a) R(x, a > 0 ? 10 : 0, 10, 11, 1, hi); else R(x, 10, b > 0 ? 10 : 0, 1, 11, hi); }
      const disc = (r, col) => { for (let y = -r; y <= r; y++) for (let q = -r; q <= r; q++) if (y * y + q * q <= r * r + r * .6) R(x, 10 + q, 10 + y, 1, 1, col); };
      if (src) { R(x, 5, 5, 11, 11, C.ink); R(x, 6, 6, 9, 9, C.hot); R(x, 8, 8, 1, 5, C.white); R(x, 12, 8, 1, 5, C.white); } else if ([1, 2, 4, 8].includes(m)) { if (lit) disc(8, "rgba(255,214,114,.4)"); disc(6, C.ink); disc(5, lit ? C.butter : "#cdbbd6"); disc(2, lit ? C.white : "#e6dcec"); } return pic(c, 1, lit ? "lit" : "dim"); }
    function reach() { const s = new Set([SRC]), q = [SRC]; while (q.length) { const i = q.pop(), m = now(i); for (const [a, b, f, t] of D) { const X = i % N + a, Y = (i / N | 0) + b, j = X + Y * N; if (m & f && X >= 0 && X < N && Y >= 0 && Y < N && now(j) & t && !s.has(j)) { s.add(j); q.push(j); } } } return s; }
    function draw() { const s = reach(); tiles.forEach((b, i) => { b.classList.toggle("on", s.has(i)); b.style.setProperty("--r", st.t[i] * 90 + "deg"); }); if (s.size === NN && !over) { over = true; grid.classList.add("won"); setTimeout(api.win, 500); } }
    const fix = i => { while (now(i) !== st.m[i]) st.t[i]++; };
    api.hint = () => { if (over) return; const s = reach(), bad = st.m.map((_, i) => i).filter(i => now(i) !== st.m[i]), i = bad.find(i => s.has(i)) ?? bad[0]; if (i == null) return; fix(i); tiles[i].classList.add("tipd"); setTimeout(() => tiles[i].classList.remove("tipd"), 700); Sound.fx("good"); api.save(); draw(); };
    api.solve = () => { st.m.forEach((_, i) => fix(i)); draw(); };
    box.append(grid); api.fit = () => snap(grid, 7); draw();
  } };

/* ---- word magnets ---- */
const MAGNETS = [ { t: "Things a cat does", c: "#ffd672", w: ["PURR", "NAP", "POUNCE", "KNEAD"] }, { t: "In your makeup bag", c: "#ff9ec4", w: ["BLUSH", "GLOSS", "LINER", "PRIMER"] },
  { t: "Coffee orders", c: "#9fe3c5", w: ["LATTE", "MOCHA", "COLD BREW", "CORTADO"] }, { t: "Violin things", c: "#cbb4ff", w: ["BOW", "BRIDGE", "SCROLL", "STRINGS"] } ];
GAMES.groups = { title: "Sort the magnets", who: "stormi", rule: "Find 4 words that go together. There are 4 groups.",
  start(box, api) {
    const st = api.state; if (!st.o) { st.o = MAGNETS.flatMap((m, i) => m.w.map((_, j) => i * 4 + j)); for (let i = 15; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[st.o[i], st.o[j]] = [st.o[j], st.o[i]]; } st.f = []; api.save(); }
    let sel = [], over = false, busy = false; const top = el("div", "found"), grid = el("div", "mags"), word = n => MAGNETS[n >> 2].w[n & 3];
    const go = btn("small on", "Check", () => check()), mix = btn("small", "Shuffle", () => { if (busy || over) return; for (let i = st.o.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[st.o[i], st.o[j]] = [st.o[j], st.o[i]]; } Sound.fx("tap"); api.save(); draw(); }), clear = btn("small", "Clear", () => { sel = []; Sound.fx("tap"); draw(); }), row = el("div", "row"); row.append(mix, clear, go);
    function draw() { top.replaceChildren(...st.f.map(i => { const d = el("div", "group"); d.style.background = MAGNETS[i].c; d.append(el("b", "", MAGNETS[i].t), el("span", "", MAGNETS[i].w.join(", ").toLowerCase())); return d; })); grid.replaceChildren(...st.o.filter(n => !st.f.includes(n >> 2)).map(n => { const b = btn("mag" + (sel.includes(n) ? " on" : ""), word(n), () => { if (busy || over) return; if (sel.includes(n)) sel = sel.filter(q => q !== n); else if (sel.length < 4) sel.push(n); else return Sound.fx("no"); Sound.fx("tap"); draw(); }); b.setAttribute("aria-pressed", sel.includes(n)); return b; })); go.disabled = sel.length !== 4; }
    function check() { if (busy || over || sel.length !== 4) return; const n = [0, 1, 2, 3].map(i => sel.filter(q => q >> 2 === i).length), best = n.indexOf(Math.max(...n)); if (n[best] === 4) { st.f.push(best); sel = []; Sound.fx("good"); if (st.f.length === 4) { over = true; } api.save(); draw(); if (over) setTimeout(api.win, 500); } else { Sound.fx("no"); busy = true; grid.classList.add("shake"); setTimeout(() => { busy = false; grid.classList.remove("shake"); }, 380); api.tell(n[best] === 3 ? "laura" : "stormi", n[best] === 3 ? "Ooh, so close! Only one is wrong." : "Not a group. Sunni guessed that too."); } }
    api.hint = () => { if (over || busy) return; let i = [0, 1, 2, 3].filter(k => !st.f.includes(k)).sort((a, b) => sel.filter(q => q >> 2 === b).length - sel.filter(q => q >> 2 === a).length)[0]; const mine = sel.filter(q => q >> 2 === i); if (mine.length >= 3) { sel = [0, 1, 2, 3].map(k => i * 4 + k); return check(); } sel = mine.concat([0, 1, 2, 3].map(k => i * 4 + k).filter(k => !mine.includes(k))).slice(0, 3); api.tell("laura", "These three go together. One more!"); draw(); };
    api.solve = () => { st.f = [0, 1, 2, 3]; over = true; draw(); api.win(); };
    box.append(top, grid, row); draw();
  } };
