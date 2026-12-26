"use strict";
const Core = window.AuraArenaCore;
const $ = (id) => document.getElementById(id);
const arena = $("arena"), overlay = $("overlay");

const STR = {
  en: {
    tagline: "45 seconds. Tap the orbs, skip the decoys, keep the combo.",
    difficulty: "Difficulty", score: "Score", time: "Time", accuracy: "Accuracy",
    howto: "Cobalt orbs score. Gold orbs score triple. Red decoys cost 150 and break your combo — let them fade.",
    play: "▶ Play", again: "▶ Play again", hint: "Mouse, touch, or Tab + Enter. Space pauses.",
    pause: "Pause", resume: "Resume", reset: "Reset",
    honest: "Runs fully in your browser. No account, no tracking, best score stays on this device.",
    grade: "Grade", hits: "Hits", bestCombo: "Best combo", avg: "Avg reaction",
    best: (s) => `Best on this device: ${s}`,
    paused: "Paused",
  },
  pl: {
    tagline: "45 sekund. Klikaj kule, omijaj pułapki, trzymaj combo.",
    difficulty: "Poziom", score: "Punkty", time: "Czas", accuracy: "Celność",
    howto: "Kobaltowe kule dają punkty. Złote potrójnie. Czerwone pułapki kosztują 150 i psują combo — pozwól im zniknąć.",
    play: "▶ Graj", again: "▶ Jeszcze raz", hint: "Mysz, dotyk albo Tab + Enter. Spacja pauzuje.",
    pause: "Pauza", resume: "Wznów", reset: "Reset",
    honest: "Działa w całości w przeglądarce. Bez konta i śledzenia, najlepszy wynik zostaje na tym urządzeniu.",
    grade: "Ocena", hits: "Trafienia", bestCombo: "Najlepsze combo", avg: "Śr. reakcja",
    best: (s) => `Najlepszy wynik na tym urządzeniu: ${s}`,
    paused: "Pauza",
  },
};
let lang = "en";
let soundOn = false;
let audio = null;

let game = Core.createGame({ difficulty: "booth" });
let raf = null;
let lastFrame = null;
let sinceSpawn = 0;

function beep(freq, ms) {
  if (!soundOn) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq; o.type = "sine";
    g.gain.setValueAtTime(0.12, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + ms / 1000);
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + ms / 1000);
  } catch (_) { /* sound is optional */ }
}

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const v = STR[lang][el.dataset.i18n];
    if (typeof v === "string" && el.id !== "start") el.textContent = v;
  });
  $("lang").textContent = lang === "en" ? "PL" : "EN";
  $("start").textContent = game.status === "finished" ? STR[lang].again : STR[lang].play;
  showBest();
}

function showBest() {
  const best = Number(localStorage.getItem("aura-arena-best") || 0);
  $("best").textContent = best > 0 ? STR[lang].best(best) : "";
}

function renderHud() {
  $("score").textContent = game.score;
  $("time").textContent = (Core.remainingMs(game) / 1000).toFixed(1);
  $("combo").textContent = "×" + Core.multiplier(game.combo) + (game.combo > 1 ? ` (${game.combo})` : "");
  $("accuracy").textContent = Core.accuracy(game) + "%";
  $("timebar").style.width = (Core.remainingMs(game) / game.config.durationMs) * 100 + "%";
}

function renderTargets() {
  const wanted = new Set(game.targets.map((t) => String(t.id)));
  arena.querySelectorAll(".target").forEach((el) => {
    if (!wanted.has(el.dataset.id)) el.remove();
  });
  for (const t of game.targets) {
    if (arena.querySelector(`[data-id="${t.id}"]`)) continue;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "target" + (t.kind === "orb" ? "" : " " + t.kind);
    b.dataset.id = t.id;
    b.style.left = t.x + "%";
    b.style.top = t.y + "%";
    b.setAttribute("aria-label", t.kind === "decoy" ? "Decoy — do not tap" : t.kind + " orb");
    b.addEventListener("pointerdown", (ev) => {
      ev.stopPropagation();
      const res = Core.hit(game, t.id);
      if (!res.ok) return;
      floater(t.x, t.y, (res.points >= 0 ? "+" : "") + res.points, res.kind === "decoy");
      beep(res.kind === "decoy" ? 160 : res.kind === "gold" ? 1180 : 760 + game.combo * 18, 90);
      renderTargets(); renderHud();
    });
    arena.appendChild(b);
  }
}

