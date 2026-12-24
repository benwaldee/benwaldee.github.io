"use strict";
/* Word Out: flashcards for "name a..." party games.
   Your answers, stars and sets live in localStorage under "wordout:data". The deck arrives encrypted (see tools/deck.mjs). */
const KEY = "wordout:data", DECK = "wordout:deck", CODE = "wordout:code";
const LEVEL = { e: "Easy", m: "Medium", h: "Hard", n: "No level" }, PTS = { e: 1, m: 2, h: 3, n: 1 };
const app = document.getElementById("app");
const ICON = {
  back: "M15 5l-7 7 7 7", close: "M6 6l12 12M18 6L6 18", next: "M9 5l7 7-7 7",
  star: "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.500 9.700l5.900-.8z",
  shuffle: "M3 7h3.500c5 0 6 10 11 10H21M3 17h3.500c1.500 0 2.600-.9 3.500-2.200M13 9.200C14 7.900 15.300 7 17.500 7H21M18.500 4.500L21 7l-2.500 2.500M18.500 14.500L21 17l-2.500 2.500",
  gear: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4.800v4.400M9 14.800v4.400", check: "M5 12.500l4.500 4.500L19 7.500"
};

/* ---------- helpers ---------- */
function h(tag, props, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === "class") n.className = v;
    else if (k === "tone") n.style.setProperty("--t", `var(--${v})`);
    else if (k.startsWith("on")) n[k] = v;
    else if (k === "value") n.value = v;
    else n.setAttribute(k, v === true ? "" : v);
  }
  n.append(...kids.flat().filter(k => k != null && k !== false));
  return n;
}
function icon(name) {
  const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", name); p.setAttribute("d", ICON[name]); s.append(p); return s;
}
const iconBtn = (name, label, onclick, cls = "") => h("button", { class: "icon " + cls, "aria-label": label, onclick }, icon(name));
const btn = (text, onclick, cls = "") => h("button", { class: "btn " + cls, onclick }, text);
const norm = s => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const shuffled = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plural = (n, w = "card") => `${n} ${w}${n === 1 ? "" : "s"}`;
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
let toastT;
function toast(t) { const n = document.getElementById("toast"); n.textContent = t; n.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => n.classList.remove("show"), 2200); }
/* First tap arms a destructive button, second tap does it. */
const sure = (text, ask, fn) => { const b = btn(text, () => { if (b.dataset.armed) return fn(); b.dataset.armed = "1"; b.textContent = ask; setTimeout(() => { delete b.dataset.armed; b.textContent = text; }, 4000); }, "q bad"); return b; };

/* ---------- saved data ---------- */
const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
const obj = v => v && typeof v === "object" && !Array.isArray(v) ? v : {};
const str = (v, max) => typeof v === "string" ? v.slice(0, max) : "";
/* Everything read back (phone storage or a backup file) is rebuilt field by field, so a damaged file can't break the app. */
function clean(raw) {
  raw = obj(raw);
  const out = { v: 1, cards: Object.create(null), own: Object.create(null), sets: Object.create(null), rounds: Object.create(null), best: Object.create(null), keys: Object.create(null), opt: {} };
  for (const [id, c] of Object.entries(obj(raw.cards))) {
    const o = obj(c), n = {};
    if (typeof o.a === "string") n.a = str(o.a, 4000);
    if (str(o.q, 500)) n.q = str(o.q, 500);
    if (LEVEL[o.d]) n.d = o.d;
    if (o.star === true) n.star = true;
    if (o.off === true) n.off = true;
    if (Object.keys(n).length) out.cards[id] = n;
  }
  for (const [id, c] of Object.entries(obj(raw.own))) if (str(obj(c).q, 500)) out.own[id] = { q: str(c.q, 500), d: LEVEL[c.d] ? c.d : "n" };
  for (const [id, s] of Object.entries(obj(raw.sets))) if (str(obj(s).name, 80)) out.sets[id] = { name: str(s.name, 80), ids: [...new Set((Array.isArray(s.ids) ? s.ids : []).filter(x => typeof x === "string"))] };
  for (const [k, r] of Object.entries(obj(raw.rounds))) {
    const o = obj(r), ids = (Array.isArray(o.ids) ? o.ids : []).filter(x => typeof x === "string");
    if (ids.length) out.rounds[k] = { ids, i: Math.min(Math.max(0, o.i | 0), ids.length), res: Object.fromEntries(Object.entries(obj(o.res)).filter(([, v]) => v === 0 || v === 1)) };
  }
  for (const [k, n] of Object.entries(obj(raw.best))) if (Number.isFinite(n)) out.best[k] = n;
  for (const [k, v] of Object.entries(obj(raw.keys))) { const o = obj(v); out.keys[k] = { stars: Math.min(3, Math.max(0, o.stars | 0)), best: Number.isFinite(o.best) ? o.best : 0, star: o.star === true }; }
  const o = obj(raw.opt);
  out.opt = { shuffle: o.shuffle !== false, autostar: o.autostar !== false };
  return out;
}
let S, warned = false;
const loadState = () => { let raw = null; try { raw = JSON.parse(read(KEY)); } catch { } S = clean(raw); };
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); warned = false; }
  catch { if (!warned) toast("Couldn't save. This phone's storage is full or blocked."); warned = true; }
}
function patch(id, ch) {
  const n = { ...S.cards[id], ...ch };
  // The deck comes with an answer on each card. Only a different one is saved, and a blank one counts as different.
  if (n.a === (base.find(b => b.id === id)?.a || "")) delete n.a;
  for (const k in n) if (n[k] == null || (n[k] === "" && k !== "a") || n[k] === false) delete n[k];
  if (Object.keys(n).length) S.cards[id] = n; else delete S.cards[id];
  save();
}

