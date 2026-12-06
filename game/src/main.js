// Warung 3AM — boot, the fixed-step loop, and the screens (title, play,
// ending). In shot mode (?shot=cover|brew|remember|dawn) the game stages
// one scene from shots.js, paints it twice, and raises window.__shotReady
// so a headless browser can take the screenshot.
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { createGame } from './state.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { updateWalk } from './walk.js';
import { stageShot } from './shots.js';
import { makeRng, randInt } from './random.js';
import { darnoFarewellLines, sayLines } from './dialogue.js';
import { dawnChord, fadeRain, footstep, gong, setRadio } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 7) || 7;

let game = createGame();
let farewellSaid = false;
let lastRadioOn = false;
let lastDrawerOpen = false;
let lastStage = 0;
let lastDialogue = null;
let lastObjective = '';
let framesPainted = 0;
let lastStepSound = 0;

// Rain drops, seeded so the same seed always paints the same sky.
function seedRain() {
  const rng = makeRng(seed);
  game.rain = [];
  for (let i = 0; i < 90; i++) {
    game.rain.push({
      x: randInt(rng, -20, 430),
      y: randInt(rng, 0, CANVAS_HEIGHT),
      len: randInt(rng, 10, 22),
      speed: randInt(rng, 420, 640),
    });
  }
}

function startGame() {
  game.screen = 'play';
  game.started = true;
  sayLines(game, [
    { speaker: 'Darno', text: 'Malam, Nak Sari. Saya pesan yang biasa… yang biasa itu apa, ya?' },
    { speaker: 'Sari', text: 'Yang biasa, Pak. Kopi pahit, seperti dulu. Duduk dulu, saya buatkan.' },
  ]);
  announce();
}

function restartGame() {
  const muted = game.muted;
  // Keep the same object identity: input.js holds a reference to it.
  Object.assign(game, createGame());
  game.muted = muted;
  farewellSaid = false;
  lastRadioOn = false;
  lastDrawerOpen = false;
  lastStage = 0;
  lastDialogue = null;
  seedRain();
  startGame();
}

// The status line screen readers announce: objective + current line.
function announce() {
  if (!statusLine) return;
  const parts = [game.objective];
  if (game.dialogue) parts.push(`${game.dialogue.speaker}: ${game.dialogue.text}`);
  statusLine.textContent = parts.join(' ');
}

attachInput(game, canvas, {
  start: startGame,
  restart: restartGame,
});

seedRain();
if (shotName) {
  stageShot(shotName, game);
} else {
  game.screen = 'title';
}

// A tiny handle for play-testing from a headless browser: the live game.
window.__warung = { game };

let lastTime = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  game.time += dt;

  // Dawn fades in once the farewell begins.
  if (game.stage === 4 && game.dawnMix < 1) {
    game.dawnMix = Math.min(1, game.dawnMix + dt * 0.25);
  }

  // Rain falls, wrapping back to the top of the street.
  if (game.dawnMix < 0.85) {
    for (const drop of game.rain) {
      drop.y += drop.speed * dt;
      if (drop.y > CANVAS_HEIGHT + 30) {
        drop.y = -30;
        drop.x = Math.random() * 450 - 20;
      }
    }
  }

  // Sari walks; a soft tick every few steps.
  if (updateWalk(game, dt) && game.time - lastStepSound > 0.35) {
    lastStepSound = game.time;
    footstep();
  }

  // Flag transitions the world module cannot hear: radio, drawer, stage.
  if (game.flags.radioOn !== lastRadioOn) {
    lastRadioOn = game.flags.radioOn;
    setRadio(game.flags.radioOn);
  }
  if (game.flags.drawerOpen && !lastDrawerOpen) {
    lastDrawerOpen = true;
    gong();
  }
  if (game.stage === 4 && lastStage !== 4) {
    lastStage = 4;
    fadeRain();
    dawnChord();
  }
  if (game.stage !== 4) lastStage = game.stage;

  // After the farewell lines finish, the ending screen rises.
  if (
    game.stage === 4 &&
    farewellSaid &&
    !game.dialogue &&
    game.dawnMix >= 0.95 &&
    !game.flags.endingShown
  ) {
    game.flags.endingShown = true;
    game.screen = 'ending';
  }
  // The farewell itself starts once the letter lines are done.
  if (game.stage === 4 && !farewellSaid && !game.dialogue && !game.flags.endingShown) {
    farewellSaid = true;
    sayLines(game, darnoFarewellLines());
  }

  draw(game, ctx);
  framesPainted += 1;

  // Announce only when something changed.
  if (game.dialogue !== lastDialogue || game.objective !== lastObjective) {
    lastDialogue = game.dialogue;
    lastObjective = game.objective;
    announce();
  }

  if (shotName && framesPainted >= 2) {
    window.__shotReady = true;
    return; // Staged shot: hold the frame, do not loop.
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
