# The Clockwork Conservatory — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ululnuta72/clockwork-conservatory/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ululnuta72/clockwork-conservatory/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A spot-the-difference hunt through six hand-painted places, each drawn twice,
side by side, with sneaky changes hiding in the right-hand picture. A brass
counter always tells you how many differences are left, a timer bar drains
over both panels, and every find is ringed in gold and green on both pictures,
named in a toast, and paid out with streak bonuses and a rising chime.

## The six scenes — 57 hidden changes

1. **The Clockwork Conservatory** (8) — brass gears, a glass dome, a fountain,
   and one very smug cat.
2. **The Moonlit Station** (9) — the 9:40 northbound… or is it southbound now?
3. **Coral Lighthouse Bay** (9) — sunset colours hide a crab, a buoy and a flag.
4. **Winter Bakery Street** (10) — snow softens every edge; the snowman is
   missing something.
5. **The Sky-Harbor** (10) — airships, floating islands, a rope cast off.
6. **The Desert Observatory** (11) — eleven changes under a very patient moon.

Later scenes hide more differences, and hide them better: a sign that flips
its destination, a constellation star that winks out, a signal lamp that turns
red. Three difficulties (Cozy / Classic / Expert) trade time and hints, stars
are kept per scene, and finishing a scene pays a time bonus.

## How it plays

- Click either picture where they differ. A wrong click costs 5 seconds
  (3 on Cozy, 8 on Expert) and breaks your streak.
- **Hint** — a dashed brass ring shimmers around one remaining change (−40 pts).
- **Magnifier** — a brass lens zooms either picture 2.1× under your cursor.
- **Keyboard** — arrow keys move a brass crosshair, Enter marks a find,
  Tab switches panels, H hints, M toggles the magnifier, P pauses.
- Sound is synthesized in the browser: a music-box loop, find chimes that
  climb with your streak, and a ticking clock for the last ten seconds.

## Screenshots

![The Clockwork Conservatory mid-hunt — three differences ringed, five still hiding](screenshots/1-conservatory.jpg)
![Coral Lighthouse Bay — four found, a hint shimmering over the sailboat](screenshots/2-lighthouse-bay.jpg)
![The Sky-Harbor — the magnifier lens over the changed airship](screenshots/3-sky-harbor.jpg)
![The scene menu — six scenes, three difficulties, stars per scene](screenshots/4-scene-menu.jpg)

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Plain static files, no build step, no network requests: `game/index.html`
plus small ES modules, one job each — `art-kit.js` (shared painting helpers),
three scene files that paint the six places, `scenes.js` (the campaign),
`audio.js` (synthesized sound) and `game.js` (the hunt itself).

## License

MIT — see [LICENSE](LICENSE).