/* ---------- deck ---------- */
let base = [];
const parseDeck = t => JSON.parse(t).filter(r => Array.isArray(r) && r.length >= 5).map(([id, d, src, q, ideas, a, group, why]) => ({ id, d, src, q, ideas, a: a || "", group: group || "", why: why || "" }));
const cleanCode = s => (s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
async function unlock(code) {
  const res = await fetch("deck.enc.json"); if (!res.ok) throw new Error("net");
  const d = await res.json(), un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const raw = await crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: un(d.salt), iterations: d.iter }, raw, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  let plain; try { plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: un(d.iv) }, key, un(d.data)); } catch { throw new Error("code"); }
  const text = new TextDecoder().decode(plain);
  base = parseDeck(text); keyList = null;
  try { localStorage.setItem(DECK, JSON.stringify({ v: d.v, text })); localStorage.setItem(CODE, code); } catch { }
}
/* After an app update the encrypted deck may be newer than the unlocked copy. */
async function refreshDeck(have) {
  try { const d = await (await fetch("deck.enc.json")).json(); if (d.v !== have && read(CODE)) { await unlock(read(CODE)); if (view().v === "home") render(); } } catch { }
}

/* ---------- cards and sets ---------- */
function make(b) { const c = S.cards[b.id] || {}; return { id: b.id, q: c.q || b.q, d: c.d || b.d, a: c.a ?? b.a ?? "", star: !!c.star, off: !!c.off, src: b.src, group: b.group || "", why: c.a == null ? b.why || "" : "", ideas: b.ideas || "", guess: b.src === "g" && !c.d, unsure: b.src === "u" && !c.q }; }
const everything = () => [...base, ...Object.entries(S.own).map(([id, c]) => ({ id, ...c, src: "own" }))].map(make).filter(c => !c.off);
const getCard = id => { const b = S.own[id] ? { id, ...S.own[id], src: "own" } : base.find(x => x.id === id); const c = b && make(b); return c && !c.off ? c : null; };
const BUILT = {
  all: { name: "All cards", tone: "all" }, e: { name: "Easy", tone: "e" }, m: { name: "Medium", tone: "m" }, h: { name: "Hard", tone: "h" },
  star: { name: "Starred", tone: "star" }, extra: { name: "Extra practice", tone: "n" }
};
const setInfo = k => BUILT[k] || (S.sets[k] && { name: S.sets[k].name, tone: "n", own: true });
/* "All" and the level sets hold the game's cards plus any card of yours that has a level. */
function inSet(k, all = everything()) {
  if (k === "star") return all.filter(c => c.star);
  if (k === "extra") return all.filter(c => c.src === "p");
  if (S.sets[k]) { const m = new Map(all.map(c => [c.id, c])); return S.sets[k].ids.map(id => m.get(id)).filter(Boolean); }
  const main = all.filter(c => c.src !== "p" && c.d !== "n");
  return k === "all" ? main : main.filter(c => c.d === k);
}
const FILTER = { all: ["All", () => true], star: ["Starred", c => c.star], blank: ["No answer", c => !c.a] };
const tag = c => [LEVEL[c.d], c.src === "p" ? "practice" : "", c.guess ? "level guessed" : "", c.unsure ? "wording unsure" : ""].filter(Boolean).join(", ");
function starBtn(c, after) {
  const label = on => on ? "Remove star" : "Star this card";
  const b = iconBtn("star", label(c.star), e => { e.stopPropagation(); const on = !getCard(c.id)?.star; patch(c.id, { star: on }); b.classList.toggle("on", on); b.setAttribute("aria-label", label(on)); b.setAttribute("aria-pressed", on); after?.(on); }, c.star ? "on" : "");
  b.setAttribute("aria-pressed", c.star); return b;
}

/* ---------- moving between screens (the phone's back button works too) ---------- */
let drill = null, filter = "all", find = "", flipped = false, writing = false, reloadWhenHome = false;
const KEYVIEWS = { keys: () => true, flip: () => true, key: k => keyCards(k).length, rush: k => k === "*" || keyCards(k).length };
const view = () => { const s = history.state; return s && s.v && (s.v === "home" || (KEYVIEWS[s.v] ? KEYVIEWS[s.v](s.k) : setInfo(s.k))) ? s : { v: "home" }; };
const go = (v, k) => { if (v === "set") { filter = "all"; find = ""; } history.pushState({ v, k, n: (history.state?.n || 0) + 1 }, ""); render(); scrollTo(0, 0); };
const swap = (v, k) => { history.replaceState({ v, k, n: history.state?.n || 0 }, ""); render(); scrollTo(0, 0); };
const back = () => { if (history.state?.n) history.back(); else swap("home"); };
function render() {
  stopDrill(); flipped = writing = false;
  if (!base.length && !read("wordout:skip")) return app.replaceChildren(gate());
  const s = view();
  if (s.v === "home" && reloadWhenHome) return location.reload();
  app.replaceChildren({ home, set: setPage, study, drill: drillPage, keys: keysPage, key: keyPage, flip: flipKeys, rush }[s.v](s.k));
}
const drawAgain = () => { const y = scrollY; render(); scrollTo(0, y); };

/* ---------- unlock ---------- */
function gate() {
  const inp = h("input", { placeholder: "Unlock code", "aria-label": "Unlock code", autocomplete: "off", autocapitalize: "characters", spellcheck: "false" });
  const msg = h("p", { class: "mute", role: "status" });
  const b = btn("Unlock the cards", async () => {
    const code = cleanCode(inp.value); if (!code) return inp.focus();
    b.disabled = true; msg.textContent = "Unlocking…";
    try { await unlock(code); render(); } catch (e) { b.disabled = false; msg.textContent = e.message === "code" ? "That code doesn't match. Check it and try again." : "Couldn't load the cards. Connect to the internet once, then try again."; }
  });
  inp.onkeydown = e => { if (e.key === "Enter") b.click(); };
  return h("div", { class: "page home stack" }, h("div", { class: "bar" }, h("h1", {}, "Word Out")), h("p", {}, "Paste your code once to load the game's cards. They stay on this phone and work offline."), inp, b, msg,
    h("button", { class: "btn q", onclick: () => { try { localStorage.setItem("wordout:skip", "1"); } catch { } base.length || render(); } }, "Just make my own sets"));
}

