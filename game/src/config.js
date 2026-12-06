// The Lantern Keeper's Door — tuning, palette and the item catalogue.
// Every number the game balances on lives here, so a playtest tweak is one edit.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PLAY_TOP = 46;      // bottom of the top HUD bar
export const PLAY_BOTTOM = 634;  // top of the inventory bar
export const FLOOR_Y = 548;      // where feet walk in every room
export const WALK_SPEED = 330;   // pixels per second; brisk, never a wait
export const DAY_LENGTH = 600;   // seconds of sunlight before night falls

// Inventory bar geometry (shared by render.js and input.js, and by the
// playtest, which clicks slots by these exact coordinates).
export const INVENTORY_SLOT = 68;
export const INVENTORY_GAP = 8;
export const INVENTORY_SLOTS = 6;
export function inventorySlotX(i) {
  const total = INVENTORY_SLOTS * INVENTORY_SLOT + (INVENTORY_SLOTS - 1) * INVENTORY_GAP;
  const x0 = (VIEW_W - total) / 2;
  return x0 + i * (INVENTORY_SLOT + INVENTORY_GAP);
}
export function inventorySlotY() { return 644; }

export const ITEM_DEFS = {
  matches:   { name: 'Matches',    blurb: 'Dry matches, struck on the box.' },
  brassKey:  { name: 'Brass Key',  blurb: 'Mira’s shed key, small and bright.' },
  oilBottle: { name: 'Lamp Oil',   blurb: 'A bottle of clear lamp oil.' },
  wick:      { name: 'Spare Wick', blurb: 'A fresh cotton wick, Mira’s spare.' },
  oiledWick: { name: 'Oiled Wick', blurb: 'A wick soaked in lamp oil, ready.' },
  ironKey:   { name: 'Iron Key',   blurb: 'Heavy iron — the lighthouse key.' },
};

export function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
