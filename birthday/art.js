"use strict";
/* Everything you see is painted here, pixel by pixel. 1 art pixel = 3 screen pixels. */
const C = { ink:"#5b1f45", berry:"#b8326f", hot:"#f0609a", pink:"#ff9ec4", blush:"#ffd3e4", cream:"#fff6ee",
  butter:"#ffd672", gold:"#f2a93b", mint:"#9fe3c5", leaf:"#4fae86", sky:"#a9d9ff", lav:"#cbb4ff", plum:"#7a4a9e", white:"#ffffff" };

function mk(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingEnabled = false; return [c, g]; }
function R(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function O(g, cx, cy, rx, ry, c) { // hard-edged ellipse
  g.fillStyle = c;
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    const d = (y + .5 - cy) / ry; if (Math.abs(d) >= 1) continue;
    const half = Math.sqrt(1 - d * d) * rx, x0 = Math.round(cx - half), x1 = Math.round(cx + half);
    if (x1 > x0) g.fillRect(x0, y, x1 - x0, 1);
  }
}
function L(g, x0, y0, x1, y1, c, t = 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) R(g, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, t, c); }
function outline(c, color) { // 1px outline around whatever is painted
  const g = c.getContext("2d"), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h).data, a = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
  g.fillStyle = color;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) g.fillRect(x, y, 1, 1);
  return c;
}
function stamp(g, rows, x, y, pal) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const k = pal[r[i]]; if (k) R(g, x + i, y + j, 1, 1, k); } }); }

/* ---------- cats ---------- */
const CATS = {
  sunni:  { name: "Sunni",  tag: "#d9772b", b: "#e08a3c", s: "#bd6724", l: "#f8c78c", t: "#a9541b", paw: "#f0a862", ear: "#ffb3b8", eye: "#3b1a24", iris: null, nose: "#e8607c", ink: "#5a2716", cheek: "#ff9d7a", voice: 620 },
  stormi: { name: "Stormi", tag: "#5a5669", b: "#646173", s: "#4a4759", l: "#7a7789", t: null, paw: "#646173", ear: "#a9788f", eye: "#221d2e", iris: "#ffd672", nose: "#c9718c", ink: "#262233", cheek: "#93687f", voice: 430 },
  laura:  { name: "Laura",  tag: "#7d8aa6", b: "#a3abbd", s: "#7f889e", l: "#c9cfdc", t: null, paw: "#ffffff", ear: "#ffbccb", eye: "#2a2440", iris: null, nose: "#f07f9c", ink: "#3c3a55", cheek: "#f4a9bf", voice: 780 }
};
const HEAD = [
  "..oo.......",
  ".obbo......",
  ".obibo.....",
  ".obiibooooo",
  ".obiibbbbtb",
  "obbbbbbtbtb",
  "obbbbbbtbtb",
  "obbbbbbbbbb",
  "obbbbbbbbbb",
  "obbbbbbbbbb",
  "obbbbbbblll",
  "obkkbbbllln",
  "obbbbbbllll",
  ".obbbbbblll",
  "..oobbbbbbb",
  "....ooooooo"];
function headArt(p, mood) {
  const [c, g] = mk(22, 16), pal = { o: p.ink, b: p.b, i: p.ear, t: p.t || p.b, l: p.l, k: p.cheek, n: p.nose };
  HEAD.forEach((r, y) => { stamp(g, [r], 0, y, pal); stamp(g, [[...r].reverse().join("")], 11, y, pal); });
  if (p.t) { R(g, 1, 9, 2, 1, p.t); R(g, 19, 9, 2, 1, p.t); }
  for (const s of [0, 1]) {
    const x = s ? 14 : 5;
    if (mood === "blink" || mood === "sleep") { R(g, x, 9, 3, 1, p.ink); if (mood === "sleep") { R(g, x, 8, 1, 1, p.b); } }
    else if (mood === "happy") { R(g, x, 9, 1, 1, p.ink); R(g, x + 1, 8, 1, 1, p.ink); R(g, x + 2, 9, 1, 1, p.ink); }
    else {
      R(g, x, 7, 3, 4, p.iris || p.eye); if (!p.iris) { R(g, x, 7, 1, 1, p.b); R(g, x + 2, 7, 1, 1, p.b); R(g, x, 10, 1, 1, p.b); R(g, x + 2, 10, 1, 1, p.b); }
      if (p.iris) R(g, x + 1, 7, 1, 4, p.eye); 
      R(g, p.iris ? x + 1 : x + 1, 8, 1, 1, C.white);
    }
  }
  // mouth
  if (mood === "talk" || mood === "happy") { R(g, 10, 12, 2, 2, "#8d2f4e"); R(g, 10, 13, 2, 1, "#ff8aa5"); R(g, 9, 12, 1, 1, p.ink); R(g, 12, 12, 1, 1, p.ink); }
  else { R(g, 9, 12, 1, 1, p.ink); R(g, 12, 12, 1, 1, p.ink); R(g, 10, 13, 2, 1, p.ink); }
  return c;
}
const CW = 38, CH = 34; // cat frame; feet at bottom row
function tailPts(g, pts, col) { for (let i = 0; i < pts.length - 1; i++) L(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], col, 3); }
function sitArt(p, tail, mood, up) {
  const [c, g] = mk(CW, CH), k = [[0, 0], [1, -2], [2, -4], [1, -2]][tail];
  tailPts(g, [[25, 29], [30, 28], [33, 24 + k[1] / 2], [32 + k[0], 19 + k[1]]], p.b);
  R(g, 32 + k[0], 18 + k[1], 3, 3, p.t || (p.paw === C.white ? p.s : p.s));
  if (p.t) { R(g, 30, 27, 1, 3, p.t); R(g, 33, 23, 3, 1, p.t); }
  O(g, 18, 26, 9, 9, p.b); R(g, 10, 27, 16, 6, p.b);
  O(g, 18, 25, 4.5, 6, p.l);
  R(g, 10, 30, 2, 3, p.s); R(g, 24, 30, 2, 3, p.s);
  if (p.t) { R(g, 9, 22, 3, 1, p.t); R(g, 9, 25, 4, 1, p.t); R(g, 24, 22, 3, 1, p.t); R(g, 23, 25, 4, 1, p.t); }
  if (up) { L(g, 11, 24, 4, 17, p.b, 4); L(g, 21, 24, 29, 17, p.b, 4); R(g, 3, 14, 5, 4, p.paw); R(g, 28, 14, 5, 4, p.paw); R(g, 12, 30, 4, 3, p.paw); R(g, 20, 30, 4, 3, p.paw); }
  else { R(g, 13, 24, 4, 9, p.b); R(g, 19, 24, 4, 9, p.b); R(g, 17, 26, 2, 7, p.s); R(g, 12, 30, 5, 3, p.paw); R(g, 19, 30, 5, 3, p.paw); R(g, 14, 31, 1, 2, p.s); R(g, 21, 31, 1, 2, p.s); }
  outline(c, p.ink); g.drawImage(headArt(p, mood), 7, up ? 3 : 4); return c;
}
function walkArt(p, f, mood) {
  const [c, g] = mk(CW, CH), a = f / 6 * Math.PI * 2, bob = Math.round(Math.abs(Math.sin(a)) * 1.2), y = -bob;
  const leg = (x, ph, far) => { const dx = Math.round(Math.sin(a + ph) * 3), lift = Math.cos(a + ph) > .3 ? 1 : 0; const col = far ? p.s : p.b; L(g, x, 24 + y, x + dx, 30 - lift, col, 3); R(g, x + dx, 30 - lift, 4, 3, p.paw === C.white ? (far ? "#dfe2ee" : p.paw) : (far ? p.s : p.paw)); };
  leg(8, Math.PI, 1); leg(21, 0, 1);
  const sw = Math.round(Math.sin(a) * 1.5);
  tailPts(g, [[5, 21 + y], [2, 16 + y], [2 + sw, 10 + y], [4 + sw, 7 + y]], p.b); R(g, 4 + sw, 6 + y, 3, 3, p.t || p.s);
  O(g, 15, 22 + y, 12, 6.5, p.b); O(g, 15, 26 + y, 8, 2, p.l);
  if (p.t) for (const x of [7, 11, 15]) R(g, x, 16 + y, 2, 5, p.t);
  leg(5, 0, 0); leg(18, Math.PI, 0);
  outline(c, p.ink); g.drawImage(headArt(p, mood || "open"), 15, 6 + y); return c;
}
function sleepArt(p, f) {
  const [c, g] = mk(CW, CH), r = f ? 7.5 : 7;
  O(g, 20, 33 - r, 15, r, p.b); R(g, 7, 30, 27, 3, p.b);
  if (p.t) for (const x of [21, 25, 29]) R(g, x, 33 - Math.round(r * 2) + 2 + (x > 26 ? 2 : 0), 2, 4, p.t);
  tailPts(g, [[33, 29], [30, 30], [22, 30]], p.s); R(g, 20, 30, 3, 3, p.t || p.s);
  outline(c, p.ink); g.drawImage(headArt(p, "sleep"), 1, 17 + (f ? 0 : 1)); return c;
}
const SPR = {};
for (const id in CATS) { const p = CATS[id];
  SPR[id] = { walk: [0, 1, 2, 3, 4, 5].map(f => walkArt(p, f)), sit: [0, 1, 2, 3].map(f => sitArt(p, f, "open")), blink: sitArt(p, 0, "blink"),
    talk: sitArt(p, 0, "talk"), cheer: [sitArt(p, 0, "happy", 1), sitArt(p, 2, "happy", 1)], happy: sitArt(p, 1, "happy"), sleep: [sleepArt(p, 0), sleepArt(p, 1)],
    head: headArt(p, "open"), headTalk: headArt(p, "talk"), headHappy: headArt(p, "happy") };
}

