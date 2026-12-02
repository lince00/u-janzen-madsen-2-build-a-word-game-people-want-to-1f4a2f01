# Ladderlight

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/lince00/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/lince00/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original word game for the [make.fun "Build a Word Game People Want to Play" bounty](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

Climb a word ladder: change exactly **one letter** per rung to walk from the
start word to the target word — COLD → CORD → WORD → WARM — before the
**90-second clock** runs out. Every rung must be a real word from the game's
1,089-word wordbook, and every ladder path was verified by a breadth-first
search over that wordbook, so every ladder is solvable at par.

The twist is the **✦ spark letter**: each ladder has one, and any rung that
uses it pays **+50**. Rungs pay their letters' values too (rare letters pay
more), quick rungs in a row build a **streak** bonus, and finishing a ladder
pays the seconds left on the clock. Three ladders per game, each harder than
the last; **par** is the shortest route.

- **Rules on screen:** the title screen shows how to play with a worked
  example ladder, and every guess gets readable feedback ("Change exactly
  ONE letter — DOGS changes 3", "ZZZZ is not in the wordbook").
- **Controls:** type letters, Enter to climb, Backspace to fix, or click the
  on-screen keyboard. M mute, R restart.
- **HUD:** score, ladder 1/3, clock bar, target word, spark letter, streak.
- **End of game:** final score, ladders finished, rungs climbed, best streak
  and best rung, and the route of every ladder.
- **Offline:** plain static files under `game/`, no library, no network
  request, no sound files (all effects are synthesized WebAudio).

## Play it

Serve `game/` with any static server and open `index.html` in a desktop
browser, e.g. `python3 -m http.server` from `game/`.

## Layout

- `game/index.html` — the page: HUD, ladder, input row, feedback, keyboard.
- `game/style.css` — the lantern theme (deep indigo night, gold light).
- `game/src/config.js` — tuning, letter values, the example ladder.
- `game/src/words.js` — the 1,089-word wordbook.
- `game/src/ladders.js` — the 14 curated ladders and the deal for one game.
- `game/src/scoring.js` — rung points, spark bonus, streak bonus, time bonus.
- `game/src/state.js` — the rules and the game state (no DOM).
- `game/src/input.js` — physical keyboard and on-screen keys.
- `game/src/audio.js` — synthesized WebAudio effects.
- `game/src/render.js` — state → DOM, including the HUD and the panels.
- `game/src/shots.js` — staged states for the screenshots.
- `game/src/random.js` — seeded RNG for reproducible deals.
- `game/src/main.js` — boot: wires state, input, sounds and screen, runs the clock.
- `main.ts` — the make.fun hand-in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` with the vendored library.
