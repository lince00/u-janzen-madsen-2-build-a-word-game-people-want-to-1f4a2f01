// Ladderlight — screenshot staging. One job: put the game into a
// deterministic, photogenic state for each screenshot the maker takes.
// ?shot=start shows the how-to-play screen, ?shot=play a ladder in progress
// with two rungs climbed and the next word half-typed, ?shot=end the final
// results screen after a full three-ladder game. Every state is a real
// render of the game's own code, played through its own rules.
import { mulberry32 } from './random.js';

export function stageShot(game, name, seed) {
  game.rng = mulberry32(seed);

  if (name === 'start') {
    game.backToTitle();
    return;
  }

  if (name === 'play') {
    game.startGame(); // opener is always CATS → DOGS
    game.submitWord('COTS');
    game.submitWord('DOTS');
    game.secondsLeft = 61;
    game.input = 'DOG'; // the next word, half-typed, one tile still empty
    return;
  }

  if (name === 'end') {
    game.startGame();
    // Play all three ladders through their shortest paths, for real, so the
    // end screen shows honest totals from the game's own scoring.
    for (let l = 0; l < 3; l++) {
      const ladder = game.ladder;
      game.secondsLeft = 45 + l * 5;
      for (const word of ladder.path.slice(1)) {
        game.elapsed += 3; // a few real seconds pass between rungs, so the
        game.submitWord(word); // streak builds through the game's own rules
      }
      game.continueAfterLadder();
    }
    return;
  }

  game.backToTitle();
}
