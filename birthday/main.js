"use strict";
/* ================= THE DAY: edit words and plans here ================= */
const GIFTS = {
  morning: { when: "Morning", wrap: 0, scene: "bedroom", pick: true, opts: [
    { id: "home", icon: "home", name: "Cozy at home", list: ["Harvest Bread Co. sandwiches", "Coffee at home", "Stay in and read"] },
    { id: "cxt", icon: "cxt", name: "Out to CxT", list: ["CxT coffee", "Bring Harvest Bread Co. sandwiches", "Read there"] } ] },
  midday: { when: "Midday", wrap: 1, scene: "museum", pick: true, opts: [
    { id: "museum", icon: "museum", name: "Riverfront Museum" },
    { id: "shop", icon: "shop", name: "Shopping trip", scene: "shops", list: ["Target", "Ulta", "Sephora"] } ] },
  movie: { when: "Movie time", wrap: 2, scene: "theater", pick: true, opts: [
    { id: "movie", icon: "movie", name: "Jumanji" },
    { id: "doom", icon: "hero", name: "Avengers: Doomsday", scene: "theater2" } ] },
  dinner: { when: "Dinner", wrap: 3, scene: "night", pick: true, opts: [
    { id: "radish", icon: "radish", name: "The Pickled Radish" },
    { id: "chez", icon: "chez", name: "2Chez" } ] },
  late: { when: "Back at home", wrap: 4, scene: "cozy", pick: true, opts: [
    { id: "slush", icon: "slush", name: "Show night", list: ["Watch a show", "Sonic slushies"] },
    { id: "cocoa", icon: "cocoa", name: "Reading night", list: ["Books", "Hot chocolate"] } ] }
};
const S = "sunni", T = "laura", A = "stormi";
const STEPS = [
  /* morning */
  { say: "bedroom", music: "day", lines: [[S, "Wake up wake up WAKE UP! Jordan! It's your birthday!"], [T, "Good morning. I washed my paws for this. Please notice the paws."], [A, "It is so early."], [S, "Ben planned you a whole day! But it's a SECRET and we are GUARDING it."], [T, "Win our little games, and you get to pull a bow. Every bow shows you the next part of the plan."], [A, "First one's a crossword. Every single clue is about you. Or us."]] },
  { game: "cross", scene: "bedroom" },
  { say: "bedroom", music: "day", lines: [[T, "You did it! Now for the very first bow... where's the bow?"], [S, "I put it under a cup so it would be safe!"], [S, "Then I moved the cups. For fun."], [A, "Keep your eye on it. Sunni is quick."]] },
  { game: "cups", scene: "bedroom" },
  { say: "bedroom", music: "day", lines: [[S, "Aw, you found it! Okay. Bow time. BOW TIME!"], [T, "Give it a good pull. I tied it myself, and I am very proud of it."]] },
  { gift: "morning" },
  { say: "bedroom", music: "day", lines: { home: [[A, "Home. Where the laps are. Correct answer."], [S, "I will be helping with the sandwiches."], [T, "And I will be on the good blanket, looking soft."]], cxt: [[T, "Cold brew out on the town. Very chic."], [S, "Bring me back one entire sandwich."], [T, "And bring me back a compliment."]] }, from: "morning" },
  { wait: "morning" },
  /* midday */
  { say: "meadow", music: "day", lines: [[T, "Fed and caffeinated! On to the middle of the day."], [S, "I made you a painting! Well, I found the paint. Then I mixed it. All of it."], [A, "Every tube. On purpose."]] },
  { game: "pour", scene: "meadow" },
  { say: "meadow", music: "day", lines: [[T, "Beautiful. Now for your next bow... wait."], [A, "Sunni. What's in your mouth?"], [S, "Nuffing."], [T, "Win it back. Sunni can't resist a matching game."]] },
  { game: "pairs", scene: "meadow" },
  { say: "meadow", music: "day", lines: [[S, "Ptoo! Okay, okay. One bow. Only a little bit chewed."], [T, "I fluffed it. You can hardly see the teeth marks. Go on, pull!"]] },
  { gift: "midday" },
  { say: "museum", music: "day", lines: { museum: [[A, "Quiet. Dim. Lots of benches. A museum is just a nap with walls."], [S, "The rule is touch NOTHING. I've been told that so many times."], [T, "If anyone asks, I belong in the art wing."]], shop: [[T, "Target, Ulta AND Sephora? I have never been prouder."], [S, "Get me something from Target! I don't need anything. That's the whole point."], [A, "No glitter. Sunni eats glitter."], [T, "One highlighter for me, please. For my paws."]] }, from: "midday" },
  { wait: "midday" },
  /* movie */
  { say: "rooftops", music: "evening", lines: [[T, "Ooh, look at that sky. Time for the next part of the plan."], [S, "I put the numbers in order for you! Then I sat on them."], [A, "I was never very good with numbers. That's your job. I can only count when I don't get enough treats."]] },
  { game: "sudoku", scene: "rooftops" },
  { say: "rooftops", music: "evening", lines: [[T, "So smart! One more test before the bow."], [A, "Do you speak cat?"], [S, "Repeat after us! MEOW!"]] },
  { game: "simon", scene: "rooftops" },
  { say: "rooftops", music: "evening", lines: [[A, "Your accent is terrible. I loved it."], [T, "Ignore Stormi. You sounded beautiful. We should do duets."], [T, "Now pull the bow!"]] },
  { gift: "movie" },
  { say: "theater", music: "evening", lines: { movie: [[S, "A JUNGLE movie? My old name was CHEETAH. I was born for this."], [A, "You were born for the couch."], [T, "Save me the good seat. All of them are the good seat."]], doom: [[S, "Superheroes! I can fly, too. Off the counter."], [A, "It's called DOOMSDAY. Finally, a movie that gets me."], [T, "I'd look amazing in a cape. Just saying."]] }, from: "movie" },
  { wait: "movie" },
  /* dinner */
  { say: "night", music: "evening", lines: [[T, "The stars are out, and somebody's tummy is rumbling."], [S, "It's mine. It's always mine."], [A, "There's a picture hiding in this next one. Handsome face. You'll see."]] },
  { game: "nono", scene: "night" },
  { say: "night", music: "evening", lines: [[A, "Told you. Gorgeous."], [T, "And where is MY picture, exactly?"], [S, "I got you some string lights! I only played with them a little."], [T, "They're in a knot. Turn the pieces until every bulb is lit."]] },
  { game: "lights", scene: "night" },
  { say: "night", music: "evening", lines: [[T, "So pretty! Now pull the bow. It's picking time again."]] },
  { gift: "dinner" },
  { say: "night", music: "evening", lines: { radish: [[S, "The Pickled Radish! I don't know what a radish is and I want nine."], [T, "Excellent taste, as always. Wear the cute shoes."]], chez: [[T, "2Chez! Excellent taste, as always."], [S, "Dessert first. That's birthday law."], [T, "Wear the cute shoes."]] }, from: "dinner" },
  { wait: "dinner" },
  /* home from dinner */
  { say: "cozy", music: "evening", lines: [[S, "You're home! You're HOME! Did you bring me any?"], [T, "Welcome back, gorgeous. I kept your spot warm."], [A, "We were left alone with the fridge magnets. Sunni happened to them."], [T, "Every word is on the floor! Could you sort them into groups? I'd do it, but... paws."]] },
  { game: "groups", scene: "cozy" },
  { say: "cozy", music: "evening", lines: [[T, "So organized. I could cry. Now, the very last bow."], [A, "I hid it inside a picture. Sunni will never find it there."], [S, "I found it four times."]] },
  { game: "nono2", scene: "cozy" },
  { say: "cozy", music: "evening", lines: [[S, "There it is! LAST BOW! Pull it, pull it!"], [T, "I saved the prettiest one for last."]] },
  { gift: "late" },
  { say: "cozy", music: "evening", lines: { slush: [[S, "Slushies! I call the blue one."], [A, "A show means sitting still. I approve."], [T, "I get to pick the show. Something with ball gowns."]], cocoa: [[T, "Hot chocolate and a good book. So cozy."], [A, "Finally. A lap that isn't going anywhere."]] }, from: "late" },
  /* cake */
  { say: "party", music: "day", lines: [[S, "That's the whole plan! But WAIT."], [T, "There's cake. The candles are being a little difficult."], [A, "Light all nine and you get a wish."]] },
  { game: "candles", scene: "party" },
  { say: "party", music: "birthday", party: true, lines: [[S, "HAPPY BIRTHDAY, JORDAN!!!"], [T, "We hope today was as lovely as you are."], [T, "And you are very, very lovely."], [A, "You're our favorite. Don't tell the others I said that."]] },
  { end: true }
];
const WAITS = { // the stopping points: she can close the app here and it stays put
  morning: { scene: "bedroom", h: "Enjoy your morning!", ask: "Are you sure? Coffee, sandwiches AND reading?" },
  midday: { scene: "museum", h: "Have fun at the museum!", ask: "Are you sure you've seen the museum?",
    shop: { scene: "shops", h: "Have fun shopping!", ask: "Are you sure you're done shopping? Even the clearance shelf?" } },
  movie: { scene: "theater", h: "Enjoy the movie!", ask: "Are you sure you've seen the movie?",
    doom: { scene: "theater2", h: "Enjoy the movie!", ask: "Are you sure you've seen the movie? Did the world end?" } },
  dinner: { scene: "night", h: "Enjoy your dinner!", ask: "Are you sure you're home from dinner?", p: "Open this back up when you're home from dinner." }
};

