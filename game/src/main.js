// The game loop and state machine: title -> playing -> paused / end.
// Input mapping lives here; the world, the drawing and the sounds live apart.
import { VIEW_W, VIEW_H } from './config.js';
import { makeRng } from './random.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { createWorld, resetWorld, updateWorld } from './world.js';
import { render } from './render.js';
import { shotParams, applyShot } from './shots.js';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const input = new Input(canvas);
const sounds = new SoundBank();
const params = shotParams();
const seed = params.shot ? params.seed : (Date.now() % 2147483647);
const rng = makeRng(seed);
const world = createWorld(rng);
const game = {
  state: 'title', world, input, sounds,
  time: 0, best: 0, muted: false, frozen: false,
};
try { game.best = Number(window.localStorage.getItem('turkey-run-best') || 0) || 0; } catch (e) { game.best = 0; }
// The playtest harness reads this to drive and inspect the game.
window.__turkeyGame = game;
// A run starts: fresh world, the turkey gobbles, the farmer gives chase.
function startRun() {
  resetWorld(world, makeRng(Date.now() % 2147483647));
  game.state = 'playing';
  sounds.ensure();
  sounds.gobble();
}
// Play one sound per world event, then clear the queue.
function drainEvents() {
  for (const ev of world.events) {
    if (ev === 'pickup') sounds.pickup();
    else if (ev === 'gold') sounds.gold();
    else if (ev === 'feather' || ev === 'heart') sounds.heart();
    else if (ev === 'jump') sounds.jump();
    else if (ev === 'dash') sounds.dash();
    else if (ev === 'hit') sounds.hit();
    else if (ev === 'splash') sounds.click();
    else if (ev === 'win') sounds.win();
    else if (ev === 'lose') sounds.lose();
  }
  world.events.length = 0;
}
// Remember a new best score across visits.
function saveBest() {
  if (Math.floor(world.score) <= game.best) return;
  game.best = Math.floor(world.score);
  try { window.localStorage.setItem('turkey-run-best', String(game.best)); } catch (e) { /* private mode */ }
}
// Mouse: a click jumps; holding and dragging steers between lanes.
function mouseActions() {
  const act = { up: false, down: false, jump: false, dash: false };
  if (input.pointerDown && Math.abs(input.pointerY - world.laneY) > 70) {
    if (input.pointerY < world.laneY) act.up = true;
    else act.down = true;
  }
  if (input.clicked && !input.clickedButton) act.jump = true;
  return act;
}
// One frame of the state machine.
function tick(dt) {
  if (game.state === 'title') {
    if (input.anyOf(['Enter', 'Space']) || input.clickedButton === 'start') startRun();
  } else if (game.state === 'playing') {
    const mouse = mouseActions();
    const act = {
      up: input.anyOf(['ArrowUp', 'KeyW']) || mouse.up,
      down: input.anyOf(['ArrowDown', 'KeyS']) || mouse.down,
      jump: input.wasPressed('Space') || mouse.jump,
      dash: input.anyOf(['ShiftLeft', 'ShiftRight', 'KeyX']),
    };
    updateWorld(world, act, dt, rng);
    drainEvents();
    if (input.anyOf(['KeyP', 'Escape']) || input.clickedButton === 'pause') game.state = 'paused';
    if (world.over) { game.state = 'end'; saveBest(); }
  } else if (game.state === 'paused') {
    if (input.anyOf(['KeyP', 'Escape', 'Enter']) || input.clickedButton === 'resume') game.state = 'playing';
  } else if (game.state === 'end') {
    if (input.anyOf(['KeyR', 'Enter', 'Space']) || input.clickedButton === 'again') startRun();
  }
  if (input.clickedButton === 'mute' || input.wasPressed('KeyM')) {
    game.muted = sounds.toggleMute();
    sounds.ensure();
  }
}
// The animation loop. A frozen shot mode renders one fixed frame.
let last = 0;
function frame(t) {
  const dt = Math.min(0.05, Math.max(0, (t - last) / 1000 || 0.016));
  last = t;
  if (!game.frozen) {
    game.time += dt;
    tick(dt);
  }
  render(ctx, game);
  input.endFrame();
  window.requestAnimationFrame(frame);
}
applyShot(game, params.shot, rng);
window.requestAnimationFrame(frame);