/* ---------- icons, 32x32 ---------- */
const IC = {};
function icon(name, fn, ink = C.ink) { const [c, g] = mk(32, 32); fn(g); outline(c, ink); IC[name] = c; }
function mug(g, x, y, c, d) { R(g, x, y, 11, 10, c); R(g, x + 1, y + 10, 9, 1, c); R(g, x + 11, y + 2, 3, 1, c); R(g, x + 13, y + 3, 1, 4, c); R(g, x + 11, y + 7, 3, 1, c); R(g, x + 1, y + 1, 9, 2, "#6b3a2a"); R(g, x + 8, y + 3, 2, 7, d); R(g, x + 3, y + 5, 2, 1, C.hot); R(g, x + 6, y + 5, 1, 1, C.hot); R(g, x + 3, y + 6, 4, 1, C.hot); R(g, x + 4, y + 7, 2, 1, C.hot); }
function sandwich(g, x, y) { R(g, x + 1, y, 13, 2, "#f0b96b"); R(g, x, y + 1, 15, 3, "#e09a45"); R(g, x + 3, y + 1, 1, 1, C.cream); R(g, x + 8, y + 1, 1, 1, C.cream); R(g, x - 1, y + 4, 17, 2, "#7ccf7a"); R(g, x + 2, y + 6, 1, 1, "#7ccf7a"); R(g, x + 9, y + 6, 2, 1, "#7ccf7a"); R(g, x, y + 6, 15, 1, "#e8607c"); R(g, x, y + 7, 15, 1, C.butter); R(g, x, y + 8, 15, 3, "#e09a45"); }
function book(g, x, y, c, d) { R(g, x, y, 15, 5, c); R(g, x + 1, y + 1, 14, 3, C.cream); R(g, x + 1, y + 2, 14, 1, "#ead9c9"); R(g, x, y, 2, 5, d); }
icon("home", g => { R(g, 8, 2, 1, 3, C.lav); R(g, 11, 1, 1, 3, C.lav); mug(g, 3, 6, C.pink, C.hot); sandwich(g, 13, 13); book(g, 5, 25, C.plum, C.ink); });
icon("cxt", g => { R(g, 4, 4, 10, 2, C.cream); R(g, 3, 6, 12, 2, "#ead9c9"); R(g, 4, 8, 10, 15, C.white); R(g, 5, 12, 8, 7, "#a8643c"); R(g, 7, 14, 4, 3, "#f6d9bd"); R(g, 5, 23, 8, 3, C.white); sandwich(g, 14, 9); book(g, 14, 22, C.leaf, "#2c7a5b"); });
icon("museum", g => { for (let i = 0; i < 7; i++) R(g, 15 - i * 2, 3 + i, 2 + i * 4, 1, i < 2 ? C.pink : C.blush); R(g, 3, 10, 26, 3, C.pink); R(g, 4, 13, 24, 12, "#f7b7d0"); for (const x of [5, 11, 17, 23]) { R(g, x, 13, 4, 12, C.cream); R(g, x + 3, 13, 1, 12, "#ead0d0"); } R(g, 3, 25, 26, 2, C.pink); R(g, 2, 27, 28, 2, C.hot); R(g, 15, 6, 2, 2, C.butter); });
icon("movie", g => { R(g, 4, 11, 17, 18, C.white); for (let i = 0; i < 4; i++) R(g, 5 + i * 4, 11, 2, 18, C.hot); for (const [x, y] of [[5, 8], [9, 6], [13, 7], [17, 8], [7, 4], [12, 3], [16, 5]]) { O(g, x + .5, y + 1, 3, 3, C.cream); R(g, x, y, 1, 1, C.butter); } R(g, 19, 16, 10, 13, C.leaf); R(g, 20, 17, 8, 11, "#6cc79b"); R(g, 23, 18, 2, 9, C.leaf); R(g, 21, 20, 6, 1, C.leaf); R(g, 21, 23, 6, 1, C.leaf); });
icon("shop", g => { const bag = (x, y, w, h, c, d) => { R(g, x + 3, y - 5, 1, 5, d); R(g, x + w - 4, y - 5, 1, 5, d); R(g, x + 4, y - 6, w - 8, 1, d); R(g, x, y, w, h, c); R(g, x, y, w, 2, d); R(g, x + w - 2, y, 2, h, d); }; bag(2, 13, 13, 16, C.hot, C.berry); bag(17, 15, 12, 14, C.lav, C.plum); R(g, 6, 19, 2, 2, C.white); R(g, 9, 19, 2, 2, C.white); R(g, 6, 20, 5, 2, C.white); R(g, 7, 22, 3, 1, C.white); R(g, 8, 23, 1, 1, C.white); R(g, 21, 20, 3, 3, C.white); R(g, 22, 19, 1, 5, C.white); R(g, 20, 21, 5, 1, C.white); R(g, 13, 4, 4, 5, "#e8405f"); R(g, 16, 3, 1, 2, "#e8405f"); R(g, 12, 9, 6, 3, C.butter); });
icon("hero", g => { for (let i = 0; i < 16; i++) { const an = i / 16 * Math.PI * 2, r = i % 2 ? 9 : 15; L(g, 16, 16, 16 + Math.cos(an) * r, 16 + Math.sin(an) * r, C.butter, 3); } O(g, 16, 16, 10, 10, C.butter); O(g, 16, 16, 8, 8, "#5fc48e"); L(g, 18, 8, 12, 16, C.white, 3); R(g, 12, 15, 8, 3, C.white); L(g, 18, 17, 13, 24, C.white, 3); });
icon("radish", g => { O(g, 16, 17, 8, 8, C.hot); O(g, 13, 14, 3, 3, C.pink); R(g, 12, 21, 8, 3, C.blush); R(g, 14, 24, 4, 2, C.cream); R(g, 15, 26, 2, 4, C.cream); for (const [a, b] of [[10, 3], [16, 1], [22, 3]]) { L(g, 16, 9, a, b + 2, C.leaf, 2); O(g, a + .5, b + 2.5, 3, 3.5, "#6cc79b"); } });
icon("chez", g => { O(g, 16, 25, 14, 4, C.white); O(g, 16, 24, 10, 2, C.blush); O(g, 16, 23, 11, 11, C.lav); R(g, 4, 24, 24, 9, "rgba(0,0,0,0)"); O(g, 16, 25, 14, 3, C.white); R(g, 5, 23, 22, 1, C.plum); O(g, 12, 17, 3, 3, C.white); R(g, 14, 9, 4, 3, C.butter); R(g, 15, 3, 1, 1, C.hot); R(g, 17, 3, 1, 1, C.hot); R(g, 14, 4, 5, 1, C.hot); R(g, 15, 5, 3, 1, C.hot); R(g, 16, 6, 1, 1, C.hot); });
icon("slush", g => { R(g, 9, 2, 2, 10, C.hot); O(g, 9, 11, 7, 5, "#7fd0ff"); O(g, 7, 10, 3, 2, C.white); R(g, 2, 13, 14, 2, C.white); for (let i = 0; i < 14; i++) R(g, 3 + i / 5, 15 + i, 12 - Math.floor(i / 5) * 2, 1, "#8fdcff"); R(g, 4, 19, 9, 4, C.white); R(g, 6, 20, 5, 2, "#4aa9ea"); O(g, 22, 11, 7, 4, C.cream); O(g, 26, 13, 4, 3, C.butter); R(g, 17, 14, 13, 15, C.white); for (let i = 0; i < 3; i++) R(g, 18 + i * 4, 14, 2, 15, C.hot); });
icon("cocoa", g => { R(g, 4, 11, 17, 15, C.pink); R(g, 6, 26, 13, 2, C.pink); R(g, 21, 14, 4, 2, C.pink); R(g, 23, 15, 2, 7, C.pink); R(g, 21, 21, 4, 2, C.pink); R(g, 5, 12, 15, 3, "#7a4632"); R(g, 7, 9, 5, 4, C.white); R(g, 13, 10, 5, 4, "#ffe9f1"); R(g, 17, 15, 3, 11, "#ff8db9"); O(g, 9.5, 19, 2, 2, C.hot); O(g, 13.5, 19, 2, 2, C.hot); R(g, 8, 20, 7, 2, C.hot); R(g, 10, 22, 3, 1, C.hot); R(g, 9, 3, 1, 4, C.lav); R(g, 14, 2, 1, 4, C.lav); book(g, 15, 25, C.plum, C.ink); });
icon("cup", g => { for (let y = 0; y < 24; y++) { const w = 14 + Math.floor(y / 3) * 2; R(g, 16 - w / 2, 5 + y, w, 1, C.hot); R(g, 16 + w / 2 - 4, 5 + y, 4, 1, C.berry); R(g, 16 - w / 2 + 2, 5 + y, 2, 1, C.pink); } R(g, 1, 27, 30, 3, C.pink); R(g, 10, 3, 12, 2, C.pink); for (const [x, y] of [[13, 10], [18, 15], [11, 20]]) R(g, x, y, 3, 3, C.white); });
icon("heart", g => { O(g, 10.5, 12, 6.5, 6.5, C.hot); O(g, 21.5, 12, 6.5, 6.5, C.hot); for (let i = 0; i < 13; i++) R(g, 4 + i, 13 + i, 24 - i * 2, 1, C.hot); O(g, 10, 10, 2, 2, C.blush); });
icon("cake", g => { R(g, 5, 17, 22, 11, C.cream); R(g, 5, 21, 22, 3, C.hot); O(g, 16, 16, 11, 4, C.pink); for (const x of [6, 12, 19, 24]) R(g, x, 17, 3, 3, C.pink); R(g, 15, 5, 3, 9, C.sky); R(g, 15, 8, 3, 1, C.white); O(g, 16.5, 3, 1.6, 2.5, C.butter); });
icon("yarn", g => { O(g, 15, 15, 10, 10, C.lav); for (let i = 0; i < 4; i++) { L(g, 8 + i * 3, 8, 14 + i * 3, 23, C.plum); } L(g, 6, 14, 22, 9, C.white); L(g, 7, 18, 24, 13, C.white); L(g, 18, 24, 28, 28, C.lav, 2); });
icon("fish", g => { O(g, 13, 16, 9, 6, C.sky); for (let i = 0; i < 6; i++) R(g, 21 + i, 15 - i, 1, 2 + i * 2, "#7dbcf2"); R(g, 8, 13, 2, 2, C.ink); R(g, 13, 13, 1, 6, C.white); R(g, 17, 14, 1, 4, C.white); });
icon("bow", g => { O(g, 9, 13, 7, 6, C.hot); O(g, 23, 13, 7, 6, C.hot); O(g, 8, 13, 3, 3, C.berry); O(g, 24, 13, 3, 3, C.berry); L(g, 14, 16, 8, 27, C.hot, 3); L(g, 16, 16, 21, 27, C.hot, 3); R(g, 13, 10, 6, 7, C.pink); });
for (const id in CATS) { const [c, g] = mk(32, 32); g.drawImage(SPR[id].head, 5, 8); IC[id] = c; }