/* ---------- home ---------- */
function home() {
  const all = everything();
  const tile = k => { const i = setInfo(k), l = inSet(k, all), r = S.rounds[k], going = r && r.i > 0 && r.i < r.ids.length;
    return h("button", { class: "set " + (i.own ? "own" : k === "star" ? "star" : ""), tone: i.tone, onclick: () => go("set", k) },
      h("span", {}, h("b", {}, i.name), h("small", {}, going ? `Round in progress, ${r.i} of ${r.ids.length} done` : k === "star" && !l.length ? "Cards you miss land here" : !l.length ? "Empty" : LEVEL[k] ? plural(PTS[k], "point") + " each" : k === "all" ? "Every level" : k === "star" ? "Go back through these" : k === "extra" ? "Similar prompts" : l.some(c => !c.a) ? `${l.filter(c => !c.a).length} without an answer` : "All answered")), h("i", {}, String(l.length))); };
  const mine = Object.keys(S.sets).sort((a, b) => S.sets[a].name.localeCompare(S.sets[b].name));
  return h("div", { class: "page home stack" },
    h("div", { class: "bar" }, h("h1", { class: "grow" }, "Word Out"), iconBtn("gear", "Settings", settings)),
    keyNames().length > 0 && h("button", { class: "set", tone: "k", onclick: () => go("keys") }, h("span", {}, h("b", {}, "Keywords"), h("small", {}, "One word that answers a pile of cards")), h("i", {}, String(keyNames().length))),
    ...(base.length ? ["all", "e", "m", "h"] : ["all"]).map(tile), tile("star"),
    h("h2", {}, "My sets"), ...mine.map(tile), btn("New set", newSet, "q"),
    base.some(c => c.src === "p") && h("h2", {}, "Not from the game"), base.some(c => c.src === "p") && tile("extra"));
}
function newSet() {
  const name = h("input", { maxlength: 80, placeholder: "Geography, movies, ones I hate…" });
  const make = () => { const n = name.value.trim(); if (!n) return name.focus(); const id = uid("s"); S.sets[id] = { name: n, ids: [] }; save(); d.close(); go("set", id); };
  name.onkeydown = e => { if (e.key === "Enter") make(); };
  const d = sheet("New set", h("label", {}, "Name", name), btn("Create set", make)); name.focus();
}

/* ---------- one set ---------- */
function setPage(k) {
  const i = setInfo(k), cards = inSet(k), r = S.rounds[k], going = r && r.i > 0 && r.i < r.ids.length;
  const ul = h("ul", { class: "list" }), start = btn("", () => begin(k, chosen().map(c => c.id))), speed = btn("30-second round", () => go("drill", k), "q");
  const chosen = () => inSet(k).filter(FILTER[filter][1]);
  const draw = () => {
    const f = norm(find), pool = chosen(), l = pool.filter(c => !f || norm(c.q + " " + c.a).includes(f));
    start.textContent = (going ? "Start over with " : "Study ") + (filter === "star" ? plural(pool.length, "starred card") : plural(pool.length)); start.disabled = speed.disabled = !pool.length;
    ul.replaceChildren(...l.map(c => h("li", {}, h("button", { class: "row", onclick: () => edit(c.id, drawAgain, k) }, h("span", { class: "dot", tone: c.d }), h("span", {}, c.q, h("small", {}, c.a ? c.a.replace(/\s*\n\s*/g, ", ") : "No answer yet"))), starBtn(c, () => { if (filter === "star" || k === "star") drawAgain(); }))));
    if (!l.length) ul.append(h("li", { class: "empty" }, f ? "Nothing matches that search." : filter === "star" ? "No stars in this set yet." : filter === "blank" && cards.length ? "Every card here has an answer." : k === "star" ? "Tap the star on any card, or miss one while studying." : "No cards yet. Add some to get going."));
  };
  const seg = h("div", { class: "seg" }, Object.entries(FILTER).filter(([f]) => !(k === "star" && f === "star")).map(([f, [label]]) => h("button", { "aria-pressed": String(filter === f), onclick: e => { filter = f; for (const b of seg.children) b.setAttribute("aria-pressed", String(b === e.currentTarget)); draw(); } }, label)));
  const search = h("input", { type: "search", placeholder: "Search prompts and answers", "aria-label": "Search", value: find, oninput: () => { find = search.value; draw(); } });
  const page = h("div", { class: "page" },
    h("div", { class: "bar" }, iconBtn("back", "Back", back), h("span", { class: "grow" }), i.own && h("button", { class: "icon", "aria-label": "Rename or delete set", onclick: () => editSet(k) }, icon("gear"))),
    h("div", { class: "head " + (k === "star" ? "star" : ""), tone: i.tone }, h("h1", {}, i.name), h("p", {}, plural(cards.length) + (cards.some(c => !c.a) ? `, ${cards.filter(c => !c.a).length} without an answer` : "")),
      going && btn(`Continue, ${r.i} of ${r.ids.length} done`, () => go("study", k)), start, speed),
    toggle("Shuffle", "shuffle"), seg, h("div", { class: "stack" }, search, !["star", "extra"].includes(k) && btn("Add cards", () => i.own ? addMenu(k) : writeCards(k), "q")), ul);
  if (going) start.classList.add("q");
  draw(); return page;
}
function toggle(label, key) {
  const b = h("button", { class: "sw", role: "switch", "aria-checked": String(S.opt[key]), onclick: () => { S.opt[key] = !S.opt[key]; save(); b.setAttribute("aria-checked", String(S.opt[key])); } }, label, h("i", {})); return b;
}
function editSet(k) {
  const name = h("input", { maxlength: 80, value: S.sets[k].name });
  const only = S.sets[k].ids.filter(id => S.own[id] && getCard(id)?.d === "n" && !Object.entries(S.sets).some(([o, s]) => o !== k && s.ids.includes(id)));
  const d = sheet("Edit set", h("label", {}, "Name", name), btn("Save", () => { const n = name.value.trim(); if (!n) return name.focus(); S.sets[k].name = n; save(); d.close(); drawAgain(); }),
    h("p", { class: "mute sm" }, only.length ? `Deleting the set also deletes ${plural(only.length)} you wrote that ${only.length === 1 ? "isn't" : "aren't"} in any other set. The game's cards stay.` : "Deleting the set keeps all its cards and answers."),
    sure("Delete set", "Tap again to delete it", () => { for (const id of only) { delete S.own[id]; delete S.cards[id]; } delete S.sets[k]; delete S.rounds[k]; delete S.best[k]; save(); d.close(); back(); }));
}
const addMenu = k => { const d = sheet("Add cards", btn("Pick from the deck", () => { d.close(); picker(k); }), btn("Write new ones", () => { d.close(); writeCards(k); }, "q")); };
const levelSelect = (v, none) => h("select", {}, ...["e", "m", "h", ...(none ? ["n"] : [])].map(l => h("option", { value: l, selected: l === v }, l === "n" ? none : LEVEL[l])));
function writeCards(k) {
  const own = !!S.sets[k], text = h("textarea", { rows: 7, placeholder: "Name a bridge\nName a jazz musician = Miles Davis, Nina Simone" });
  const lv = levelSelect(own ? "n" : LEVEL[k] ? k : "e", own && "No level, only in this set"), msg = h("p", { role: "status" });
  const d = sheet("Write new cards", h("label", {}, "One per line. Add your answers after an = sign if you like.", text), h("label", {}, "Level", lv), btn("Add cards", () => {
    const have = new Map(everything().map(c => [norm(c.q), c.id])); let added = 0, dup = 0;
    for (const line of text.value.split("\n")) {
      const at = line.indexOf("="), q = (at < 0 ? line : line.slice(0, at)).trim().slice(0, 500), a = at < 0 ? "" : line.slice(at + 1).split(",").map(x => x.trim()).filter(Boolean).join("\n");
      if (!norm(q)) continue;
      let id = have.get(norm(q));
      if (id) { dup++; if (a && !getCard(id).a) patch(id, { a }); }
      else { id = uid("c"); S.own[id] = { q, d: lv.value }; if (a) S.cards[id] = { a }; have.set(norm(q), id); added++; }
      if (own && !S.sets[k].ids.includes(id)) S.sets[k].ids.push(id);
    }
    if (!added && !dup) return text.focus();
    save(); d.close(); drawAgain(); toast(`${plural(added)} added` + (dup ? `, ${dup} already in the deck` : ""));
  }), msg); text.focus();
}
function picker(k) {
  let lv = "", f = "";
  const has = new Set(S.sets[k].ids), ul = h("ul", { class: "list" }), title = h("h2", {}), all = everything();
  const count = () => title.textContent = `${has.size} in this set`;
  const draw = () => { ul.replaceChildren(...all.filter(c => (!lv || (lv === "star" ? c.star : c.d === lv)) && (!f || norm(c.q + " " + c.a).includes(f))).map(c => { const b = h("button", { class: "row", role: "checkbox", "aria-checked": String(has.has(c.id)), onclick: () => { has.has(c.id) ? has.delete(c.id) : has.add(c.id); b.setAttribute("aria-checked", String(has.has(c.id))); S.sets[k].ids = [...has]; save(); count(); } }, h("span", { class: "dot", tone: c.d }), h("span", { style: "flex:1" }, c.q), h("span", { class: "check" }, icon("check"))); return h("li", {}, b); })); if (!ul.children.length) ul.append(h("li", { class: "empty" }, "Nothing matches.")); };
  const seg = h("div", { class: "seg", style: "margin:0" }, [["", "All"], ["e", "Easy"], ["m", "Medium"], ["h", "Hard"], ["star", "Starred"]].map(([v, t]) => h("button", { "aria-pressed": String(v === lv), onclick: e => { lv = v; for (const b of seg.children) b.setAttribute("aria-pressed", String(b === e.currentTarget)); draw(); ul.scrollTop = 0; } }, t)));
  const s = h("input", { type: "search", placeholder: "Search", "aria-label": "Search", oninput: () => { f = norm(s.value); draw(); } });
  const d = h("dialog", { onclose: () => { d.remove(); drawAgain(); } }, h("div", { class: "sheet pick" }, h("div", { class: "bar" }, title, iconBtn("close", "Done", () => d.close())), s, seg, ul, btn("Done", () => d.close())));
  count(); draw(); document.body.append(d); d.showModal();
}

