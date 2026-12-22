# Booth mini game

A short browser game for a touch screen at a live event. This is the starting shell. The disc-tapping game in it is a stand-in until the final game is chosen.

**Play it:** https://pphill00.github.io/booth-mini-game/

## What works now

- An attract screen plays a demo and shows the top ten.
- One touch starts a 60-second round.
- A top-ten player enters three initials. The list stays on the device, with no server.
- The game returns to the attract screen after 20 seconds with no touch.
- Short sounds mark the start, a hit, the last five seconds and the result. The demo is silent. The button in the corner of the attract screen turns sound off and on, and the device remembers it.
- A second screen can show the top ten. It marks the newest score.
- Staff clear the scores by holding the title on the attract screen for five seconds.

## Run it at a booth

Download the repository and open `web/index.html` in a browser. It needs no internet connection and no build step.

For a second screen, open `web/board.html` in another window of the same browser and move it there. It reads the scores that the game saves, so it also works offline. Use Chrome or Edge when you open the files directly.

## Change it

- `web/game.js` holds the game. Its members are the whole contract with the shell.
- `web/shell.js` runs the screens, the clock and touch input.
- `web/sound.js` makes the sounds. The game calls `sound.play('hit')`.
- `web/scores.js` holds the top ten and the seeded random numbers.
- `node test.mjs` checks the scores and the sound switch. Every push to `main` runs it before the page is published.

## How it was made

Claude Code, an AI coding agent, wrote this shell. This section will be updated as the game is built.

## Licence

MIT. See [LICENSE](LICENSE).