/* ================= saving ================= */
const TEST = /[?&#]test/.test(location.href), KEY = TEST ? "birthday-test2" : "birthday-v2";
let save; try { save = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} 
if (!save || typeof save.step !== "number" || save.step >= STEPS.length) save = { step: 0, picks: {}, games: {}, sound: true };
if (save.picks.dinner === "cyds") save.picks.dinner = "chez"; // renamed option
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
Sound.set(save.sound !== false);

/* ================= stage (canvas) ================= */
const $ = s => document.querySelector(s), app = $("#app"), cv = $("#stage"), g = cv.getContext("2d"), ui = $("#ui");
/* iPhone home-screen apps report a height that is too short by the status bar, which left a flat strip at the bottom. Use the real screen height there. */
function fit() { const full = navigator.standalone === true && innerHeight > innerWidth; document.documentElement.style.setProperty("--H", full ? Math.max(innerHeight, screen.height) + "px" : "100dvh"); } fit();
const PX = 3; let W = 130, H = 281, G = 189, ground = 189, scene = "title", fade = 0, tick = 0, bits = [], gift = null, talking = null, napping = false;
const cats = Object.keys(CATS).map((id, i) => ({ id, x: -30 - i * 34, tx: 0, dir: 1, mode: "sit", t: 60 + i * 70, hop: 0, dy: 0 }));
const cat = id => cats.find(c => c.id === id);
function size() { const r = app.getBoundingClientRect(); W = Math.ceil(r.width / PX); H = Math.ceil(r.height / PX); cv.width = W; cv.height = H; cv.style.width = W * PX + "px"; cv.style.height = H * PX + "px"; g.imageSmoothingEnabled = false; G = Math.round(H - Math.max(74, H * .32)); for (const k in sceneCache) delete sceneCache[k]; placeGround(); if (gift && !gift.opened) gift.y = Math.min(gift.y, gift.ty = G + 14); }
function placeGround() { const p = $(".game"); ground = p ? Math.round((app.clientHeight - p.offsetHeight) / PX) - 1 : G; const w = $(".wait"); if (w) ground = Math.min(G, Math.round((w.offsetTop - 6) / PX)); }
const tight = () => { const b = $("#bar"); return !!$(".game") && (ground - 36) * PX < b.offsetTop + b.offsetHeight; }; // no room under the corner buttons: cats scoot left
const slots = () => tight() ? [W * .13, W * .34, W * .55] : [W * .17, W * .5, W * .83];
function gather(xs, dy) { cats.forEach((c, i) => { c.tx = xs[i]; c.ty = dy ? dy[i] : 0; c.mode = "walk"; c.stay = true; }); }
function roam() { slots().forEach((x, i) => { const c = cats[i]; c.tx = x; c.ty = 0; c.mode = "walk"; c.stay = false; }); }
function cheer(ms = 1800) { cats.forEach(c => { c.mode = "cheer"; c.t = ms / 33; }); }
function confetti(n, x, y, up) { for (let i = 0; i < n; i++) bits.push({ x: x ?? Math.random() * W, y: y ?? -Math.random() * 60, vx: (Math.random() - .5) * (up ? 4 : 1), vy: up ? -Math.random() * 4 - 1 : .6 + Math.random(), c: [C.hot, C.butter, C.mint, C.lav, C.white, C.sky][i % 6], s: 1 + i % 2, l: 160 }); }
function hearts(x, y) { bits.push({ x, y, vx: (Math.random() - .5) * .4, vy: -.5, c: "heart", l: 45 }); }
function brain(c, i) {
  if (c.mode === "walk") { const d = c.tx - c.x; if (Math.abs(d) < 1.2) { c.x = c.tx; c.mode = napping ? "sleep" : "sit"; c.t = 120 + Math.random() * 260; c.dir = c.x > W / 2 ? -1 : 1; } else { c.dir = d > 0 ? 1 : -1; c.x += c.dir * (Math.abs(d) > W * .6 ? 1.9 : c.id === "stormi" ? .7 : c.id === "sunni" ? 1.35 : 1); } }
  c.dy += (((c.ty) || 0) - c.dy) * .12;
  if (c.hop > 0) c.hop--;
  if (c.mode === "pet") { if (--c.t <= 0) { c.mode = Math.abs(c.tx - c.x) > 1.2 ? "walk" : napping ? "sleep" : "sit"; c.t = 150; } return; }
  if (c.mode === "cheer") { if (--c.t <= 0) { c.mode = "sit"; c.t = 150; } return; }
  if (napping && c.mode === "sleep") return;
  if (c.stay || talking || c.mode === "walk") return;
  if (--c.t <= 0) { const r = Math.random();
    if (c.mode === "sleep") { c.mode = "sit"; c.t = 120; }
    else if (r < (c.id === "stormi" ? .6 : .2)) { c.mode = "sleep"; c.t = 300 + Math.random() * 300; }
    else if (r < .85) { const o = cats.filter(q => q !== c && (q.mode === "sit" || q.mode === "sleep")); if (o.length) { const q = o[Math.random() * o.length | 0], x = c.x; c.tx = q.x; q.tx = x; c.mode = q.mode = "walk"; } else c.t = 60; }
    else { c.hop = 14; c.t = 150; } }
}
function drawCat(c, i) {
  const s = SPR[c.id]; let f; const n = tick + i * 37;
  if (c.mode === "walk") f = s.walk[(tick / 4 | 0) % 6]; else if (c.mode === "sleep") f = s.sleep[(n / 26 | 0) % 2]; else if (c.mode === "cheer") f = s.cheer[(n / 6 | 0) % 2];
  else if (c.mode === "pet") f = c.id === "sunni" ? s.cheer[(n / 5 | 0) % 2] : c.id === "stormi" && c.pets < 2 ? s.blink : c.pets > 2 ? s.cheer[(n / 7 | 0) % 2] : s.happy;
  else if (talking && talking.id === c.id && talking.live) f = (tick / 4 | 0) % 2 ? s.talk : s.sit[0]; else if (n % 130 < 5) f = s.blink; else f = s.sit[[0, 0, 1, 2, 3, 0, 0, 0][(n / 9 | 0) % 8]];
  const hop = c.mode === "cheer" ? Math.abs(Math.sin(n / 4)) * 7 : c.hop > 0 ? Math.sin(c.hop / 14 * Math.PI) * 6 : 0, x = Math.round(c.x - CW / 2), base = Math.round(ground + c.dy) + 1;
  if (!$(".game")) R(g, x + 6, base - 2, 26, 2, "rgba(91,31,69,.18)");
  g.save(); if (c.dir < 0) { g.translate(x * 2 + CW, 0); g.scale(-1, 1); } g.drawImage(f, x, base - CH - Math.round(hop)); g.restore();
  if (c.mode === "sleep" && n % 60 < 40) { const z = n % 60 / 40; const zx = Math.round(c.x - c.dir * 12 + z * 4), zy = Math.round(base - 22 - z * 9); R(g, zx, zy, 4, 1, C.white); R(g, zx + 2, zy + 1, 1, 1, C.white); R(g, zx + 1, zy + 2, 1, 1, C.white); R(g, zx, zy + 3, 4, 1, C.white); }
}
let clouds = [[20, 30, .8, .05], [90, 58, 1, .035], [150, 16, .7, .06]];
function frame() {
  tick++; cats.forEach(brain);
  g.drawImage(sceneArt(scene, W, H, G), 0, 0);
  if (["title", "meadow", "rooftops", "museum", "shops"].includes(scene)) clouds.forEach(c => { c[0] += c[3]; if (c[0] > W + 30) c[0] = -30; cloud(g, Math.round(c[0]), c[1], c[2], scene === "rooftops" ? "#ffd3e0" : "#ffffff", scene === "rooftops" ? "#f3a5c4" : scene === "title" ? "#ffe0ea" : "#d9ecfb"); });
  if (scene === "night") for (let i = 0; i < 5; i++) { const x = W / 2 + Math.sin(tick / 60 + i * 2.1) * W * .4, y = G - 20 + Math.sin(tick / 37 + i) * 14; if ((tick / 12 + i * 3 | 0) % 5) { R(g, x, y, 2, 2, "#fff3a8"); } }
  if (scene === "party" && tick % 14 === 0 && !$(".game")) confetti(1);
  if (scene === "bedroom" && tick % 9 === 0) bits.push({ x: W / 2 + (Math.random() - .5) * 50, y: G - 60, vx: .08, vy: .12, c: "#fffbe6", s: 1, l: 90 });
  if (gift) stepGift();
  const order = cats.map((c, i) => [c, i]).sort((a, b) => a[0].dy - b[0].dy);
  order.filter(([c]) => c.dy < 8).forEach(a => drawCat(...a));
  if (gift) drawPresent(g, gift.x + (gift.shake > 0 ? Math.round(Math.sin(tick * 1.7) * 2) : 0), Math.round(gift.y), gift.wrap, gift.pull, gift.open, tick);
  order.filter(([c]) => c.dy >= 8).forEach(a => drawCat(...a));
  bits = bits.filter(b => --b.l > 0 && b.y < H + 4); for (const b of bits) { b.x += b.vx; b.y += b.vy; if (b.c === "heart") { const x = Math.round(b.x), y = Math.round(b.y); R(g, x, y, 2, 2, C.hot); R(g, x + 3, y, 2, 2, C.hot); R(g, x, y + 1, 5, 2, C.hot); R(g, x + 1, y + 3, 3, 1, C.hot); R(g, x + 2, y + 4, 1, 1, C.hot); } else { if (b.vy < 1.6 && b.l < 158) b.vy += .1; b.vx *= .97; R(g, b.x, b.y, b.s, b.s, b.c); } }
  if (fade > 0) { fade -= .07; const n = Math.ceil(fade * 8); for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) R(g, x + (8 - n) / 2, y + (8 - n) / 2, n, n, C.pink); } // chunky wipe
}
let last = 0; function loop(t) { requestAnimationFrame(loop); if (t - last < 30) return; last = t - last > 200 ? t : last + 33; if (t - last > 33) last = t; frame(); }
function go(name) { if (scene !== name) { scene = name; fade = 1; } }

