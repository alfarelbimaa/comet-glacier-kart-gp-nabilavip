# comet-glacier-kart-gp-nabilavip

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/alfarelbimaa/comet-glacier-kart-gp-nabilavip/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/alfarelbimaa/comet-glacier-kart-gp-nabilavip/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

**Cometfall Slingshot GP** is an original pseudo-3D kart racer with one signature mechanic: five golden **comet-tail ribbons** lie across the glacier circuit each lap, each wandering from lane to lane — ride inside a ribbon to charge the **SLINGSHOT** meter, ride a whole ribbon and it fires, chaining x2, x3 as you catch tail after tail and slingshot past the seven named rivals (Piko, Nova, Bram, Lumi, Orin, Vesk, Tara) ahead of your magenta number-7 kart. The brave line is the tail: ribbons sit on the fast sections, off the safe racing line, so every lap is a choice between the clean corner and the gold. Around that core: an eight-kart **grid** launch, crystal chicanes and a comet climb under an aurora sky, glowing **item orbs** in rows that draw a **Comet Boost**, an **Aurora Shield** bubble or a **Star Comet** by race position (leaders get shields, the back gets comebacks), Shift-drift mini-boosts, snowbank drag, a big **lap counter** (1/3, 2/3, FINAL LAP) and a checkered **finish arch** you can cross first. Lap, position, clock, item slot, slingshot meter, speed and a whole-race progress rail are the entire HUD. Synthesized WebAudio engine and effects; no network requests, plays offline from static files.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

No build step: `game/index.html` plus its CSS and ES modules are the whole game. `node main.ts` (with `MAKEFUN_OUTPUT_DIR=out`) writes the hand-in: game, screenshots and `dossier.json`. Screenshot states live at `?shot=cover|grid|item|finish`. Enter or click starts; ←→/A D steer (or move the mouse), ↑ accelerates, ↓ brakes, Shift drifts, Space or click fires the item, P pauses, R restarts, M mutes.

Source is split by job: `game/src/config.js` (race constants, the eight racers, item draw odds by position), `track.js` (the glacier circuit as road segments: curves, hills, crystals, pines, lanterns, item-orb rows, the five wandering comet-tail ribbons, checkered start paint), `race.js` (pure race rules: grid, countdown, three laps, rubber-banded AI, orb pickups, tail-riding slingshot charge and chain, drift charge, comet hits, grading), `kart-art.js` (the vector karts and item orbs), `scenery.js` (aurora sky, falling comet, snow peaks, roadside sprites, finish arch), `render.js` (pseudo-3D road projection, entities, minimal HUD, title and finish cards), `audio.js` (synthesized engine and effects), `main.js` (keyboard/mouse input, frame loop, screenshot staging).
