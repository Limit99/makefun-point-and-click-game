// The Lantern Keeper's Door — the puzzle chain. Every hotspot answers in
// one of two ways: walked up to empty-handed (look / take / talk / go), or
// walked up to with an item in hand (use it on the hotspot). The chain is
// five story steps, not a combination grid: key → shed → oil, key → Mira →
// wick + lighthouse key, wick + oil → lamp, match → light.

import { ITEM_DEFS } from './config.js';
import { hasItem, addItem, removeItem } from './state.js';
import { say, LINES } from './dialogue.js';

// The one-line goal in the top bar, kept honest about the next step.
export function updateObjective(game) {
  const f = game.state.flags;
  let text = 'Relight the Beacon before nightfall.';
  if (f.beaconLit) text = 'The Beacon burns — the ships are coming home.';
  else if (f.wickInstalled && f.oilFilled) text = 'Light the lamp — strike a match.';
  else if (f.lighthouseOpen) text = 'Ready the lamp: a wick, then oil, then a match.';
  else if (f.miraTrade) text = 'Unlock the lighthouse with the iron key.';
  else if (f.shedOpen) text = 'Ask Mira about her spare wick.';
  else if (f.noteRead) text = 'Find the oil in the shed and Mira’s spare wick.';
  game.state.objective = text;
}

export function goRoom(game, room) {
  const s = game.state;
  const entries = {
    cottage: { x: 1150, y: 540 },
    garden: { x: 140, y: 540 },
    beacon: { x: 210, y: 540 },
  };
  s.room = room;
  const at = entries[room] || { x: 640, y: 540 };
  s.player.x = at.x;
  s.player.y = at.y;
  s.player.tx = at.x;
  s.player.ty = at.y;
  s.player.walking = false;
  s.pendingAction = null;
  s.hover = null;
  game.audio.door();
}

function talkToMira(game) {
  const s = game.state;
  const f = s.flags;
  f.metMira = true;
  if (f.miraTrade) {
    say(game, 'Mira', LINES.miraAfter);
    return;
  }
  if (hasItem(s, 'brassKey')) {
    f.miraTrade = true;
    removeItem(s, 'brassKey');
    addItem(s, 'wick');
    addItem(s, 'ironKey');
    say(game, 'Mira', LINES.miraTrade);
    game.audio.chime();
    updateObjective(game);
    return;
  }
  say(game, 'Mira', LINES.miraFirst);
}

function examineLamp(game) {
  const f = game.state.flags;
  if (f.beaconLit) say(game, 'Wren', LINES.lampLit);
  else if (f.wickInstalled && f.oilFilled) say(game, 'Wren', LINES.lampReady);
  else if (f.wickInstalled) say(game, 'Wren', LINES.lampWickOnly);
  else say(game, 'Wren', LINES.lampEmpty);
}

function lightBeacon(game) {
  const s = game.state;
  s.flags.beaconLit = true;
  removeItem(s, 'matches');
  say(game, 'Wren', LINES.lit);
  game.audio.strike();
  game.audio.fanfare();
  s.winAt = s.time + 1.8;
  updateObjective(game);
}

// The verb the cursor shows for a hotspot: what your click will do.
export function verbFor(game, hs) {
  const s = game.state;
  if (s.selected) return `Use ${ITEM_DEFS[s.selected].name}`;
  const f = s.flags;
  switch (hs.id) {
    case 'mantel': return f.matchesTaken ? 'Look' : 'Take';
    case 'keyHook': return f.brassKeyTaken ? 'Look' : 'Take';
    case 'desk': return 'Read';
    case 'mira': return 'Talk';
    case 'shedDoor': return f.shedOpen ? (f.oilTaken ? 'Look' : 'Take') : 'Open';
    case 'lighthouseDoor': return f.lighthouseOpen ? 'Enter' : 'Open';
    case 'doorGarden':
    case 'cottageDoor':
    case 'stairs': return 'Go';
    case 'lamp': return f.wickInstalled && f.oilFilled ? 'Light' : 'Look';
    default: return 'Look';
  }
}