/* petting: tap or stroke a cat any time it is on screen, menu and wake-up screen included */
function catAt(e) { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / PX, y = (e.clientY - r.top) / PX; return y < ground + 6 && y > ground - 40 ? cats.filter(c => Math.abs(c.x - x) < 17).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] : null; }
function pet(c, quiet) {
  for (let i = 0; i < (quiet ? 1 : c.id === "laura" ? 6 : 4); i++) hearts(c.x + (Math.random() - .5) * 24, ground - 30 - Math.random() * 8);
  c.pets = c.mode === "pet" ? (c.pets || 0) + 1 : 1; c.mode = "pet"; c.t = 48; if (quiet) return;
  if (c.pets % 3 === 0) Sound.fx("purr", c.id); else Sound.fx("meow", c.id); if (c.id !== "stormi" || c.pets > 1) c.hop = 14; // Stormi plays it cool the first time
}
let stroke = null, strokeT = 0;
cv.addEventListener("pointerdown", e => { if (gift) return; const c = catAt(e); if (c) { stroke = c; strokeT = tick; pet(c); } });
cv.addEventListener("pointermove", e => { if (!stroke || gift) return; const c = catAt(e); if (c && tick - strokeT > 5) { strokeT = tick; if (c !== stroke) { stroke = c; pet(c); } else pet(c, true); } });
for (const ev of ["pointerup", "pointercancel"]) addEventListener(ev, () => { stroke = null; });

