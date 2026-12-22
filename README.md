# comet-glacier-kart-gp-nabilavip

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/alfarelbimaa/comet-glacier-kart-gp-nabilavip/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/alfarelbimaa/comet-glacier-kart-gp-nabilavip/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

**Comet Glacier Kart GP** is an original pseudo-3D kart racer under an aurora sky: one huge magenta hero kart — gold number 7, streaming scarf, exhaust flames — launches from the back of an eight-kart **grid** and chases seven named rivals (Piko, Nova, Bram, Lumi, Orin, Vesk, Tara) around a glacier circuit of crystal chicanes, a comet climb, pinefall bends and a blue-ice dip. Glowing **item orbs** float on the racing line in rows; drive through one to draw a **Comet Boost**, an **Aurora Shield** bubble or a **Star Comet** that spins the rival ahead — what you draw depends on where you run, so leaders get shields and the back of the field gets comebacks. Hold **Shift** through a turn to charge a drift mini-boost, mind the snowbanks that drag you down, and watch the big **lap counter** tick 1/3, 2/3, FINAL LAP until you cross the checkered **finish arch** first. Position, race clock, item slot, speed and a whole-race progress rail are the entire HUD. Synthesized WebAudio engine hum, countdown beeps, pickup chimes and a finish fanfare; no network requests, plays offline from static files.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

No build step: `game/index.html` plus its CSS and ES modules are the whole game. `node main.ts` (with `MAKEFUN_OUTPUT_DIR=out`) writes the hand-in: game, screenshots and `dossier.json`. Screenshot states live at `?shot=cover|grid|item|finish`. Enter or click starts; ←→/A D steer (or move the mouse), ↑ accelerates, ↓ brakes, Shift drifts, Space or click fires the item, P pauses, R restarts, M mutes.

Source is split by job: `game/src/config.js` (race constants, the eight racers, item draw odds by position), `track.js` (the glacier circuit as road segments: curves, hills, crystals, pines, lanterns, item-orb rows, checkered start paint), `race.js` (pure race rules: grid, countdown, three laps, rubber-banded AI, orb pickups, drift charge, comet hits, grading), `kart-art.js` (the vector karts and item orbs), `scenery.js` (aurora sky, falling comet, snow peaks, roadside sprites, finish arch), `render.js` (pseudo-3D road projection, entities, minimal HUD, title and finish cards), `audio.js` (synthesized engine and effects), `main.js` (keyboard/mouse input, frame loop, screenshot staging).