/* ---------- edit one card ---------- */
function sheet(title, ...body) {
  const d = h("dialog", { onclose: () => d.remove(), onclick: e => { if (e.target === d) d.close(); } }, h("div", { class: "sheet" }, h("div", { class: "bar" }, h("h2", {}, title), iconBtn("close", "Close", () => d.close())), ...body));
  document.body.append(d); d.showModal(); return d;
}
function ideasBox(c, area) {
  const list = c.ideas.split(", ").join("\n");
  const b = h("button", { class: "btn q", type: "button", onclick: () => b.replaceWith(h("div", { class: "ideas" }, h("p", {}, "Ideas: " + c.ideas), btn("Use these", () => { area.value = (area.value.trim() ? area.value.trim() + "\n" : "") + list; area.dispatchEvent(new Event("input")); }, "q"))) }, "Show ideas"); return b;
}
function edit(id, after, k) {
  const c = getCard(id); if (!c) return;
  const q = h("textarea", { rows: 2, maxlength: 500, value: c.q }), a = h("textarea", { rows: 4, maxlength: 4000, value: c.a, placeholder: "One per line. Best one first." });
  const lv = levelSelect(c.d, c.src === "own" && "No level"), sets = Object.keys(S.sets);
  const chips = h("div", { class: "chips" }, sets.map(s => h("button", { "aria-pressed": String(S.sets[s].ids.includes(id)), onclick: e => { const p = e.currentTarget.getAttribute("aria-pressed") !== "true"; e.currentTarget.setAttribute("aria-pressed", String(p)); } }, S.sets[s].name)));
  const d = sheet("Edit card", h("label", {}, "Prompt", q), h("label", {}, "Your answers", a), c.ideas && ideasBox(c, a), h("label", {}, "Level" + (c.guess ? " (guessed)" : ""), lv), sets.length > 0 && h("div", { class: "stack" }, h("b", {}, "In my sets"), chips),
    btn("Save", () => {
      const nq = q.value.trim() || c.q, orig = S.own[id];
      if (orig) { orig.q = nq; orig.d = lv.value; patch(id, { a: a.value.trim() }); }
      else { const b = base.find(x => x.id === id); patch(id, { a: a.value.trim(), q: nq !== b.q || S.cards[id]?.q ? nq : null, d: lv.value !== b.d || S.cards[id]?.d ? lv.value : null }); }
      sets.forEach((s, i) => { const want = chips.children[i].getAttribute("aria-pressed") === "true", ids = S.sets[s].ids, at = ids.indexOf(id); if (want && at < 0) ids.push(id); if (!want && at >= 0) ids.splice(at, 1); });
      save(); d.close(); after?.();
    }), sure(c.src === "own" ? "Delete card" : "Hide card", c.src === "own" ? "Tap again to delete it" : "Tap again to hide it", () => {
      if (S.own[id]) { delete S.own[id]; delete S.cards[id]; for (const s of Object.values(S.sets)) s.ids = s.ids.filter(x => x !== id); save(); } else patch(id, { off: true });
      d.close(); after?.();
    }));
}

