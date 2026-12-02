// Ladderlight — rendering. One job: turn the game state into the DOM the
// player (and the judge's screenshots) sees. It never changes the rules.
import { EXAMPLE_LADDER, LADDER_SECONDS, WORD_LEN } from './config.js';
import { changedPositions } from './state.js';

const $ = (id) => document.getElementById(id);

function tileRow(word, changed, cls) {
  const row = document.createElement('div');
  row.className = `tiles ${cls || ''}`;
  [...word].forEach((ch, i) => {
    const tile = document.createElement('span');
    tile.className = 'tile' + (changed && changed.includes(i) ? ' changed' : '');
    tile.textContent = ch;
    row.appendChild(tile);
  });
  return row;
}

function renderExampleLadder() {
  const box = $('example-ladder');
  box.innerHTML = '';
  EXAMPLE_LADDER.path.forEach((word, i) => {
    const prev = i === 0 ? null : EXAMPLE_LADDER.path[i - 1];
    const changed = prev ? changedPositions(word, prev) : [];
    box.appendChild(tileRow(word, changed, i === 0 ? 'start-word' : i === EXAMPLE_LADDER.path.length - 1 ? 'target-word' : ''));
    if (i < EXAMPLE_LADDER.path.length - 1) {
      const arrow = document.createElement('div');
      arrow.className = 'ladder-arrow';
      arrow.textContent = '↓ one letter changes';
      box.appendChild(arrow);
    }
  });
}

function renderChain(game) {
  const box = $('chain');
  box.innerHTML = '';
  const chain = game.chain;
  const shown = chain.slice(-9);
  shown.forEach((word, i) => {
    const globalIndex = chain.length - shown.length + i;
    const prev = globalIndex === 0 ? null : chain[globalIndex - 1];
    const changed = prev ? changedPositions(word, prev) : [];
    const isCurrent = globalIndex === chain.length - 1;
    const isStart = globalIndex === 0;
    const isTarget = word === game.ladder.target;
    const wrap = document.createElement('div');
    wrap.className = 'rung' + (isCurrent ? ' current' : '') + (isStart ? ' start-rung' : '') + (isTarget ? ' target-rung' : '');
    wrap.appendChild(tileRow(word, changed));
    const tag = document.createElement('span');
    tag.className = 'rung-tag';
    if (isStart) tag.textContent = 'START';
    else if (isTarget) tag.textContent = 'TARGET ✓';
    else {
      const pts = game.lastRungPoints && game.lastRungPoints.word === word
        ? `+${game.lastRungPoints.total}`
        : '';
      tag.textContent = pts;
    }
    wrap.appendChild(tag);
    box.appendChild(wrap);
  });
}

function renderInput(game) {
  const box = $('input-row');
  box.innerHTML = '';
  for (let i = 0; i < WORD_LEN; i++) {
    const tile = document.createElement('span');
    tile.className = 'tile input-tile' + (game.input[i] ? ' filled' : '');
    tile.textContent = game.input[i] || '·';
    box.appendChild(tile);
  }
  const hint = document.createElement('span');
  hint.className = 'input-hint';
  hint.textContent = 'type + Enter';
  box.appendChild(hint);
}

function renderRoute(game) {
  $('route-start').textContent = game.ladder ? game.ladder.start : '····';
  $('route-target').textContent = game.ladder ? game.ladder.target : '····';
  $('route-par').textContent = game.ladder ? `par ${game.par} rungs` : '';
}

// The clock alone, updated 10x a second while playing: cheap, and it never
// rebuilds the chain the way a full render would.
export function renderTimer(game) {
  const secs = Math.max(0, Math.ceil(game.secondsLeft));
  $('timer-text').textContent = `${secs}s`;
  const bar = $('timer-bar');
  bar.style.width = `${Math.max(0, (game.secondsLeft / LADDER_SECONDS) * 100)}%`;
  bar.classList.toggle('low', game.secondsLeft <= 15);
}

