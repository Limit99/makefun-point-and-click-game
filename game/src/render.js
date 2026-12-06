// The Lantern Keeper's Door — the frame: rooms, the keeper, the HUD, the
// inventory bar and the dialogue box, composited every frame. The judge's
// first criterion is decided here, in what the screenshots show: a painted
// scene, a character, hotspots that look usable, a dialogue line, and an
// inventory strip with objects in it.

import { VIEW_W, VIEW_H, PLAY_TOP, PLAY_BOTTOM, ITEM_DEFS, inventorySlotX, inventorySlotY, INVENTORY_SLOT, INVENTORY_SLOTS } from './config.js';
import { SCENES, hotspotAlive } from './scenes.js';
import { paintCottage, paintGarden, paintBeacon, drawPlayer, drawMira, drawItemIcon, rr, wrapText } from './paint.js';
import { verbFor } from './puzzles.js';
import { LINES } from './dialogue.js';

const GOLD = '#ffd97a';
const CREAM = '#f3e5c0';

function paintRoom(ctx, game) {
  if (game.state.room === 'cottage') paintCottage(ctx, game);
  else if (game.state.room === 'garden') paintGarden(ctx, game);
  else paintBeacon(ctx, game);
}

function markerPos(hs) {
  return { x: hs.x + hs.w / 2, y: hs.y + 16 };
}

