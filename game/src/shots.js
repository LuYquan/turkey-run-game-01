// Screenshot modes for the entry's images: ?shot=start|play|escape|caught&seed=N
// Each one stages a fixed, deterministic frame of the game — no play needed.
import { GOAL_M } from './config.js';
export function shotParams() {
  const q = new URLSearchParams(window.location.search);
  const shot = q.get('shot');
  const seed = Number(q.get('seed') || '1') || 1;
  return { shot: ['start', 'play', 'escape', 'caught'].includes(shot) ? shot : null, seed };
}
// Stage a mid-run frame: 650 m in, obstacles and corn on screen, HUD alive.
function stagePlay(g, rng) {
  const w = g.world;
  w.meters = 650;
  w.distance = 650 * 14;
  w.score = 1875;
  w.corn = 23;
  w.gold = 1;
  w.runPhase = 2.3;
  w.obstacles.push({ kind: 'hay', x: 560, lane: 1, w: 74, h: 52 });
  w.obstacles.push({ kind: 'fence', x: 760, lane: 0, w: 60, h: 64 });
  w.obstacles.push({ kind: 'oven', x: 980, lane: 2, w: 86, h: 118 });
  w.obstacles.push({ kind: 'farmer', x: 1150, lane: 0, w: 64, h: 96 });
  w.pickups.push({ kind: 'corn', x: 470, lane: 0, bob: 0 });
  w.pickups.push({ kind: 'corn', x: 516, lane: 0, bob: 1 });
  w.pickups.push({ kind: 'corn', x: 562, lane: 0, bob: 2 });
  w.pickups.push({ kind: 'gold', x: 860, lane: 1, bob: 0 });
  w.pickups.push({ kind: 'feather', x: 1060, lane: 1, bob: 0 });
  w.knives.push({ x: 700, lane: 2, y: -40, vy: 0, state: 'telegraph', t: 0.5 });
  w.farmerGap = 96;
}
// Stage an end screen with plausible run numbers behind it.
function stageEnd(g, won) {
  const w = g.world;
  if (won) {
    w.meters = GOAL_M;
    w.distance = GOAL_M * 14;
    w.score = 3240;
    w.corn = 38;
    w.gold = 3;
    w.lives = 2;
    w.over = 'escaped';
  } else {
    w.meters = 612;
    w.distance = 612 * 14;
    w.score = 1180;
    w.corn = 17;
    w.gold = 0;
    w.lives = 0;
    w.farmerGap = 14;
    w.over = 'caught';
  }
  g.state = 'end';
}
// Apply a shot mode to the game. Returns true when a shot was staged:
// the game then renders that one frozen frame and never updates.
export function applyShot(g, shot, rng) {
  if (!shot) return false;
  g.frozen = true;
  g.time = 4.2;
  if (shot === 'start') {
    g.state = 'title';
    g.best = 1240;
    return true;
  }
  if (shot === 'play') {
    g.state = 'playing';
    stagePlay(g, rng);
    return true;
  }
  if (shot === 'escape') { stageEnd(g, true); return true; }
  if (shot === 'caught') { stageEnd(g, false); return true; }
  return false;
}

