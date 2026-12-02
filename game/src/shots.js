// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh game with a fixed scripted chain, so every frame
// is what a real game looks like and the same seed always gives the same frame.
// start: the title / how-to-play screen. play: mid-round, chain of three words
// in, 47 seconds left. end: a round cleared, final score on screen.
const PLAY_SECONDS_USED = 43;
const PLAY_CHAIN = ['sun', 'nest', 'tiger'];

export function stageShot(name, game, ui) {
  if (name === 'play') {
    ui.show('play');
    for (const word of PLAY_CHAIN) game.submit(word);
    game.tick(PLAY_SECONDS_USED);
    ui.say('+60 — “tiger”!');
    return;
  }
  if (name === 'end') {
    ui.show('play');
    // A winning chain: enough points to clear round 1's target of 150.
    for (const word of ['sun', 'nest', 'tiger']) game.submit(word);
    game.tick(60);
    game.submit('river');
    ui.endRound();
    return;
  }
  // start (and anything else): the title screen, untouched game underneath.
  ui.show('title');
}