function floater(x, y, text, bad) {
  const s = document.createElement("span");
  s.className = "floater" + (bad ? " bad" : "");
  s.textContent = text;
  s.style.left = x + "%"; s.style.top = y + "%";
  arena.appendChild(s);
  setTimeout(() => s.remove(), 850);
}

function finish() {
  cancelAnimationFrame(raf); raf = null;
  const s = Core.summary(game);
  const best = Number(localStorage.getItem("aura-arena-best") || 0);
  if (s.score > best) localStorage.setItem("aura-arena-best", String(s.score));
  $("overlay-title").textContent = "Aura Arena";
  $("overlay-text").textContent = STR[lang].howto;
  const r = $("result");
  r.hidden = false;
  r.innerHTML = "";
  const cells = [
    [STR[lang].score, s.score], [STR[lang].grade, s.grade],
    [STR[lang].hits, s.hits], [STR[lang].accuracy, s.accuracy + "%"],
    [STR[lang].bestCombo, s.bestCombo],
    [STR[lang].avg, s.averageReactionMs === null ? "—" : s.averageReactionMs + " ms"],
  ];
  for (const [label, value] of cells) {
    const d = document.createElement("div");
    const a = document.createElement("span"); a.textContent = label;
    const b = document.createElement("strong"); b.textContent = value;
    d.append(a, b); r.appendChild(d);
  }
  $("start").textContent = STR[lang].again;
  overlay.hidden = false;
  $("pause").disabled = true;
  showBest(); renderTargets(); renderHud();
  beep(990, 160);
}

function frame(now) {
  if (game.status !== "playing") return;
  if (lastFrame === null) lastFrame = now;
  const delta = Math.min(100, now - lastFrame);
  lastFrame = now;
  Core.tick(game, delta);
  sinceSpawn += delta;
  if (sinceSpawn >= game.config.spawnEveryMs && game.targets.length < 4) {
    sinceSpawn = 0;
    Core.spawn(game, Math.random);
  }
  renderTargets(); renderHud();
  if (game.status === "finished") { finish(); return; }
  raf = requestAnimationFrame(frame);
}

function play() {
  game = Core.createGame({ difficulty: $("difficulty").value });
  Core.start(game);
  sinceSpawn = game.config.spawnEveryMs; // first orb immediately
  lastFrame = null;
  overlay.hidden = true;
  $("result").hidden = true;
  $("pause").disabled = false;
  $("pause").textContent = STR[lang].pause;
  arena.querySelectorAll(".target,.floater").forEach((el) => el.remove());
  renderHud();
  raf = requestAnimationFrame(frame);
}

function togglePause() {
  if (game.status === "playing") {
    Core.pause(game);
    cancelAnimationFrame(raf); raf = null;
    $("pause").textContent = STR[lang].resume;
    $("overlay-title").textContent = STR[lang].paused;
    $("overlay-text").textContent = STR[lang].howto;
    $("start").textContent = STR[lang].resume;
    overlay.hidden = false;
  } else if (game.status === "paused") {
    Core.resume(game);
    overlay.hidden = true;
    $("pause").textContent = STR[lang].pause;
    lastFrame = null;
    raf = requestAnimationFrame(frame);
  }
}

$("start").addEventListener("click", () => {
  if (game.status === "paused") togglePause(); else play();
});
$("pause").addEventListener("click", togglePause);
$("reset").addEventListener("click", () => {
  cancelAnimationFrame(raf); raf = null;
  game = Core.createGame({ difficulty: $("difficulty").value });
  arena.querySelectorAll(".target,.floater").forEach((el) => el.remove());
  $("result").hidden = true;
  $("overlay-title").textContent = "Aura Arena";
  $("start").textContent = STR[lang].play;
  overlay.hidden = false;
  $("pause").disabled = true;
  renderHud(); showBest();
});
$("difficulty").addEventListener("change", () => $("reset").click());
$("lang").addEventListener("click", () => { lang = lang === "en" ? "pl" : "en"; applyLang(); });
$("sound").addEventListener("click", () => {
  soundOn = !soundOn;
  $("sound").textContent = soundOn ? "🔊" : "🔇";
  $("sound").setAttribute("aria-pressed", String(soundOn));
  if (soundOn) beep(880, 90);
});
arena.addEventListener("pointerdown", () => {
  if (game.status !== "playing") return;
  Core.misclick(game);
  renderHud();
});
document.addEventListener("keydown", (ev) => {
  if (ev.code === "Space" && (game.status === "playing" || game.status === "paused")) {
    ev.preventDefault(); togglePause();
  }
});

applyLang();
renderHud();
