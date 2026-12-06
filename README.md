# 🕯️ The Lantern Keeper's Door

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Limit99/makefun-point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Limit99/makefun-point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original point-and-click adventure built for the [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000) bounty on make.fun.

## The game

The Beacon went dark at dusk, and old Maren is gone. You are **Wren**, the young
lantern keeper, and the ships will have no light to come home by unless you relight
it before nightfall.

- **Three rooms** — the Keeper's Cottage, the Village Garden, and the Beacon Room
  at the top of the lighthouse, each painted in code.
- **A real puzzle chain, solved from the story** — read Maren's note, take the
  brass key, open the shed for lamp oil, and trade the key to **Mira the
  clockmaker** for her spare wick and the lighthouse key. She remembers what you
  did: her lines change once the trade is made.
- **Inventory with a purpose** — soak the wick in oil (click wick, then oil),
  fit it in the great lamp, and strike a match.
- **A clock that matters** — the sun sinks in real time. Ten minutes of
  sunlight; at zero, night wins and the game ends.
- **Point, click, walk** — click the floor to walk, click things to look, take
  and use them. The cursor always tells you what will answer back, and Wren
  walks to a hotspot before she touches it.
- **Synthesized sound** — clicks, chimes, door creaks and a wind bed, all made
  with WebAudio. No audio files, no network, no downloads.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server).
No network requests, no build step, no cookies — everything runs from the files in `game/`.

| Input | Action |
|---|---|
| Click floor | Walk there |
| Click a thing | Look at it / take it / talk / open it / go through it |
| Click an item, then click a thing | Use the item there |
| Click one item, then another | Combine them (wick + oil) |
| 1–6 | Select an inventory item |
| Esc | Put the item down / finish a line |
| M | Mute |
| R | Play again (on the win / lose screen) |

## Files

- `game/index.html` + `game/css/style.css` — page and layout
- `game/src/config.js` — every tuning number and the item catalogue
- `game/src/state.js` — the game's memory: room, inventory, flags
- `game/src/scenes.js` — the three rooms and every clickable hotspot
- `game/src/dialogue.js` — every word the game speaks, and the typewriter
- `game/src/inventory.js` — picking up, selecting, and combining items
- `game/src/puzzles.js` — the five-step puzzle chain and the win / lose rules
- `game/src/input.js` — mouse and keyboard, hover verbs, walk-then-act
- `game/src/paint.js` — all art: rooms, characters, and item icons, drawn in code
- `game/src/render.js` — the frame: HUD, inventory bar, dialogue, screens
- `game/src/audio.js` — synthesized WebAudio sounds (no audio files)
- `game/src/shots.js` — screenshot staging (`?shot=start|mira|beacon|win`)
- `game/src/main.js` — game loop, the sun timer, and the debug state

## Screenshots

Real renders of the game in a browser (see `shots.json` for the scene each one stages):

1. `1-start.jpg` — the cottage: Wren, the note on screen, matches and brass key carried
2. `2-mira.jpg` — the garden: Mira's trade line, oil and wick in the inventory
3. `3-beacon.jpg` — the beacon room: the lamp oiled and ready, match in hand
4. `4-win.jpg` — the Beacon burns again

## License

MIT — see [LICENSE](LICENSE).
