// Canvas painting: the whole night warung, drawn in code — the rainy
// street on the left, the warm warung on the right, Sari, Pak Darno, the
// three hotspots, the dialogue box and the inventory strip. No images.
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  COUNTER,
  DARNO_TABLE_Y,
  DARNO_X,
  DAWN_PALETTE,
  DIALOGUE_BOX,
  FLOOR_Y,
  HOTSPOTS,
  INVENTORY_STRIP,
  LAMP_X,
  LAMP_Y,
  PALETTE,
} from './config.js';
import { HOTSPOT_DEFS } from './world.js';
import { SLOT_GAP, SLOT_WIDTH, SLOT_X0 } from './inventory.js';

// Mix two #rrggbb colours by t (0 = a, 1 = b).
function mixHex(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const out = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${out[0]}, ${out[1]}, ${out[2]})`;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Word-wrap a string into lines that fit maxWidth at the current font.
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// --- The scene, in layers. ---

export function draw(game, ctx) {
  const dawn = game.dawnMix;
  drawStreet(game, ctx, dawn);
  drawWarung(game, ctx, dawn);
  drawTableAndDarno(game, ctx, dawn);
  drawCounterAndHotspots(game, ctx, dawn);
  drawSari(game, ctx);
  drawRain(game, ctx);
  drawHud(game, ctx);
  drawDialogue(game, ctx);
  drawInventory(game, ctx);
  if (game.screen === 'title') drawTitle(game, ctx);
  if (game.screen === 'ending') drawEnding(game, ctx);
}

function drawStreet(game, ctx, dawn) {
  // Night sky and wet street on the left third; dawn warms them at the end.
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  sky.addColorStop(0, mixHex(PALETTE.nightSky, DAWN_PALETTE.sky, dawn));
  sky.addColorStop(0.7, mixHex(PALETTE.nightStreet, DAWN_PALETTE.street, dawn));
  sky.addColorStop(1, '#10142a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 430, CANVAS_HEIGHT);

  // Distant rooftops and one lit window across the street.
  ctx.fillStyle = mixHex('#0d1122', '#7a5230', dawn);
  ctx.fillRect(20, 300, 120, 160);
  ctx.fillRect(160, 260, 150, 200);
  ctx.fillRect(320, 320, 100, 140);
  ctx.fillStyle = 'rgba(255, 214, 130, 0.85)';
  ctx.fillRect(52, 340, 26, 34);
  ctx.fillRect(200, 300, 26, 34);
  ctx.fillStyle = mixHex(PALETTE.streetGlow, '#d99a55', dawn);
  ctx.fillRect(0, 460, 430, 260);
  // Puddle glints on the wet street.
  ctx.fillStyle = 'rgba(200, 215, 255, 0.18)';
  ctx.beginPath();
  ctx.ellipse(120, 620, 90, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(300, 660, 120, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // The warung's open front: a dark frame around the interior edge.
  ctx.fillStyle = '#120d08';
  ctx.fillRect(424, 0, 8, CANVAS_HEIGHT);
}

function drawWarung(game, ctx, dawn) {
  // Back wall and floor of the warung, warm amber under the lamp.
  ctx.fillStyle = mixHex(PALETTE.wall, DAWN_PALETTE.wall, dawn);
  ctx.fillRect(430, 0, 850, 560);
  ctx.fillStyle = mixHex(PALETTE.wallDark, '#4a2f1c', dawn);
  ctx.fillRect(430, 0, 850, 14);
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(430, 560, 850, 160);
  // Floorboards.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  for (let y = 580; y < 720; y += 28) {
    ctx.beginPath();
    ctx.moveTo(430, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  // The hanging lamp: cord, shade, warm pool of light on the table.
  const glow = ctx.createRadialGradient(LAMP_X, LAMP_Y + 60, 10, LAMP_X, LAMP_Y + 60, 340);
  glow.addColorStop(0, `rgba(255, 190, 90, ${0.5 * (1 - dawn * 0.6)})`);
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(430, 0, 850, 560);
  ctx.strokeStyle = '#1a120a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(LAMP_X, 0);
  ctx.lineTo(LAMP_X, LAMP_Y);
  ctx.stroke();
  ctx.fillStyle = '#2b1d10';
  ctx.beginPath();
  ctx.moveTo(LAMP_X - 52, LAMP_Y + 46);
  ctx.lineTo(LAMP_X + 52, LAMP_Y + 46);
  ctx.lineTo(LAMP_X + 30, LAMP_Y);
  ctx.lineTo(LAMP_X - 30, LAMP_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.lampCore;
  ctx.beginPath();
  ctx.ellipse(LAMP_X, LAMP_Y + 48, 26, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Shelf with the radio, centre wall.
  ctx.fillStyle = '#33241a';
  ctx.fillRect(830, 340, 150, 12);
  // Chalkboard menu on the wall — the warung's prices, in chalk.
  ctx.fillStyle = '#1e2a22';
  ctx.fillRect(470, 190, 150, 120);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.strokeRect(470, 190, 150, 120);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('MENU', 486, 200);
  ctx.font = '13px sans-serif';
  ctx.fillText('Kopi Tubruk — 5rb', 486, 228);
  ctx.fillText('Kopi Pahit — 5rb', 486, 250);
  ctx.fillText('Teh Manis — 4rb', 486, 272);
  ctx.fillText('Gorengan — 2rb', 486, 292);
  // Framed photo of Ratna on the wall, small and warm.
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(700, 190, 54, 68);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(706, 196, 42, 56);
  ctx.fillStyle = '#8a6a4a';
  ctx.beginPath();
  ctx.arc(727, 220, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(712, 232, 30, 18);
}

function drawTableAndDarno(game, ctx, dawn) {
  // The table top, and the small empty cup that waits for Darno's coffee.
  ctx.fillStyle = PALETTE.tableTop;
  ctx.fillRect(950, DARNO_TABLE_Y, 240, 16);
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(1052, DARNO_TABLE_Y + 16, 16, 74);
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(986, DARNO_TABLE_Y - 12);
  ctx.lineTo(1006, DARNO_TABLE_Y - 12);
  ctx.lineTo(1004, DARNO_TABLE_Y);
  ctx.lineTo(988, DARNO_TABLE_Y);
  ctx.closePath();
  ctx.fill();
  // The letter lies on the table once the drawer is opened.
  if (game.flags.drawerOpen || game.stage >= 4) {
    ctx.save();
    ctx.translate(1120, DARNO_TABLE_Y - 6);
    ctx.rotate(-0.12);
    ctx.fillStyle = '#efe6c8';
    ctx.fillRect(-26, -16, 52, 32);
    ctx.strokeStyle = '#8a6a4a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-20, -8);
    ctx.lineTo(20, -8);
    ctx.moveTo(-20, 0);
    ctx.lineTo(12, 0);
    ctx.moveTo(-20, 8);
    ctx.lineTo(16, 8);
    ctx.stroke();
    ctx.restore();
  }
  drawDarno(game, ctx, dawn);
}

// The empty chair, for when Pak Darno has gone and only the letter is left.
function drawEmptyChair(ctx) {
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(DARNO_X - 34, 380, 8, 110);
  ctx.fillRect(DARNO_X + 26, 380, 8, 110);
  ctx.fillRect(DARNO_X - 34, 380, 68, 10);
  ctx.fillRect(DARNO_X - 34, 420, 68, 10);
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(DARNO_X - 40, 486, 80, 10);
}

function drawDarno(game, ctx, dawn) {
  if (game.flags.darnoGone) {
    drawEmptyChair(ctx);
    return;
  }
  const standing = game.flags.darnoStanding;
  const glowStrength = 0.12 + game.stage * 0.16 + (standing ? 0.2 : 0);
  // His pale glow strengthens as he remembers.
  const glow = ctx.createRadialGradient(DARNO_X, 400, 10, DARNO_X, 400, 150);
  glow.addColorStop(0, `rgba(220, 230, 255, ${glowStrength})`);
  glow.addColorStop(1, 'rgba(220, 230, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(DARNO_X - 160, 240, 320, 320);

  const hipY = standing ? FLOOR_Y : 486;
  const headY = standing ? 430 : 372;
  const bobY = standing ? 0 : 0;
  ctx.save();
  ctx.translate(DARNO_X, 0);
  // Shawl: a draped wrap over shoulders.
  ctx.fillStyle = '#5a4a6b';
  ctx.beginPath();
  ctx.moveTo(-52, hipY - 96 + bobY);
  ctx.quadraticCurveTo(0, hipY - 118 + bobY, 52, hipY - 96 + bobY);
  ctx.lineTo(58, hipY + 4);
  ctx.lineTo(-58, hipY + 4);
  ctx.closePath();
  ctx.fill();
  // Body under the shawl.
  ctx.fillStyle = '#3d3348';
  ctx.fillRect(-40, hipY - 88, 80, 92);
  // Head: pale, old, kind.
  ctx.fillStyle = '#d9c8a8';
  ctx.beginPath();
  ctx.arc(0, headY, 30, 0, Math.PI * 2);
  ctx.fill();
  // Flat cap.
  ctx.fillStyle = '#2e2a26';
  ctx.beginPath();
  ctx.arc(0, headY - 8, 31, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-32, headY - 12, 66, 8);
  // Eyes: closed, remembering.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, headY + 2);
  ctx.quadraticCurveTo(-11, headY + 6, -6, headY + 2);
  ctx.moveTo(6, headY + 2);
  ctx.quadraticCurveTo(11, headY + 6, 16, headY + 2);
  ctx.stroke();
  // White moustache.
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.ellipse(-8, headY + 14, 10, 4, -0.2, 0, Math.PI * 2);
  ctx.ellipse(8, headY + 14, 10, 4, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Hands resting on the table when seated; clasped when standing.
  ctx.fillStyle = '#d9c8a8';
  if (standing) {
    ctx.beginPath();
    ctx.arc(-14, hipY - 40, 9, 0, Math.PI * 2);
    ctx.arc(14, hipY - 40, 9, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(-22, DARNO_TABLE_Y - 4, 10, 0, Math.PI * 2);
    ctx.arc(22, DARNO_TABLE_Y - 4, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCounterAndHotspots(game, ctx, dawn) {
  // The counter: warm wood, front face, top edge.
  ctx.fillStyle = PALETTE.counterFront;
  ctx.fillRect(COUNTER.x0, COUNTER.topY, COUNTER.x1 - COUNTER.x0, COUNTER.frontY - COUNTER.topY);
  ctx.fillStyle = PALETTE.counterTop;
  ctx.fillRect(COUNTER.x0 - 8, COUNTER.topY - 10, COUNTER.x1 - COUNTER.x0 + 16, 14);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = 2;
  for (let x = COUNTER.x0 + 40; x < COUNTER.x1; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, COUNTER.topY + 8);
    ctx.lineTo(x, COUNTER.frontY - 8);
    ctx.stroke();
  }
  // The stove and coffee pot, on the counter's left end.
  const pot = HOTSPOTS.stove;
  ctx.fillStyle = '#1c1c22';
  ctx.fillRect(pot.x - 42, 486, 84, 14);
  ctx.fillStyle = '#22222a';
  ctx.beginPath();
  ctx.arc(pot.x, 492, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a3a44';
  ctx.beginPath();
  ctx.moveTo(pot.x - 26, 488);
  ctx.quadraticCurveTo(pot.x - 30, 448, pot.x - 16, 440);
  ctx.lineTo(pot.x + 16, 440);
  ctx.quadraticCurveTo(pot.x + 30, 448, pot.x + 26, 488);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(pot.x - 18, 436, 36, 6);
  // Steam curls above the pot.
  ctx.strokeStyle = 'rgba(230, 230, 240, 0.5)';
  ctx.lineWidth = 3;
  const steamPhase = game.time * 1.4;
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    for (let t = 0; t <= 1; t += 0.1) {
      const sx = pot.x - 10 + i * 20 + Math.sin(t * 5 + steamPhase + i * 2) * 5;
      const sy = 432 - t * 34;
      if (t === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }
  // The radio on its shelf.
  const radio = HOTSPOTS.radio;
  ctx.fillStyle = '#4a2c18';
  roundRect(ctx, radio.x - 42, radio.y - 26, 84, 52, 8);
  ctx.fill();
  ctx.fillStyle = '#2a1a10';
  ctx.fillRect(radio.x - 34, radio.y - 18, 44, 34);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(radio.x - 12, radio.y - 1, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(radio.x - 12, radio.y - 1);
  ctx.lineTo(radio.x - 2, radio.y - 9);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(radio.x + 26, radio.y - 10, 5, 0, Math.PI * 2);
  ctx.arc(radio.x + 26, radio.y + 10, 5, 0, Math.PI * 2);
  ctx.fill();
  // Radio antenna.
  ctx.strokeStyle = '#888';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(radio.x + 30, radio.y - 24);
  ctx.lineTo(radio.x + 58, radio.y - 62);
  ctx.stroke();
  // A warm dial glow while it plays.
  if (game.flags.radioOn) {
    ctx.fillStyle = 'rgba(255, 190, 90, 0.8)';
    ctx.beginPath();
    ctx.arc(radio.x - 12, radio.y - 1, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // The locked drawer, under the counter's right end.
  const drawer = HOTSPOTS.drawer;
  ctx.fillStyle = '#5d3f27';
  ctx.fillRect(drawer.x - 46, drawer.y - 30, 92, 60);
  ctx.strokeStyle = '#2a1a10';
  ctx.lineWidth = 3;
  ctx.strokeRect(drawer.x - 46, drawer.y - 30, 92, 60);
  if (game.flags.drawerOpen) {
    // Open: the drawer front slides out, glowing letter inside.
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(drawer.x - 46, drawer.y - 30, 92, 26);
    ctx.fillStyle = 'rgba(255, 230, 170, 0.9)';
    ctx.fillRect(drawer.x - 30, drawer.y - 26, 60, 18);
  } else {
    // Brass lock and keyhole.
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(drawer.x, drawer.y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a1a10';
    ctx.beginPath();
    ctx.arc(drawer.x, drawer.y - 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(drawer.x - 2, drawer.y, 4, 8);
  }
  // Hotspot pulses: soft glowing rings that say "click me".
  for (const spot of HOTSPOT_DEFS) {
    const pulse = 0.45 + 0.25 * Math.sin(game.time * 3 + spot.x);
    const hovered = game.hover && game.hover.kind === 'hotspot' && game.hover.id === spot.id;
    ctx.strokeStyle = `rgba(255, 214, 130, ${hovered ? 0.95 : pulse})`;
    ctx.lineWidth = hovered ? 4 : 3;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, spot.r * (hovered ? 1.05 : 0.92 + 0.06 * Math.sin(game.time * 3)), 0, Math.PI * 2);
    ctx.stroke();
    if (hovered) {
      // Label tooltip above the hotspot.
      ctx.font = 'bold 15px sans-serif';
      const w = ctx.measureText(spot.label).width + 20;
      const lx = Math.max(8, Math.min(CANVAS_WIDTH - w - 8, spot.x - w / 2));
      const ly = spot.y - spot.r - 34;
      ctx.fillStyle = 'rgba(16, 12, 8, 0.92)';
      roundRect(ctx, lx, ly, w, 26, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd98a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(spot.label, lx + w / 2, ly + 14);
    }
  }
  // Darno's hover label.
  if (game.hover && game.hover.kind === 'darno') {
    ctx.font = 'bold 15px sans-serif';
    const label = 'Pak Darno';
    const w = ctx.measureText(label).width + 20;
    ctx.fillStyle = 'rgba(16, 12, 8, 0.92)';
    roundRect(ctx, DARNO_X - w / 2, 300, w, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, DARNO_X, 314);
  }
}

function drawSari(game, ctx) {
  const sari = game.sari;
  const bob = sari.walking ? Math.abs(Math.sin(sari.bob)) * 4 : 0;
  const x = sari.x;
  const feetY = FLOOR_Y - bob;
  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(sari.facing, 1);
  // Legs: two steps when walking, still when standing.
  const legSwing = sari.walking ? Math.sin(sari.bob) * 10 : 0;
  ctx.strokeStyle = '#2b2018';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(0, -52);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // Apron over a warm blouse.
  ctx.fillStyle = '#7a4a3a';
  ctx.beginPath();
  ctx.moveTo(-20, -96);
  ctx.lineTo(20, -96);
  ctx.lineTo(26, -40);
  ctx.lineTo(-26, -40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8d9b0';
  ctx.beginPath();
  ctx.moveTo(-16, -96);
  ctx.lineTo(16, -96);
  ctx.lineTo(20, -52);
  ctx.lineTo(-20, -52);
  ctx.closePath();
  ctx.fill();
  // Arms.
  ctx.strokeStyle = '#7a4a3a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-18, -90);
  ctx.lineTo(-26, -58);
  ctx.moveTo(18, -90);
  ctx.lineTo(26, -58);
  ctx.stroke();
  // Head and hair bun.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(2, -112, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(2, -116, 17, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-12, -128, 9, 0, Math.PI * 2);
  ctx.fill();
  // Eyes.
  ctx.fillStyle = '#1a120a';
  ctx.beginPath();
  ctx.arc(8, -112, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Soft shadow under her feet.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, FLOOR_Y + 4, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawRain(game, ctx) {
  if (game.dawnMix > 0.85) return;
  ctx.strokeStyle = PALETTE.rainStreak;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const drop of game.rain) {
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x - 4, drop.y + drop.len);
  }
  ctx.stroke();
}

function drawHud(game, ctx) {
  // Objective, top-left, small and out of the scene's way.
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(16, 12, 8, 0.7)';
  const w = ctx.measureText(game.objective).width + 24;
  roundRect(ctx, 12, 12, w, 28, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.hudText;
  ctx.fillText(game.objective, 24, 19);
  // Mute speaker, top-right, clickable: a drawn speaker, no emoji font needed.
  ctx.fillStyle = 'rgba(16, 12, 8, 0.7)';
  roundRect(ctx, 1232, 12, 36, 28, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.hudText;
  ctx.beginPath();
  ctx.moveTo(1242, 22);
  ctx.lineTo(1242, 32);
  ctx.lineTo(1247, 32);
  ctx.lineTo(1253, 37);
  ctx.lineTo(1253, 17);
  ctx.lineTo(1247, 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.hudText;
  ctx.lineWidth = 1.5;
  if (game.muted) {
    ctx.beginPath();
    ctx.moveTo(1257, 21);
    ctx.lineTo(1264, 33);
    ctx.moveTo(1264, 21);
    ctx.lineTo(1257, 33);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(1257, 27, 4, -0.9, 0.9);
    ctx.stroke();
  }
}

function drawDialogue(game, ctx) {
  if (!game.dialogue) return;
  const box = DIALOGUE_BOX;
  ctx.fillStyle = PALETTE.dialogueBg;
  roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueBorder;
  ctx.lineWidth = 2;
  roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(game.dialogue.speaker, box.x + 18, box.y + 10);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = '#f2ead2';
  const lines = wrapText(ctx, game.dialogue.text, box.w - 36);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, box.x + 18, box.y + 32 + i * 21);
  });
  // "click to continue" hint when more lines wait.
  if (game.dialogueQueue.length > 0) {
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#c9a227';
    ctx.textAlign = 'right';
    ctx.fillText('klik ▸', box.x + box.w - 12, box.y + box.h - 18);
  }
}

function drawInventory(game, ctx) {
  const strip = INVENTORY_STRIP;
  ctx.fillStyle = PALETTE.inventoryBg;
  ctx.fillRect(strip.x, strip.y, strip.w, strip.h);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(strip.x, strip.y, strip.w, 2);
  for (let i = 0; i < game.inventory.length; i++) {
    const item = game.inventory[i];
    const x0 = SLOT_X0 + i * (SLOT_WIDTH + SLOT_GAP);
    const y0 = strip.y + 4;
    const selected = game.selected === item.id;
    const hovered = game.hover && game.hover.kind === 'item' && game.hover.index === i;
    ctx.fillStyle = selected ? '#3a2c14' : hovered ? '#241c10' : '#1d150c';
    roundRect(ctx, x0, y0, SLOT_WIDTH, 40, 6);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd98a' : '#5a4a30';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    roundRect(ctx, x0, y0, SLOT_WIDTH, 40, 6);
    ctx.stroke();
    drawItemIcon(ctx, item.id, x0 + 22, y0 + 20);
    ctx.font = '14px sans-serif';
    ctx.fillStyle = selected ? '#ffd98a' : '#e8dcc0';
    ctx.textAlign = 'left';
    ctx.fillText(item.name, x0 + 44, y0 + 21);
  }
  // Hint when an item is selected.
  if (game.selected) {
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#c9a227';
    ctx.textAlign = 'right';
    ctx.fillText('Klik sesuatu untuk memakai barang ini', strip.w - 16, strip.y + 24);
  }
}

// A tiny painted icon for each inventory item.
function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'cup' || id === 'coffee' || id === 'sweetcoffee') {
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.moveTo(-9, -6);
    ctx.lineTo(9, -6);
    ctx.lineTo(7, 8);
    ctx.lineTo(-7, 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e8dcc0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(11, 0, 5, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    if (id !== 'cup') {
      ctx.strokeStyle = 'rgba(230, 230, 240, 0.7)';
      ctx.beginPath();
      ctx.moveTo(-3, -10);
      ctx.quadraticCurveTo(-6, -14, -3, -18);
      ctx.moveTo(3, -10);
      ctx.quadraticCurveTo(6, -14, 3, -18);
      ctx.stroke();
    }
    if (id === 'sweetcoffee') {
      ctx.fillStyle = '#c9a227';
      ctx.beginPath();
      ctx.arc(0, -2, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'sugar') {
    ctx.fillStyle = '#dfe8f2';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(8, 0);
    ctx.lineTo(0, 10);
    ctx.lineTo(-8, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b8c8dc';
    ctx.beginPath();
    ctx.moveTo(-12, 4);
    ctx.lineTo(-5, 10);
    ctx.lineTo(-12, 14);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'key') {
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-6, 0, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14, 0);
    ctx.moveTo(10, 0);
    ctx.lineTo(10, 6);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 6);
    ctx.stroke();
  } else if (id === 'letter') {
    ctx.fillStyle = '#efe6c8';
    ctx.fillRect(-12, -8, 24, 16);
    ctx.strokeStyle = '#8a6a4a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-12, -8);
    ctx.lineTo(0, 2);
    ctx.lineTo(12, -8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTitle(game, ctx) {
  ctx.fillStyle = 'rgba(8, 6, 12, 0.82)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('WARUNG 3AM', CANVAS_WIDTH / 2, 250);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Kopi pahit seperti dulu — untuk pelanggan yang sudah tiada.', CANVAS_WIDTH / 2, 320);
  ctx.fillStyle = '#c9a227';
  ctx.font = '18px sans-serif';
  ctx.fillText('Klik untuk mulai  ·  Klik ke mana saja untuk berjalan', CANVAS_WIDTH / 2, 400);
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '14px sans-serif';
  ctx.fillText('Point & click — dibuat dengan canvas, tanpa aset luar.', CANVAS_WIDTH / 2, 450);
}

function drawEnding(game, ctx) {
  ctx.fillStyle = 'rgba(20, 12, 4, 0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('Terima kasih, Sari.', CANVAS_WIDTH / 2, 280);
  ctx.fillStyle = '#f2ead2';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Pak Darno sudah pulang. Fajar naik di atas warung kecil ini.', CANVAS_WIDTH / 2, 340);
  ctx.fillStyle = '#ffd98a';
  ctx.font = '18px sans-serif';
  ctx.fillText('Klik untuk main lagi', CANVAS_WIDTH / 2, 410);
}
