# Chain Letter Rush

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/slothanabot/word-game-b/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/slothanabot/word-game-b/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A timed word-chain game built for make.fun's
"Build a Word Game People Want to Play" bounty.

## The game

Every word you play must start with the last letter of the word before it.
Apple &rarr; egg &rarr; grape &rarr; elephant&hellip; — you never choose your
next starting letter; your last word chooses it for you. A great word can
paint you into a corner; a short, clever word can save the chain.

- **90 seconds a round**, beat the target score (150 in round 1) to clear it.
  Later rounds are shorter with bigger targets.
- **Scoring:** longer words score more, rare letters (J Q X Z K V Y) pay a
  bonus, and every word in a row grows your combo multiplier.
- **1,864-word list** built into the game — no network, no dictionary calls.
- **Hints** cost 15 points and suggest a word for the letter you need.
- **No repeats**, clear feedback on every word, and a best score that persists.

## How to play

Type a word that starts with the big letter shown (at least 3 letters, a real
word from the game's list), press <kbd>Enter</kbd> or click **Play word**.
Your next word must start with the last letter of the one you just played.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or serve `game/` with any static server and open `index.html`. No build step,
no network requests — everything is a file under `game/`.

Screenshot scenes (also used for the entry's screenshots):

```sh
# ?shot=start | play | end — stages a real scene from the actual rules
http://localhost:8080/?shot=play&seed=1
```

## Files

- `game/index.html` — the page and the three screens (title, play, round end)
- `game/src/main.js` — boot, screens, timer loop, input, beeps
- `game/src/logic.js` — the pure chain rules: submit, score, hint, timer, rounds
- `game/src/words.js` — the 1,864-word list and the rare-letter set
- `game/src/shots.js` — the staged screenshot scenes, played through the real rules
- `game/src/styles.css` — the warm-paper look
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output dir and writes `dossier.json` with the vendored make.fun library
- `vendor/makefun-game.ts` — the dossier library, unchanged from the kit

## Playtest

Played through in a real headless browser (Chrome DevTools Protocol): title
&rarr; start &rarr; wrong word rejected with a clear message &rarr; chain
sun &rarr; nest &rarr; tiger &rarr; river for 219 points, round 1 cleared
(target 150) &rarr; next round starts at round 2, target 250, 85 seconds,
hint suggests a word at &minus;15 points, and the timer ticks down live.
The logic was also tested in Node: winning chain, timeout loss, invalid
words, duplicates, and round progression all behave as designed.

## License

MIT — see [LICENSE](LICENSE).
