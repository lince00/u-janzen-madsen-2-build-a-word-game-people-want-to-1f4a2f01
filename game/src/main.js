// Ladderlight — boot. One job: wire the state, the input, the sounds and
// the screen together, and run the clock while a ladder is being played.
// ?shot=<start|play|end>&seed=<n> stages a screenshot state instead of
// starting at the title screen.
import { LadderGame } from './state.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { renderAll, renderTimer } from './render.js';
import { stageShot } from './shots.js';
import { mulberry32 } from './random.js';

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') || '7', 10) || 7;
const game = new LadderGame(mulberry32(seed));
const sounds = new SoundBank();

const redraw = () => renderAll(game, sounds);
const input = new Input(game, sounds, redraw);

const shot = params.get('shot');
if (shot) {
  stageShot(game, shot, seed);
  renderAll(game, sounds);
  window.__shotReady = true;
} else {
  renderAll(game, sounds);
  setInterval(() => {
    if (game.screen !== 'playing') return;
    const result = game.tick(0.1);
    if (result === 'timeout') {
      sounds.timeout();
      renderAll(game, sounds);
    } else {
      renderTimer(game);
    }
  }, 100);
}

// A small hook for the maker's own play-tests and screenshots: the game
// object and the staging function, nothing else.
window.__ladderlight = { game, stageShot, input, sounds };
