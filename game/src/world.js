// The scene's facts: the three hotspots, the things Sari can carry, and
// what happens when she uses one thing on another. The puzzle chain lives
// here: stage 0 order, stage 1 brew, stage 2 sweeten, stage 3 unlock,
// stage 4 farewell.
import { HOTSPOTS } from './config.js';
import { addItem, hasItem, removeItem, say, setStage } from './state.js';
import {
  darnoFarewellLines,
  darnoHotCoffeeLines,
  darnoLetterLines,
  darnoOrderLines,
  darnoSweetCoffeeLines,
  darnoWrongDrinkLines,
  drawerLockedLines,
  drawerOpenLines,
  emptyHandsLine,
  radioLines,
  sayLines,
  stoveLines,
  wrongUseLine,
} from './dialogue.js';

// Every item Sari can carry, with its inventory name and note.
export const ITEM_DEFS = {
  cup: { id: 'cup', name: 'Cangkir Retak', note: 'cangkir kesayangan warung' },
  sugar: { id: 'sugar', name: 'Gula Batu', note: 'manisnya pelan-pelan' },
  coffee: { id: 'coffee', name: 'Kopi Panas', note: 'pahit, masih beruap' },
  sweetcoffee: { id: 'sweetcoffee', name: 'Kopi Manis', note: 'manis seperti buatan Ratna' },
  key: { id: 'key', name: 'Kunci Kuningan', note: 'kunci laci warung' },
  letter: { id: 'letter', name: 'Surat Lama', note: 'untuk Ratna, belum sempat diantar' },
};

// The three hotspots: id, label, geometry, where Sari stands, what it does.
export const HOTSPOT_DEFS = [
  { id: 'stove', label: 'Kompor & teko kopi', ...HOTSPOTS.stove },
  { id: 'radio', label: 'Radio tua', ...HOTSPOTS.radio },
  { id: 'drawer', label: 'Laci terkunci', ...HOTSPOTS.drawer },
];

// Is a point inside a hotspot's circle?
export function hotspotAt(x, y) {
  for (const spot of HOTSPOT_DEFS) {
    const dx = x - spot.x;
    const dy = y - spot.y;
    if (dx * dx + dy * dy <= spot.r * spot.r) return spot;
  }
  return null;
}

// Is a point on Pak Darno (his seated figure)?
export function darnoAt(x, y) {
  return x >= 990 && x <= 1140 && y >= 330 && y <= 500;
}

// --- Using an inventory item on a hotspot (Sari has already walked over). ---

export function useItemOnHotspot(game, itemId, targetId) {
  if (targetId === 'stove') return useOnStove(game, itemId);
  if (targetId === 'radio') return useOnRadio(game, itemId);
  if (targetId === 'drawer') return useOnDrawer(game, itemId);
  return false;
}

function useOnStove(game, itemId) {
  if (itemId === 'cup') {
    if (game.stage === 0) {
      removeItem(game, 'cup');
      addItem(game, ITEM_DEFS.coffee);
      setStage(game, 1);
      say(game, 'Sari', 'Kopi pahit, seperti dulu. Tekonya masih mengepul, Pak.');
      return true;
    }
    say(game, 'Sari', 'Kopinya sudah jadi, Pak. Tinggal diantar.');
    return true;
  }
  say(game, 'Sari', wrongUseLine(itemId, 'stove'));
  return true;
}

function useOnRadio(game, itemId) {
  say(game, 'Sari', wrongUseLine(itemId, 'radio'));
  return true;
}

function useOnDrawer(game, itemId) {
  if (itemId === 'key') {
    if (game.stage === 3 && !game.flags.drawerOpen) {
      game.flags.drawerOpen = true;
      removeItem(game, 'key');
      addItem(game, ITEM_DEFS.letter);
      sayLines(game, drawerOpenLines());
      return true;
    }
    if (game.flags.drawerOpen) {
      say(game, 'Sari', 'Lacinya sudah terbuka, Pak. Suratnya sudah di tangan saya.');
      return true;
    }
    say(game, 'Sari', 'Lacinya belum mau dibuka. Mungkin belum waktunya.');
    return true;
  }
  say(game, 'Sari', wrongUseLine(itemId, 'drawer'));
  return true;
}

