// Sari's click-to-walk: she glides to the target x on the floor line with
// a two-frame bob, then the queued action runs (criterion 3: walk first,
// then use — the answer happens where she stands).
import { WALK_MAX_X, WALK_MIN_X, WALK_SPEED } from './config.js';

// Ask Sari to walk to x, then run `onArrive` when she gets there.
// A null onArrive just moves her.
export function walkTo(game, x, onArrive) {
  const target = Math.max(WALK_MIN_X, Math.min(WALK_MAX_X, x));
  game.sari.targetX = target;
  game.sari.onArrive = onArrive || null;
  if (Math.abs(game.sari.x - target) < 2) {
    arrive(game);
    return;
  }
  game.sari.walking = true;
  game.sari.facing = target > game.sari.x ? 1 : -1;
}

// One fixed step of the walk. Returns true while she is still moving.
export function updateWalk(game, dt) {
  const sari = game.sari;
  if (!sari.walking) return false;
  const distance = sari.targetX - sari.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(distance) <= step) {
    sari.x = sari.targetX;
    arrive(game);
    return false;
  }
  sari.x += Math.sign(distance) * step;
  sari.facing = distance > 0 ? 1 : -1;
  // Two-frame bob: her whole figure bobs up and down as she steps.
  sari.bob = (sari.bob + dt * 10) % (Math.PI * 2);
  return true;
}

function arrive(game) {
  game.sari.walking = false;
  game.sari.bob = 0;
  const action = game.sari.onArrive;
  game.sari.onArrive = null;
  if (action) action();
}