/* ---------- study ---------- */
function begin(k, ids, move = go) { S.rounds[k] = { ids: S.opt.shuffle ? shuffled(ids) : [...ids], i: 0, res: {} }; save(); move("study", k); }
function study(k) {
  const r = S.rounds[k]; if (!r) return setPage(k);
  // Cards deleted or hidden since the round began drop out of it.
  const live = r.ids.filter(getCard); if (live.length !== r.ids.length) { r.i = r.ids.slice(0, r.i).filter(getCard).length; r.ids = live; save(); }
  // Kept outside the card: the click that ends a swipe can land on the next card.
  let swiped = false;
  const root = h("div", { class: "play" });
  const show = anim => { const c = r.i < r.ids.length ? getCard(r.ids[r.i]) : null; c ? card(c, anim) : finish(); };
  const move = n => { r.i = Math.min(Math.max(0, r.i + n), r.ids.length); flipped = writing = false; save(); show("in"); };
  const grade = ok => { const c = getCard(r.ids[r.i]); if (!c) return move(1); r.res[c.id] = ok ? 1 : 0; if (!ok && S.opt.autostar) patch(c.id, { star: true }); move(1); };
  const flip = () => { flipped = !flipped; writing = false; show("flip"); };
  const top = c => h("div", { class: "bar" }, iconBtn("close", "Leave round", back), h("span", { class: "count" }, `${Math.min(r.i + 1, r.ids.length)} of ${r.ids.length}`), c ? iconBtn("shuffle", "Shuffle the cards that are left", () => { r.ids = [...r.ids.slice(0, r.i), ...shuffled(r.ids.slice(r.i))]; flipped = writing = false; save(); show("in"); toast("Shuffled what's left"); }) : h("span", { class: "icon" }));
  const prog = () => h("div", { class: "prog" }, h("i", { style: `width:${r.ids.length ? r.i / r.ids.length * 100 : 100}%` }));
  function card(c, anim) {
    root.style.setProperty("--t", `var(--${c.d})`);
    const body = h("div", { class: "body" }), face = h("div", { class: `card ${anim || ""} ${flipped ? "back" : ""}` }, h("div", { class: "top" }, h("span", {}, tag(c)), starBtn(c)), body);
    body.append(h("p", { class: "q" }, c.q));
    if (!flipped) { face.append(h("p", { class: "hint" }, "Tap to flip")); face.setAttribute("role", "button"); face.tabIndex = 0; face.setAttribute("aria-label", c.q + ". Tap to flip"); }
    else if (c.a && !writing) { body.append(h("p", { class: "ans" }, c.a), c.why ? h("p", { class: "why" }, c.why) : ""); face.append(h("div", { class: "foot" }, btn("Edit answer", e => { e.stopPropagation(); writing = true; show(); root.querySelector("textarea").focus(); }, "q"), btn("Edit card", e => { e.stopPropagation(); edit(c.id, () => { show(); }); }, "q"))); }
    else {
      const t = h("textarea", { rows: 4, maxlength: 4000, value: c.a, placeholder: "One per line. Best one first.", oninput: () => patch(c.id, { a: t.value.trim() ? t.value : "" }) });
      body.append(h("label", {}, "Your answers", t));
      face.append(h("div", { class: "foot" }, c.ideas && ideasBox(c, t), btn("Save", e => { e.stopPropagation(); if (!t.value.trim() && !c.a) return t.focus(); patch(c.id, { a: t.value.trim() }); writing = false; show(); })));
    }
    // Tap flips, a sideways swipe moves. Taps on buttons and in the answer box are left alone.
    let x0 = null, y0 = 0;
    face.onpointerdown = e => { x0 = e.clientX; y0 = e.clientY; swiped = false; };
    face.onpointerup = e => { if (x0 == null || e.target.closest("textarea")) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped = true; if (dx < 0) move(1); else if (r.i) move(-1); } };
    face.onpointercancel = () => { x0 = null; };
    face.onclick = e => { if (!swiped && !e.target.closest("button,textarea,label")) flip(); };
    const prev = h("button", { class: "side", "aria-label": "Previous card", onclick: () => move(-1) }, icon("back")); prev.disabled = !r.i;
    root.replaceChildren(top(c), prog(), face, h("div", { class: "acts" }, prev, h("button", { class: "miss", onclick: () => grade(false) }, "Missed"), h("button", { onclick: () => grade(true) }, "Got it"), h("button", { class: "side", "aria-label": "Skip card", onclick: () => move(1) }, icon("next"))));
  }
  function finish() {
    root.style.setProperty("--t", `var(--${setInfo(k).tone === "star" ? "n" : setInfo(k).tone})`);
    const missed = r.ids.filter(id => r.res[id] === 0), got = r.ids.filter(id => r.res[id] === 1), stars = inSet(k).filter(c => c.star), gotStars = got.filter(id => getCard(id).star), again = ids => begin(k, ids, swap);
    root.replaceChildren(top(), prog(), h("div", { class: "done" }, h("p", { class: "big" }, `${got.length} of ${r.ids.length}`), h("p", {}, missed.length ? `You got ${got.length} and missed ${missed.length}.` + (S.opt.autostar ? " The ones you missed are starred." : "") : got.length === r.ids.length && got.length ? "Clean round. You got every one." : "No misses."),
      h("div", { class: "stack" }, missed.length > 0 && btn(`Go back through the ${missed.length} missed`, () => again(missed)), stars.length > 0 && btn(`Study ${plural(stars.length, "starred card")}`, () => again(inSet(k).filter(c => c.star).map(c => c.id)), "q"),
        gotStars.length > 0 && btn(`Unstar the ${gotStars.length} you got`, () => { for (const id of gotStars) patch(id, { star: false }); toast("Stars removed"); finish(); }, "q"), btn("Run these again", () => again(r.ids), "q"), r.ids.length > 0 && btn("Back up one card", () => move(-1), "q"), btn("Done", () => { delete S.rounds[k]; save(); back(); }, missed.length ? "q" : ""))));
  }
  root._key = e => { if (e.target.closest("textarea,input,select,dialog")) return; const a = { " ": flip, ArrowRight: () => move(1), ArrowLeft: () => r.i && move(-1), g: () => grade(true), m: () => grade(false), s: () => root.querySelector(".card .icon")?.click() }[e.key]; if (a && r.i < r.ids.length && !(e.key === " " && e.target.closest("button"))) { e.preventDefault(); a(); } };
  show(); return root;
}
document.addEventListener("keydown", e => app.firstElementChild?._key?.(e));

