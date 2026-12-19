# GARUDA POST — Deliver 72 Parcels, 5 Pirate Captains Read Your Manifest

[![make.fun bounty](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/robiyal/garuda-post-flight-game/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/robiyal/garuda-post-flight-game/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

A courier airship over a sunset Nusantara archipelago. Fly 9 named
routes (Anyer → Bakauheni to Sorong → Manokwari), drop 8 named parcels
per sortie on glowing rings — 72 parcels, 32,400cr of cargo — and land
before the storm clock dies. From sortie 3 the pirate captains arrive:
they have read your manifest, they know which parcel is the prize, and
every intercept is a binary decision with exact costs. Surrender the
prize and cap your grade at B, or run: burn the stated fuel, open the
stated hull risk, keep the cargo.

- **72 named parcels** (9 sorties × 8), each sortie's 8th parcel the
  manifest prize at 3× value — the one a captain demands.
- **5 pirate captains** with radio dialog and different demands: prize
  only, 2 dearest, prize in a storm front, 40% harbour tax, prize + 1.
- **Flight that punishes sloppiness**: throttle/turn discipline, fuel
  burn by throttle squared, wind, flaps/gear/brakes, gear-and-slow
  landings on the island runway, terrain and runway crashes.
- **6 lit analog gauges** (airspeed, altitude, fuel, hull, wind,
  manifest risk), per-part damage for 6 hull parts, goals checklist,
  archipelago chart with NM to destination.
- **Turnaround pick-1-of-3** between sorties: refuel, repair worst
  part first, or fit 1 of 3 refits — each priced in storm minutes.
- **Flight-recorder audit** at the end: grade, altitude/speed trace,
  score by sortie, incident log. Win and loss screens both report in
  engine numbers.
- Synthesized sound, bundled OFL font (Noto Sans), zero network
  requests, seeded runs.

## Play

No build step: open `game/index.html` in a desktop browser, or serve it:

```sh
node serve.ts
# then open http://localhost:8080
```

ENTER starts sortie 1. Arrow keys pitch and roll, Q/E rudder, W/S
throttle, F flaps, G gear, B brakes, SPACE drops the next parcel on
the ring, 1 surrenders to a captain, 2 runs. Add `?seed=12345` to
replay a specific run.

## Layout

- `game/index.html` — the page; loads `game/src/main.js`
- `game/src/catalog-data.js` — 9 sorties, 72 parcels, 5 captains, refits
- `game/src/flight-model.js` — physics, fuel/hull, manifest decisions, grades
- `game/src/sky-render.js` — sunset archipelago, airships, captain portraits
- `game/src/cockpit-hud.js` — gauges, checklist, chart, damage, decision panel
- `game/src/screens.js` — title/sortie board, turnaround, recorder, loss
- `game/src/main.js` — game loop, input, scenes, sound
- `main.ts` — hand-in program; copies `game/` + `screenshots/`, writes dossier
- `vendor/makefun-game.ts` — make.fun kit library, unchanged
- `screenshots/` — 4 real renders of the game (cover, title, turnaround, recorder)