/* ================= talking ================= */
function clearUI() { ui.replaceChildren(); talking = null; }
function say(lines, done) {
  clearUI(); let i = -1, full = "", n = 0, timer; const cover = el("button", "cover"); cover.type = "button"; cover.setAttribute("aria-label", "Next");
  const box = el("div", "say"), face = el("div", "face-box"), body = el("div", "say-body"), name = el("b", "name"), text = el("p"), arrow = el("i", "more"); body.append(name, text); box.append(face, body, arrow); ui.append(cover, box);
  const show = () => { i++; if (i >= lines.length) { clearUI(); return done(); } const [id, str] = lines[i], p = CATS[id]; full = str; n = 0; name.textContent = p.name; name.style.background = p.tag; const a = pic(SPR[id].head, 3), b = pic(SPR[id].headTalk, 3, "m"); face.replaceChildren(a, b); box.setAttribute("aria-label", p.name + " says: " + str); talking = { id, live: true }; box.classList.add("live"); cat(id).hop = 12; if (cat(id).mode === "sleep") cat(id).mode = "sit"; clearInterval(timer);
    timer = setInterval(() => { if (!box.isConnected) return clearInterval(timer); n++; text.innerHTML = ""; text.append(full.slice(0, n)); const rest = el("span", "ghost", full.slice(n)); text.append(rest); if (n % 3 === 1 && /\w/.test(full[n - 1])) Sound.fx("blip", id); if (n >= full.length) finish(); }, 26); };
  const finish = () => { clearInterval(timer); text.textContent = full; box.classList.remove("live"); if (talking) talking.live = false; n = full.length; };
  cover.addEventListener("click", () => { if (n < full.length) finish(); else { Sound.fx("tap"); show(); } }); show();
}

