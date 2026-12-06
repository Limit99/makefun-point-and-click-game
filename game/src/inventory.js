// The Lantern Keeper's Door — the inventory bar's behaviour: pick an item
// up by clicking it, put it down by clicking it again, and combine two items
// by clicking one and then the other. There is exactly one real combination
// in the game — wick + oil — because the story calls for it, not the other
// way round.

import { hasItem, removeItem, addItem } from './state.js';
import { say, LINES } from './dialogue.js';

export function selectSlot(game, i) {
  const s = game.state;
  const item = s.inventory[i];
  if (!item) {
    s.selected = null;
    return;
  }
  if (s.selected === item) {
    s.selected = null; // put it down again
    return;
  }
  if (s.selected) {
    tryCombine(game, s.selected, item);
    return;
  }
  s.selected = item;
}

export function selectItemById(game, id) {
  const s = game.state;
  s.selected = hasItem(s, id) ? id : null;
}

export function tryCombine(game, a, b) {
  const s = game.state;
  const isWickOil = (a === 'wick' && b === 'oilBottle') || (a === 'oilBottle' && b === 'wick');
  if (isWickOil) {
    removeItem(s, 'wick');
    removeItem(s, 'oilBottle');
    addItem(s, 'oiledWick');
    s.selected = 'oiledWick';
    say(game, 'Wren', LINES.combineWick);
    game.audio.pickup();
    return true;
  }
  s.selected = null;
  say(game, 'Wren', LINES.noCombine);
  game.audio.error();
  return false;
}
