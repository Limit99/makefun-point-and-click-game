// The Lantern Keeper's Door — every word the game speaks, in one place,
// plus the dialogue box itself: a queue and a typewriter. Mira's lines are
// chosen from what she remembers of you, so talk to her twice.

export const LINES = {
  intro: 'The Beacon went dark at dusk, and old Maren is gone. If I don’t relight it before nightfall, the ships will have no light to come home by.',
  note: 'Maren’s note: “Wick’s gone. Mira keeps a spare — trade her the shed key, she lost it weeks ago. Oil’s in the shed. The lighthouse key is hers too. — M.”',
  deskAgain: 'Maren’s desk. Ink, a cold cup of tea, and a drawer full of wicks that don’t fit the great lamp.',
  takeMatches: 'Matches — dry, thank the stars. A keeper never leaves home without them.',
  mantelAgain: 'The mantel. Maren kept the matches here so the damp could never reach them.',
  takeBrassKey: 'The brass key, small and bright. This must be the shed key Maren wrote about.',
  hookAgain: 'The empty hook where the brass key hung.',
  windowCottage: 'Through the window the lighthouse stands dark against the dusk. The sun is sinking fast.',
  rug: 'A worn rug. Something small and bright was hidden under it once — the key is already in my pocket.',
  shedLocked: 'Locked tight. The brass key from the cottage should fit this.',
  shedOpens: 'The key turns with a rusty click. Inside, on the shelf: a bottle of lamp oil.',
  takeOil: 'Lamp oil — clear and full. The great lamp drinks a bottle a night.',
  shedAgain: 'The shed. Empty shelves, a coiled rope, and the smell of oil and rain.',
  well: 'The old well. Its bucket hangs dry — the village hasn’t drawn water since the spring ran low.',
  lanternPost: 'A lantern post, unlit. The whole village waits for one light tonight: the Beacon’s.',
  miraFirst: 'Mira: “Wren! The Beacon’s dark and my spare wick sits in my drawer. My brass shed key went missing weeks ago… find it, and the wick is yours.”',
  miraTrade: 'Mira: “That’s my key! You found it — under the cottage hook, wasn’t it? Take the spare wick, and the lighthouse key too. Go, light it before dark!”',
  miraAfter: 'Mira: “The wick and the key are yours now. The Beacon is waiting, Wren — and so is every ship at sea.”',
  lighthouseLocked: 'The lighthouse door is locked with a heavy iron lock. I need the lighthouse key.',
  lighthouseOpens: 'The iron key turns. Cold air rushes down the stair — the great lamp is waiting above.',
  lampEmpty: 'The great lamp. Its wick-holder is empty and dry as bone.',
  lampWickOnly: 'The wick sits in the lamp. It still needs oil before a match will do any good.',
  lampReady: 'The lamp is ready — wick oiled and waiting. It only needs a match.',
  lampLit: 'The Beacon burns! Its light sweeps the sea, warm and steady.',
  wickIn: 'The wick slides into the holder. Now it needs oil.',
  oiledWickIn: 'The oiled wick slides into the holder, dark and ready. Now a match.',
  oilIn: 'I tip the oil in slowly. The wick drinks it up.',
  combineWick: 'I soak the wick in the oil until it’s dark through. A wick like this catches at the first spark.',
  noCombine: 'Those two don’t go together.',
  noUse: 'That won’t work here.',
  lit: 'The match flares — the wick catches — and the Beacon wakes, gold against the dusk!',
  winTitle: 'The Beacon Burns Again!',
  winBody: 'Light sweeps the sea, and far below, the ships turn for home. Old Maren would have smiled. The night is yours, Keeper.',
  loseTitle: 'Night Fell…',
  loseBody: 'The sun slipped below the hills, and the Beacon stayed dark. The ships will wait one more night — but a keeper always tries again at dawn.',
  lowSun: 'The sun is low. I must hurry.',
  windowBeacon: 'Through the round window the sea is turning black. Somewhere out there, ships are looking for our light.',
};

// One dialogue box at a time: a line types itself out, a click finishes it,
// the next click moves on. Nothing else in the game answers while it is open.
export function say(game, speaker, text) {
  const s = game.state;
  s.dialogueQueue.push({ speaker, text });
  if (!s.dialogue) nextDialogue(game);
}

export function nextDialogue(game) {
  const s = game.state;
  if (s.dialogue && s.dialogue.shown < s.dialogue.full.length) {
    s.dialogue.shown = s.dialogue.full.length;
    return;
  }
  const d = s.dialogueQueue.shift();
  s.dialogue = d ? { speaker: d.speaker, full: d.text, shown: 0 } : null;
}

export function dialogueOpen(game) { return !!game.state.dialogue; }

export function updateDialogue(game, dt) {
  const d = game.state.dialogue;
  if (d && d.shown < d.full.length) d.shown = Math.min(d.full.length, d.shown + dt * 55);
}
