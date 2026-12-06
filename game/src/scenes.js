// The Lantern Keeper's Door — the three rooms and everything clickable in
// them. A hotspot is a rectangle, a label, and the floor point Wren walks to
// before she touches it. Geometry lives here; what a hotspot DOES lives in
// puzzles.js; how it looks lives in render.js.

// marker: where the golden sparkle sits ('item' draws the takeable thing itself)
export const SCENES = {
  cottage: {
    name: 'Keeper’s Cottage',
    hotspots: [
      { id: 'mantel',     label: 'Mantelpiece',        x: 118,  y: 148, w: 196, h: 92,  ax: 216,  ay: 545, marker: 'matches' },
      { id: 'keyHook',    label: 'Brass key on its hook', x: 516, y: 176, w: 76,  h: 96,  ax: 554,  ay: 545, marker: 'brassKey' },
      { id: 'desk',       label: 'Maren’s desk',       x: 872,  y: 296, w: 248, h: 158, ax: 996,  ay: 548, marker: 'note' },
      { id: 'window',     label: 'Window',             x: 688,  y: 146, w: 158, h: 138, ax: 767,  ay: 545, marker: 'dot' },
      { id: 'rug',        label: 'Worn rug',           x: 470,  y: 566, w: 340, h: 64,  ax: 640,  ay: 560, marker: 'dot' },
      { id: 'doorGarden', label: 'Door to the garden', x: 1152, y: 216, w: 112, h: 318, ax: 1180, ay: 548, marker: 'exit' },
    ],
  },
  garden: {
    name: 'Village Garden',
    hotspots: [
      { id: 'mira',           label: 'Mira the clockmaker', x: 384, y: 330, w: 108, h: 206, ax: 520,  ay: 548, marker: 'npc' },
      { id: 'shedDoor',       label: 'Garden shed',         x: 972, y: 256, w: 158, h: 278, ax: 1051, ay: 548, marker: 'shed' },
      { id: 'well',           label: 'Old well',            x: 148, y: 372, w: 136, h: 162, ax: 216,  ay: 548, marker: 'dot' },
      { id: 'lighthouseDoor', label: 'Lighthouse door',     x: 640, y: 196, w: 132, h: 338, ax: 706,  ay: 548, marker: 'door' },
      { id: 'cottageDoor',    label: 'Door to the cottage', x: 56,  y: 296, w: 104, h: 238, ax: 108,  ay: 548, marker: 'exit' },
      { id: 'lanternPost',    label: 'Lantern post',        x: 812, y: 326, w: 64,  h: 190, ax: 844,  ay: 548, marker: 'dot' },
    ],
  },
  beacon: {
    name: 'The Beacon Room',
    hotspots: [
      { id: 'lamp',   label: 'The great lamp', x: 516, y: 172, w: 248, h: 312, ax: 640, ay: 556, marker: 'lamp' },
      { id: 'window', label: 'Round window',   x: 940, y: 148, w: 208, h: 224, ax: 1044, ay: 552, marker: 'dot' },
      { id: 'stairs', label: 'Stairs down',    x: 76,  y: 296, w: 136, h: 238, ax: 144,  ay: 548, marker: 'exit' },
    ],
  },
};

export function hotspotById(room, id) {
  return SCENES[room].hotspots.find((h) => h.id === id) || null;
}

// A hotspot stops sparkling once its takeable is gone — the room should
// never advertise a thing that is no longer there.
export function hotspotAlive(state, hs) {
  const f = state.flags;
  if (hs.id === 'mantel') return !f.matchesTaken;
  if (hs.id === 'keyHook') return !f.brassKeyTaken;
  if (hs.id === 'shedDoor') return !f.shedOpen || !f.oilTaken;
  return true;
}