// --- Tapping a hotspot with empty hands. ---

export function tapHotspot(game, targetId) {
  if (targetId === 'stove') {
    if (game.stage === 0 && hasItem(game, 'cup')) {
      say(game, 'Sari', 'Pilih cangkirnya dulu, baru saya tuang kopinya.');
    } else {
      sayLines(game, stoveLines(game));
    }
    return;
  }
  if (targetId === 'radio') {
    game.flags.radioOn = !game.flags.radioOn;
    sayLines(game, radioLines(game));
    return;
  }
  if (targetId === 'drawer') {
    if (game.flags.drawerOpen) {
      say(game, 'Sari', 'Lacinya sudah terbuka. Suratnya sudah saya ambil.');
    } else if (game.stage >= 3) {
      sayLines(game, drawerLockedLines());
    } else {
      say(game, 'Sari', 'Laci terkunci. Entah apa isinya — nanti saja.');
    }
  }
}

// --- Giving something to Pak Darno. ---

export function giveToDarno(game, itemId) {
  if (itemId === 'coffee') {
    // Darno sips, finds it missing his wife's sweetness — and hands the
    // cup back so Sari can sweeten it. The coffee stays in play: without
    // it, the sugar would have nothing to sweeten.
    removeItem(game, 'coffee');
    setStage(game, 2);
    addItem(game, ITEM_DEFS.coffee);
    sayLines(game, [
      ...darnoHotCoffeeLines(),
      { speaker: 'Sari', text: 'Saya bawa cangkirnya lagi, Pak. Sebentar saja.' },
    ]);
    return true;
  }
  if (itemId === 'sweetcoffee') {
    removeItem(game, 'sweetcoffee');
    addItem(game, ITEM_DEFS.key);
    setStage(game, 3);
    sayLines(game, darnoSweetCoffeeLines());
    return true;
  }
  if (itemId === 'letter') {
    removeItem(game, 'letter');
    setStage(game, 4);
    game.flags.darnoStanding = true;
    sayLines(game, darnoLetterLines());
    return true;
  }
  if (itemId === 'cup' || itemId === 'sugar' || itemId === 'key') {
    say(game, 'Sari', wrongUseLine(itemId, 'darno'));
    return true;
  }
  return false;
}

// Tapping Darno with empty hands starts the story (stage 0) or repeats
// the current hint.
export function tapDarno(game) {
  if (game.stage === 0) {
    // The order, repeated whenever Sari checks in with him.
    game.started = true;
    sayLines(game, darnoOrderLines());
    return;
  }
  if (game.stage === 1) {
    sayLines(game, darnoWrongDrinkLines('coffee'));
    return;
  }
  if (game.stage === 2) {
    say(game, 'Darno', 'Manisnya… seperti buatan Ratna. Saya hampir ingat.');
    return;
  }
  if (game.stage === 3) {
    say(game, 'Darno', 'Kuncinya sudah di tangan Nak Sari, kan? Laci itu… buka, Nak.');
    return;
  }
  if (game.stage === 4) {
    sayLines(game, darnoFarewellLines());
  }
}

// --- Combining two inventory items: sugar into the hot coffee. ---

export function combineItems(game, firstId, secondId) {
  const pair = [firstId, secondId].sort().join('+');
  if (pair === 'coffee+sugar') {
    removeItem(game, 'coffee');
    removeItem(game, 'sugar');
    addItem(game, ITEM_DEFS.sweetcoffee);
    say(game, 'Sari', 'Gula batunya larut pelan-pelan. Manisnya… seperti buatan istri Pak Darno.');
    return true;
  }
  say(game, 'Sari', 'Dua barang ini tidak cocok digabung, Nak.');
  return false;
}

// A click on the floor with an item selected does nothing on its own.
export function floorClickWithItem(game) {
  say(game, 'Sari', 'Barang ini dipakai ke sesuatu, bukan ke lantai.');
}
