// Gobble Run — bootstrap and game loop.
// One job: own the canvas, the screen state machine and the frame loop,
// and translate input into the control object the world steps with.
import { VIEW } from './config.js';
import { createWorld, resetWorld, stepWorld, SCREEN_TITLE, SCREEN_PLAY, SCREEN_ESCAPED, SCREEN_CAUGHT, EVENT_HIT, EVENT_CORN, EVENT_FEATHER, EVENT_PIE, EVENT_HIDE, EVENT_STAGE, EVENT_ESCAPED, EVENT_CAUGHT, EVENT_ALARM, EVENT_JUMP } from './world.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';
import { playGobble, playCluck, playThud, playAlarm, playSparkle, playFanfare, playClick, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 7);

let world;
let paused = false;
let prevJumpHeld = false;
let lastTime = 0;

function playEvents(events) {
  if (events & EVENT_JUMP) playGobble();
  if (events & EVENT_CORN) playCluck();
  if (events & EVENT_HIT) playThud();
  if (events & EVENT_FEATHER) playSparkle();
  if (events & EVENT_PIE) playSparkle();
  if (events & EVENT_HIDE) playClick();
  if (events & EVENT_STAGE) playFanfare();
  if (events & EVENT_ALARM) playAlarm();
  if (events & EVENT_ESCAPED) playFanfare();
  if (events & EVENT_CAUGHT) playThud();
}

function startRun() {
  resetWorld(world, seed);
  playClick();
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(1 / 30, (now - lastTime) / 1000 || 1 / 60);
  lastTime = now;

  const input = window.__input;
  if (input.consumeMute()) setMuted(!isMuted());

  if (world.screen === SCREEN_TITLE) {
    world.time += dt;
    if (input.consumeConfirm()) startRun();
    input.endFrame();
    render(ctx, world, false);
    return;
  }

  if (world.screen === SCREEN_ESCAPED || world.screen === SCREEN_CAUGHT) {
    world.time += dt;
    if (input.consumeConfirm()) {
      world.best = Math.max(world.best, world.score);
      startRun();
    }
    input.endFrame();
    render(ctx, world, false);
    return;
  }

  if (input.consumePause()) paused = !paused;
  if (!paused) {
    const click = input.consumeClick();
    const jumpHeld = input.jumpHeld || click !== null;
    const jumpEdge = jumpHeld && !prevJumpHeld;
    prevJumpHeld = jumpHeld;
    const control = {
      jumpEdge,
      slideHeld: input.slideHeld,
      sprintHeld: input.sprintHeld,
      easeHeld: input.easeHeld,
    };
    const events = stepWorld(world, dt, control);
    playEvents(events);
  }
  input.endFrame();
  render(ctx, world, paused);
}

function boot() {
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  window.__input = createInput(canvas);
  if (shotName) {
    const staged = stageShot(shotName, seed);
    world = staged.world;
    render(ctx, world, false);
    window.__shotReady = true;
    return;
  }
  world = createWorld(seed);
  world.screen = SCREEN_TITLE;
  requestAnimationFrame(frame);
}

boot();
