"use strict";
const test = require("node:test");
const assert = require("node:assert");
const Core = require("../static/game-core.js");

function playing(difficulty = "booth") {
  const g = Core.createGame({ difficulty });
  Core.start(g);
  return g;
}

test("unknown difficulty falls back to booth", () => {
  assert.equal(Core.createGame({ difficulty: "nope" }).difficulty, "booth");
  assert.equal(Core.createGame().config.durationMs, 45000);
});

test("spawn stays inside the arena and counts", () => {
  const g = playing();
  const rng = Core.mulberry32(42);
  for (let i = 0; i < 50; i++) {
    const t = Core.spawn(g, rng);
    assert.ok(t.x >= 6 && t.x <= 94 && t.y >= 8 && t.y <= 92);
    assert.ok(["orb", "gold", "decoy"].includes(t.kind));
  }
  assert.equal(g.spawned, 50);
});

test("hitting an orb scores, builds combo and tracks reaction", () => {
  const g = playing();
  const t = Core.spawn(g, () => 0.5); // roll 0.5 -> orb
  assert.equal(t.kind, "orb");
  Core.tick(g, 300);
  const res = Core.hit(g, t.id);
  assert.equal(res.ok, true);
  assert.ok(res.points >= 100);
  assert.equal(res.reactionMs, 300);
  assert.equal(g.combo, 1);
  assert.equal(Core.averageReactionMs(g), 300);
  assert.equal(Core.fastestMs ?? g.fastestMs, 300);
});

test("gold scores more than a plain orb", () => {
  const mk = (roll) => {
    const g = playing();
    const t = Core.spawn(g, () => roll);
    return Core.hit(g, t.id).points;
  };
  assert.ok(mk(0.2) > mk(0.5)); // 0.15<=roll<0.25 gold in booth; 0.5 orb
});

test("decoy costs 150, breaks combo, never below zero", () => {
  const g = playing();
  const orb = Core.spawn(g, () => 0.5);
  Core.hit(g, orb.id);
  assert.equal(g.combo, 1);
  const decoy = Core.spawn(g, () => 0.01);
  assert.equal(decoy.kind, "decoy");
  const res = Core.hit(g, decoy.id);
  assert.equal(res.points, -150);
  assert.equal(g.combo, 0);
  assert.equal(g.score, 0);
  assert.equal(g.decoysHit, 1);
});

test("expired orb is a miss; expired decoy is free", () => {
  const g = playing();
  Core.spawn(g, () => 0.5);
  Core.spawn(g, () => 0.01);
  Core.tick(g, 2000);
  assert.equal(g.misses, 1);
  assert.equal(g.targets.length, 0);
});

test("misclick breaks combo; combo multiplier tiers", () => {
  const g = playing();
  for (let i = 0; i < 5; i++) Core.hit(g, Core.spawn(g, () => 0.5).id);
  assert.equal(Core.multiplier(g.combo), 2);
  Core.misclick(g);
  assert.equal(g.combo, 0);
  assert.equal(Core.multiplier(0), 1);
  assert.equal(Core.multiplier(10), 3);
  assert.equal(Core.multiplier(15), 4);
});

test("timer finishes the game and clears targets", () => {
  const g = playing("booth");
  Core.spawn(g, () => 0.5);
  Core.tick(g, 45000);
  assert.equal(g.status, "finished");
  assert.equal(Core.remainingMs(g), 0);
  assert.equal(g.targets.length, 0);
  assert.equal(Core.hit(g, 1).ok, false);
});

test("pause freezes time; resume continues", () => {
  const g = playing();
  Core.tick(g, 1000);
  Core.pause(g);
  Core.tick(g, 5000);
  assert.equal(g.elapsedMs, 1000);
  Core.resume(g);
  Core.tick(g, 500);
  assert.equal(g.elapsedMs, 1500);
});

test("accuracy, grade and summary are honest with no shots", () => {
  const g = playing();
  const s = Core.summary(g);
  assert.equal(s.accuracy, 100);
  assert.equal(s.averageReactionMs, null);
  assert.equal(s.grade, "D");
  assert.equal(s.score, 0);
});

test("seeded rng is deterministic", () => {
  const a = Core.mulberry32(7), b = Core.mulberry32(7);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
});
