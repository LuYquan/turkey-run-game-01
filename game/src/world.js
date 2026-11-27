// The run itself: spawning, movement, collisions, score, win and lose.
// Rendering lives in render.js; input mapping lives in main.js.
import { VIEW_W, LANES, PLAYER_X, BASE_SPEED, MAX_SPEED } from './config.js';
import { GOAL_M, PX_PER_M, START_LIVES, CORN_POINTS, GOLD_POINTS } from './config.js';
import { GRAVITY, JUMP_V, DASH_TIME, DASH_COOLDOWN, HURT_TIME } from './config.js';
import { SPAWN_GAP_MIN, SPAWN_GAP_MAX, FARMER_START, FARMER_STEP, FARMER_CATCH } from './config.js';
import { range } from './random.js';
// A fresh run. The rng is seeded, so the same seed replays the same farm.
export function createWorld(rng) {
  const w = {
    distance: 0, meters: 0, score: 0, corn: 0, gold: 0,
    lives: START_LIVES, shield: false, farmerGap: FARMER_START,
    lane: 1, laneY: LANES[1], jumpH: 0, jumpV: 0, grounded: true,
    dashT: 0, dashCd: 0, hurtT: 0, slowT: 0, runPhase: 0,
    obstacles: [], pickups: [], knives: [], particles: [],
    nextSpawnAt: 900, events: [], over: null, overT: 0,
  };
  return w;
}
// Start a run over with the same seed's farm (a new rng keeps it fresh).
export function resetWorld(w, rng) {
  const fresh = createWorld(rng);
  for (const k of Object.keys(fresh)) w[k] = fresh[k];
}
export function worldSpeed(w) {
  const p = Math.min(1, w.meters / 1500);
  let s = BASE_SPEED + (MAX_SPEED - BASE_SPEED) * p;
  if (w.dashT > 0) s *= 1.6;
  if (w.slowT > 0) s *= 0.55;
  return s;
}
// The turkey's hit box: a little forgiving, so near misses feel fair.
export function turkeyBox(w) {
  const feet = w.laneY - w.jumpH;
  return { x0: PLAYER_X - 34, x1: PLAYER_X + 34, y0: feet - 66, y1: feet + 4 };
}
// A burst of feathers or crumbs when something is collected or hit.
export function burst(w, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    w.particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 240 - 40,
      life: 0.7, max: 0.7, color, size: 3 + Math.random() * 5,
    });
  }
}
// Spawn one group of things at screen x. Every group leaves a way through:
// at most two lanes blocked, and hay and fences can always be jumped.
function spawnGroup(w, rng, x) {
  const p = Math.min(1, w.meters / 1500); // difficulty 0..1
  const roll = rng();
  const lanes = [0, 1, 2].sort(() => rng() - 0.5);
  if (roll < 0.16) {
    // A line of corn in one lane, nothing to dodge.
    for (let i = 0; i < 4; i++) w.pickups.push({ kind: 'corn', x: x + i * 46, lane: lanes[0], bob: rng() * 6 });
  } else if (roll < 0.30) {
    // Hay bales in one or two lanes; jump them or slip past.
    const n = p > 0.4 && rng() < 0.5 ? 2 : 1;
    for (let i = 0; i < n; i++) w.obstacles.push({ kind: 'hay', x: x + i * 30, lane: lanes[i], w: 74, h: 52 });
    w.pickups.push({ kind: 'corn', x: x + 90, lane: lanes[n], bob: 0 });
  } else if (roll < 0.42) {
    // A fence in one lane, corn waiting in the next.
    w.obstacles.push({ kind: 'fence', x, lane: lanes[0], w: 60, h: 64 });
    for (let i = 0; i < 3; i++) w.pickups.push({ kind: 'corn', x: x + 70 + i * 46, lane: lanes[1], bob: 0 });
  } else if (roll < 0.52) {
    // The oven: tall, you must change lane. Never block two lanes with it.
    w.obstacles.push({ kind: 'oven', x, lane: lanes[0], w: 86, h: 118 });
    w.pickups.push({ kind: 'corn', x: x + 110, lane: lanes[1], bob: 0 });
  } else if (roll < 0.62) {
    // The farmer walks a lane toward the turkey. Dodge him.
    w.obstacles.push({ kind: 'farmer', x, lane: lanes[0], w: 64, h: 96 });
    if (p > 0.5) w.obstacles.push({ kind: 'hay', x: x + 140, lane: lanes[1], w: 74, h: 52 });
  } else if (roll < 0.72) {
    // A mud puddle: running through it slows you down, jumping clears it.
    const n = p > 0.3 && rng() < 0.5 ? 2 : 1;
    for (let i = 0; i < n; i++) w.obstacles.push({ kind: 'puddle', x: x + i * 40, lane: lanes[i], w: 96, h: 22 });
  } else if (roll < 0.82) {
    // A carving knife drops from above: the shadow warns you first.
    w.knives.push({ x, lane: lanes[0], y: -40, vy: 0, state: 'telegraph', t: 0.75 });
    w.pickups.push({ kind: 'corn', x: x + 120, lane: lanes[1], bob: 0 });
  } else if (roll < 0.90) {
    // Golden corn: worth four ordinary cobs, guarded by a hay bale.
    w.pickups.push({ kind: 'gold', x: x + 60, lane: lanes[0], bob: 0 });
    w.obstacles.push({ kind: 'hay', x, lane: lanes[1], w: 74, h: 52 });
  } else if (roll < 0.95) {
    // A feather: one free hit. Rare, and worth grabbing.
    w.pickups.push({ kind: 'feather', x: x + 40, lane: lanes[0], bob: 0 });
  } else {
    // A heart: an extra life, at most four in total.
    w.pickups.push({ kind: 'heart', x: x + 40, lane: lanes[0], bob: 0 });
  }
}
// A stumble: the farmer closes in, a heart is lost, or the shield takes it.
function stumble(w, x, y) {
  if (w.hurtT > 0 || w.dashT > 0) return;
  w.hurtT = HURT_TIME;
  w.events.push('hit');
  burst(w, x, y, '#8a5a2b', 14);
  burst(w, x, y, '#fff', 6);
  if (w.shield) {
    w.shield = false;
    w.events.push('shield');
    return;
  }
  w.lives -= 1;
  w.farmerGap -= FARMER_STEP;
  if (w.lives <= 0 || w.farmerGap <= FARMER_CATCH) {
    w.over = 'caught';
    w.events.push('lose');
  }
}
// One frame of the run. act: {up, down, jump, dash} from the input mapping.
export function updateWorld(w, act, dt, rng) {
  if (w.over) { w.overT += dt; return; }
  const speed = worldSpeed(w);
  w.distance += speed * dt;
  w.meters = w.distance / PX_PER_M;
  w.score += (speed * dt) / PX_PER_M;
  // Lane changes and jumping.
  if (act.up) w.lane = Math.max(0, w.lane - 1);
  if (act.down) w.lane = Math.min(2, w.lane + 1);
  const targetY = LANES[w.lane];
  w.laneY += (targetY - w.laneY) * Math.min(1, dt * 14);
  if (act.jump && w.grounded) {
    w.jumpV = JUMP_V;
    w.grounded = false;
    w.events.push('jump');
  }
  if (!w.grounded) {
    w.jumpH += w.jumpV * dt;
    w.jumpV -= GRAVITY * dt;
    if (w.jumpH <= 0) { w.jumpH = 0; w.jumpV = 0; w.grounded = true; }
  }
  // Dashing: a burst of speed that also shrugs off one hit.
  if (act.dash && w.dashCd <= 0 && w.dashT <= 0) {
    w.dashT = DASH_TIME;
    w.dashCd = DASH_COOLDOWN;
    w.events.push('dash');
  }
  w.dashT = Math.max(0, w.dashT - dt);
  w.dashCd = Math.max(0, w.dashCd - dt);
  w.hurtT = Math.max(0, w.hurtT - dt);
  w.slowT = Math.max(0, w.slowT - dt);
  w.runPhase += dt * (w.grounded ? speed / 34 : 4);
  // The farmer gives ground back slowly when the turkey runs clean.
  if (w.hurtT <= 0) w.farmerGap = Math.min(FARMER_START, w.farmerGap + dt * 1.6);
  // Spawn the next group just off the right edge.
  if (w.distance >= w.nextSpawnAt) {
    spawnGroup(w, rng, VIEW_W + 90);
    const gap = range(rng, SPAWN_GAP_MIN, SPAWN_GAP_MAX) * (1 - 0.22 * Math.min(1, w.meters / 1500));
    w.nextSpawnAt = w.distance + gap;
  }
  // Move everything left with the world; the farmer also walks at the turkey.
  for (const o of w.obstacles) {
    o.x -= speed * dt;
    if (o.kind === 'farmer') o.x -= 42 * dt;
  }
  for (const p of w.pickups) p.x -= speed * dt;
  for (const k of w.knives) {
    k.x -= speed * dt;
    if (k.state === 'telegraph') {
      k.t -= dt;
      if (k.t <= 0) { k.state = 'falling'; k.vy = 60; }
    } else if (k.state === 'falling') {
      k.vy += 4200 * dt;
      k.y += k.vy * dt;
      if (k.y >= LANES[k.lane] - 96) { k.y = LANES[k.lane] - 96; k.state = 'stuck'; }
    }
  }
  // Collisions with obstacles in the turkey's lane.
  const tb = turkeyBox(w);
  for (const o of w.obstacles) {
    if (o.x < -140 || o.hit) continue;
    const feet = LANES[o.lane];
    const ox0 = o.x - o.w / 2, ox1 = o.x + o.w / 2;
    if (tb.x1 < ox0 + 8 || tb.x0 > ox1 - 8) continue;
    if (Math.abs(w.laneY - feet) > 34) continue; // a lane apart: no touch
    if (o.kind === 'puddle') {
      // Mud only slows: it never costs a heart.
      if (w.grounded) { w.slowT = 0.9; o.hit = true; w.events.push('splash'); }
      continue;
    }
    // Hay and fences are cleared by jumping over their tops.
    if ((o.kind === 'hay' || o.kind === 'fence') && w.jumpH > o.h - 12) continue;
    o.hit = true;
    stumble(w, PLAYER_X, tb.y0 + 20);
    if (w.over) return;
  }
  // Falling knives: only dangerous while falling or freshly stuck.
  for (const k of w.knives) {
    if (k.state === 'telegraph' || k.x < -80) continue;
    if (Math.abs(k.x - PLAYER_X) > 42) continue;
    if (Math.abs(w.laneY - LANES[k.lane]) > 34) continue;
    if (tb.y0 > k.y + 96) continue; // the turkey jumped clear of the blade
    k.state = 'done';
    stumble(w, PLAYER_X, tb.y0 + 20);
    if (w.over) return;
  }
  // Pickups: corn, gold corn, feathers and hearts.
  for (const p of w.pickups) {
    if (p.x < -60 || p.taken) continue;
    if (Math.abs(p.x - PLAYER_X) > 46) continue;
    if (Math.abs(w.laneY - w.jumpH - LANES[p.lane]) > 52) continue;
    p.taken = true;
    const py = LANES[p.lane] - 40;
    if (p.kind === 'corn') { w.score += CORN_POINTS; w.corn += 1; w.events.push('pickup'); burst(w, p.x, py, '#ffd94a', 8); }
    if (p.kind === 'gold') { w.score += GOLD_POINTS; w.gold += 1; w.events.push('gold'); burst(w, p.x, py, '#ffd94a', 14); }
    if (p.kind === 'feather') { w.shield = true; w.events.push('feather'); burst(w, p.x, py, '#fff', 12); }
    if (p.kind === 'heart') { w.lives = Math.min(4, w.lives + 1); w.events.push('heart'); burst(w, p.x, py, '#ff5b7a', 12); }
  }
  // Sweep away what scrolled off the left edge.
  w.obstacles = w.obstacles.filter((o) => o.x > -160);
  w.pickups = w.pickups.filter((p) => p.x > -80 && !p.taken);
  w.knives = w.knives.filter((k) => k.x > -100 && k.state !== 'done');
  for (const pt of w.particles) {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 900 * dt;
    pt.life -= dt;
  }
  w.particles = w.particles.filter((pt) => pt.life > 0);
  // The forest gate: 1500 metres and the turkey is free.
  if (w.meters >= GOAL_M) {
    w.over = 'escaped';
    w.score += 500;
    w.events.push('win');
  }
}

