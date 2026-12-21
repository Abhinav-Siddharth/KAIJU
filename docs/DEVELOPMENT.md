[← Back to Kaiju Intern](../README.md) · [Player guide](PLAY.md)

# Running and modifying the game

## Run locally

Open the top-level **index.html** for the compiled game. It contains the scripts, fonts and notices needed to play. For a consistent local origin, run the following command from the repository root and open [localhost:8080](http://localhost:8080/).

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

For an HTML5 game host, upload [the hosting ZIP](../downloads/Kaiju-Intern-Ultimate-HTML5.zip). The archive contains a single root index.html. The host needs to allow scripts, WebGL and audio after user input. Use a landscape viewport. A host that blocks browser storage can prevent settings and career data from persisting.

## Build and test

Use Node.js 20 or newer. The dependencies are bundled, so the build needs no package installation or network access.

```sh
npm run build
npm test
```

Edit the files in **src**. The build overwrites the top-level index.html. Build before running the integration suite because it executes that page. Use `npm run qa` to repeat just the simulated gameplay tests.

After a release build, refresh the game ZIP from the repository root.

```sh
python3 -m zipfile -c downloads/Kaiju-Intern-Ultimate-HTML5.zip index.html
python3 -m zipfile -t downloads/Kaiju-Intern-Ultimate-HTML5.zip
```

## Where to make changes

| File | Responsibility |
| --- | --- |
| [build.mjs](../build.mjs) | Concatenates the scripts in dependency order, embeds the typefaces and includes third-party notices |
| [rules.js](../src/rules.js) | Movement speeds, charge time, scoring, grades, support thresholds and effect budgets |
| [game.js](../src/game.js) | Shift timer, scoring tasks, melee, aiming, jumps, settlement and review |
| [evolution.js](../src/evolution.js) | Contract targets, careers, city events, mutation combinations and throw prediction |
| [city.js](../src/city.js) and [physics.js](../src/physics.js) | Buildings, breakable floors, rigid bodies, collisions and chain reactions |
| [vehicles.js](../src/vehicles.js) | Road and rail traffic, security patrols and H.R.-9000 |
| [mochi.js](../src/mochi.js) and [graphics.js](../src/graphics.js) | Character rig, camera, rendering quality, lighting and texture atlas |
| [effects.js](../src/effects.js) and [audio.js](../src/audio.js) | Pooled debris, mutation drops, shockwaves, synthesized music and sound effects |
| [main.js](../src/main.js), [hud.js](../src/hud.js) and [interface.js](../src/interface.js) | Input events, game loop, menus, touch controls and on-screen guidance |

Simulation runs at 60 fixed steps per second. A normal shift lasts 90 seconds, followed by 1.6 seconds for debris to settle. Each map contains 64 buildings and 14 railway sections. Intact buildings render as a single mesh until the first hit. Visible damage and simplified collision boxes can differ. The simulation limits active dynamic bodies to 76 and pools 620 particle instances.

## Verification for version 2.0

The [rule tests](../test/rules.test.cjs) cover structural support, charge damage, duplicate scoring, chain limits and Rampage pay. The [integration harness](../test/sim.cjs) runs the bundled scripts with seeded randomness and simulated browser inputs. It substitutes the browser host and renderer. Audio playback is outside this suite.

The repository build passed five rule checks, ten reset cycles, twenty pause and resume cycles, five repeated throws and three full simulated Arcade shifts. The suite ran 21,845 fixed steps. The three shifts flattened 62, 60 and 62 buildings. These are stress-test outcomes, not player benchmarks.

The [gameplay reel](../media/gameplay.mp4) combines short engine-rendered sequences. It uses staged power unlocks, Rampage and time jumps to show late-game features in 19 seconds. Its soundtrack was synthesized from the game’s sound cues. Browser FPS, native pointer capture, actual phone input, browser audio and cross-session storage still need live checks.

## Dependency notices

The repository includes [Three.js](../vendor/THREE.txt) and [Cannon.js](../vendor/CANNON.txt) under their MIT notices. Font files include [Barlow](../vendor/BARLOW.txt), [Lilita](../vendor/LILITA.txt), [Noto CJK sign glyphs](../vendor/NOTO.txt) and [Lato currency glyphs](../vendor/LATO.txt). Keep the respective notices with redistributed copies.