/* ---------- 30-second round ---------- */
function stopDrill() { clearInterval(drill); drill = null; }
function drillPage(k) {
  const root = h("div", { class: "play", tone: "n" }), pool = () => inSet(k).filter(FILTER[filter][1]);
  const clock = h("span", { class: "clock" }), score = h("span", { class: "count" }), bar = () => h("div", { class: "bar" }, iconBtn("close", "Leave", back), score, clock);
  const ready = () => { score.textContent = ""; clock.textContent = ""; root.replaceChildren(bar(), h("div", { class: "done" }, h("p", { class: "big" }, "30 seconds"), h("p", {}, "Say an answer out loud, then tap Got it. Easy is 1 point, medium 2, hard 3."), S.best[k] > 0 && h("p", { class: "mute" }, `Your best here is ${plural(S.best[k], "point")}.`), h("div", { class: "stack" }, btn("Start", run)))); };
  function run() {
    const q = shuffled(pool()), end = performance.now() + 30000, miss = []; let n = 0, pts = 0, got = 0; stopDrill(); if (!q.length) return back();
    const tick = () => { const l = end - performance.now(); clock.textContent = Math.ceil(Math.max(0, l) / 1000); if (l <= 0) over(); };
    const show = () => { const c = q[n]; if (!c) return over(); root.style.setProperty("--t", `var(--${c.d})`); score.textContent = plural(pts, "point");
      root.replaceChildren(bar(), h("div", { class: "card in" }, h("div", { class: "body" }, h("p", { class: "q" }, c.q))), h("div", { class: "acts", style: "grid-template-columns:1fr 1fr" }, h("button", { class: "miss", onclick: () => { miss.push(c); if (S.opt.autostar) patch(c.id, { star: true }); n++; show(); } }, "Pass"), h("button", { onclick: () => { pts += PTS[c.d]; got++; n++; show(); } }, `Got it, +${PTS[c.d]}`))); };
    const over = () => { stopDrill(); const best = S.best[k] || 0; if (pts > best) { S.best[k] = pts; save(); } score.textContent = ""; clock.textContent = ""; root.style.setProperty("--t", "var(--n)");
      // A short pause so a late tap can't start another round by accident.
      const again = btn("Go again", run); again.disabled = true; setTimeout(() => again.disabled = false, 700);
      root.replaceChildren(bar(), h("div", { class: "done" }, h("p", { class: "big" }, plural(pts, "point")), h("p", {}, `${got} answered, ${miss.length} passed.` + (pts > best ? " New best." : best ? ` Best is ${best}.` : "")), h("ul", { class: "stack" }, miss.map(c => h("li", {}, h("b", {}, c.q), c.a && h("div", { class: "mute" }, c.a.replace(/\s*\n\s*/g, ", "))))), h("div", { class: "stack" }, again, btn("Done", back, "q")))); };
    drill = setInterval(tick, 100); tick(); show();
  }
  ready(); return root;
}

/* ---------- keywords ----------
   Every easy and medium card belongs to the noun it asks about ("a movie"). A few answer words cover each noun. */
