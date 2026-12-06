// The screenshot scenes behind ?shot=cover|brew|remember|dawn. Each one
// sets a real game state — the same state a player reaches by playing —
// then the main loop paints it twice and raises window.__shotReady.
// The same seed always gives the same frame.
import { FLOOR_Y } from './config.js';
import { ITEM_DEFS } from './world.js';
import { say, setStage } from './state.js';

// Stage the named scene on a fresh game and return the screen to draw.
export function stageShot(name, game) {
  game.screen = 'play';
  game.dialogue = null;
  game.dialogueQueue = [];
  game.selected = null;
  if (name === 'brew') return stageBrew(game);
  if (name === 'remember') return stageRemember(game);
  if (name === 'dawn') return stageDawn(game);
  return stageCover(game);
}

// Cover: the full scene, early game — Sari at the stove, Darno at the
// table, all three hotspots visible, Darno's order on screen, cup and
// rock sugar in the strip.
function stageCover(game) {
  setStage(game, 0);
  game.started = true;
  // Beside the stove, facing it, so the pot stays visible.
  game.sari.x = 592;
  game.sari.y = FLOOR_Y;
  game.sari.facing = -1;
  game.sari.walking = false;
  say(game, 'Darno', 'Malam, Nak Sari. Saya pesan yang biasa… yang biasa itu apa, ya?');
  return game;
}

// Brew: Sari by Darno's table with the hot coffee, steam up, Darno
// smelling it.
function stageBrew(game) {
  setStage(game, 1);
  game.started = true;
  game.sari.x = 980;
  game.sari.y = FLOOR_Y;
  game.sari.facing = 1;
  game.sari.walking = false;
  game.inventory = [ITEM_DEFS.coffee, ITEM_DEFS.sugar];
  say(game, 'Darno', 'Ah… baunya benar. Baunya persis seperti dulu.');
  return game;
}

// Remember: the drawer open, the letter glowing, Darno standing with a
// stronger pale glow, remembering his wife.
function stageRemember(game) {
  setStage(game, 3);
  game.started = true;
  game.flags.drawerOpen = true;
  game.flags.darnoStanding = true;
  game.sari.x = 772;
  game.sari.y = FLOOR_Y;
  game.sari.facing = 1;
  game.sari.walking = false;
  game.inventory = [ITEM_DEFS.letter, ITEM_DEFS.sugar];
  say(game, 'Darno', 'Surat ini… tulisan tangan saya. Untuk Ratna, yang tidak sempat saya antar.');
  return game;
}

// Dawn: the errand done — empty chair, the letter on the table, dawn
// gold over the warung, Darno's goodbye on screen.
function stageDawn(game) {
  setStage(game, 4);
  game.started = true;
  game.dawnMix = 1;
  game.flags.darnoGone = true;
  game.flags.drawerOpen = true;
  game.sari.x = 700;
  game.sari.y = FLOOR_Y;
  game.sari.facing = 1;
  game.sari.walking = false;
  game.inventory = [];
  say(game, 'Darno', 'Terima kasih, Sari. Kopinya enak. Fajarnya juga enak.');
  return game;
}
