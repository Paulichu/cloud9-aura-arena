# Aura Arena — Cloud9 booth mini game

## Project status and scope

This repository is a lightweight browser mini-game prepared for the Cloud9 x JetBrains event. The README's event-tooling note is intentional: do not claim that WebStorm or Junie was used unless that use has actually been completed and can be verified. The game itself is a standalone demo; it does not imply a production service or backend.

A 45-second cobalt reflex game built for the **Cloud9 x JetBrains: Sky's The Limit**
hackathon, **Category 3 (Event Mini Game)**: something a fan can walk up to at a
booth, understand in three seconds, and finish in under a minute.

Aura — the Accelerated Ultimate Robotic Agent — throws cobalt orbs into a
glassmorphism arena. Tap them before they fade, chase the gold ones, and let the
red decoys die on their own.

## How to play

- **Cobalt orb** — base points plus a speed bonus.
- **Gold orb** — triple base points.
- **Red decoy (✕)** — tapping it costs 150 points and breaks your combo.
  Ignoring it is correct play; it fades for free.
- **Combo multiplier** — ×2 at 5 hits in a row, ×3 at 10, ×4 at 15.
- Expired orbs and misclicks break the combo. Targets fade faster as the clock runs down.
- Difficulties: **Booth 45s** (default), **Chill 60s**, **Pro 60s**.
- End screen: score, grade (S–D), hits, accuracy, best combo, average reaction time.
- Mouse, touch, or keyboard (Tab + Enter on a target, Space to pause).
  Optional sound, PL/EN toggle, reduced-motion support.

## Run it

No build step, no dependencies, no account, no tracking.

```bash
python3 server.py          # http://127.0.0.1:8765
# or simply open static/index.html in a browser
```

The only stored value is the best score, in the browser's `localStorage`
on that device. Nothing leaves the machine.

## Tests

```bash
node --test tests/game-core.test.js   # pure game logic
python3 -m unittest discover -s tests # static server + secret scan
node --check static/app.js && node --check static/game-core.js
```

Game logic lives in `static/game-core.js` as pure functions (spawn, hit,
decoy, combo, timer, grade) with a seeded RNG, so every rule is unit-tested
without a DOM. `static/app.js` is only rendering and input.

## JetBrains

The project ships with `.idea/` metadata so it opens directly in WebStorm
(or any JetBrains IDE). **Honest status:** this first version was written
before the JetBrains trial codes arrived; before submitting, open it in
WebStorm/Junie, make the final edits there, and only then claim JetBrains
tooling in the submission — the hackathon requires building with at least
one JetBrains tool.

## Honest limits

- This is a booth mini game, not an esports analytics tool; it uses no GRID
  data and no Cloud9/VALORANT/League assets or logos.
- Reaction times are measured in the browser frame loop — good for a game,
  not a laboratory instrument.
- No online leaderboard; scores are per-device by design (booth-friendly,
  zero personal data).

## Licence

MIT — see `LICENSE`.