/* ---------- present ---------- */
const PW = 58, PH = 40;
const WRAPS = [ ["#ffb3cf", "#ff8fb8", "#fff6ee", "#b8326f", "#e0508c"], ["#b9ecd6", "#8fd9ba", "#ffffff", "#f0609a", "#ff9ec4"], ["#cbb4ff", "#ad8ff0", "#ffe9a8", "#ffd672", "#f2a93b"], ["#ffd98a", "#f7bd55", "#fff6ee", "#f0609a", "#b8326f"], ["#a9d9ff", "#82c0f2", "#ffffff", "#ff9ec4", "#f0609a"] ];
/* cx = centre, by = bottom. pull 0..1 (bow being pulled), open 0..1 (unwrapping) */
function drawPresent(g, cx, by, wrap, pull, open, t) {
  const [a, b, dot, rib, ribD] = WRAPS[wrap], x = Math.round(cx - PW / 2), y = Math.round(by - PH), ink = C.ink;
  R(g, x - 3, by - 1, PW + 6, 3, "rgba(91,31,69,.22)");
  const pap = Math.min(1, Math.max(0, (open - .15) / .5)), lid = Math.min(1, Math.max(0, (open - .3) / .6));
  if (open < 1) {
    R(g, x - 1, y - 1, PW + 2, PH + 1, ink);
    if (pap > 0) { R(g, x, y, PW, PH - 1, "#8d2f5e"); R(g, x + 3, y + 3, PW - 6, PH - 4, "#fff1b8"); O(g, cx, by - 18, 14 * pap + 4, 14 * pap + 2, C.white); }
    const half = PW / 2, w = Math.round(half * (1 - pap));
    for (const s of [0, 1]) if (w > 0) { // paper halves folding outwards
      const px = s ? x + PW - w : x; R(g, px, y, w, PH - 1, a); R(g, px, by - 6, w, 5, b);
      g.save(); g.beginPath(); g.rect(px, y, w, PH - 1); g.clip();
      for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { const dx = x + 3 + i * 10 + (j % 2) * 5, dy = y + 12 + j * 6; R(g, dx, dy, 2, 2, dot); }
      g.restore();
    }
    if (pap > 0) { const f = Math.round(18 * Math.sin(pap * Math.PI * .75)); // paper backs, flapping out
      R(g, x - f - 1, y + 3, f, PH - 6, ink); R(g, x - f, y + 4, f, PH - 8, C.cream); R(g, x + PW + 1, y + 3, f, PH - 6, ink); R(g, x + PW, y + 4, f, PH - 8, C.cream); }
    if (open < .15) { R(g, cx - 4, y, 8, PH - 1, rib); R(g, cx + 2, y, 2, PH - 1, ribD); }
  }
  const ly = y - 5 - Math.round(lid * 70), lx = x - 3 + Math.round(lid * 24);
  if (lid < 1) { R(g, lx - 1, ly - 1, PW + 8, 13, ink); R(g, lx, ly, PW + 6, 11, a); R(g, lx, ly + 8, PW + 6, 3, b); for (let i = 0; i < 6; i++) R(g, lx + 5 + i * 10, ly + 3, 2, 2, dot); if (open < .15) { R(g, lx + PW / 2 - 1, ly, 8, 11, rib); R(g, lx + PW / 2 + 5, ly, 2, 11, ribD); } }
  if (open < .3) { // bow: loops shrink while the tail is pulled
    const k = 1 - pull, bx = cx, fall = open > 0 ? open / .3 * 40 : 0, yy = y - 9 + fall, [bc, bg] = mk(110, 120), ox = 55, oy = 30;
    const rx = 3 + 10 * k, ry = 2 + 7 * k;
    O(bg, ox - rx - 1, oy - 3, rx, ry, rib); O(bg, ox + rx + 1, oy - 3, rx, ry, rib);
    if (k > .25) { O(bg, ox - rx - 1, oy - 3, rx * .5, ry * .45, ribD); O(bg, ox + rx + 1, oy - 3, rx * .5, ry * .45, ribD); }
    L(bg, ox - 3, oy, ox - 12 - pull * 4, oy + 14 + pull * 8, rib, 4);
    const wob = Math.sin(t / 5) * (pull > 0 ? 1 : 2), len = 16 + pull * 44; let lx0 = ox + 1, ly0 = oy;
    for (let i = 1; i <= 8; i++) { const nx = ox + 1 + Math.sin(i / 8 * 3) * 9 * (1 - pull * .7) + wob * i / 8, ny = oy + len * i / 8; L(bg, lx0, ly0, nx, ny, i % 2 ? rib : rib, 4); lx0 = nx; ly0 = ny; }
    O(bg, lx0 + 2, ly0 + 2, 4, 4, C.butter); R(bg, lx0, ly0, 2, 2, C.white); // little pull charm
    O(bg, ox + .5, oy - 2, 2 + 3 * k, 2 + 3 * k, rib); if (k > .2) R(bg, ox - 1, oy - 4, 2, 2, dot);
    outline(bc, ink); g.drawImage(bc, Math.round(bx - ox), Math.round(yy - oy + 4));
  }
}