const ODD = "everything else";
let keyList = null;
const keyNames = () => keyList || (keyList = base.length ? [...base.reduce((m, b) => b.group ? m.set(b.group, (m.get(b.group) || 0) + 1) : m, new Map())].sort((a, b) => (a[0] === ODD) - (b[0] === ODD) || b[1] - a[1]).map(x => x[0]) : []);
const keyCards = k => base.filter(b => b.group === k).map(make).filter(c => !c.off);
const keyTitle = k => { const t = k.replace(/^an? /, ""); return t[0].toUpperCase() + t.slice(1); };
const keyFront = k => k === ODD ? "One-offs" : `Name ${k}…`;
/* Cards grouped under the word that answers them, most useful word first. */
function keyWords(k) {
  const m = new Map();
  for (const c of keyCards(k)) { const w = c.a.trim().replace(/\s*\n\s*/g, ", ") || "No answer yet"; m.has(w) ? m.get(w).push(c) : m.set(w, [c]); }
  return [...m].sort((a, b) => b[1].length - a[1].length);
}
const short = (q, k) => { const t = q.replace(/^Name (an? )?/, ""), noun = k.replace(/^an? /, "") + " "; return t.startsWith(noun) ? t.slice(noun.length) : t; };
const starRow = n => h("span", { class: "stars", role: "img", "aria-label": plural(n, "star") + " of 3" }, [1, 2, 3].map(i => h("span", { class: i <= n ? "on" : "" }, icon("star"))));
const wordList = (k, after) => h("div", { class: "words" }, keyWords(k).map(([w, l]) => h("section", {}, h("h3", {}, w), h("ul", {}, l.map(c => h("li", {}, h("button", { onclick: e => { e.stopPropagation(); edit(c.id, after); } }, h("span", { class: "dot", tone: c.d }), h("span", {}, short(c.q, k), c.why && h("small", {}, c.why)))))))));
function keysPage() {
  const names = keyNames(), got = names.reduce((n, k) => n + (S.keys[k]?.stars || 0), 0), starred = names.filter(k => S.keys[k]?.star);
  return h("div", { class: "page" }, h("div", { class: "bar" }, iconBtn("back", "Back", back)),
    h("div", { class: "head", tone: "k" }, h("h1", {}, "Keywords"), h("p", {}, `${got} of ${names.length * 3} stars`),
      btn("Flip the keyword cards", () => startFlip(names.filter(k => k !== ODD))), starred.length > 0 && btn(`Flip the ${starred.length} starred`, () => startFlip(starred), "q"), btn("Mixed speed round", () => go("rush", "*"), "q")),
    h("ul", { class: "list" }, names.map(k => { const w = keyWords(k); return h("li", {}, h("button", { class: "row", onclick: () => go("key", k) }, h("span", { style: "flex:1" }, keyTitle(k), h("small", {}, `${plural(w.length, "word")} for ${plural(keyCards(k).length)}`)), starRow(S.keys[k]?.stars || 0))); })));
}
function keyPage(k) {
  const w = keyWords(k), n = keyCards(k).length, best = S.keys[k]?.best;
  return h("div", { class: "page" }, h("div", { class: "bar" }, iconBtn("back", "Back", back)),
    h("div", { class: "head", tone: "k" }, h("h1", {}, keyTitle(k)), h("p", {}, `Learn ${plural(w.length, "word")}, answer ${plural(n)}` + (best ? `. Best score ${best}` : "")), starRow(S.keys[k]?.stars || 0), btn("Speed round", () => go("rush", k))),
    wordList(k, drawAgain));
}
let flipRun = null;
function startFlip(names, move = go) { flipRun = { ks: S.opt.shuffle ? shuffled(names) : [...names], i: 0, miss: [], back: false }; move("flip"); }
function flipKeys() {
  if (!flipRun) startFlipSilently(); const r = flipRun, root = h("div", { class: "play", tone: "k" });
  const mark = ok => { const k = r.ks[r.i]; if (!ok) { r.miss.push(k); if (S.opt.autostar) { S.keys[k] = { stars: 0, best: 0, ...S.keys[k], star: true }; save(); } } r.i++; r.back = false; show("in"); };
  const flip = () => { r.back = !r.back; show("flip"); };
  const bar = () => h("div", { class: "bar" }, iconBtn("close", "Leave", back), h("span", { class: "count" }, `${Math.min(r.i + 1, r.ks.length)} of ${r.ks.length}`), h("span", { class: "icon" }));
  function show(anim) {
    const prog = h("div", { class: "prog" }, h("i", { style: `width:${r.i / r.ks.length * 100}%` })), k = r.ks[r.i];
    if (!k) { const miss = [...new Set(r.miss)]; return root.replaceChildren(bar(), prog, h("div", { class: "done" }, h("p", { class: "big" }, `${r.ks.length - miss.length} of ${r.ks.length}`), h("p", {}, miss.length ? "Missed: " + miss.map(x => keyTitle(x).toLowerCase()).join(", ") + "." : "You knew every one."), h("div", { class: "stack" }, miss.length > 0 && btn(`Go back through the ${miss.length} missed`, () => startFlip(miss, swap)), btn("Run these again", () => startFlip(r.ks, swap), "q"), btn("Done", back, miss.length ? "q" : "")))); }
    const on = !!S.keys[k]?.star, star = iconBtn("star", on ? "Remove star" : "Star this keyword", e => { e.stopPropagation(); S.keys[k] = { stars: 0, best: 0, ...S.keys[k], star: !on }; save(); show(); }, on ? "on" : "");
    const w = keyWords(k), body = h("div", { class: "body" }, r.back ? wordList(k, () => show()) : h("p", { class: "q" }, keyFront(k)));
    const face = h("div", { class: `card ${anim || ""} ${r.back ? "keyback" : ""}`, onclick: e => { if (!e.target.closest("button")) flip(); } }, h("div", { class: "top" }, h("span", {}, r.back ? keyFront(k) : `${plural(w.length, "word")} for ${plural(keyCards(k).length)}`), star), body, !r.back && h("p", { class: "hint" }, "Say your words, then tap to flip"));
    root.replaceChildren(bar(), prog, face, r.back ? h("div", { class: "acts", style: "grid-template-columns:1fr 1fr" }, h("button", { class: "miss", onclick: () => mark(false) }, "Missed some"), h("button", { onclick: () => mark(true) }, "Knew them")) : h("div", { class: "acts", style: "grid-template-columns:56px 1fr" }, h("button", { class: "side", "aria-label": "Previous keyword", disabled: !r.i, onclick: () => { r.i--; show("in"); } }, icon("back")), h("button", { onclick: flip }, "Flip")));
  }
  root._key = e => { if (e.target.closest("dialog,button")) return; if (e.key === " " && r.i < r.ks.length) { e.preventDefault(); flip(); } };
  show(); return root;
}
const startFlipSilently = () => { flipRun = { ks: shuffled(keyNames().filter(k => k !== ODD)), i: 0, miss: [], back: false }; };