/* ================= mini game panel ================= */
function playGame(id, done) {
  clearUI(); const def = GAMES[id], panel = el("div", "game g-" + id), head = el("div", "g-head"), face = el("div", "g-face"), msg = el("p", "g-msg"), box = el("div", "g-box"); let won = false, mt;
  const tell = (who, t, ms) => { face.replaceChildren(pic(SPR[who].head, 2)); msg.textContent = t; clearTimeout(mt); if (ms) mt = setTimeout(() => tell(def.who, def.rule), ms); };
  const api = { state: save.games[id] || (save.games[id] = {}), save: store, tell: (w, t) => tell(w, t, 4200), win() { if (won) return; won = true; clearTimeout(mt); hint.disabled = true; tell(["sunni", "laura", "stormi"][Math.random() * 3 | 0], "Yes!! You got it!"); Sound.fx("win"); cheer(2200); confetti(60); panel.classList.add("done"); setTimeout(() => { panel.classList.add("out"); setTimeout(() => { delete save.games[id]; clearUI(); placeGround(); done(); }, 380); }, id.startsWith("nono") ? 2600 : 1700); } };
  const hint = btn("small hint", "Hint", () => { Sound.fx("tap"); api.hint(); }); const side = el("div", "g-side"); side.append(hint);
  if (TEST) side.append(btn("small", "Skip", () => { if (!won) api.solve(); }));
  const t = el("div", "g-text"); t.append(el("h2", "", def.title), msg); head.append(face, t, side); panel.append(head, box); ui.append(panel); tell(def.who, def.rule); def.start(box, api); if (api.fit) { api.fit(); addEventListener("resize", function f() { if (!panel.isConnected) return removeEventListener("resize", f); api.fit(); }); } placeGround(); roam(); Sound.music("puzzle"); if (window.ResizeObserver) new ResizeObserver(placeGround).observe(panel);
}

