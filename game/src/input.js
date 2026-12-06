// Mouse and keyboard: hover labels, a cursor that says what answers back,
// and click-to-walk — clicking a hotspot walks Sari there first, then the
// action runs. A click while a dialogue line is on screen advances it.
import { CANVAS_HEIGHT, CANVAS_WIDTH, HOTSPOTS } from './config.js';
import { advanceDialogue, say } from './state.js';
import { darnoAt, giveToDarno, hotspotAt, tapDarno, tapHotspot, useItemOnHotspot } from './world.js';
import { clickSlot, inventorySlotAt, selectedItem } from './inventory.js';
import { ensureAudio, setMuted } from './sound.js';
import { walkTo } from './walk.js';

const MUTE_BUTTON = { x0: 1232, y0: 12, x1: 1268, y1: 40 };

// Attach mouse + keyboard handlers to the canvas. `restart` rebuilds a
// fresh game (used by the ending screen's "play again").
export function attachInput(game, canvas, restart) {
  const toGameCoords = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
    };
  };

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toGameCoords(event);
    updateHover(game, x, y);
    updateCursor(game, canvas);
  });

  canvas.addEventListener('click', (event) => {
    ensureAudio(game);
    const { x, y } = toGameCoords(event);
    handleClick(game, x, y, restart);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') {
      ensureAudio(game);
      setMuted(game, !game.muted);
    }
  });
}

function updateHover(game, x, y) {
  if (game.screen !== 'play') {
    game.hover = null;
    return;
  }
  if (x >= MUTE_BUTTON.x0 && x <= MUTE_BUTTON.x1 && y >= MUTE_BUTTON.y0 && y <= MUTE_BUTTON.y1) {
    game.hover = { kind: 'mute' };
    return;
  }
  const slot = inventorySlotAt(game, x, y);
  if (slot >= 0) {
    game.hover = { kind: 'item', index: slot };
    return;
  }
  const spot = hotspotAt(x, y);
  if (spot) {
    game.hover = { kind: 'hotspot', id: spot.id };
    return;
  }
  if (darnoAt(x, y)) {
    game.hover = { kind: 'darno' };
    return;
  }
  game.hover = null;
}

function updateCursor(game, canvas) {
  if (game.screen !== 'play') {
    canvas.style.cursor = 'pointer';
    return;
  }
  if (!game.hover) {
    canvas.style.cursor = 'default';
    return;
  }
  if (game.hover.kind === 'hotspot' || game.hover.kind === 'darno') {
    // With an item ready, the cursor says "use it here".
    canvas.style.cursor = game.selected ? 'cell' : 'pointer';
    return;
  }
  canvas.style.cursor = 'pointer';
}

function handleClick(game, x, y, restart) {
  // The mute button always answers, even over dialogue.
  if (x >= MUTE_BUTTON.x0 && x <= MUTE_BUTTON.x1 && y >= MUTE_BUTTON.y0 && y <= MUTE_BUTTON.y1) {
    setMuted(game, !game.muted);
    return;
  }
  if (game.screen === 'title') {
    restart.start();
    return;
  }
  if (game.screen === 'ending') {
    restart.restart();
    return;
  }
  // A dialogue line on screen: this click just turns the page.
  if (game.dialogue) {
    advanceDialogue(game);
    return;
  }
  const slot = inventorySlotAt(game, x, y);
  if (slot >= 0) {
    clickSlot(game, slot);
    return;
  }
  const selected = selectedItem(game);
  const spot = hotspotAt(x, y);
  if (spot) {
    if (selected) {
      const itemId = selected.id;
      // The item is spent on this use: Sari's hand is empty again after.
      game.selected = null;
      walkTo(game, spot.standX, () => useItemOnHotspot(game, itemId, spot.id));
    } else {
      walkTo(game, spot.standX, () => tapHotspot(game, spot.id));
    }
    return;
  }
  if (darnoAt(x, y)) {
    if (selected) {
      const itemId = selected.id;
      game.selected = null;
      walkTo(game, 980, () => giveToDarno(game, itemId));
    } else {
      walkTo(game, 980, () => tapDarno(game));
    }
    return;
  }
  // Plain floor: walk there (or complain, if carrying something to use).
  if (selected) {
    say(game, 'Sari', 'Barang ini dipakai ke sesuatu, bukan ke lantai.');
    return;
  }
  walkTo(game, x, null);
}
