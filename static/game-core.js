// Aura Arena — pure game logic. No DOM, no network, no storage.
// Works in the browser (window.AuraArenaCore) and in Node tests (module.exports).
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.AuraArenaCore = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const DIFFICULTIES = {
    chill: { label: "Chill", durationMs: 60000, targetLifeMs: 1600, spawnEveryMs: 900, decoyChance: 0.12, goldChance: 0.08, basePoints: 100 },
    pro: { label: "Pro", durationMs: 60000, targetLifeMs: 1100, spawnEveryMs: 650, decoyChance: 0.18, goldChance: 0.07, basePoints: 120 },
    booth: { label: "Booth 45s", durationMs: 45000, targetLifeMs: 1250, spawnEveryMs: 700, decoyChance: 0.15, goldChance: 0.1, basePoints: 100 },
  };

  // Deterministic RNG for tests; the browser passes Math.random.
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function createGame(options) {
    const opts = options || {};
    const difficulty = DIFFICULTIES[opts.difficulty] ? opts.difficulty : "booth";
    return {
      difficulty,
      config: Object.assign({}, DIFFICULTIES[difficulty]),
      status: "idle", // idle | playing | paused | finished
      score: 0,
      combo: 0,
      bestCombo: 0,
      hits: 0,
      misses: 0, // expired targets + decoy hits + arena misclicks
      decoysHit: 0,
      goldHits: 0,
      spawned: 0,
      reactionTotalMs: 0,
      fastestMs: null,
      elapsedMs: 0,
      targets: [], // {id, kind: orb|gold|decoy, x, y, bornAtMs, lifeMs}
      nextId: 1,
      lastEvent: null,
    };
  }

  function start(game) {
    const fresh = createGame({ difficulty: game.difficulty });
    Object.assign(game, fresh, { status: "playing" });
    return game;
  }

  function multiplier(combo) {
    if (combo >= 15) return 4;
    if (combo >= 10) return 3;
    if (combo >= 5) return 2;
    return 1;
  }

  // Difficulty ramps gently: targets live a little shorter as time passes.
  function lifeFor(game) {
    const progress = Math.min(1, game.elapsedMs / game.config.durationMs);
    return Math.round(game.config.targetLifeMs * (1 - 0.3 * progress));
  }

  function spawn(game, rng) {
    if (game.status !== "playing") return null;
    const roll = rng();
    let kind = "orb";
    if (roll < game.config.decoyChance) kind = "decoy";
    else if (roll < game.config.decoyChance + game.config.goldChance) kind = "gold";
    const target = {
      id: game.nextId++,
      kind,
      x: 6 + rng() * 88, // percent inside the arena, kept off the edges
      y: 8 + rng() * 84,
      bornAtMs: game.elapsedMs,
      lifeMs: lifeFor(game),
    };
    game.targets.push(target);
    game.spawned += 1;
    return target;
  }

  function removeTarget(game, id) {
    const i = game.targets.findIndex((t) => t.id === id);
    if (i === -1) return null;
    return game.targets.splice(i, 1)[0];
  }

  function hit(game, id) {
    if (game.status !== "playing") return { ok: false, reason: "not-playing" };
    const target = removeTarget(game, id);
    if (!target) return { ok: false, reason: "gone" };
    const reactionMs = Math.max(0, game.elapsedMs - target.bornAtMs);
    if (target.kind === "decoy") {
      game.combo = 0;
      game.misses += 1;
      game.decoysHit += 1;
      game.score = Math.max(0, game.score - 150);
      game.lastEvent = { type: "decoy", points: -150, reactionMs };
      return { ok: true, kind: "decoy", points: -150, reactionMs };
    }
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    game.hits += 1;
    game.reactionTotalMs += reactionMs;
    game.fastestMs = game.fastestMs === null ? reactionMs : Math.min(game.fastestMs, reactionMs);
    const speedBonus = Math.round(50 * Math.max(0, 1 - reactionMs / target.lifeMs));
    const base = target.kind === "gold" ? game.config.basePoints * 3 : game.config.basePoints;
    if (target.kind === "gold") game.goldHits += 1;
    const points = (base + speedBonus) * multiplier(game.combo);
    game.score += points;
    game.lastEvent = { type: target.kind, points, reactionMs };
    return { ok: true, kind: target.kind, points, reactionMs };
  }

  function misclick(game) {
    if (game.status !== "playing") return { ok: false };
    game.combo = 0;
    game.misses += 1;
    game.lastEvent = { type: "misclick", points: 0 };
    return { ok: true };
  }

  // Advance time. Expired orbs/gold count as a miss and break the combo;
  // expired decoys are free (ignoring a decoy is correct play).
  function tick(game, deltaMs) {
    if (game.status !== "playing" || deltaMs <= 0) return game;
    game.elapsedMs += deltaMs;
    const stillAlive = [];
    for (const t of game.targets) {
      if (game.elapsedMs - t.bornAtMs >= t.lifeMs) {
        if (t.kind !== "decoy") {
          game.misses += 1;
          game.combo = 0;
          game.lastEvent = { type: "expired", points: 0 };
        }
      } else {
        stillAlive.push(t);
      }
    }
    game.targets = stillAlive;
    if (game.elapsedMs >= game.config.durationMs) {
      game.elapsedMs = game.config.durationMs;
      game.status = "finished";
      game.targets = [];
    }
    return game;
  }

  function pause(game) {
    if (game.status === "playing") game.status = "paused";
    return game;
  }

  function resume(game) {
    if (game.status === "paused") game.status = "playing";
    return game;
  }

  function remainingMs(game) {
    return Math.max(0, game.config.durationMs - game.elapsedMs);
  }

  function accuracy(game) {
    const attempts = game.hits + game.misses;
    return attempts === 0 ? 100 : Math.round((game.hits / attempts) * 100);
  }

  function averageReactionMs(game) {
    return game.hits === 0 ? null : Math.round(game.reactionTotalMs / game.hits);
  }

  function grade(game) {
    const acc = accuracy(game);
    if (game.hits >= 35 && acc >= 90) return "S";
    if (game.hits >= 28 && acc >= 80) return "A";
    if (game.hits >= 20 && acc >= 70) return "B";
    if (game.hits >= 12) return "C";
    return "D";
  }

  function summary(game) {
    return {
      score: game.score,
      hits: game.hits,
      misses: game.misses,
      goldHits: game.goldHits,
      decoysHit: game.decoysHit,
      bestCombo: game.bestCombo,
      accuracy: accuracy(game),
      averageReactionMs: averageReactionMs(game),
      fastestMs: game.fastestMs,
      grade: grade(game),
      difficulty: game.difficulty,
    };
  }

  return {
    DIFFICULTIES, mulberry32, createGame, start, spawn, hit, misclick,
    tick, pause, resume, remainingMs, accuracy, averageReactionMs,
    multiplier, grade, summary,
  };
});
