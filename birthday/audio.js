"use strict";
/* Little chiptune player: every tune and sound effect is synthesized, so there are no audio files to download. */
const Sound = (() => {
  let ac, out, musicBus, on = true, song = null, want = null, pos = 0, next = 0, timer = 0;
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = n => { const m = /^([A-G])([b#]?)(\d)$/.exec(n); return 440 * 2 ** ((N[m[1]] + (m[2] === "b" ? -1 : m[2] === "#" ? 1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
  const CH = { C: ["C", "E", "G"], Am: ["A", "C", "E"], F: ["F", "A", "C"], G: ["G", "B", "D"], Dm: ["D", "F", "A"], Bb: ["Bb", "D", "F"], Em: ["E", "G", "B"] };
  const SONGS = {
    day: { bpm: 116, bar: 8, ch: "C Am F G C Am F C", m: "E5:1 G5:1 C6:2 B5:1 G5:1 E5:2 E5:1 A5:1 C6:2 B5:1 A5:1 E5:2 F5:1 A5:1 C6:1 A5:1 D6:2 C6:2 B5:1 G5:1 D5:1 G5:1 B5:2 -:2 E5:1 G5:1 C6:2 B5:1 C6:1 G5:2 A5:1 E5:1 A5:1 B5:1 C6:3 -:1 A5:1 F5:1 A5:1 C6:1 B5:1 G5:1 B5:1 D6:1 C6:2 G5:1 E5:1 C5:2 -:2" },
    puzzle: { bpm: 90, bar: 8, ch: "F Dm Bb C F Dm C F", soft: 1, m: "A5:2 -:1 C6:1 A5:2 F5:2 D5:2 F5:2 A5:3 -:1 Bb5:2 A5:1 G5:1 F5:2 D5:2 E5:2 G5:2 C5:3 -:1 F5:1 G5:1 A5:2 C6:2 A5:2 D6:3 C6:1 A5:2 -:2 Bb5:1 A5:1 G5:2 A5:1 G5:1 E5:2 F5:4 -:4" },
    evening: { bpm: 104, bar: 6, ch: "Am F C G Am F G C", soft: 1, m: "A5:2 C6:2 E6:2 D6:3 C6:1 A5:2 G5:4 E5:2 D5:4 -:2 A5:2 B5:2 C6:2 A5:3 G5:1 F5:2 G5:2 B5:2 D6:2 C6:4 -:2" },
    birthday: { bpm: 112, bar: 6, ch: "F F C C F F Bb F F", m: "-:4 C5:1 C5:1 D5:2 C5:2 F5:2 E5:4 C5:1 C5:1 D5:2 C5:2 G5:2 F5:4 C5:1 C5:1 C6:2 A5:2 F5:2 E5:2 D5:2 Bb5:1 Bb5:1 A5:2 F5:2 G5:2 F5:4 -:2" }
  };
  for (const k in SONGS) { const s = SONGS[k]; s.ev = {}; let t = 0; for (const tok of s.m.split(" ")) { const [n, l] = tok.split(":"); if (n !== "-") s.ev[t] = [hz(n), +l]; t += +l; } s.len = t; s.ch = s.ch.split(" "); if (s.ch.length * s.bar !== t) console.error("song length", k, t, s.ch.length * s.bar); }
  function tone(f, t, d, type, v, bus, to) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.setValueAtTime(v, t + d * .55); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(bus || out); o.start(t); o.stop(t + d + .02); }
  let noiseBuf; function noise(t, d, v, hp, bus) { if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate); const a = noiseBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; f.type = "highpass"; f.frequency.value = hp; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(f).connect(g).connect(bus || out); s.start(t); s.stop(t + d); }
  function sched() {
    if (!ac || ac.state !== "running" || !song) return;
    if (next < ac.currentTime - .3) next = ac.currentTime + .05;
    while (next < ac.currentTime + .25) {
      const s = song, u = 30 / s.bpm, e = s.ev[pos], b = pos % s.bar, chord = CH[s.ch[Math.floor(pos / s.bar)]];
      if (e) { tone(e[0], next, e[1] * u * .95, "square", s.soft ? .045 : .055, musicBus); tone(e[0] * 1.004, next, e[1] * u * .9, "triangle", .06, musicBus); }
      if (b === 0) tone(hz(chord[0] + "3"), next, u * 1.8, "triangle", .16, musicBus);
      if (b === s.bar / 2 && s.bar === 8) tone(hz(chord[2] + "3"), next, u * 1.8, "triangle", .13, musicBus);
      if (s.bar === 8 ? b % 2 === 1 : b % 2 === 0 && b) for (const c of chord.slice(1)) tone(hz(c + "4"), next, u * .7, "square", .014, musicBus);
      if (!s.soft) { if (b % 2 === 0) noise(next, .04, .025, 7000, musicBus); if (s.bar === 8 && b % 4 === 2) noise(next, .09, .04, 2500, musicBus); }
      pos = (pos + 1) % s.len; next += u;
    }
  }
  const api = {
    get on() { return on; }, get ready() { return !!ac && ac.state === "running"; }, get playing() { return Object.keys(SONGS).find(k => SONGS[k] === song); },
    unlock() {
      if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {} ac = new A(); out = ac.createGain(); out.gain.value = on ? .8 : 0; const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 6500; out.connect(lp).connect(ac.destination); musicBus = ac.createGain(); musicBus.gain.value = .75; musicBus.connect(out); timer = setInterval(sched, 60); }
      if (ac.state !== "running" && !document.hidden) ac.resume().catch(() => {});
      if (want) api.music(want);
    },
    set(v) { on = v; if (out) out.gain.value = v ? .8 : 0; },
    music(name) { want = name; if (!ac || song === SONGS[name]) return; song = SONGS[name]; pos = 0; next = ac.currentTime + .12; },
    fx(name, a) {
      if (!ac || ac.state !== "running" || !on) return; const t = ac.currentTime;
      if (name === "blip") tone((CATS[a].voice) * (.92 + Math.random() * .2), t, .045, "square", .035);
      else if (name === "tap") tone(700, t, .05, "square", .05, null, 950);
      else if (name === "put") tone(520, t, .06, "triangle", .18, null, 700);
      else if (name === "no") tone(240, t, .14, "square", .05, null, 170);
      else if (name === "good") [659, 880].forEach((f, i) => tone(f, t + i * .07, .1, "square", .06));
      else if (name === "pour") for (let i = 0; i < 7; i++) tone(380 + i * 55 + Math.random() * 60, t + i * .05, .05, "sine", .16);
      else if (name === "win") [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { tone(f, t + i * .09, .16, "square", .07); tone(f / 2, t + i * .09, .16, "triangle", .12); });
      else if (name === "drop") { tone(900, t, .4, "square", .05, null, 160); noise(t + .42, .15, .2, 300); }
      else if (name === "tug") { noise(t, .06, .07, 3000); tone(300 + a * 500, t, .05, "triangle", .1); }
      else if (name === "open") { noise(t, .35, .12, 2500); for (let i = 0; i < 12; i++) tone(700 * 2 ** ((i * 2 + (i % 3)) / 12), t + .15 + i * .055, .14, "square", .045); }
      else if (name === "flame") { tone(500, t, .12, "triangle", .16, null, 1100); noise(t, .08, .04, 4000); }
      else if (name === "blow") noise(t, .5, .25, 900);
      else if (name === "purr") for (let i = 0; i < 14; i++) tone(CATS[a].voice / 9, t + i * .045, .035, "sawtooth", i % 2 ? .1 : .06);
      else if (name === "meow") { const v = CATS[a].voice, o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(v * .85, t); o.frequency.linearRampToValueAtTime(v * 1.25, t + .1); o.frequency.linearRampToValueAtTime(v * .75, t + .38); f.type = "bandpass"; f.Q.value = 3; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(2200, t + .14); f.frequency.linearRampToValueAtTime(800, t + .38); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .05); g.gain.linearRampToValueAtTime(0, t + .4); o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + .42); }
    }
  };
  document.addEventListener("visibilitychange", () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); });
  for (const ev of ["pointerup", "touchend", "click", "keydown"]) document.addEventListener(ev, () => api.unlock(), { capture: true, passive: true });
  return api;
})();
