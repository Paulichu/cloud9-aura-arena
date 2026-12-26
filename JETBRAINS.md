# JetBrains — honest status and the steps still to do

## Honest status (26 Dec 2026)

- This first version of Aura Arena was written **before** the JetBrains
  trial codes arrived. The codes (All Products Pack + JetBrains AI
  Ultimate) were activated on 24 Dec 2026, after the game already existed.
- Checked 26 Dec 2026: **no JetBrains CLI / WebStorm / Junie is installed
  in Senpai's local environment**, so the project has not been opened or
  edited in a JetBrains tool yet.
- **Do not claim JetBrains tooling in the Devpost submission until the
  steps below are actually done.** The hackathon requires building with
  at least one JetBrains tool.

## What is already prepared

- `.idea/misc.xml` ships with the project, so it opens directly in
  WebStorm (or any JetBrains IDE) as a JavaScript project.
- Run configurations can be added in the IDE in one minute (below).

## Steps for Paulina in WebStorm / Junie (about 15–30 minutes)

1. Install WebStorm (JetBrains Toolbox or jetbrains.com/webstorm) and sign
   in with the account the codes were activated on. No card, no payment —
   the activated licences cover it.
2. **File → Open** → choose the `cloud9-aura-arena` folder. Trust the project.
3. Open `static/index.html`, right-click → **Open in Browser** (or the
   browser icons top-right). Play one full Booth 45s run. This is also the
   moment to take **real screenshots** (start screen, mid-game with a gold
   orb and a decoy, result screen) to replace the recreated cards in
   `demo-assets/`.
4. Make one real final edit in the IDE, for example with Junie:
   ask Junie to review `static/game-core.js` for edge cases, or edit a
   small thing by hand (a colour, a string in `static/app.js`). Save.
   Note honestly in Devpost what was done in the IDE.
5. Run the tests from the IDE terminal:
   `node --test tests/game-core.test.js` and
   `python3 -m unittest discover -s tests` — expect 11 + 3 passing.
6. Optional: **Run → Edit Configurations → + → JavaScript Debug** (or a
   plain `python3 server.py` run config) so judges see a JetBrains run
   setup in the repo. Commit `.idea/` changes except `workspace.xml`.
7. Screenshot the project open in WebStorm/Junie for the AI-workflow bonus
   story, if Devpost asks for proof of JetBrains use.

## After these steps, the honest Devpost sentence becomes

> Final development, testing and polish were done in WebStorm with Junie
> (JetBrains AI); the first playable version was drafted before the trial
> codes arrived and then opened, edited and verified in the IDE.

Adjust the wording to match what was actually done — never more.
