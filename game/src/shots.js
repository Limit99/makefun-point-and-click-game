// The Lantern Keeper's Door — screenshot staging. ?shot=<name> puts the
// game into a real, playable state and lets it render itself: the cover is
// the cottage with two objects in the inventory and Maren's note on screen,
// the others are the garden, the beacon room, and the win. Nothing here
// draws a pixel the game could not draw in play.

import { addItem } from './state.js';
import { say, LINES } from './dialogue.js';
import { hotspotById } from './scenes.js';

function stageHover(game, room, id, mx, my) {
  const hs = hotspotById(room, id);
  game.state.hover = hs;
  game.mouse = { x: mx, y: my };
}

export function applyShot(game, name) {
  const s = game.state;
  s.screen = 'play';
  s.timeLeft = 599;
  s.player.x = 640;
  s.player.y = 540;
  s.player.tx = 640;
  s.player.ty = 540;
  s.player.walking = false;
  if (name === 'start') {
    // Cover: cottage, Wren mid-room, note on screen, two objects carried,
    // and the desk hovered so its verb tag shows.
    s.room = 'cottage';
    s.flags.noteRead = true;
    s.flags.matchesTaken = true;
    s.flags.brassKeyTaken = true;
    addItem(s, 'matches');
    addItem(s, 'brassKey');
    say(game, 'Wren', LINES.note);
    stageHover(game, 'cottage', 'desk', 1000, 360);
  } else if (name === 'mira') {
    // The garden: Mira's trade line on screen, oil and wick carried.
    s.room = 'garden';
    s.flags.noteRead = true;
    s.flags.matchesTaken = true;
    s.flags.brassKeyTaken = true;
    s.flags.shedOpen = true;
    s.flags.oilTaken = true;
    s.player.x = 620;
    s.player.tx = 620;
    addItem(s, 'oilBottle');
    addItem(s, 'wick');
    say(game, 'Mira', LINES.miraFirst);
    stageHover(game, 'garden', 'mira', 440, 420);
  } else if (name === 'beacon') {
    // The beacon room: lamp oiled and ready, match in hand.
    s.room = 'beacon';
    s.flags.noteRead = true;
    s.flags.matchesTaken = true;
    s.flags.brassKeyTaken = true;
    s.flags.shedOpen = true;
    s.flags.oilTaken = true;
    s.flags.metMira = true;
    s.flags.miraTrade = true;
    s.flags.lighthouseOpen = true;
    s.flags.wickInstalled = true;
    s.flags.oilFilled = true;
    s.player.x = 560;
    s.player.tx = 560;
    addItem(s, 'matches');
    say(game, 'Wren', LINES.lampReady);
    stageHover(game, 'beacon', 'lamp', 640, 300);
  } else if (name === 'win') {
    // The win screen, over the lit beacon room.
    s.room = 'beacon';
    s.flags.noteRead = true;
    s.flags.matchesTaken = true;
    s.flags.brassKeyTaken = true;
    s.flags.shedOpen = true;
    s.flags.oilTaken = true;
    s.flags.metMira = true;
    s.flags.miraTrade = true;
    s.flags.lighthouseOpen = true;
    s.flags.beaconLit = true;
    s.flags.wickInstalled = true;
    s.flags.oilFilled = true;
    s.screen = 'win';
  }
  // Screenshots show the finished line, not a half-typed one.
  if (s.dialogue) s.dialogue.shown = s.dialogue.full.length;
}
