// The game's state: the 4-stage puzzle machine, the flags the scene
// re-reads, the inventory, and the dialogue line on screen.
import { SARI_START_X, FLOOR_Y } from './config.js';

// A fresh game: stage 0, Sari behind the counter, cup and rock sugar in hand.
export function createGame() {
  return {
    screen: 'title', // 'title' | 'play' | 'ending'
    stage: 0, // 0 order, 1 brew, 2 sweeten, 3 unlock, 4 farewell
    time: 0,
    dawnMix: 0, // 0 = deep night, 1 = full dawn (fades in at stage 4)
    sari: {
      x: SARI_START_X,
      y: FLOOR_Y,
      facing: 1, // 1 right, -1 left
      walking: false,
      targetX: SARI_START_X,
      onArrive: null,
      bob: 0,
    },
    // What Sari carries. Each entry: { id, name, note }.
    inventory: [
      { id: 'cup', name: 'Cangkir Retak', note: 'cangkir kesayangan warung' },
      { id: 'sugar', name: 'Gula Batu', note: 'manisnya pelan-pelan' },
    ],
    selected: null, // id of the inventory item held ready to use, or null
    flags: {
      radioOn: false,
      drawerOpen: false,
      letterFound: false,
      darnoStanding: false,
      darnoGone: false,
      endingShown: false,
    },
    // The dialogue line on screen: { speaker, text } or null.
    dialogue: null,
    // Lines waiting behind the current one; a click shows the next.
    dialogueQueue: [],
    // Small objective line, top-left.
    objective: 'Dengarkan pesanan Pak Darno.',
    // Hovered thing under the mouse: { kind: 'hotspot'|'darno'|'item', id }.
    hover: null,
    muted: false,
    // Rain drops, seeded at boot so the scene is stable per seed.
    rain: [],
    // One-shot toast for wrong combos is delivered as dialogue, never here.
    started: false,
  };
}

// The stage's objective line, so the HUD always says what to do next.
export function objectiveForStage(stage) {
  switch (stage) {
    case 0: return 'Dengarkan pesanan Pak Darno.';
    case 1: return 'Buatkan kopi Pak Darno.';
    case 2: return 'Kopinya kurang manis — seperti buatan istrinya.';
    case 3: return 'Buka laci dengan kunci kuningan.';
    case 4: return 'Antar Pak Darno pergi saat fajar.';
    default: return '';
  }
}

// Move the game to a stage and refresh the objective line.
export function setStage(game, stage) {
  game.stage = stage;
  game.objective = objectiveForStage(stage);
}

// Does the inventory hold an item id?
export function hasItem(game, id) {
  return game.inventory.some((item) => item.id === id);
}

// Take an item out of the inventory (returns true when it was there).
export function removeItem(game, id) {
  const at = game.inventory.findIndex((item) => item.id === id);
  if (at < 0) return false;
  game.inventory.splice(at, 1);
  if (game.selected === id) game.selected = null;
  return true;
}

// Put an item in (replaces any item with the same id).
export function addItem(game, item) {
  removeItem(game, item.id);
  game.inventory.push(item);
}

// Show one dialogue line, with any follow-ups queued behind it.
export function say(game, speaker, text, followUps) {
  game.dialogue = { speaker, text };
  game.dialogueQueue = followUps ? followUps.slice() : [];
}

// Advance the dialogue: next queued line, or close the box.
export function advanceDialogue(game) {
  const next = game.dialogueQueue.shift();
  if (next) {
    game.dialogue = next;
    return true;
  }
  game.dialogue = null;
  return false;
}
