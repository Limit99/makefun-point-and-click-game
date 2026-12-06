// The Lantern Keeper's Door — the game loop and the wiring. One frame:
// advance the clock, walk Wren, run the sun down, type the dialogue, and
// paint. The game state is mirrored into #debug-state every frame so a
// playtest can read it without reaching into the module's realm.

import { VIEW_W, VIEW_H, WALK_SPEED, DAY_LENGTH, clamp, dist } from './config.js';
import { createState } from './state.js';
import { SoundEngine } from './audio.js';
import { attachInput, arriveAndAct } from './input.js';
import { updateDialogue, say, LINES } from './dialogue.js';
import { updateObjective } from './puzzles.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

class LanternGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.state = createState();
    this.audio = new SoundEngine();
    this.mouse = { x: 640, y: 360 };
    this.last = 0;
    this.debugEl = document.getElementById('debug-state');
    this.statusEl = document.getElementById('status');
    attachInput(this);
    const params = new URLSearchParams(location.search);
    const timeParam = params.get('time');
    if (timeParam) this.state.timeLeft = Math.max(1, parseInt(timeParam, 10) || DAY_LENGTH);
    const shot = params.get('shot');
    if (shot) applyShot(this, shot);
    window.__lantern = this;
    requestAnimationFrame((t) => this.frame(t));
  }

  startGame() {
    const s = this.state;
    s.screen = 'play';
    this.audio.ensure();
    this.audio.chime();
    updateObjective(this);
    say(this, 'Wren', LINES.intro);
    this.announce('The game has begun. Relight the Beacon before nightfall.');
  }

  restartGame() {
    const muted = this.state.muted;
    this.state = createState();
    this.state.muted = muted;
    this.audio.setMuted(muted);
    this.startGame();
  }

  toggleMute() {
    const s = this.state;
    s.muted = !s.muted;
    this.audio.ensure();
    this.audio.setMuted(s.muted);
  }

  announce(text) {
    if (this.statusEl) this.statusEl.textContent = text;
  }

  update(dt) {
    const s = this.state;
    s.time += dt;
    if (s.screen !== 'play') return;
    // The sun runs down while you play; at zero, night wins.
    s.timeLeft -= dt;
    if (s.timeLeft <= 120 && !s.warned) {
      s.warned = true;
      s.toast = LINES.lowSun;
      s.toastUntil = s.time + 4;
      this.audio.dusk();
    }
    if (s.timeLeft <= 0) {
      s.timeLeft = 0;
      s.screen = 'lose';
      s.dialogue = null;
      s.dialogueQueue = [];
      this.audio.dusk();
      this.announce('Night fell. The Beacon stayed dark.');
      return;
    }
    // Wren walks to her target, then the queued touch happens in person.
    const p = s.player;
    if (p.walking) {
      const d = dist(p.x, p.y, p.tx, p.ty);
      const step = WALK_SPEED * dt;
      if (d <= Math.max(step, 4)) {
        p.x = p.tx;
        p.y = p.ty;
        p.walking = false;
        arriveAndAct(this);
      } else {
        const nx = p.x + ((p.tx - p.x) / d) * step;
        const ny = p.y + ((p.ty - p.y) / d) * step;
        p.face = nx >= p.x ? 1 : -1;
        p.x = nx;
        p.y = ny;
      }
    }
    p.bob = p.walking ? Math.abs(Math.sin(s.time * 12)) * 3 : 0;
    updateDialogue(this, dt);
    // The win screen arrives a breath after the lamp catches.
    if (s.flags.beaconLit && s.winAt > 0 && s.time >= s.winAt) {
      s.winAt = 0;
      s.screen = 'win';
      s.dialogue = null;
      s.dialogueQueue = [];
      this.announce('The Beacon burns again!');
    }
  }

  publishDebug() {
    if (!this.debugEl) return;
    const s = this.state;
    this.debugEl.textContent = JSON.stringify({
      screen: s.screen,
      room: s.room,
      inv: s.inventory,
      selected: s.selected,
      flags: s.flags,
      timeLeft: Math.round(s.timeLeft),
      dialogue: s.dialogue ? s.dialogue.speaker : null,
      dialogueDone: s.dialogue ? s.dialogue.shown >= s.dialogue.full.length : null,
      player: { x: Math.round(s.player.x), y: Math.round(s.player.y), walking: s.player.walking },
      objective: s.objective,
    });
  }

  frame(t) {
    const dt = clamp((t - this.last) / 1000, 0, 0.05);
    this.last = t;
    this.update(dt);
    render(this);
    this.publishDebug();
    requestAnimationFrame((tt) => this.frame(tt));
  }
}

const canvas = document.getElementById('game');
if (canvas) new LanternGame(canvas);