function renderHud(game, sounds) {
  $('score').textContent = String(game.score).padStart(5, '0');
  $('ladder-label').textContent = game.ladders.length
    ? `LADDER ${game.ladderIndex + 1} / ${game.ladders.length}`
    : 'LADDER – / 3';
  renderTimer(game);
  $('target-word').textContent = game.ladder ? game.ladder.target : '????';
  $('spark-letter').textContent = game.ladder ? game.ladder.spark : '?';
  $('streak').textContent = game.streak > 1 ? `×${game.streak}` : '—';
  $('mute-btn').textContent = sounds.muted ? '🔇 muted' : '🔊 sound';
  document.querySelectorAll('[data-key]').forEach((el) => {
    const key = el.getAttribute('data-key');
    el.classList.toggle('spark-key', game.ladder ? key === game.ladder.spark : false);
  });
}

function renderLadderPanel(game) {
  const last = game.ladderResults[game.ladderResults.length - 1];
  const won = last && last.won;
  $('ladder-title').textContent = won ? 'LADDER COMPLETE!' : 'TIME UP!';
  $('ladder-title').className = won ? 'panel-title win' : 'panel-title lose';
  $('ladder-detail').textContent = won
    ? `${last.start} → ${last.target} in ${last.rungs} rungs (par ${last.par}) · time bonus +${game.lastTimeBonus}`
    : `The clock ran out on ${last.start} → ${last.target} after ${last.rungs} rungs. The ladder is over — the next one is fresh.`;
  $('ladder-score').textContent = `SCORE ${String(game.score).padStart(5, '0')}`;
  $('continue-btn').textContent =
    game.ladderIndex + 1 < game.ladders.length ? 'NEXT LADDER →' : 'SEE MY RESULTS →';
}

function renderEndPanel(game) {
  $('final-score').textContent = String(game.score).padStart(5, '0');
  $('final-stats').textContent =
    `${game.laddersDone} of ${game.ladders.length} ladders finished · ${game.rungsTotal} rungs climbed · best streak ×${game.bestStreak} · best rung +${game.bestRung}`;
  const list = $('ladder-results');
  list.innerHTML = '';
  game.ladderResults.forEach((r, i) => {
    const li = document.createElement('li');
    li.textContent = `${r.start} → ${r.target} — ${r.won ? `done in ${r.rungs} rungs (par ${r.par})` : `stopped after ${r.rungs} rungs (clock)`}`;
    li.className = r.won ? 'won' : 'lost';
    list.appendChild(li);
  });
}

export function renderAll(game, sounds) {
  const playing = game.screen === 'playing' || game.screen === 'ladderDone';
  $('hud').classList.toggle('hidden', game.screen === 'title' || game.screen === 'over');
  $('title-panel').classList.toggle('hidden', game.screen !== 'title');
  $('play-area').classList.toggle('hidden', game.screen === 'title' || game.screen === 'over');
  $('ladder-panel').classList.toggle('hidden', game.screen !== 'ladderDone');
  $('end-panel').classList.toggle('hidden', game.screen !== 'over');

  if (game.screen === 'title') renderExampleLadder();
  if (playing) {
    renderRoute(game);
    renderChain(game);
    renderInput(game);
    renderHud(game, sounds);
    const fb = $('feedback');
    fb.textContent = game.feedback.text;
    fb.className = `feedback ${game.feedback.kind}`;
  }
  if (game.screen === 'ladderDone') renderLadderPanel(game);
  if (game.screen === 'over') renderEndPanel(game);

  const status = $('status');
  if (game.screen === 'playing') {
    status.textContent = `Score ${game.score}. Ladder ${game.ladderIndex + 1}: ${game.ladder.start} to ${game.ladder.target}. ${game.feedback.text}`;
  } else if (game.screen === 'ladderDone') {
    status.textContent = $('ladder-detail').textContent;
  } else if (game.screen === 'over') {
    status.textContent = `Game over. Final score ${game.score}.`;
  }
}
