// The Lantern Keeper's Door — the painters. Every background, character and
// item icon is drawn from code: gradients, shapes and silhouettes, no images.
// A room is a function of the game state, so a lit lamp or an open shed door
// is painted differently once the player has earned it.

import { VIEW_W, PLAY_TOP, PLAY_BOTTOM } from './config.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, PLAY_TOP, 0, PLAY_BOTTOM);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function stars(ctx, t, count, yMax, seed) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = ((i * 137.5 + seed) % VIEW_W);
    const y = PLAY_TOP + ((i * 89.3 + seed * 0.7) % (yMax - PLAY_TOP));
    const a = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff8dc';
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- cottage

export function paintCottage(ctx, game) {
  const s = game.state;
  const t = s.time;
  // Walls: warm wood planks.
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(0, PLAY_TOP, VIEW_W, PLAY_BOTTOM - PLAY_TOP);
  ctx.fillStyle = '#6b4526';
  for (let y = PLAY_TOP + 34; y < PLAY_BOTTOM; y += 34) ctx.fillRect(0, y, VIEW_W, 3);
  ctx.fillStyle = '#8a5f38';
  for (let x = 120; x < VIEW_W; x += 240) ctx.fillRect(x, PLAY_TOP, 3, PLAY_BOTTOM - PLAY_TOP);
  // Floor.
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(0, 540, VIEW_W, PLAY_BOTTOM - 540);
  ctx.fillStyle = '#54371f';
  for (let x = 0; x < VIEW_W; x += 90) ctx.fillRect(x, 540, 2, PLAY_BOTTOM - 540);
  ctx.fillRect(0, 588, VIEW_W, 3);

  // Window: dusk sky, hills, the dark lighthouse.
  ctx.save();
  ctx.beginPath();
  ctx.rect(688, 146, 158, 138);
  ctx.clip();
  const wg = ctx.createLinearGradient(0, 146, 0, 284);
  wg.addColorStop(0, '#2c2a55');
  wg.addColorStop(0.55, '#c65f3c');
  wg.addColorStop(1, '#e8a34e');
  ctx.fillStyle = wg;
  ctx.fillRect(688, 146, 158, 138);
  ctx.fillStyle = '#3a2f4d';
  ctx.beginPath();
  ctx.moveTo(688, 284);
  ctx.lineTo(688, 250);
  ctx.quadraticCurveTo(760, 225, 846, 252);
  ctx.lineTo(846, 284);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1a30';
  ctx.fillRect(772, 168, 14, 62);
  ctx.fillRect(766, 158, 26, 12);
  ctx.fillStyle = '#1c1a30';
  ctx.beginPath();
  ctx.arc(720, 178, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 6;
  ctx.strokeRect(688, 146, 158, 138);
  ctx.beginPath();
  ctx.moveTo(767, 146);
  ctx.lineTo(767, 284);
  ctx.moveTo(688, 215);
  ctx.lineTo(846, 215);
  ctx.stroke();

  // Fireplace with a living fire.
  ctx.fillStyle = '#5c5a58';
  ctx.fillRect(100, 200, 230, 340);
  ctx.fillStyle = '#6e6a66';
  for (let y = 210; y < 530; y += 26) {
    for (let x = 104; x < 326; x += 52) ctx.fillRect(x, y, 46, 20);
  }
  ctx.fillStyle = '#1a0f08';
  ctx.beginPath();
  ctx.arc(215, 470, 62, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  const flick = Math.sin(t * 9) * 6 + Math.sin(t * 23) * 3;
  const fg = ctx.createRadialGradient(215, 500, 4, 215, 500, 58);
  fg.addColorStop(0, '#ffe08a');
  fg.addColorStop(0.5, '#f08c2e');
  fg.addColorStop(1, 'rgba(180,60,10,0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.ellipse(215, 495, 34 + flick * 0.4, 44 + flick, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(96, 148, 238, 22); // mantel shelf
  ctx.fillStyle = '#2a1a0c';
  ctx.fillRect(96, 170, 238, 8);
  // Matches on the mantel, until taken.
  if (!s.flags.matchesTaken) {
    drawItemIcon(ctx, 'matches', 200, 138, 30);
    ctx.save();
    ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 3);
    ctx.strokeStyle = '#ffd97a';
    ctx.lineWidth = 2;
    ctx.strokeRect(182, 122, 36, 30);
    ctx.restore();
  }
  // A candle and a framed picture on the mantel.
  ctx.fillStyle = '#e8d9a0';
  ctx.fillRect(292, 128, 8, 20);
  ctx.fillStyle = '#ffcf5e';
  ctx.beginPath();
  ctx.arc(296, 124, 4 + Math.sin(t * 7) * 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#31435e';
  ctx.fillRect(238, 122, 26, 26);
  ctx.fillStyle = '#c65f3c';
  ctx.beginPath();
  ctx.arc(251, 135, 8, 0, Math.PI * 2);
  ctx.fill();

  // Key hook board.
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(516, 176, 76, 96);
  ctx.strokeStyle = '#2a1a0c';
  ctx.lineWidth = 3;
  ctx.strokeRect(516, 176, 76, 96);
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(554, 200, 5, 0, Math.PI * 2);
  ctx.fill();
  if (!s.flags.brassKeyTaken) {
    drawItemIcon(ctx, 'brassKey', 554, 232, 34);
    ctx.save();
    ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 3 + 1);
    ctx.strokeStyle = '#ffd97a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(554, 232, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Desk: papers, ink, the note.
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(872, 380, 248, 16);
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(884, 396, 12, 120);
  ctx.fillRect(1096, 396, 12, 120);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(872, 296, 248, 84);
  ctx.fillStyle = '#f3e5c0';
  ctx.fillRect(920, 330, 90, 46);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 1;
  ctx.strokeRect(920, 330, 90, 46);
  ctx.beginPath();
  ctx.moveTo(928, 344);
  ctx.lineTo(1002, 344);
  ctx.moveTo(928, 356);
  ctx.lineTo(1002, 356);
  ctx.moveTo(928, 368);
  ctx.lineTo(980, 368);
  ctx.stroke();
  ctx.fillStyle = '#1c1a30';
  ctx.fillRect(1040, 340, 22, 26);
  ctx.fillStyle = '#c65f3c';
  ctx.fillRect(1052, 330, 4, 12);

  // Rug.
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(640, 598, 170, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9b36a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 598, 140, 22, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Door to the garden.
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(1152, 216, 112, 318);
  ctx.fillStyle = '#5d3a1e';
  ctx.beginPath();
  ctx.moveTo(1152, 534);
  ctx.lineTo(1152, 260);
  ctx.quadraticCurveTo(1208, 216, 1264, 260);
  ctx.lineTo(1264, 534);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2a1a0c';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(1240, 380, 6, 0, Math.PI * 2);
  ctx.fill();
}

// ------------------------------------------------------------------ garden

export function paintGarden(ctx, game) {
  const s = game.state;
  const t = s.time;
  // Dusk sky.
  ctx.fillStyle = skyGradient(ctx, [[0, '#241f4e'], [0.45, '#7a3a5e'], [0.75, '#c65f3c'], [1, '#e8a34e']]);
  ctx.fillRect(0, PLAY_TOP, VIEW_W, PLAY_BOTTOM - PLAY_TOP);
  stars(ctx, t, 40, 220, 7);
  // Low sun.
  const sg = ctx.createRadialGradient(180, 190, 6, 180, 190, 90);
  sg.addColorStop(0, 'rgba(255,220,140,0.95)');
  sg.addColorStop(0.4, 'rgba(255,170,80,0.55)');
  sg.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(60, 70, 240, 240);
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.arc(180, 190, 26, 0, Math.PI * 2);
  ctx.fill();
  // Hills and sea.
  ctx.fillStyle = '#2e2440';
  ctx.beginPath();
  ctx.moveTo(0, 420);
  ctx.quadraticCurveTo(320, 340, 640, 400);
  ctx.quadraticCurveTo(960, 450, 1280, 380);
  ctx.lineTo(1280, PLAY_BOTTOM);
  ctx.lineTo(0, PLAY_BOTTOM);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#31435e';
  ctx.fillRect(0, 400, 1280, 26);
  ctx.fillStyle = 'rgba(255,217,122,0.35)';
  for (let i = 0; i < 8; i++) {
    const x = 60 + i * 150 + Math.sin(t * 0.8 + i) * 8;
    ctx.fillRect(x, 408 + (i % 3) * 5, 46, 2);
  }

  // The lighthouse, dark until its lamp wakes.
  ctx.fillStyle = '#1c1a30';
  ctx.beginPath();
  ctx.moveTo(648, 534);
  ctx.lineTo(664, 120);
  ctx.lineTo(768, 120);
  ctx.lineTo(784, 534);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241f3e';
  ctx.fillRect(656, 96, 120, 26);
  ctx.fillStyle = s.flags.beaconLit ? '#ffe08a' : '#0e0c1e';
  ctx.fillRect(668, 66, 96, 32);
  ctx.strokeStyle = '#241f3e';
  ctx.lineWidth = 4;
  ctx.strokeRect(668, 66, 96, 32);
  if (s.flags.beaconLit) {
    ctx.save();
    ctx.globalAlpha = 0.75 + 0.2 * Math.sin(t * 2);
    const bg = ctx.createRadialGradient(716, 82, 4, 716, 82, 120);
    bg.addColorStop(0, 'rgba(255,224,138,0.9)');
    bg.addColorStop(1, 'rgba(255,224,138,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(716, 82, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,224,138,0.5)';
    ctx.beginPath();
    ctx.moveTo(716, 82);
    ctx.lineTo(1120, 30);
    ctx.lineTo(1120, 110);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Cobblestone ground.
  ctx.fillStyle = '#4a4450';
  ctx.fillRect(0, 480, VIEW_W, PLAY_BOTTOM - 480);
  ctx.fillStyle = '#55505c';
  for (let y = 492; y < PLAY_BOTTOM; y += 24) {
    for (let x = ((y / 24) % 2) * 30; x < VIEW_W; x += 60) {
      ctx.beginPath();
      ctx.ellipse(x + 28, y + 10, 26, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Cottage door, left.
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(56, 296, 104, 238);
  ctx.fillStyle = '#5d3a1e';
  ctx.beginPath();
  ctx.moveTo(56, 534);
  ctx.lineTo(56, 330);
  ctx.quadraticCurveTo(108, 296, 160, 330);
  ctx.lineTo(160, 534);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.arc(108, 360, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(142, 430, 5, 0, Math.PI * 2);
  ctx.fill();

  // Old well.
  ctx.fillStyle = '#5c5a58';
  ctx.beginPath();
  ctx.ellipse(216, 520, 66, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6e6a66';
  ctx.fillRect(150, 440, 132, 80);
  ctx.fillStyle = '#1a0f08';
  ctx.beginPath();
  ctx.ellipse(216, 448, 56, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(158, 372, 10, 76);
  ctx.fillRect(264, 372, 10, 76);
  ctx.fillStyle = '#6b4526';
  ctx.beginPath();
  ctx.moveTo(148, 384);
  ctx.lineTo(216, 352);
  ctx.lineTo(284, 384);
  ctx.closePath();
  ctx.fill();

  // Garden shed, right. Its door stands ajar once the key has turned.
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(972, 256, 158, 278);
  ctx.fillStyle = '#6b4526';
  for (let x = 980; x < 1122; x += 22) ctx.fillRect(x, 256, 3, 278);
  ctx.fillStyle = '#3a2412';
  ctx.beginPath();
  ctx.moveTo(962, 262);
  ctx.lineTo(1051, 226);
  ctx.lineTo(1140, 262);
  ctx.closePath();
  ctx.fill();
  if (s.flags.shedOpen) {
    ctx.fillStyle = '#1a0f08';
    ctx.fillRect(1000, 300, 102, 234);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(1000, 300, 14, 234);
    if (!s.flags.oilTaken) {
      drawItemIcon(ctx, 'oilBottle', 1051, 430, 40);
      ctx.save();
      ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 3 + 2);
      ctx.strokeStyle = '#ffd97a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(1051, 430, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  } else {
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(1000, 300, 102, 234);
    ctx.strokeStyle = '#2a1a0c';
    ctx.lineWidth = 3;
    ctx.strokeRect(1000, 300, 102, 234);
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.arc(1088, 420, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lighthouse door at the tower's foot.
  ctx.fillStyle = '#241f3e';
  ctx.fillRect(648, 380, 116, 154);
  ctx.fillStyle = '#2e2a4e';
  ctx.beginPath();
  ctx.moveTo(648, 534);
  ctx.lineTo(648, 420);
  ctx.quadraticCurveTo(706, 380, 764, 420);
  ctx.lineTo(764, 534);
  ctx.closePath();
  ctx.fill();
  if (!s.flags.lighthouseOpen) {
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(700, 452, 12, 16);
    ctx.beginPath();
    ctx.arc(706, 450, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1a30';
    ctx.beginPath();
    ctx.arc(706, 450, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lantern post with a warm, swaying light.
  ctx.fillStyle = '#2a1a0c';
  ctx.fillRect(840, 326, 8, 190);
  ctx.fillRect(840, 326, 36, 8);
  const lg = ctx.createRadialGradient(872, 352, 2, 872, 352, 60);
  lg.addColorStop(0, 'rgba(255,207,94,0.85)');
  lg.addColorStop(1, 'rgba(255,207,94,0)');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(872, 352, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1a30';
  ctx.fillRect(862, 336, 20, 28);
  ctx.fillStyle = '#ffcf5e';
  ctx.fillRect(866, 342, 12, 16);
}

// ------------------------------------------------------------------ beacon

export function paintBeacon(ctx, game) {
  const s = game.state;
  const t = s.time;
  // Round stone room.
  ctx.fillStyle = '#232038';
  ctx.fillRect(0, PLAY_TOP, VIEW_W, PLAY_BOTTOM - PLAY_TOP);
  ctx.fillStyle = '#2c2947';
  for (let y = PLAY_TOP + 40; y < PLAY_BOTTOM; y += 46) ctx.fillRect(0, y, VIEW_W, 2);
  ctx.fillStyle = '#1a1830';
  ctx.fillRect(0, 540, VIEW_W, PLAY_BOTTOM - 540);
  ctx.fillStyle = '#262344';
  for (let x = 0; x < VIEW_W; x += 110) ctx.fillRect(x, 540, 2, PLAY_BOTTOM - 540);
  // Ceiling beams.
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(0, PLAY_TOP, VIEW_W, 18);
  for (let x = 140; x < VIEW_W; x += 260) {
    ctx.save();
    ctx.translate(x, PLAY_TOP + 18);
    ctx.rotate(0.5);
    ctx.fillRect(0, 0, 16, 120);
    ctx.restore();
  }

  // Round window: night sea, stars, and the first ships' lights.
  ctx.save();
  ctx.beginPath();
  ctx.arc(1044, 260, 112, 0, Math.PI * 2);
  ctx.clip();
  const wg = ctx.createLinearGradient(0, 148, 0, 372);
  wg.addColorStop(0, '#0e0c24');
  wg.addColorStop(0.6, '#1c2a4e');
  wg.addColorStop(1, '#2c4a6e');
  ctx.fillStyle = wg;
  ctx.fillRect(932, 148, 224, 224);
  ctx.fillStyle = '#fff8dc';
  for (let i = 0; i < 14; i++) {
    const x = 950 + ((i * 67) % 190);
    const y = 160 + ((i * 41) % 90);
    ctx.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(t + i));
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#16283e';
  ctx.fillRect(932, 300, 224, 72);
  ctx.fillStyle = 'rgba(255,217,122,0.5)';
  for (let i = 0; i < 6; i++) ctx.fillRect(960 + i * 30 + Math.sin(t * 0.6 + i) * 6, 312 + (i % 2) * 14, 22, 2);
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(1000, 316, 4, 4);
  ctx.fillRect(1100, 330, 4, 4);
  ctx.restore();
  ctx.strokeStyle = '#4a3a22';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(1044, 260, 112, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1044, 148);
  ctx.lineTo(1044, 372);
  ctx.moveTo(932, 260);
  ctx.lineTo(1156, 260);
  ctx.stroke();

  // The great lamp: brass pedestal, glass, and — once lit — fire and beam.
  ctx.fillStyle = '#3a2f1c';
  ctx.fillRect(596, 500, 88, 34);
  ctx.fillStyle = '#6b5a2e';
  ctx.fillRect(616, 440, 48, 64);
  ctx.fillStyle = '#8a6f35';
  ctx.beginPath();
  ctx.moveTo(560, 440);
  ctx.lineTo(720, 440);
  ctx.lineTo(700, 480);
  ctx.lineTo(580, 480);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = s.flags.beaconLit ? 'rgba(255,224,138,0.9)' : 'rgba(180,200,220,0.25)';
  ctx.beginPath();
  ctx.ellipse(640, 330, 76, 104, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6f35';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(640, 330, 76, 104, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(640, 226);
  ctx.lineTo(640, 434);
  ctx.stroke();
  // The wick, once installed, shows in the glass.
  if (s.flags.wickInstalled) {
    ctx.strokeStyle = s.flags.oilFilled ? '#5a3a10' : '#e8ddc0';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(640, 400);
    ctx.quadraticCurveTo(648, 370, 640, 344);
    ctx.stroke();
  }
  if (s.flags.beaconLit) {
    const flick = Math.sin(t * 11) * 5 + Math.sin(t * 27) * 3;
    const fg = ctx.createRadialGradient(640, 350, 4, 640, 350, 90);
    fg.addColorStop(0, '#fff3b0');
    fg.addColorStop(0.5, '#ffb347');
    fg.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.ellipse(640, 350, 42 + flick * 0.3, 62 + flick, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath();
    ctx.moveTo(640, 330);
    ctx.lineTo(1180, 180 + Math.sin(t * 0.7) * 24);
    ctx.lineTo(1180, 300 + Math.sin(t * 0.7) * 24);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Lamp cap and chain.
  ctx.fillStyle = '#8a6f35';
  ctx.beginPath();
  ctx.moveTo(600, 226);
  ctx.lineTo(680, 226);
  ctx.lineTo(660, 196);
  ctx.lineTo(620, 196);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a4a22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 196);
  ctx.lineTo(640, 120);
  ctx.stroke();

  // Stairs down, left.
  ctx.fillStyle = '#2c2947';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(76, 500 - i * 36, 136 - i * 12, 36);
    ctx.fillStyle = '#38355a';
    ctx.fillRect(76, 500 - i * 36, 136 - i * 12, 4);
    ctx.fillStyle = '#2c2947';
  }
  ctx.fillStyle = '#4a3a22';
  ctx.fillRect(200, 300, 8, 220);
}

// -------------------------------------------------------------- characters

export function drawPlayer(ctx, game) {
  const p = game.state.player;
  const bob = p.walking ? Math.abs(Math.sin(game.state.time * 12)) * 3 : Math.sin(game.state.time * 2) * 1.2;
  const x = p.x;
  const y = p.y - bob;
  ctx.save();
  ctx.translate(x, y);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cloak: a teal silhouette that reads at a glance.
  ctx.fillStyle = '#2e7f7a';
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.quadraticCurveTo(20, -92, 22, -58);
  ctx.lineTo(26, -6);
  ctx.quadraticCurveTo(0, 2, -26, -6);
  ctx.lineTo(-22, -58);
  ctx.quadraticCurveTo(-20, -92, 0, -96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#256b67';
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.lineTo(10, -40);
  ctx.lineTo(-10, -40);
  ctx.closePath();
  ctx.fill();
  // Belt and satchel.
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(-22, -34, 44, 5);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(p.face > 0 ? 8 : -24, -30, 16, 18);
  // Head, hair, face.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -108, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a3a1e';
  ctx.beginPath();
  ctx.arc(0, -112, 14, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -122, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1a30';
  ctx.beginPath();
  ctx.arc(p.face * 5, -108, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // The keeper's lantern, glowing in her hand.
  const lx = p.face * 30;
  const lg = ctx.createRadialGradient(lx, -52, 2, lx, -52, 34);
  lg.addColorStop(0, 'rgba(255,207,94,0.85)');
  lg.addColorStop(1, 'rgba(255,207,94,0)');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(lx, -52, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2e7f7a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(p.face * 10, -62);
  ctx.lineTo(lx, -56);
  ctx.stroke();
  ctx.fillStyle = '#1c1a30';
  ctx.fillRect(lx - 6, -62, 12, 18);
  ctx.fillStyle = '#ffcf5e';
  ctx.fillRect(lx - 3, -58, 6, 10);
  ctx.restore();
}

export function drawMira(ctx, game) {
  const t = game.state.time;
  const sway = Math.sin(t * 1.4) * 2;
  const x = 438 + sway;
  const y = 536;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Purple shawl over a long dress: a second readable silhouette.
  ctx.fillStyle = '#6b4a8f';
  ctx.beginPath();
  ctx.moveTo(0, -100);
  ctx.quadraticCurveTo(24, -94, 26, -56);
  ctx.lineTo(30, -4);
  ctx.quadraticCurveTo(0, 4, -30, -4);
  ctx.lineTo(-26, -56);
  ctx.quadraticCurveTo(-24, -94, 0, -100);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#54406e';
  ctx.beginPath();
  ctx.moveTo(-26, -56);
  ctx.quadraticCurveTo(0, -44, 26, -56);
  ctx.lineTo(24, -70);
  ctx.quadraticCurveTo(0, -60, -24, -70);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8ddc0';
  ctx.fillRect(-18, -52, 36, 40);
  // Head with a grey bun.
  ctx.fillStyle = '#d9a986';
  ctx.beginPath();
  ctx.arc(0, -112, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9c2b8';
  ctx.beginPath();
  ctx.arc(0, -116, 14, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -126, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1a30';
  ctx.beginPath();
  ctx.arc(5, -112, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Clockmaker's loupe on a cord.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(8, -72, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(2, -78);
  ctx.lineTo(-8, -92);
  ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------------- icons

// Small drawn icons for the six inventory items, used in the bar, on the
// mantel, and in the shed. Each is a few shapes, no image.
export function drawItemIcon(ctx, kind, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  const u = s / 34;
  switch (kind) {
    case 'matches': {
      ctx.fillStyle = '#a33327';
      rr(ctx, -13 * u, -6 * u, 26 * u, 14 * u, 2 * u);
      ctx.fill();
      ctx.fillStyle = '#e8d9a0';
      ctx.fillRect(-13 * u, -6 * u, 26 * u, 4 * u);
      ctx.strokeStyle = '#e8d9a0';
      ctx.lineWidth = 2 * u;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 7 * u, -10 * u);
        ctx.lineTo(i * 7 * u + 3 * u, -16 * u);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffcf5e';
      ctx.beginPath();
      ctx.arc(3 * u, -17 * u, 2.4 * u, 0, Math.PI * 2);
      ctx.arc(-4 * u, -17 * u, 2.4 * u, 0, Math.PI * 2);
      ctx.arc(10 * u, -17 * u, 2.4 * u, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'brassKey': {
      ctx.strokeStyle = '#d9b36a';
      ctx.lineWidth = 3.4 * u;
      ctx.beginPath();
      ctx.arc(-8 * u, 0, 6 * u, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-2 * u, 0);
      ctx.lineTo(14 * u, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(9 * u, 0);
      ctx.lineTo(9 * u, 6 * u);
      ctx.moveTo(14 * u, 0);
      ctx.lineTo(14 * u, 7 * u);
      ctx.stroke();
      break;
    }
    case 'ironKey': {
      ctx.strokeStyle = '#8a8f98';
      ctx.lineWidth = 3.6 * u;
      ctx.beginPath();
      ctx.arc(-8 * u, 0, 6.5 * u, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-1 * u, 0);
      ctx.lineTo(15 * u, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(8 * u, 0);
      ctx.lineTo(8 * u, 8 * u);
      ctx.moveTo(15 * u, 0);
      ctx.lineTo(15 * u, 8 * u);
      ctx.moveTo(15 * u, 4 * u);
      ctx.lineTo(11 * u, 4 * u);
      ctx.stroke();
      break;
    }
    case 'oilBottle': {
      ctx.fillStyle = '#3f7d7a';
      rr(ctx, -9 * u, -8 * u, 18 * u, 24 * u, 5 * u);
      ctx.fill();
      ctx.fillStyle = '#2e5f5c';
      ctx.fillRect(-4 * u, -16 * u, 8 * u, 9 * u);
      ctx.fillStyle = '#c9a86a';
      ctx.fillRect(-5 * u, -19 * u, 10 * u, 4 * u);
      ctx.fillStyle = 'rgba(255,240,180,0.85)';
      ctx.beginPath();
      ctx.ellipse(0, 2 * u, 5 * u, 8 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'wick':
    case 'oiledWick': {
      const dark = kind === 'oiledWick';
      ctx.strokeStyle = dark ? '#5a3a10' : '#e8ddc0';
      ctx.lineWidth = 4 * u;
      ctx.beginPath();
      ctx.moveTo(-14 * u, 10 * u);
      ctx.quadraticCurveTo(-4 * u, -12 * u, 6 * u, 2 * u);
      ctx.quadraticCurveTo(12 * u, 10 * u, 14 * u, -6 * u);
      ctx.stroke();
      if (dark) {
        ctx.fillStyle = '#e8a34e';
        ctx.beginPath();
        ctx.arc(14 * u, -10 * u, 3 * u, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = '#e8ddc0';
        ctx.lineWidth = 1.6 * u;
        ctx.beginPath();
        ctx.moveTo(12 * u, -6 * u);
        ctx.lineTo(16 * u, -10 * u);
        ctx.moveTo(12 * u, -6 * u);
        ctx.lineTo(9 * u, -11 * u);
        ctx.stroke();
      }
      break;
    }
    default:
      break;
  }
  ctx.restore();
}
