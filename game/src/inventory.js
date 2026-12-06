// The inventory strip: which slot a point falls in, selecting an item,
// and what a selected item means for the next click.
import { INVENTORY_STRIP } from './config.js';
import { combineItems } from './world.js';

// Slot geometry: slots start at x=24, each 150 wide with an 8px gap.
export const SLOT_WIDTH = 150;
export const SLOT_GAP = 8;
export const SLOT_X0 = 24;

// Which inventory index sits under point (x, y), or -1.
export function inventorySlotAt(game, x, y) {
  const strip = INVENTORY_STRIP;
  if (y < strip.y || y > strip.y + strip.h) return -1;
  for (let i = 0; i < game.inventory.length; i++) {
    const x0 = SLOT_X0 + i * (SLOT_WIDTH + SLOT_GAP);
    if (x >= x0 && x <= x0 + SLOT_WIDTH) return i;
  }
  return -1;
}

// Click a slot: selecting an already-selected item deselects it; clicking
// a second item while one is selected tries to combine the two.
export function clickSlot(game, index) {
  const item = game.inventory[index];
  if (!item) return;
  if (game.selected && game.selected !== item.id) {
    const first = game.selected;
    game.selected = null;
    combineItems(game, first, item.id);
    return;
  }
  game.selected = game.selected === item.id ? null : item.id;
}

// The selected item object, or null.
export function selectedItem(game) {
  if (!game.selected) return null;
  return game.inventory.find((item) => item.id === game.selected) || null;
}