// Walked up to empty-handed.
export function activateHotspot(game, hs) {
  const s = game.state;
  const f = s.flags;
  switch (hs.id) {
    case 'mantel':
      if (!f.matchesTaken) {
        f.matchesTaken = true;
        addItem(s, 'matches');
        say(game, 'Wren', LINES.takeMatches);
        game.audio.pickup();
      } else say(game, 'Wren', LINES.mantelAgain);
      break;
    case 'keyHook':
      if (!f.brassKeyTaken) {
        f.brassKeyTaken = true;
        addItem(s, 'brassKey');
        say(game, 'Wren', LINES.takeBrassKey);
        game.audio.pickup();
      } else say(game, 'Wren', LINES.hookAgain);
      break;
    case 'desk':
      if (!f.noteRead) {
        f.noteRead = true;
        say(game, 'Wren', LINES.note);
        updateObjective(game);
      } else say(game, 'Wren', LINES.deskAgain);
      break;
    case 'window':
      if (s.room === 'beacon') say(game, 'Wren', LINES.windowBeacon);
      else say(game, 'Wren', LINES.windowCottage);
      break;
    case 'rug': say(game, 'Wren', LINES.rug); break;
    case 'doorGarden': goRoom(game, 'garden'); break;
    case 'cottageDoor': goRoom(game, 'cottage'); break;
    case 'stairs': goRoom(game, 'garden'); break;
    case 'mira': talkToMira(game); break;
    case 'shedDoor':
      if (!f.shedOpen) {
        say(game, 'Wren', LINES.shedLocked);
        game.audio.error();
      } else if (!f.oilTaken) {
        f.oilTaken = true;
        addItem(s, 'oilBottle');
        say(game, 'Wren', LINES.takeOil);
        game.audio.pickup();
        updateObjective(game);
      } else say(game, 'Wren', LINES.shedAgain);
      break;
    case 'well': say(game, 'Wren', LINES.well); break;
    case 'lanternPost': say(game, 'Wren', LINES.lanternPost); break;
    case 'lighthouseDoor':
      if (!f.lighthouseOpen) {
        say(game, 'Wren', LINES.lighthouseLocked);
        game.audio.error();
      } else goRoom(game, 'beacon');
      break;
    case 'lamp': examineLamp(game); break;
    default: say(game, 'Wren', LINES.noUse); break;
  }
}

// Walked up to with an item in hand. Returns true when the item did
// something; otherwise Wren says so and the item stays in hand.
export function useItemOn(game, itemId, hs) {
  const s = game.state;
  const f = s.flags;
  switch (hs.id) {
    case 'shedDoor':
      if (itemId === 'brassKey' && !f.shedOpen) {
        f.shedOpen = true;
        say(game, 'Wren', LINES.shedOpens);
        game.audio.door();
        updateObjective(game);
        return true;
      }
      break;
    case 'mira':
      if (itemId === 'brassKey' && !f.miraTrade) {
        talkToMira(game);
        return true;
      }
      break;
    case 'lighthouseDoor':
      if (itemId === 'ironKey' && !f.lighthouseOpen) {
        f.lighthouseOpen = true;
        say(game, 'Wren', LINES.lighthouseOpens);
        game.audio.door();
        updateObjective(game);
        goRoom(game, 'beacon');
        return true;
      }
      break;
    case 'lamp':
      if (itemId === 'wick' && !f.wickInstalled) {
        f.wickInstalled = true;
        removeItem(s, 'wick');
        say(game, 'Wren', LINES.wickIn);
        game.audio.pickup();
        updateObjective(game);
        return true;
      }
      if (itemId === 'oiledWick' && !f.wickInstalled) {
        f.wickInstalled = true;
        f.oilFilled = true;
        removeItem(s, 'oiledWick');
        say(game, 'Wren', LINES.oiledWickIn);
        game.audio.pickup();
        updateObjective(game);
        return true;
      }
      if (itemId === 'oilBottle' && f.wickInstalled && !f.oilFilled) {
        f.oilFilled = true;
        removeItem(s, 'oilBottle');
        say(game, 'Wren', LINES.oilIn);
        game.audio.pickup();
        updateObjective(game);
        return true;
      }
      if (itemId === 'matches' && f.wickInstalled && f.oilFilled && !f.beaconLit) {
        lightBeacon(game);
        return true;
      }
      break;
    default:
      break;
  }
  say(game, 'Wren', LINES.noUse);
  game.audio.error();
  return false;
}
