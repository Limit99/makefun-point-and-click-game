// The Lantern Keeper's Door — mouse and keyboard. One rule governs every
// click: a dialogue box eats the click first; then the inventory bar; then a
// hotspot (walk there, then act); then bare floor (just walk). The cursor
// always says what will answer back: a verb tag follows the mouse.

import { VIEW_W, VIEW_H, PLAY_TOP, PLAY_BOTTOM, clamp, inventorySlotX, inventorySlotY, INVENTORY_SLOT } from './config.js';
import { SCENES } from './scenes.js';
import { nextDialogue, dialogueOpen } from './dialogue.js';
import { activateHotspot, useItemOn } from './puzzles.js';
import { selectSlot } from './inventory.js';

const MUTE_RECT = { x: 1232, y: 8, w: 34, h: 30 };
const AGAIN_RECT = { x: 540, y: 556, w: 200, h: 56 };

function inRect(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function toGameCoords(game, e) {
  const r = game.canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * VIEW_W / r.width,
    y: (e.clientY - r.top) * VIEW_H / r.height,
  };
}

export function hotspotAt(game, p) {
  const list = SCENES[game.state.room].hotspots;
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) return h;
  }
  return null;
}

export function slotAt(p) {
  if (p.y < inventorySlotY() || p.y > inventorySlotY() + INVENTORY_SLOT) return -1;
  for (let i = 0; i < 6; i++) {
    const x = inventorySlotX(i);
    if (p.x >= x && p.x <= x + INVENTORY_SLOT) return i;
  }
  return -1;
}

function updateHover(game, p) {
  const s = game.state;
  if (s.screen !== 'play') {
    s.hover = null;
    s.hoverSlot = -1;
    game.canvas.style.cursor = 'default';
    return;
  }
  s.hoverSlot = slotAt(p);
  s.hover = s.hoverSlot >= 0 ? null : hotspotAt(game, p);
  game.canvas.style.cursor = (s.hover || s.hoverSlot >= 0) ? 'pointer' : 'default';
}

function walkTo(game, x, y) {
  const p = game.state.player;
  p.tx = clamp(x, 60, VIEW_W - 60);
  p.ty = clamp(y, PLAY_TOP + 40, PLAY_BOTTOM - 6);
  p.walking = true;
}

function walkToAndDo(game, hs) {
  const s = game.state;
  walkTo(game, hs.ax, hs.ay);
  s.pendingAction = { hotspot: hs, itemId: s.selected };
}

function handleClick(game, p) {
  const s = game.state;
  game.audio.ensure();
  if (s.screen === 'title') {
    game.startGame();
    return;
  }
  if (s.screen === 'win' || s.screen === 'lose') {
    if (inRect(p, AGAIN_RECT)) game.restartGame();
    return;
  }
  if (inRect(p, MUTE_RECT)) {
    game.toggleMute();
    return;
  }
  if (dialogueOpen(game)) {
    nextDialogue(game);
    game.audio.click();
    return;
  }
  const slot = slotAt(p);
  if (slot >= 0) {
    selectSlot(game, slot);
    game.audio.click();
    return;
  }
  const hs = hotspotAt(game, p);
  if (hs) {
    walkToAndDo(game, hs);
    return;
  }
  if (p.y > PLAY_TOP && p.y < PLAY_BOTTOM) walkTo(game, p.x, 545);
}

export function attachInput(game) {
  const canvas = game.canvas;
  canvas.addEventListener('pointermove', (e) => {
    const p = toGameCoords(game, e);
    game.mouse = p;
    updateHover(game, p);
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGameCoords(game, e);
    game.mouse = p;
    handleClick(game, p);
  });
  window.addEventListener('keydown', (e) => {
    const s = game.state;
    if (e.key >= '1' && e.key <= '6') {
      if (s.screen === 'play' && !dialogueOpen(game)) {
        selectSlot(game, Number(e.key) - 1);
        game.audio.ensure();
        game.audio.click();
      }
      return;
    }
    if (e.key === 'Escape') {
      if (dialogueOpen(game)) nextDialogue(game);
      else s.selected = null;
      return;
    }
    if (e.key === 'm' || e.key === 'M') {
      game.toggleMute();
      return;
    }
    if (e.key === 'r' || e.key === 'R') {
      if (s.screen === 'win' || s.screen === 'lose') game.restartGame();
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (s.screen === 'title') game.startGame();
      else if (s.screen === 'win' || s.screen === 'lose') game.restartGame();
      else if (dialogueOpen(game)) nextDialogue(game);
    }
  });
}

// Called by the game loop when Wren reaches her target: the queued touch
// finally happens, at the hotspot, in person. A used item leaves the hand,
// so the next click is a fresh look, not the same use again.
export function arriveAndAct(game) {
  const s = game.state;
  const act = s.pendingAction;
  s.pendingAction = null;
  if (!act) return;
  if (act.itemId) {
    if (useItemOn(game, act.itemId, act.hotspot)) s.selected = null;
  } else activateHotspot(game, act.hotspot);
}
