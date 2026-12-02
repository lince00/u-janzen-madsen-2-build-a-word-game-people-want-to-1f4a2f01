// Ladderlight — input. One job: turn physical keys and clicks on the
// on-screen keyboard into game actions (type a letter, submit, delete,
// start, continue, restart, mute). It never draws anything.
export class Input {
  constructor(game, sounds, onAction) {
    this.game = game;
    this.sounds = sounds;
    this.onAction = onAction; // called after every handled action so the screen redraws
    this.attachKeyboard();
    this.attachOnScreenKeys();
  }

  attachKeyboard() {
    window.addEventListener('keydown', (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key;
      if (key === 'Enter') {
        this.pressEnter();
        event.preventDefault();
        return;
      }
      if (key === 'Backspace') {
        this.pressDelete();
        event.preventDefault();
        return;
      }
      if (key === 'm' || key === 'M') {
        this.toggleMute();
        return;
      }
      if ((key === 'r' || key === 'R') && this.game.screen !== 'playing') {
        this.game.startGame();
        this.sounds.accept();
        this.onAction('restart');
        return;
      }
      if (/^[a-zA-Z]$/.test(key)) {
        this.pressLetter(key.toUpperCase());
        event.preventDefault();
      }
    });
  }

  attachOnScreenKeys() {
    document.querySelectorAll('[data-key]').forEach((el) => {
      el.addEventListener('click', () => {
        const key = el.getAttribute('data-key');
        if (key === 'ENTER') this.pressEnter();
        else if (key === 'DEL') this.pressDelete();
        else this.pressLetter(key);
      });
    });
    document.getElementById('start-btn')?.addEventListener('click', () => this.pressEnter());
    document.getElementById('continue-btn')?.addEventListener('click', () => this.pressEnter());
    document.getElementById('again-btn')?.addEventListener('click', () => this.pressEnter());
    document.getElementById('title-btn')?.addEventListener('click', () => {
      this.game.backToTitle();
      this.onAction('title');
    });
    document.getElementById('mute-btn')?.addEventListener('click', () => this.toggleMute());
  }

  pressLetter(letter) {
    this.sounds.unlock();
    const game = this.game;
    if (game.screen !== 'playing') return;
    if (game.input.length >= 4) return;
    game.input += letter;
    this.sounds.key();
    this.onAction('type');
  }

  pressDelete() {
    this.sounds.unlock();
    const game = this.game;
    if (game.screen !== 'playing') return;
    game.input = game.input.slice(0, -1);
    this.onAction('type');
  }

  pressEnter() {
    this.sounds.unlock();
    const game = this.game;
    if (game.screen === 'title') {
      game.startGame();
      this.sounds.accept();
      this.onAction('start');
      return;
    }
    if (game.screen === 'ladderDone') {
      game.continueAfterLadder();
      this.sounds.accept();
      this.onAction('continue');
      return;
    }
    if (game.screen === 'over') {
      game.startGame();
      this.sounds.accept();
      this.onAction('restart');
      return;
    }
    if (game.screen === 'playing') {
      const result = game.submitWord(game.input);
      if (!result) return;
      if (result.accepted) {
        if (result.points && result.points.sparkBonus > 0) this.sounds.spark();
        else this.sounds.accept();
        if (result.finished) this.sounds.win();
      } else {
        this.sounds.reject();
      }
      this.onAction('submit');
    }
  }

  toggleMute() {
    this.sounds.muted = !this.sounds.muted;
    this.onAction('mute');
  }
}
