// Warung 3AM — fixed layout numbers: canvas size, palette, floor line and
// the places Sari, Pak Darno and every hotspot live on the painted scene.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

// The floor Sari walks on; her feet stay on this line.
export const FLOOR_Y = 560;

// Where Sari starts, behind the counter.
export const SARI_START_X = 560;

// Where Pak Darno sits, at the corner table on the right.
export const DARNO_X = 1060;
export const DARNO_TABLE_Y = 486;

// The hanging lamp above Darno's table, the scene's warm focal point.
export const LAMP_X = 1060;
export const LAMP_Y = 96;

// Night palette: cold indigo street on the left, warm amber warung inside.
export const PALETTE = {
  nightSky: '#141a33',
  nightStreet: '#1b2242',
  streetGlow: '#2c3766',
  rainStreak: 'rgba(178, 196, 235, 0.55)',
  wall: '#3a2a1e',
  wallDark: '#2b1e15',
  counterTop: '#6b4a2f',
  counterFront: '#4c3220',
  floor: '#241a12',
  lampGlow: 'rgba(255, 190, 90, 0.55)',
  lampCore: '#ffd98a',
  tableTop: '#5d3f27',
  dialogueBg: 'rgba(16, 12, 8, 0.92)',
  dialogueBorder: '#c9a227',
  inventoryBg: '#171009',
  hudText: '#e8dcc0',
};

// Dawn palette, faded in when Pak Darno's errand is done.
export const DAWN_PALETTE = {
  sky: '#e8b96a',
  street: '#c98f4e',
  wall: '#6b4a30',
  lampGlow: 'rgba(255, 220, 140, 0.25)',
};

// Hotspot hit areas (centre x/y plus radius) and where Sari stands to use them.
export const HOTSPOTS = {
  stove: { x: 522, y: 462, r: 62, standX: 522 },
  radio: { x: 892, y: 306, r: 58, standX: 892 },
  drawer: { x: 772, y: 556, r: 52, standX: 772 },
};

// The counter's span, so the renderer and the walker agree on it.
export const COUNTER = { x0: 430, x1: 830, topY: 500, frontY: 620 };

// How far Sari may walk along the floor.
export const WALK_MIN_X = 448;
export const WALK_MAX_X = 1236;

// Dialogue box and inventory strip geometry (bottom of the canvas).
export const DIALOGUE_BOX = { x: 300, y: 592, w: 680, h: 76 };
export const INVENTORY_STRIP = { x: 0, y: 672, w: 1280, h: 48 };

// Sari's walking speed in pixels per second.
export const WALK_SPEED = 300;