/* ================= presents ================= */
function openGift(id, done) {
  const d = GIFTS[id]; clearUI(); go(d.scene === "bedroom" ? "bedroom" : scene);
  gift = { x: W / 2, y: -20, ty: G + 14, vy: 0, wrap: d.wrap, pull: 0, open: 0, shake: 0, landed: false, opened: false, done: () => { gift = null; reveal(id, done); } };
  gather([W * .15, W * .85, W * .5], [6, 6, Math.min(48, H - G - 34)]); Sound.fx("drop");
  const pad = el("div", "pull"), tip = el("p", "tip", "Pull the bow!"); pad.append(tip); ui.append(pad); let from = null, base = 0, moved = false, lastTug = 0;
  const set = v => { if (!gift || gift.opened) return; gift.pull = Math.max(0, Math.min(1, v)); if (Math.abs(gift.pull - lastTug) > .12) { lastTug = gift.pull; Sound.fx("tug", gift.pull); } if (gift.pull >= 1) { gift.opened = true; pad.remove(); Sound.fx("open"); cats.forEach(c => c.hop = 14); } };
  pad.addEventListener("pointerdown", e => { if (!gift.landed) return; from = e.clientY; base = gift.pull; moved = false; try { pad.setPointerCapture(e.pointerId); } catch (x) {} gift.held = true; });
  pad.addEventListener("pointermove", e => { if (from === null || !gift) return; const dy = e.clientY - from; if (Math.abs(dy) > 5) moved = true; if (moved) set(base + dy / 130); });
  const up = () => { if (from === null || !gift) return; from = null; gift.held = false; if (!moved) { gift.shake = 8; set(gift.pull + .4); } }; pad.addEventListener("pointerup", up); pad.addEventListener("pointercancel", up);
}
function stepGift() {
  const p = gift; if (p.shake > 0) p.shake--;
  if (!p.landed) { p.vy += .75; p.y += p.vy; if (p.y >= p.ty) { p.y = p.ty; if (p.vy > 2.5) { p.vy *= -.38; confetti(8, p.x, p.y, true); } else p.landed = true; } }
  else if (!p.opened) { if (!p.held && p.pull > 0) p.pull = Math.max(0, p.pull - .003); if (tick % 80 === 0 && !p.held && !p.pull) p.shake = 9; }
  if (p.opened) { p.open += .02; if (p.open > .3 && p.open < .8 && tick % 2) confetti(3, p.x, p.y - 22, true); if (p.open >= 1.05) p.done(); }
}
function optCard(o, tag) { const c = el(tag, "opt"); if (tag === "button") c.type = "button"; c.append(pic(IC[o.icon], 3)); const t = el("div", "opt-t"); t.append(el("h3", "", o.name)); if (o.list) { const u = el("ul"); o.list.forEach(x => u.append(el("li", "", x))); t.append(u); } c.append(t); return c; }
function reveal(id, done) {
  const d = GIFTS[id]; clearUI(); if (!d.pick) go(d.scene); roam(); const v = el("div", "veil"), s = el("div", "sheet"); s.append(el("p", "ribbon", d.when)); v.append(s); ui.append(v);
  if (!d.pick) { const o = d.opts[0], big = el("div", "one"); big.append(pic(IC[o.icon], 5), el("h2", "", o.name)); s.append(big, btn("big", "Yay!", () => { save.picks[id] = o.id; Sound.fx("good"); clearUI(); done(); })); return; }
  s.append(el("h2", "", "You get to pick!")); choose(d, null, s, o => { save.picks[id] = o; clearUI(); done(); });
}
function choose(d, now, s, cb) { let sel = now; const row = el("div", "opts"), ok = btn("big", "This one!", () => { if (!sel) return; Sound.fx("good"); cb(sel); }); ok.disabled = !sel; const cs = d.opts.map(o => { const c = optCard(o, "button"); c.addEventListener("click", () => { sel = o.id; Sound.fx("tap"); mark(); }); row.append(c); return c; }); const mark = () => { cs.forEach((c, i) => { const on = d.opts[i].id === sel; c.classList.toggle("on", on); c.setAttribute("aria-pressed", on); }); ok.disabled = !sel; }; mark(); s.append(row, ok); }

