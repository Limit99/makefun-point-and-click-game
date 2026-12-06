// The Lantern Keeper's Door — the game's memory: where you are, what you
// carry, and what the world remembers you doing. One object, created fresh
// on every restart, so a new game can never inherit a stale flag.

import { DAY_LENGTH } from './config.js';

export function createState() {
  return {
    screen: 'title', // title | play | win | lose
    room: 'cottage', // cottage | garden | beacon
    time: 0,         // animation clock, seconds since load
    timeLeft: DAY_LENGTH,
    warned: false,   // the low-sun warning has been spoken once
    player: { x: 640, y: 540, tx: 640, ty: 540, walking: false, face: 1, bob: 0 },
    inventory: [],
    selected: null,  // id of the inventory item in hand, or null
    flags: {
      noteRead: false,
      matchesTaken: false,
      brassKeyTaken: false,
      shedOpen: false,
      oilTaken: false,
      metMira: false,
      miraTrade: false,
      lighthouseOpen: false,
      wickInstalled: false,
      oilFilled: false,
      beaconLit: false,
    },
    dialogue: null,       // { speaker, full, shown } — the line on screen
    dialogueQueue: [],    // lines waiting their turn
    objective: 'Relight the Beacon before nightfall.',
    toast: '',
    toastUntil: 0,
    hover: null,          // hotspot under the cursor, or null
    hoverSlot: -1,        // inventory slot under the cursor, or -1
    pendingAction: null,  // { hotspot, itemId } — runs when the walk ends
    winAt: 0,             // clock time the win screen appears
    muted: false,
  };
}

export function hasItem(state, id) { return state.inventory.includes(id); }

export function addItem(state, id) {
  if (!hasItem(state, id) && state.inventory.length < 6) state.inventory.push(id);
}

export function removeItem(state, id) {
  const i = state.inventory.indexOf(id);
  if (i >= 0) state.inventory.splice(i, 1);
  if (state.selected === id) state.selected = null;
}