/* Speed round: say the answer, tap, own up. Three stars means 90% right the first time, under 3 seconds a card. */
const FAST = 3000;
function rush(k) {
  const mixed = k === "*", root = h("div", { class: "play", tone: "k" }), name = mixed ? "Mixed speed round" : keyTitle(k);
  const pool = () => mixed ? shuffled(keyNames().flatMap(keyCards).filter(c => c.a)).slice(0, 25) : shuffled(keyCards(k).filter(c => c.a));
  const bar = (mid, right) => h("div", { class: "bar" }, iconBtn("close", "Leave", back), h("span", { class: "count" }, mid || ""), h("span", { class: "clock" }, right || ""));
  root.replaceChildren(bar(name), h("div", { class: "done" }, h("p", { class: "big" }, mixed ? "25 cards" : plural(pool().length)), h("p", {}, "Say the answer out loud, then tap the card. Beat the bar for double points, and keep a streak going for more. Misses come back until you get them."),
    !mixed && h("div", {}, h("b", {}, "Your words"), h("div", { class: "chips tight" }, keyWords(k).map(([w, l]) => h("span", {}, l.length > 1 ? `${w} ×${l.length}` : w)))), h("div", { class: "stack" }, btn("Start", run))));
  function run() {
    const q = pool().map(c => ({ c, first: true })), total = q.length; let pts = 0, streak = 0, top = 0, ok = 0, ms = 0;
    const next = () => {
      const x = q.shift(); if (!x) return over(); const c = x.c, t0 = performance.now(); root.style.setProperty("--t", `var(--${c.d})`);
      const card = h("div", { class: "card in", onclick: () => open() }, h("i", { class: "fuse" }), h("div", { class: "body" }, h("p", { class: "q" }, c.q)), h("p", { class: "hint" }, "Say it, then tap"));
      const open = () => {
        const took = performance.now() - t0, fast = took < FAST;
        const grade = got => { if (x.first) { ms += took; if (got) ok++; } if (got) { streak++; top = Math.max(top, streak); pts += (fast ? 20 : 10) + Math.min(streak - 1, 10); } else { streak = 0; if (S.opt.autostar) patch(c.id, { star: true }); q.splice(Math.min(3, q.length), 0, { c, first: false }); } next(); };
        root.replaceChildren(bar(`${pts} points`, streak > 1 ? `${streak}×` : ""), h("div", { class: "card back" }, h("div", { class: "top" }, h("span", {}, fast ? `Fast, ${(took / 1000).toFixed(1)} seconds` : `${(took / 1000).toFixed(1)} seconds`), h("span", { class: "icon" })), h("div", { class: "body" }, h("p", { class: "q" }, c.q), h("p", { class: "ans" }, c.a), c.why ? h("p", { class: "why" }, c.why) : "")), h("div", { class: "acts", style: "grid-template-columns:1fr 1fr" }, h("button", { class: "miss", onclick: () => grade(false) }, "Missed"), h("button", { onclick: () => grade(true) }, "Had it")));
      };
      root.replaceChildren(bar(`${pts} points`, streak > 1 ? `${streak}×` : ""), card, h("div", { class: "acts", style: "grid-template-columns:1fr" }, h("button", { onclick: () => open() }, "Show answer")));
    };
    const over = () => {
      const right = ok / total, avg = ms / total, stars = right >= .9 && avg < FAST ? 3 : right >= .8 ? 2 : 1, old = S.keys[k] || {}, better = pts > (old.best || 0);
      S.keys[k] = { stars: Math.max(stars, old.stars || 0), best: Math.max(pts, old.best || 0), star: !!old.star }; save(); root.style.setProperty("--t", "var(--k)");
      root.replaceChildren(bar(name), h("div", { class: "done" }, starRow(stars), h("p", { class: "big" }, `${pts} points`), h("p", {}, `${ok} of ${total} right the first time, ${(avg / 1000).toFixed(1)} seconds a card. Longest streak ${top}.` + (better && old.best ? " New best." : "")), stars < 3 && h("p", { class: "mute" }, right < .8 ? "Get 80% right the first time for two stars." : right < .9 ? "Get 90% right, under 3 seconds a card, for three." : "Get under 3 seconds a card for three stars."), h("div", { class: "stack" }, btn("Go again", run), btn("Done", back, "q"))));
    };
    next();
  }
  return root;
}

/* ---------- settings ---------- */
function settings() {
  const hidden = Object.entries(S.cards).filter(([, c]) => c.off).map(([id]) => id), code = read(CODE);
  const file = h("input", { type: "file", accept: ".json,application/json", hidden: true, onchange: async () => {
    const f = file.files[0]; file.value = ""; if (!f) return; let raw; try { raw = JSON.parse(await f.text()); } catch { } if (!raw || raw.app !== "wordout" || !raw.data) return toast("That isn't a Word Out backup.");
    const n = clean(raw.data), a = Object.values(n.cards).filter(c => c.a).length, c = sheet("Restore this backup?", h("p", {}, `It has ${plural(a, "answer")} and ${plural(Object.keys(n.sets).length, "set")}. It replaces everything on this phone now.`), btn("Replace with backup", () => { S = n; save(); c.close(); d.close(); render(); toast("Backup restored"); }), btn("Cancel", () => c.close(), "q")); } });
  const d = sheet("Settings", toggle("Star cards I miss or pass", "autostar"), h("p", { class: "mute sm" }, "Your answers, stars and sets are saved only on this phone. Save a backup now and then."),
    h("div", { class: "two" }, btn("Save backup", backup), btn("Restore", () => file.click(), "q")), file,
    hidden.length > 0 && btn(`Bring back ${plural(hidden.length, "hidden card")}`, () => { hidden.forEach(id => patch(id, { off: false })); d.close(); render(); }, "q"),
    code ? h("p", { class: "mute sm" }, "Your unlock code: " + code.match(/.{1,4}/g).join("-")) : btn("Unlock the game's cards", () => { try { localStorage.removeItem("wordout:skip"); } catch { } d.close(); render(); }, "q"));
}
async function backup() {
  const name = `word-out-backup-${new Date().toLocaleDateString("en-CA")}.json`, f = new File([JSON.stringify({ app: "wordout", data: S })], name, { type: "application/json" });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === "AbortError") return; } }
  const u = URL.createObjectURL(f), a = h("a", { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}

/* ---------- start ---------- */
(async () => {
  loadState();
  if (!history.state) history.replaceState({ v: "home", n: 0 }, "");
  addEventListener("popstate", () => { document.querySelectorAll("dialog").forEach(d => { d.onclose = null; d.remove(); }); render(); });
  // Another open copy of the app saved something: pick it up rather than overwrite it later.
  addEventListener("storage", e => { if (e.key === KEY) { loadState(); if (!document.querySelector("dialog,textarea") && !drill) drawAgain(); } });
  let d = null; try { d = JSON.parse(read(DECK)); base = parseDeck(d.text); } catch { base = []; }
  if (base.length) { render(); refreshDeck(d.v); }
  else {
    const code = cleanCode(location.hash.slice(1)) || read(CODE);
    if (code) { app.replaceChildren(h("div", { class: "page home stack" }, h("div", { class: "bar" }, h("h1", {}, "Word Out")), h("p", { role: "status" }, "Unlocking your cards…"))); try { await unlock(code); } catch { toast("Couldn't unlock with that link."); } }
    render();
  }
  navigator.storage?.persist?.();
  if ("serviceWorker" in navigator) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (!had) return; reloadWhenHome = true; if (view().v === "home" && !document.querySelector("dialog")) location.reload(); });
    try { const reg = await navigator.serviceWorker.register("sw.js"); document.addEventListener("visibilitychange", () => { if (!document.hidden) reg.update().catch(() => { }); }); } catch { }
  }
})();