/* ================= her day ================= */
const plan = o => o.list.map((x, i) => i && !/^(Harvest|CxT|Ulta|Sephora|Sonic)/.test(x) ? x[0].toLowerCase() + x.slice(1) : x).join(", ");
const reached = id => save.picks[id];
function dayCard(final) {
  document.querySelectorAll(".veil.day").forEach(x => x.remove()); const v = el("div", "veil day"), s = el("div", "sheet"); s.append(el("p", "ribbon", "Your birthday")); const list = el("div", "stops");
  for (const id in GIFTS) { const d = GIFTS[id], o = d.opts.find(o => o.id === reached(id)), can = o && d.pick, r = el(can ? "button" : "div", "stop"); if (can) r.type = "button"; if (o) r.append(pic(IC[o.icon], 2)); else { const [c, x] = mk(64, 56); drawPresent(x, 32, 54, d.wrap, 0, 0, 0); r.append(pic(c, 1)); } const t = el("div"); t.append(el("small", "", d.when), el("h3", "", o ? o.name : "Still a secret")); if (o && o.list) t.append(el("p", "", plan(o))); r.append(t); if (can) { r.append(el("em", "", "Change")); r.addEventListener("click", () => { Sound.fx("tap"); s.replaceChildren(el("p", "ribbon", d.when)); choose(d, o.id, s, n => { save.picks[id] = n; store(); if (STEPS[save.step].wait) run(); dayCard(final); }); }); } list.append(r); }
  s.append(list);
  if (final) { s.append(btn("big", "Send my picks", async e => { const text = "My birthday plans: " + Object.keys(GIFTS).map(id => { const d = GIFTS[id], o = d.opts.find(o => o.id === save.picks[id]); return d.when + ": " + o.name + (o.list ? " (" + plan(o) + ")" : ""); }).join(". ") + "."; const b = e.currentTarget; try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); b.textContent = "Copied!"; } } catch (x) { if (x && x.name !== "AbortError") b.textContent = "Take a screenshot!"; } }));
    let sure = false; s.append(btn("link", "Play again from the start", e => { if (!sure) { sure = true; e.currentTarget.textContent = "Tap again to start over"; return; } save = { step: 0, picks: {}, games: {}, sound: save.sound }; store(); title(); })); }
  else s.append(btn("big", "Back", () => { Sound.fx("tap"); v.remove(); }));
  v.append(s); ui.append(v);
}