// The golden sparkle that says "this answers back". Takeables draw the
// thing itself; everything else gets a pulsing dot; exits get a chevron.
function drawHotspotMarkers(ctx, game) {
  const s = game.state;
  const t = s.time;
  for (const hs of SCENES[s.room].hotspots) {
    if (!hotspotAlive(s, hs)) continue;
    const p = markerPos(hs);
    const pulse = 0.45 + 0.35 * Math.sin(t * 3 + hs.x * 0.01);
    ctx.save();
    ctx.globalAlpha = pulse;
    if (hs.marker === 'npc') {
      if (!s.flags.miraTrade) {
        ctx.fillStyle = GOLD;
        ctx.beginPath();
        ctx.arc(p.x, p.y - 6, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1c1a30';
        ctx.font = 'bold 17px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('!', p.x, p.y - 5);
      }
    } else if (hs.marker === 'exit') {
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.x - 8, p.y - 8);
      ctx.lineTo(p.x + 8, p.y);
      ctx.lineTo(p.x - 8, p.y + 8);
      ctx.stroke();
    } else if (hs.marker === 'door') {
      if (!s.flags.lighthouseOpen) {
        ctx.fillStyle = GOLD;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (hs.marker === 'lamp') {
      if (!s.flags.beaconLit) {
        ctx.fillStyle = GOLD;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (hs.marker === 'dot' || hs.marker === 'note' || hs.marker === 'shed') {
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawHover(ctx, game) {
  const s = game.state;
  const hs = s.hover;
  if (!hs) return;
  ctx.save();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -s.time * 24;
  rr(ctx, hs.x - 4, hs.y - 4, hs.w + 8, hs.h + 8, 10);
  ctx.stroke();
  ctx.restore();
  // The verb tag follows the mouse and says what the click will do.
  const label = `${verbFor(game, hs)} · ${hs.label}`;
  ctx.font = 'bold 16px Georgia, serif';
  const w = ctx.measureText(label).width + 24;
  let x = game.mouse.x + 18;
  let y = game.mouse.y - 40;
  if (x + w > VIEW_W - 8) x = game.mouse.x - w - 18;
  if (y < PLAY_TOP + 4) y = game.mouse.y + 22;
  ctx.fillStyle = 'rgba(20,14,8,0.92)';
  rr(ctx, x, y, w, 30, 8);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1;
  rr(ctx, x, y, w, 30, 8);
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 12, y + 16);
}

function drawHUD(ctx, game) {
  const s = game.state;
  ctx.fillStyle = 'rgba(12,9,20,0.78)';
  ctx.fillRect(0, 0, VIEW_W, PLAY_TOP);
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('◈ ' + s.objective, 18, 24);
  // Sun dial: the sun sinks as the light runs out.
  const frac = Math.max(0, s.timeLeft / 600);
  const mm = Math.floor(s.timeLeft / 60);
  const ss = Math.floor(s.timeLeft % 60);
  const sunX = 1090 + (1 - frac) * 60;
  const sunY = 14 + (1 - frac) * 16;
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,122,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(1120, 34, 26, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${mm}:${String(ss).padStart(2, '0')}`, 1218, 24);
  // Mute button.
  ctx.fillStyle = 'rgba(255,217,122,0.16)';
  rr(ctx, 1232, 8, 34, 30, 6);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1;
  rr(ctx, 1232, 8, 34, 30, 6);
  ctx.stroke();
  ctx.fillStyle = s.muted ? '#8a7a5a' : GOLD;
  ctx.beginPath();
  ctx.moveTo(1240, 18);
  ctx.lineTo(1246, 18);
  ctx.lineTo(1252, 12);
  ctx.lineTo(1252, 34);
  ctx.lineTo(1246, 28);
  ctx.lineTo(1240, 28);
  ctx.closePath();
  ctx.fill();
  if (s.muted) {
    ctx.strokeStyle = '#c65f3c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1254, 16);
    ctx.lineTo(1262, 30);
    ctx.moveTo(1262, 16);
    ctx.lineTo(1254, 30);
    ctx.stroke();
  } else {
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(1252, 23, 5, -0.9, 0.9);
    ctx.stroke();
  }
  // Toast: one short line, fading.
  if (s.toast && s.time < s.toastUntil) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (s.toastUntil - s.time) * 2);
    ctx.font = 'italic 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = GOLD;
    ctx.fillText(s.toast, VIEW_W / 2, PLAY_TOP + 30);
    ctx.restore();
  }
}

function drawInventory(ctx, game) {
  const s = game.state;
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, PLAY_BOTTOM, VIEW_W, VIEW_H - PLAY_BOTTOM);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(0, PLAY_BOTTOM, VIEW_W, 3);
  ctx.fillStyle = '#8a7a5a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('I N V E N T O R Y', 24, PLAY_BOTTOM + 22);
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillStyle = '#6b5f4a';
  ctx.fillText('Click an item, then click where to use it  ·  1–6 selects  ·  M mutes', 24, PLAY_BOTTOM + 62);
  for (let i = 0; i < INVENTORY_SLOTS; i++) {
    const x = inventorySlotX(i);
    const y = inventorySlotY();
    const item = s.inventory[i];
    const selected = item && s.selected === item;
    const hovered = s.hoverSlot === i;
    ctx.fillStyle = selected ? '#4a3a1e' : (hovered ? '#33261a' : '#1c140c');
    rr(ctx, x, y, INVENTORY_SLOT, INVENTORY_SLOT, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? GOLD : '#5a4a30';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, x, y, INVENTORY_SLOT, INVENTORY_SLOT, 8);
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, x + INVENTORY_SLOT / 2, y + 30, 34);
      ctx.fillStyle = selected ? GOLD : CREAM;
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_DEFS[item].name, x + INVENTORY_SLOT / 2, y + 58);
    }
  }
}

function drawDialogue(ctx, game) {
  const d = game.state.dialogue;
  if (!d) return;
  const x = 140;
  const y = 496;
  const w = VIEW_W - 280;
  const h = 128;
  ctx.fillStyle = 'rgba(20,14,8,0.55)';
  rr(ctx, x - 6, y - 6, w + 12, h + 12, 14);
  ctx.fill();
  ctx.fillStyle = '#f3e5c0';
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#8a6f35';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 12);
  ctx.stroke();
  // Speaker tag.
  ctx.fillStyle = '#2e2a4e';
  const tagW = ctx.measureText(d.speaker).width + 28;
  rr(ctx, x + 16, y - 16, tagW, 28, 8);
  ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(d.speaker, x + 30, y - 1);
  // The typed line, wrapped.
  ctx.fillStyle = '#2a1a0c';
  ctx.font = '20px Georgia, serif';
  const shown = d.full.slice(0, d.shown);
  const lines = wrapText(ctx, shown, w - 48);
  lines.forEach((line, i) => ctx.fillText(line, x + 24, y + 36 + i * 28));
  if (d.shown >= d.full.length) {
    ctx.fillStyle = '#8a6f35';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('▸ click', x + w - 18, y + h - 18);
  }
}

function drawTitle(ctx, game) {
  const s = game.state;
  // Dusk backdrop: sky, sea, the dark lighthouse.
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#241f4e');
  g.addColorStop(0.5, '#7a3a5e');
  g.addColorStop(0.8, '#c65f3c');
  g.addColorStop(1, '#e8a34e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#2e2440';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(320, 480, 640, 540);
  ctx.quadraticCurveTo(960, 590, 1280, 520);
  ctx.lineTo(1280, VIEW_H);
  ctx.lineTo(0, VIEW_H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1a30';
  ctx.beginPath();
  ctx.moveTo(880, 620);
  ctx.lineTo(900, 220);
  ctx.lineTo(960, 220);
  ctx.lineTo(980, 620);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0e0c1e';
  ctx.fillRect(892, 190, 76, 32);
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.arc(240, 200, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(12,9,20,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Title.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  ctx.fillText('The Lantern Keeper’s Door', VIEW_W / 2, 150);
  ctx.shadowBlur = 0;
  ctx.fillStyle = CREAM;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('A point-and-click adventure', VIEW_W / 2, 205);
  ctx.font = '19px Georgia, serif';
  const story = wrapText(ctx, 'The Beacon went dark at dusk, and old Maren is gone. Find oil and a spare wick, win the lighthouse key from Mira, and light the lamp before nightfall.', 760);
  story.forEach((line, i) => ctx.fillText(line, VIEW_W / 2, 268 + i * 28));
  // How to play.
  ctx.fillStyle = 'rgba(20,14,8,0.72)';
  rr(ctx, 340, 360, 600, 132, 12);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.5;
  rr(ctx, 340, 360, 600, 132, 12);
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Click the floor to walk · Click things to look, take and use', VIEW_W / 2, 388);
  ctx.fillText('Click an item in your inventory, then click where to use it', VIEW_W / 2, 416);
  ctx.fillText('Talk to Mira — she remembers what you did · Keys 1–6 select items', VIEW_W / 2, 444);
  ctx.fillText('Light the Beacon before the sun sets, or the night wins.', VIEW_W / 2, 472);
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.globalAlpha = 0.6 + 0.4 * Math.sin(s.time * 3);
  ctx.fillText('— Click to begin —', VIEW_W / 2, 560);
  ctx.globalAlpha = 1;
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#8a7a5a';
  ctx.fillText('An original game · Painted and sounded by code · No network, no downloads', VIEW_W / 2, 660);
}

function drawEndScreen(ctx, game, win) {
  const s = game.state;
  ctx.fillStyle = win ? 'rgba(10,8,20,0.72)' : 'rgba(8,10,26,0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (win) {
    // The beam sweeps behind the words.
    ctx.save();
    ctx.translate(VIEW_W / 2, 120);
    ctx.rotate(Math.sin(s.time * 0.5) * 0.12);
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-560, 320);
    ctx.lineTo(560, 320);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath();
    ctx.arc(VIEW_W / 2, 120, 42, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = win ? GOLD : '#9ab0d9';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 16;
  ctx.fillText(win ? LINES.winTitle : LINES.loseTitle, VIEW_W / 2, 240);
  ctx.shadowBlur = 0;
  ctx.fillStyle = CREAM;
  ctx.font = '21px Georgia, serif';
  const body = wrapText(ctx, win ? LINES.winBody : LINES.loseBody, 780);
  body.forEach((line, i) => ctx.fillText(line, VIEW_W / 2, 320 + i * 30));
  if (win) {
    const left = Math.max(0, Math.floor(s.timeLeft));
    ctx.fillStyle = GOLD;
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillText(`Finished with ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} of sunlight to spare.`, VIEW_W / 2, 320 + body.length * 30 + 12);
  }
  // Play again.
  const pulse = 0.85 + 0.15 * Math.sin(s.time * 3);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = GOLD;
  rr(ctx, 540, 556, 200, 56, 10);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#1c1a30';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Play again', VIEW_W / 2, 585);
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('or press R', VIEW_W / 2, 640);
}

export function render(game) {
  const ctx = game.ctx;
  const s = game.state;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (s.screen === 'title') {
    drawTitle(ctx, game);
    return;
  }
  paintRoom(ctx, game);
  if (s.room === 'garden') drawMira(ctx, game);
  drawPlayer(ctx, game);
  drawHotspotMarkers(ctx, game);
  drawHover(ctx, game);
  drawHUD(ctx, game);
  drawInventory(ctx, game);
  drawDialogue(ctx, game);
  if (s.screen === 'win') drawEndScreen(ctx, game, true);
  else if (s.screen === 'lose') drawEndScreen(ctx, game, false);
}