/* ---------- places ---------- */
const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
function bands(g, W, y0, y1, cols) { // dithered sky
  const n = cols.length, h = (y1 - y0) / n;
  cols.forEach((c, i) => { R(g, 0, y0 + i * h, W, h + 1, c); if (i) for (let r = 0; r < 4; r++) for (let x = (r % 2) * (r < 2 ? 1 : 2); x < W; x += r < 2 ? 2 : 4) R(g, x, y0 + i * h + r, 1, 1, cols[i - 1]); });
}
function cloud(g, x, y, s, c, d) { O(g, x, y, 10 * s, 5 * s, d); O(g, x - 8 * s, y + 2 * s, 7 * s, 4 * s, d); O(g, x + 9 * s, y + 2 * s, 8 * s, 4 * s, d); O(g, x, y - 1, 10 * s, 5 * s, c); O(g, x - 8 * s, y + 2 * s - 1, 7 * s, 4 * s, c); O(g, x + 9 * s, y + 2 * s - 1, 8 * s, 4 * s, c); O(g, x + 2 * s, y - 4 * s, 6 * s, 5 * s, c); }
function flower(g, x, y, c) { R(g, x, y, 1, 4, C.leaf); R(g, x - 1, y - 2, 3, 1, c); R(g, x, y - 3, 1, 3, c); R(g, x, y - 2, 1, 1, C.butter); }
function hill(g, W, base, amp, per, ph, col, H) { for (let x = 0; x < W; x++) { const y = base + Math.sin(x / per + ph) * amp; R(g, x, y, 1, H - y, col); } }
function grass(g, W, G, H, a, b, d) { R(g, 0, G - 6, W, H - G + 6, a); for (let x = 0; x < W; x += 3) R(g, x, G - 7 - (x * 7 % 3), 1, 3, a); let s = 7; for (let i = 0; i < 90; i++) { s = (s * 73 + 41) % 9973; const x = s % W, y = G + (s * 3) % Math.max(1, H - G); R(g, x, y, 1, 2, i % 3 ? b : d); R(g, x + 2, y + 1, 1, 1, b); } }
function tree(g, x, G, s, a, b) { R(g, x - 2, G - 18 * s, 4, 18 * s, "#8f5a4a"); O(g, x, G - 26 * s, 13 * s, 11 * s, b); O(g, x - 1, G - 28 * s, 12 * s, 10 * s, a); O(g, x - 5 * s, G - 32 * s, 4 * s, 3 * s, "#ffffff44"); }
function bunting(g, W, y, cols) { for (let x = 0; x < W; x++) R(g, x, y + Math.sin(x / W * Math.PI) * 9, 1, 1, C.ink); for (let i = 0; i < W / 13; i++) { const x = i * 13 + 2, yy = y + 1 + Math.sin((x + 4) / W * Math.PI) * 9; for (let r = 0; r < 8; r++) R(g, x + Math.floor(r / 2), yy + r, 9 - Math.floor(r / 2) * 2, 1, cols[i % cols.length]); } }
function floorB(g, W, G, H, a, b) { R(g, 0, G - 12, W, H, a); for (let y = G - 12, i = 0; y < H; y += 9, i++) { R(g, 0, y, W, 1, b); for (let x = (i % 2) * 17 + 8; x < W; x += 34) R(g, x, y, 1, 9, b); } }
const SCENES = {
  title(g, W, H, G) { bands(g, W, 0, G, ["#ff9ec4", "#ffb0cb", "#ffc2d2", "#ffd3d6", "#ffe3d6", "#fff0dc"]); O(g, W * .72, G - 62, 17, 17, "#fff6d8"); O(g, W * .72, G - 62, 14, 14, "#ffe39a"); hill(g, W, G - 34, 9, 21, 1, "#f7a8c9", H); hill(g, W, G - 20, 7, 15, 3, "#ef8bb6", H); tree(g, 16, G - 6, .9, "#ffc2da", "#f79bc0"); tree(g, W - 14, G - 4, 1.1, "#ffc2da", "#f79bc0"); grass(g, W, G, H, "#a5dfb8", "#7fcaa0", "#c9f0cf"); for (let i = 0; i < 16; i++) flower(g, rnd(i) * W, G + 6 + rnd(i + 50) * (H - G - 10), [C.hot, C.white, C.lav][i % 3]); },
  bedroom(g, W, H, G) { R(g, 0, 0, W, G, "#ffe0ea"); for (let x = 0; x < W; x += 12) R(g, x, 0, 5, G, "#ffd3e2"); for (let y = 8; y < G - 30; y += 22) for (let x = 8; x < W; x += 24) { R(g, x, y, 1, 1, C.pink); R(g, x + 2, y, 1, 1, C.pink); R(g, x, y + 1, 3, 1, C.pink); R(g, x + 1, y + 2, 1, 1, C.pink); }
    const wx = Math.round(W / 2 - 30), wy = G - 118; R(g, wx - 3, wy - 3, 66, 60, C.ink); R(g, wx - 2, wy - 2, 64, 58, C.white); g.save(); g.beginPath(); g.rect(wx, wy, 60, 54); g.clip(); g.translate(wx, wy); bands(g, 60, 0, 54, ["#ffc3a8", "#ffd3a6", "#ffe3ac", "#fff0c4"]); O(g, 30, 42, 15, 15, "#fffbe6"); O(g, 30, 42, 12, 12, "#ffd672"); hill(g, 60, 44, 3, 9, 0, "#a5dfb8", 60); cloud(g, 14, 14, .6, "#fff", "#ffe1d0"); g.restore(); R(g, wx + 29, wy, 2, 54, C.white); R(g, wx, wy + 26, 60, 2, C.white); R(g, wx - 5, wy + 55, 70, 4, C.ink); R(g, wx - 4, wy + 55, 68, 3, C.cream);
    for (const s of [0, 1]) { const cx = s ? wx + 53 : wx - 9; for (let r = 0; r < 62; r++) { const w = 17 - Math.round(Math.sin(Math.min(r, 40) / 40 * Math.PI) * 6); R(g, s ? cx + 17 - w : cx, wy - 6 + r, w, 1, r % 9 < 6 ? C.pink : "#ff8db9"); } } R(g, wx - 12, wy - 8, 84, 3, C.berry);
    floorB(g, W, G, H, "#f0b98f", "#d99c72"); O(g, W / 2, G + 14, 52, 15, C.hot); O(g, W / 2, G + 13, 49, 13, C.blush); O(g, W / 2, G + 13, 38, 9, C.pink); O(g, W / 2, G + 13, 34, 7, C.blush);
    // bed
    R(g, -4, G - 46, 7, 44, C.ink); R(g, -4, G - 45, 6, 42, "#c77b5a"); R(g, 0, G - 26, 34, 24, C.ink); R(g, 0, G - 25, 33, 12, C.white); R(g, 0, G - 17, 33, 14, C.lav); R(g, 0, G - 17, 33, 2, "#e4d8ff"); for (let i = 0; i < 4; i++) R(g, 4 + i * 8, G - 11, 2, 2, C.white); O(g, 9, G - 28, 9, 5, C.ink); O(g, 9, G - 28, 8, 4, C.cream);
    // shelf with plant
    R(g, W - 27, G - 48, 27, 46, C.ink); R(g, W - 26, G - 47, 26, 44, "#d99c72"); for (const y of [G - 44, G - 30, G - 16]) { R(g, W - 24, y, 24, 11, "#a8643c"); for (let i = 0; i < 6; i++) R(g, W - 23 + i * 4, y + 2 + (i * 5 % 3), 3, 9 - (i * 5 % 3), [C.hot, C.mint, C.butter, C.lav, C.cream, C.sky][(i + y) % 6 < 0 ? 0 : Math.abs(i + y) % 6]); } R(g, W - 20, G - 55, 10, 8, C.ink); R(g, W - 19, G - 54, 8, 7, C.hot); O(g, W - 15, G - 60, 7, 6, C.leaf); O(g, W - 17, G - 62, 3, 3, C.mint); },
  meadow(g, W, H, G) { bands(g, W, 0, G, ["#8fcaff", "#a4d5ff", "#badfff", "#d2ebff", "#eaf6ff"]); O(g, 24, G - 128, 13, 13, "#fff6d8"); O(g, 24, G - 128, 10, 10, C.butter); hill(g, W, G - 36, 8, 24, 0, "#bfe9c4", H); hill(g, W, G - 22, 6, 17, 2, "#a0dcae", H); tree(g, W - 20, G - 6, 1.5, "#ffc2da", "#f79bc0"); tree(g, 12, G - 8, .9, "#8fd6a4", "#6cc08a"); grass(g, W, G, H, "#8fd6a4", "#6cc08a", "#c4f0c8"); for (let i = 0; i < 20; i++) flower(g, rnd(i + 9) * W, G + 4 + rnd(i + 70) * (H - G - 8), [C.hot, C.white, C.butter, C.lav][i % 4]); },
  museum(g, W, H, G) { bands(g, W, 0, G, ["#8fcaff", "#a9d8ff", "#c6e6ff", "#ffe1ea", "#ffd3e2"]);
    // arch bridge over the river
    const ry = G - 30; for (let x = 0; x < W; x++) { const y = ry - 4 - Math.max(0, Math.sin((x - 4) / (W * .55) * Math.PI)) * 26 * (x < W * .57 ? 1 : 0); R(g, x, y, 1, 2, C.berry); if (x % 6 === 0) R(g, x, y, 1, ry - y, C.pink); } R(g, 0, ry - 4, W, 3, C.berry); R(g, 0, ry, W, 24, "#8cc7f2"); for (let i = 0; i < 26; i++) R(g, (i * 31) % W, ry + 2 + (i * 7) % 20, 7, 1, i % 2 ? "#c6e6ff" : "#6fb2e6");
    const bx = Math.round(W * .36), bw = W - bx + 2; R(g, bx - 1, G - 85, bw, 83, C.ink); R(g, bx, G - 84, bw, 80, "#fbe6dc"); R(g, bx, G - 84, bw, 5, C.hot); for (let y = G - 72; y < G - 22; y += 13) for (let x = bx + 5; x < W; x += 13) { R(g, x, y, 10, 10, "#7fb9e6"); R(g, x + 1, y + 1, 3, 5, "#d6efff"); } R(g, bx + 22, G - 24, 24, 20, C.ink); R(g, bx + 23, G - 23, 10, 19, "#ffe9a8"); R(g, bx + 35, G - 23, 10, 19, "#ffe9a8"); R(g, bx + 16, G - 27, 36, 4, C.berry);
    R(g, 0, G - 6, W, H, "#f5cfc4"); for (let y = G - 6, i = 0; y < H; y += 8, i++) { R(g, 0, y, W, 1, "#e3b1a6"); for (let x = (i % 2) * 9; x < W; x += 18) R(g, x, y, 1, 8, "#e3b1a6"); } },
  shops(g, W, H, G) { bands(g, W, 0, G, ["#8fcaff", "#a9d8ff", "#c6e6ff", "#ffe1ea", "#ffd3e2"]); const w = Math.ceil(W / 3);
    [["#ffb3cf", C.hot, 84], ["#d9c8ff", C.plum, 94], ["#b9ecd6", C.leaf, 80]].forEach(([wall, trim, h], i) => { const x = i * w; R(g, x, G - h, w + 1, h, C.ink); R(g, x + 1, G - h + 1, w - 1, h, wall); R(g, x + 1, G - h + 1, w - 1, 4, trim); R(g, x + 6, G - h + 11, w - 12, 13, C.ink); R(g, x + 7, G - h + 12, w - 14, 11, C.cream);
      const cx = x + (w >> 1), sy = G - h + 14; if (i === 0) { R(g, cx - 3, sy, 3, 3, C.hot); R(g, cx + 1, sy, 3, 3, C.hot); R(g, cx - 3, sy + 2, 7, 2, C.hot); R(g, cx - 1, sy + 4, 3, 2, C.hot); } else if (i === 1) { R(g, cx - 1, sy, 3, 4, "#e8405f"); R(g, cx - 2, sy + 4, 5, 3, C.gold); } else { R(g, cx, sy, 1, 7, C.leaf); R(g, cx - 3, sy + 3, 7, 1, C.leaf); R(g, cx - 1, sy + 2, 3, 3, C.leaf); }
      for (let k = 0; k < w - 4; k++) R(g, x + 2 + k, G - 54, 1, 9 + (k % 8 < 4 ? 2 : 0), k % 8 < 4 ? trim : C.white); R(g, x + 2, G - 55, w - 4, 1, C.ink);
      R(g, x + 5, G - 40, w - 10, 34, C.ink); R(g, x + 6, G - 39, w - 10 - 14, 24, "#d6efff"); R(g, x + 7, G - 38, 3, 12, C.white); R(g, x + w - 17, G - 39, 11, 33, "#ffe9a8"); R(g, x + w - 9, G - 23, 2, 3, C.ink); R(g, x + 6, G - 15, w - 24, 9, trim);
      for (let q = 0; q < 2; q++) { R(g, x + 9 + q * 6, G - 22, 4, 7, [C.hot, C.gold, C.lav, C.mint][(i + q) % 4]); R(g, x + 10 + q * 6, G - 25, 2, 3, C.ink); } });
    R(g, 0, G - 6, W, H, "#f7d6e0"); for (let y = G - 6, i = 0; y < H; y += 10, i++) for (let x = (i % 2) * 10; x < W; x += 20) R(g, x, y, 10, 10, "#ffe7ee"); R(g, 0, G - 6, W, 1, C.berry); },
  rooftops(g, W, H, G) { bands(g, W, 0, G, ["#8e6bc0", "#b27bc6", "#d98cc2", "#f7a2b8", "#ffbfa9", "#ffdca8"]); O(g, W * .3, G - 40, 20, 20, "#fff0c0"); O(g, W * .3, G - 40, 17, 17, "#ffd672"); const hs = [44, 62, 38, 54, 70, 46, 58]; hs.forEach((h, i) => { const w = Math.ceil(W / 7) + 1, x = i * (w - 1); R(g, x, G - h, w, h, i % 2 ? "#a3568f" : "#8c4684"); for (let y = G - h + 5; y < G - 10; y += 8) for (let q = 0; q < 2; q++) R(g, x + 4 + q * 7, y, 3, 4, (i * 3 + y + q) % 3 ? "#ffd98a" : "#6f3570"); }); R(g, 0, G - 10, W, H, "#d77f9d"); R(g, 0, G - 10, W, 3, "#f3a5b9"); for (let y = G - 2, i = 0; y < H; y += 7, i++) for (let x = (i % 2) * 6 - 6; x < W; x += 12) { R(g, x, y, 11, 1, "#bd638a"); R(g, x, y, 1, 6, "#bd638a"); } },
  theater(g, W, H, G, doom) { R(g, 0, 0, W, G, "#4a2350"); for (let y = 0; y < G; y += 10) for (let x = (y / 10 % 2) * 6; x < W; x += 12) R(g, x, y, 2, 2, "#5b2d62"); const sx = 16, sw = W - 32, sy = G - 122; R(g, sx - 3, sy - 3, sw + 6, 74, C.gold); R(g, sx, sy, sw, 68, "#fff6ee"); g.save(); g.beginPath(); g.rect(sx, sy, sw, 68); g.clip(); g.translate(sx, sy); if (doom) { bands(g, sw, 0, 60, ["#16323a", "#1f4d4d", "#2f7560", "#5fc48e"]); O(g, sw / 2, 18, 15, 8, "#8ff0b4"); O(g, sw / 2, 18, 10, 5, "#e6ffe9"); for (const [lx, d] of [[sw * .3, -1], [sw * .68, 1]]) { L(g, lx, 14, lx + 5 * d, 28, "#e6ffe9", 2); L(g, lx + 5 * d, 28, lx + 1 * d, 32, "#e6ffe9", 2); L(g, lx + 1 * d, 32, lx + 7 * d, 48, "#e6ffe9", 2); } for (let k = 0; k * 9 < sw; k++) { const h = 14 + (k * 7) % 19; R(g, k * 9, 68 - h, 8, h, "#12222b"); for (let y = 68 - h + 3; y < 66; y += 5) R(g, k * 9 + 2 + (y + k) % 4, y, 2, 2, "#ffd672"); } } else { bands(g, sw, 0, 60, ["#8fe0c8", "#aeebcf", "#d3f5d8", "#fff3c9"]); O(g, sw / 2, 34, 11, 11, "#ffd672"); hill(g, sw, 44, 5, 8, 0, "#5fb98c", 80); hill(g, sw, 54, 4, 6, 2, "#3f9a72", 80); for (const [x, d] of [[8, 1], [sw - 10, -1]]) { L(g, x, 66, x + 5 * d, 22, "#8f5a4a", 3); for (let k = 0; k < 5; k++) { const an = k / 4 * Math.PI; L(g, x + 5 * d, 22, x + 5 * d + Math.cos(an) * 14, 22 - Math.sin(an) * 7 + 6, "#2f8a63", 2); } } } g.restore();
    for (const s of [0, 1]) for (let x = 0; x < 15; x++) { const X = s ? W - 1 - x : x; R(g, X, sy - 16, 1, G - sy + 10, x % 5 < 3 ? C.hot : C.berry); } for (let x = 0; x < W; x++) R(g, x, sy - 24, 1, 14 + Math.abs(Math.sin(x / 9)) * 6, x % 5 < 3 ? C.hot : C.berry); R(g, 0, sy - 25, W, 3, C.gold);
    for (let r = 0; r < 2; r++) for (let x = -4 + r * 8; x < W; x += 17) { R(g, x, G - 42 + r * 14, 15, 30, C.ink); R(g, x + 1, G - 41 + r * 14, 13, 30, r ? C.berry : "#8f2759"); R(g, x + 3, G - 39 + r * 14, 9, 2, r ? C.hot : C.berry); } R(g, 0, G - 10, W, H, "#7a2f63"); for (let y = G - 10; y < H; y += 6) for (let x = (y % 12) ; x < W; x += 12) R(g, x, y, 2, 2, "#93407a"); },
  theater2(g, W, H, G) { SCENES.theater(g, W, H, G, true); },
  night(g, W, H, G) { bands(g, W, 0, G, ["#2e1f57", "#3c2868", "#4e3179", "#6a3d88", "#8b4c93"]); let s = 5; for (let i = 0; i < 46; i++) { s = (s * 71 + 37) % 9973; R(g, s % W, (s * 7) % (G - 50), 1, 1, i % 4 ? "#ffe9ff" : C.butter); } O(g, W - 28, G - 122, 13, 13, "#fff6d8"); O(g, W - 23, G - 126, 11, 11, "#3c2868"); hill(g, W, G - 30, 7, 19, 1, "#4a2c6e", H); hill(g, W, G - 18, 5, 14, 4, "#5a3480", H);
    for (const x of [8, W - 10]) { R(g, x, G - 74, 3, 70, "#8f5a4a"); } for (let x = 9; x < W - 8; x++) { const y = G - 72 + Math.sin((x - 9) / (W - 17) * Math.PI) * 16; R(g, x, y, 1, 1, "#ffdba8"); if (x % 11 === 0) { O(g, x + .5, y + 4, 4, 4, "#ffd67255"); O(g, x + .5, y + 4, 2, 2.5, "#fff0b8"); } }
    grass(g, W, G, H, "#4b8a86", "#3c7678", "#6bab9a"); for (let i = 0; i < 12; i++) flower(g, rnd(i + 3) * W, G + 5 + rnd(i + 30) * (H - G - 8), [C.pink, C.lav][i % 2]); },
  cozy(g, W, H, G) { R(g, 0, 0, W, G, "#5b3a78"); for (let x = 0; x < W; x += 12) R(g, x, 0, 5, G, "#63417f"); const wx = 14, wy = G - 116; R(g, wx - 3, wy - 3, 46, 52, C.ink); R(g, wx - 2, wy - 2, 44, 50, C.cream); g.save(); g.beginPath(); g.rect(wx, wy, 40, 46); g.clip(); g.translate(wx, wy); bands(g, 40, 0, 46, ["#2e1f57", "#3c2868", "#4e3179"]); for (let i = 0; i < 14; i++) R(g, rnd(i) * 40, rnd(i + 20) * 40, 1, 1, "#ffe9ff"); O(g, 28, 14, 7, 7, "#fff6d8"); O(g, 31, 12, 6, 6, "#2e1f57"); g.restore(); R(g, wx + 19, wy, 2, 46, C.cream); R(g, wx, wy + 22, 40, 2, C.cream);
    for (let x = 0; x < W; x++) { const y = G - 132 + Math.abs(Math.sin(x / 21)) * 8; R(g, x, y, 1, 1, "#ffdba8"); if (x % 9 === 4) { O(g, x + .5, y + 3, 3.5, 3.5, "#ffd67244"); R(g, x, y + 1, 2, 3, [C.butter, C.pink, C.mint, C.sky][(x / 9 | 0) % 4]); } }
    O(g, W - 22, G - 74, 26, 30, "#ffd67226"); R(g, W - 23, G - 66, 3, 64, C.ink); R(g, W - 22, G - 66, 1, 64, "#c77b5a"); for (let r = 0; r < 16; r++) R(g, W - 28 - r / 2, G - 82 + r, 13 + r, 1, C.butter); R(g, W - 36, G - 66, 29, 1, C.gold);
    floorB(g, W, G, H, "#b5775f", "#99604d"); R(g, 14, G - 42, 82, 38, C.ink); R(g, 15, G - 41, 80, 22, C.pink); R(g, 9, G - 28, 12, 25, C.ink); R(g, 10, G - 27, 10, 23, C.hot); R(g, 90, G - 28, 12, 25, C.ink); R(g, 91, G - 27, 10, 23, C.hot); R(g, 21, G - 22, 69, 18, "#ff8db9"); R(g, 55, G - 22, 1, 12, C.hot); R(g, 21, G - 10, 69, 6, C.hot); R(g, 24, G - 35, 14, 13, C.ink); R(g, 25, G - 34, 12, 12, C.lav); R(g, 74, G - 35, 14, 13, C.ink); R(g, 75, G - 34, 12, 12, C.butter);
    O(g, W / 2, G + 14, 52, 15, C.plum); O(g, W / 2, G + 13, 49, 13, C.lav); O(g, W / 2, G + 13, 36, 9, "#b79cf5"); },
  party(g, W, H, G) { R(g, 0, 0, W, G, "#ffc2da"); for (let y = 0; y < G; y += 14) for (let x = (y / 14 % 2) * 9; x < W; x += 18) { R(g, x, y, 3, 3, "#ffd3e4"); } bunting(g, W, 40, [C.hot, C.butter, C.mint, C.lav]); floorB(g, W, G, H, "#f7c7a5", "#e2a984"); for (const [x, y, c] of [[10, 118, C.hot], [22, 132, C.lav], [W - 12, 120, C.butter], [W - 24, 136, C.mint]]) { L(g, x, G - y + 10, x + 2, G - 60, C.ink); O(g, x + .5, G - y, 9, 11, C.ink); O(g, x + .5, G - y, 8, 10, c); O(g, x - 2, G - y - 4, 2, 3, C.white); }
    R(g, W / 2 - 34, G - 32, 68, 30, C.ink); R(g, W / 2 - 33, G - 31, 66, 28, C.white); for (let x = 0; x < 66; x += 6) R(g, W / 2 - 33 + x, G - 31, 3, 28, C.blush); R(g, W / 2 - 33, G - 31, 66, 5, C.pink); drawCake(g, Math.round(W / 2), G - 32); }
};
function drawCake(g, cx, by) { const t = (y, w, h, a) => { R(g, cx - w / 2 - 1, y - h - 1, w + 2, h + 1, C.ink); R(g, cx - w / 2, y - h, w, h, a); R(g, cx - w / 2, y - h, w, 4, C.white); for (let x = 0; x < w; x += 6) R(g, cx - w / 2 + x + 1, y - h + 4, 3, 2 + (x % 4), C.white); }; t(by, 48, 18, C.pink); t(by - 18, 32, 14, C.hot); for (let i = 0; i < 3; i++) { const x = cx - 10 + i * 9; R(g, x, by - 42, 2, 9, [C.sky, C.butter, C.mint][i]); O(g, x + 1, by - 45, 1.6, 2.6, C.butter); } }
const sceneCache = {};
function sceneArt(name, W, H, G) { const k = [name, W, H, G].join(); if (!sceneCache[k]) { const [c, g] = mk(W, H); SCENES[name](g, W, H, G); sceneCache[k] = c; } return sceneCache[k]; }
function pic(src, scale, cls) { const [c, g] = mk(src.width, src.height); g.drawImage(src, 0, 0); c.style.width = src.width * scale + "px"; c.style.height = src.height * scale + "px"; c.className = "px " + (cls || ""); return c; }
icon("paw", g => { O(g, 16, 20, 7, 6, C.white); for (const [x, y] of [[8, 13], [13, 8], [19, 8], [24, 13]]) O(g, x, y, 3, 3.6, C.white); }, "#ff8db9");
for (const [n, f] of [["off", 0], ["lit1", 1], ["lit2", 2]]) { const [c, g] = mk(16, 28); R(g, 5, 11, 6, 15, C.sky); for (let y = 12; y < 26; y += 5) { R(g, 5, y, 6, 2, C.white); } R(g, 7, 9, 2, 2, C.ink); if (f) { O(g, 8, f === 1 ? 5.5 : 5, f === 1 ? 3 : 2.6, f === 1 ? 4 : 4.5, C.gold); O(g, 8, 6.5, 1.6, 2.4, "#fff3b8"); } outline(c, C.ink); IC[n] = c; }