/* ================= stopping points ================= */
function waitHere(id, done) {
  const d = WAITS[id][save.picks[id]] || WAITS[id]; clearUI(); go(d.scene); placeGround(); napping = true; roam(); const s = el("div", "sheet wait"); ui.append(s);
  const rest = () => { s.replaceChildren(el("h2", "", d.h), el("p", "", d.p || "The next part of the plan will be right here when you get back."), btn("big", "Continue", () => { Sound.fx("tap"); sure(); })); placeGround(); };
  const sure = () => { const no = btn("small", "Not yet", () => { Sound.fx("tap"); rest(); }), yes = btn("big", "Yes!", () => { napping = false; Sound.fx("good"); clearUI(); done(); }), row = el("div", "yn"); row.append(no, yes); s.replaceChildren(el("h2", "", d.ask), row); placeGround(); cats.forEach(c => { if (c.mode === "sleep") { c.mode = "sit"; c.t = 90; c.hop = 14; } }); };
  rest(); placeGround();
}

/* ================= flow ================= */
function run() {
  store(); const st = STEPS[save.step]; gift = null; napping = false; const next = () => { save.step++; run(); };
  $("#bar").classList.remove("hide");
  if (st.say) { const f = st.from && GIFTS[st.from].opts.find(o => o.id === save.picks[st.from]); go(f && f.scene || st.say); placeGround(); Sound.music(st.music); roam(); cats.forEach(c => c.stay = true); if (st.party) { cheer(3000); confetti(90); } say(Array.isArray(st.lines) ? st.lines : st.lines[save.picks[st.from]] || Object.values(st.lines)[0], next); }
  else if (st.game) { go(st.scene); playGame(st.game, next); }
  else if (st.wait) { Sound.music(["movie", "dinner"].includes(st.wait) ? "evening" : "day"); waitHere(st.wait, next); }
  else if (st.gift) { const before = STEPS[save.step - 1]; go(before.say); placeGround(); Sound.music(before.music); openGift(st.gift, next); }
  else { clearUI(); go("party"); placeGround(); roam(); Sound.music("birthday"); dayCard(true); }
}
/* the song that belongs to a step, so the menu plays the same one the game carries on with */
function songAt(i) { const st = STEPS[i]; return st.music || (st.game ? "puzzle" : st.end ? "birthday" : st.wait ? (["movie", "dinner"].includes(st.wait) ? "evening" : "day") : songAt(i - 1)); }
/* phones stay silent until the first tap, so that tap comes before the menu and the music is already playing there */
function wake() {
  clearUI(); gift = null; napping = true; go("title"); placeGround(); $("#bar").classList.add("hide"); slots().forEach((x, i) => { const c = cats[i]; c.x = c.tx = x; c.ty = c.dy = 0; c.mode = "sleep"; c.stay = false; });
  const b = el("button", "wake"); b.type = "button"; b.append(el("span", "", "Tap to wake the cats")); ui.append(b); Sound.music(songAt(save.step));
  b.addEventListener("click", e => { Sound.unlock(); const hit = e.clientX || e.clientY ? catAt(e) : null; napping = false; cats.forEach((c, i) => { c.mode = "sit"; c.t = 150 + i * 60; c.hop = 14; }); setTimeout(() => hit ? pet(hit) : Sound.fx("meow", "sunni"), 60); title(true); });
}
function title(awake) {
  clearUI(); gift = null; napping = false; go("title"); placeGround(); $("#bar").classList.add("hide"); if (!awake) { const xs = slots(); cats.forEach((c, i) => { c.x = -20 - i * 38; c.tx = xs[2 - i]; c.ty = 0; c.mode = "walk"; c.stay = false; }); }
  const t = el("div", "title"), h = el("h1"); h.append(el("span", "", "Happy"), el("span", "", "Birthday"), el("span", "", "Jordan!")); const b = btn("big", save.step ? "Keep going" : "Start", () => { Sound.unlock(); Sound.fx("good"); run(); }); t.append(h, b); ui.append(t); Sound.music(songAt(save.step));
}
const snd = $("#snd"), drawSnd = () => { snd.classList.toggle("off", save.sound === false); snd.setAttribute("aria-label", save.sound === false ? "Turn sound on" : "Turn sound off"); };
snd.addEventListener("click", () => { save.sound = save.sound === false; Sound.set(save.sound); store(); drawSnd(); });
$("#day").addEventListener("click", () => { const open = $(".veil.day"); if (STEPS[save.step].end) return; if (open) { open.remove(); return; } if ($(".veil") || (gift && gift.opened)) return; Sound.fx("tap"); dayCard(false); });
drawSnd(); $("#day").append(pic(IC.bow, 1));
addEventListener("resize", () => { fit(); size(); placeGround(); });
size(); save.sound === false ? title() : wake(); requestAnimationFrame(loop);
document.addEventListener("contextmenu", e => e.preventDefault());
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
