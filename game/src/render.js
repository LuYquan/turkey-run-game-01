// Everything the player sees: the farm, the turkey, the HUD and the screens.
// All art is drawn with canvas paths — original, no images, no external files.
import { VIEW_W, VIEW_H, GROUND_Y, LANES, PLAYER_X, GOAL_M } from './config.js';
import { SKY_TOP, SKY_LOW, GRASS, DIRT, DIRT_DARK, BARN_RED } from './config.js';
import { FEATHER_BROWN, FEATHER_DARK, FEATHER_TAN } from './config.js';
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
function ellipse(ctx, x, y, rx, ry, rot) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
  ctx.fill();
}
// The farm scrolling past: sky, sun, clouds, barn, fence, trees, track.
export function drawBackground(ctx, w, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, SKY_TOP);
  grad.addColorStop(1, SKY_LOW);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 2);
  // Morning sun with soft rays.
  ctx.fillStyle = '#ffd94a';
  circle(ctx, 1120, 96, 46);
  ctx.fillStyle = 'rgba(255, 217, 74, 0.25)';
  circle(ctx, 1120, 96, 66);
  // Clouds drift slower than the ground (parallax 0.08).
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  for (let i = 0; i < 5; i++) {
    const cx = (((i * 340 - w.distance * 0.08) % 1500) + 1500) % 1500 - 110;
    const cy = 70 + (i % 3) * 52;
    ellipse(ctx, cx, cy, 52, 20, 0);
    ellipse(ctx, cx + 38, cy + 6, 38, 16, 0);
    ellipse(ctx, cx - 40, cy + 8, 32, 14, 0);
  }
  // Rolling green hills behind the track.
  ctx.fillStyle = '#8fc25a';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 120);
  for (let x = 0; x <= VIEW_W; x += 40) ctx.lineTo(x, GROUND_Y - 120 - Math.sin((x + w.distance * 0.2) * 0.006) * 26);
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  drawBarn(ctx, w);
  drawTrees(ctx, w);
  drawFence(ctx, w);
  // Grass, then the dirt track with three lanes.
  ctx.fillStyle = GRASS;
  ctx.fillRect(0, GROUND_Y - 14, VIEW_W, 34);
  ctx.fillStyle = DIRT;
  ctx.fillRect(0, GROUND_Y + 20, VIEW_W, VIEW_H - GROUND_Y - 20);
  ctx.fillStyle = DIRT_DARK;
  for (let i = 0; i < 3; i++) {
    const ly = LANES[i] + 26;
    for (let x = -((w.distance * 1.0) % 90); x < VIEW_W; x += 90) {
      ctx.fillRect(x, ly, 46, 4);
    }
  }
  drawGate(ctx, w);
}
// The red barn the turkey is running away from (parallax 0.25).
function drawBarn(ctx, w) {
  const bx = 980 - (w.distance * 0.25 % 1900);
  if (bx < -260 || bx > VIEW_W + 40) return;
  const by = GROUND_Y - 150;
  ctx.fillStyle = BARN_RED;
  ctx.fillRect(bx, by, 190, 150);
  ctx.fillStyle = '#8e2f22';
  ctx.beginPath();
  ctx.moveTo(bx - 14, by);
  ctx.lineTo(bx + 95, by - 66);
  ctx.lineTo(bx + 204, by);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(bx + 70, by + 78, 50, 72);
  ctx.fillStyle = '#5f3c17';
  ctx.fillRect(bx + 70, by + 78, 50, 8);
  ctx.fillStyle = '#fff';
  ctx.fillRect(bx + 24, by + 26, 34, 30);
  ctx.fillRect(bx + 132, by + 26, 34, 30);
}
// Pines and round trees (parallax 0.6); they crowd in near the forest.
function drawTrees(ctx, w) {
  const forest = Math.max(0, Math.min(1, (w.meters - 1100) / 400));
  for (let i = 0; i < 9; i++) {
    const tx = (((i * 211 - w.distance * 0.6) % 1500) + 1500) % 1500 - 90;
    const ty = GROUND_Y - 8;
    const s = 0.8 + (i % 3) * 0.22 + forest * 0.35;
    ctx.fillStyle = '#6b4a26';
    ctx.fillRect(tx - 5 * s, ty - 34 * s, 10 * s, 34 * s);
    ctx.fillStyle = forest > 0.4 ? '#1f6b2e' : '#2e7d32';
    ctx.beginPath();
    ctx.moveTo(tx, ty - 118 * s);
    ctx.lineTo(tx - 34 * s, ty - 30 * s);
    ctx.lineTo(tx + 34 * s, ty - 30 * s);
    ctx.closePath();
    ctx.fill();
  }
}
// A white pasture fence along the top of the track (parallax 0.85).
function drawFence(ctx, w) {
  ctx.fillStyle = '#f2ead8';
  const off = (w.distance * 0.85) % 120;
  for (let x = -off; x < VIEW_W + 120; x += 120) {
    ctx.fillRect(x, GROUND_Y - 52, 10, 52);
    ctx.fillRect(x + 60, GROUND_Y - 52, 10, 52);
  }
  ctx.fillRect(0, GROUND_Y - 50, VIEW_W, 7);
  ctx.fillRect(0, GROUND_Y - 30, VIEW_W, 7);
}
// The wooden forest gate: it slides in during the last 100 metres.
function drawGate(ctx, w) {
  const left = (GOAL_M - w.meters) * 14;
  const gx = PLAYER_X + left;
  if (left < -120 || left > VIEW_W + 200 || w.meters < GOAL_M - 130) return;
  ctx.fillStyle = '#6b4a26';
  ctx.fillRect(gx - 8, 330, 16, 290);
  ctx.fillRect(gx + 132, 330, 16, 290);
  ctx.fillRect(gx - 8, 330, 156, 20);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FOREST', gx + 70, 322);
}
// The turkey: fanned tail, plump body, head, beak, wattle and running legs.
export function drawTurkey(ctx, w, big) {
  const s = big || 1;
  const feet = w.laneY - w.jumpH;
  const cx = big ? 0 : PLAYER_X;
  const cy = big ? 0 : feet;
  const blink = w.hurtT > 0 && Math.floor(w.hurtT * 12) % 2 === 0;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (blink) ctx.globalAlpha = 0.35;
  if (w.dashT > 0) {
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = FEATHER_TAN;
    ellipse(ctx, -46, -30, 40, 26, 0);
    ctx.globalAlpha = blink ? 0.35 : 1;
  }
  // Tail fan: five feathers behind the body.
  for (let i = -2; i <= 2; i++) {
    ctx.fillStyle = i % 2 === 0 ? FEATHER_DARK : FEATHER_BROWN;
    ctx.save();
    ctx.translate(-34, -34);
    ctx.rotate(i * 0.34 - 0.5);
    ellipse(ctx, -16, 0, 26, 9, 0);
    ctx.restore();
  }
  // Legs: two orange legs scissoring with the run phase.
  const step = Math.sin(w.runPhase * 2) * (w.grounded ? 13 : 4);
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -14); ctx.lineTo(-8 + step, 0);
  ctx.moveTo(10, -14); ctx.lineTo(10 - step, 0);
  ctx.stroke();
  // Body, wing, head, beak and wattle.
  ctx.fillStyle = FEATHER_BROWN;
  ellipse(ctx, 0, -34, 40, 28, -0.12);
  ctx.fillStyle = FEATHER_TAN;
  ellipse(ctx, -6, -32, 24, 15, -0.3);
  ctx.fillStyle = FEATHER_BROWN;
  circle(ctx, 32, -64, 17);
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(46, -66); ctx.lineTo(62, -61); ctx.lineTo(46, -57);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d23b2e';
  ellipse(ctx, 44, -54, 5, 9, 0.3);
  ctx.fillStyle = '#fff';
  circle(ctx, 36, -68, 5);
  ctx.fillStyle = '#222';
  circle(ctx, 37, -68, 2.5);
  // A golden shield ring when the feather power-up is active.
  if (w.shield) {
    ctx.strokeStyle = 'rgba(255, 217, 74, 0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -36, 56, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
// One obstacle: hay, fence, oven, farmer or puddle, drawn in its lane.
export function drawObstacle(ctx, o) {
  const feet = LANES[o.lane];
  const x = o.x;
  if (o.kind === 'hay') {
    ctx.fillStyle = '#e0a92e';
    ellipse(ctx, x, feet - 26, 40, 26, 0);
    ctx.strokeStyle = '#b9821a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, feet - 26, 24, 0.3, Math.PI * 1.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, feet - 26, 13, 0.6, Math.PI * 1.7);
    ctx.stroke();
  } else if (o.kind === 'fence') {
    ctx.fillStyle = '#8a6a42';
    ctx.fillRect(x - 30, feet - 64, 12, 64);
    ctx.fillRect(x + 18, feet - 64, 12, 64);
    ctx.fillRect(x - 34, feet - 58, 68, 10);
    ctx.fillRect(x - 34, feet - 34, 68, 10);
  } else if (o.kind === 'oven') {
    ctx.fillStyle = '#3d3d3d';
    rr(ctx, x - 43, feet - 118, 86, 118, 8);
    ctx.fill();
    ctx.fillStyle = '#222';
    rr(ctx, x - 30, feet - 92, 60, 66, 6);
    ctx.fill();
    ctx.fillStyle = '#ff7a1a';
    ctx.beginPath();
    ctx.moveTo(x - 18, feet - 30);
    ctx.lineTo(x, feet - 62);
    ctx.lineTo(x + 18, feet - 30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#666';
    ctx.fillRect(x + 22, feet - 140, 14, 26);
    ctx.fillStyle = 'rgba(200, 200, 200, 0.5)';
    ellipse(ctx, x + 29, feet - 152, 10, 6, 0);
  } else if (o.kind === 'farmer') {
    drawFarmer(ctx, x, feet, 1);
  } else if (o.kind === 'puddle') {
    ctx.fillStyle = '#6b4a26';
    ellipse(ctx, x, feet - 4, 50, 12, 0);
    ctx.fillStyle = '#8a6a42';
    ellipse(ctx, x, feet - 6, 38, 8, 0);
  }
}
// The farmer: straw hat, red shirt, blue overalls, angry eyebrows.
export function drawFarmer(ctx, x, feet, s) {
  ctx.save();
  ctx.translate(x, feet);
  ctx.scale(s, s);
  ctx.fillStyle = '#2e5aa8';
  ctx.fillRect(-16, -52, 32, 52);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-20, -84, 40, 34);
  ctx.fillStyle = '#f2c89b';
  circle(ctx, 0, -96, 15);
  ctx.fillStyle = '#e8c33a';
  ellipse(ctx, 0, -106, 26, 8, 0);
  ctx.fillRect(-8, -122, 16, 12);
  ctx.fillStyle = '#222';
  ctx.fillRect(-11, -102, 8, 3);
  ctx.fillRect(3, -102, 8, 3);
  ctx.strokeStyle = '#2e5aa8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-14, -50); ctx.lineTo(-20, 0);
  ctx.moveTo(14, -50); ctx.lineTo(20, 0);
  ctx.stroke();
  ctx.restore();
}
// A falling carving knife: warning shadow first, then the blade.
export function drawKnife(ctx, k) {
  const feet = LANES[k.lane];
  if (k.state === 'telegraph') {
    const a = 0.25 + 0.35 * Math.sin(k.t * 14);
    ctx.fillStyle = `rgba(210, 40, 40, ${a.toFixed(2)})`;
    ellipse(ctx, k.x, feet - 4, 34, 9, 0);
    ctx.fillStyle = `rgba(210, 40, 40, ${a.toFixed(2)})`;
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', k.x, feet - 84);
    return;
  }
  const y = k.y;
  ctx.fillStyle = '#cfd6dd';
  ctx.beginPath();
  ctx.moveTo(k.x - 7, y);
  ctx.lineTo(k.x + 7, y);
  ctx.lineTo(k.x, y + 78);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5f3c17';
  ctx.fillRect(k.x - 9, y - 22, 18, 24);
}
// A pickup: corn, golden corn, a feather shield or a heart.
export function drawPickup(ctx, p, time) {
  const y = LANES[p.lane] - 40 + Math.sin(time * 3 + p.bob) * 4;
  if (p.kind === 'corn' || p.kind === 'gold') {
    ctx.fillStyle = p.kind === 'gold' ? '#ffd94a' : '#f7c948';
    ellipse(ctx, p.x, y, 13, 22, 0.15);
    ctx.fillStyle = '#7fb648';
    ctx.beginPath();
    ctx.moveTo(p.x - 12, y + 8); ctx.lineTo(p.x - 20, y + 26); ctx.lineTo(p.x - 2, y + 18);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(p.x + 12, y + 8); ctx.lineTo(p.x + 20, y + 26); ctx.lineTo(p.x + 2, y + 18);
    ctx.closePath();
    ctx.fill();
    if (p.kind === 'gold') {
      ctx.strokeStyle = 'rgba(255, 217, 74, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, y, 28, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (p.kind === 'feather') {
    ctx.fillStyle = '#fff';
    ellipse(ctx, p.x, y, 9, 20, 0.5);
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x - 6, y + 14); ctx.lineTo(p.x + 6, y - 14);
    ctx.stroke();
  } else if (p.kind === 'heart') {
    ctx.fillStyle = '#ff5b7a';
    circle(ctx, p.x - 8, y - 4, 10);
    circle(ctx, p.x + 8, y - 4, 10);
    ctx.beginPath();
    ctx.moveTo(p.x - 17, y - 2); ctx.lineTo(p.x, y + 16); ctx.lineTo(p.x + 17, y - 2);
    ctx.closePath();
    ctx.fill();
  }
}
// The chasing farmer at the left edge: closer after every stumble.
export function drawChase(ctx, w) {
  const gap = w.farmerGap;
  const fx = PLAYER_X - 34 - gap;
  if (fx < -90) return;
  const feet = w.laneY;
  ctx.save();
  ctx.globalAlpha = 0.92;
  drawFarmer(ctx, fx, feet, 0.92);
  ctx.restore();
  if (gap < 90) {
    ctx.fillStyle = '#d23b2e';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText("HE'S RIGHT BEHIND YOU!", 16, 120);
  }
}
// Floating feathers and crumbs from pickups and hits.
export function drawParticles(ctx, w) {
  for (const pt of w.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.max);
    ctx.fillStyle = pt.color;
    circle(ctx, pt.x, pt.y, pt.size);
  }
  ctx.globalAlpha = 1;
}
// A rounded button that also registers itself as clickable with input.
export function drawButton(ctx, input, id, x, y, w, h, label, bg) {
  ctx.fillStyle = bg || '#2e7d32';
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  rr(ctx, x, y + h - 8, w, 8, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
  input.buttons.push({ id, x, y, w, h });
}
// The HUD: score, hearts, escape progress, speed and dash, pause and mute.
export function drawHUD(ctx, g) {
  const w = g.world;
  ctx.fillStyle = 'rgba(20, 40, 20, 0.45)';
  rr(ctx, 12, 12, 1180, 56, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE ' + Math.floor(w.score), 28, 48);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#ffd94a';
  ctx.fillText('🌽 ' + w.corn, 230, 47);
  // Escape progress: farm on the left, forest on the right.
  const barX = 400, barW = 460;
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  rr(ctx, barX, 30, barW, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#7fd06a';
  rr(ctx, barX, 30, barW * Math.min(1, w.meters / GOAL_M), 18, 9);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🏠', barX - 22, 46);
  ctx.fillText('🌲', barX + barW + 22, 46);
  ctx.fillText(Math.floor(w.meters) + ' / ' + GOAL_M + ' m', barX + barW / 2, 46);
  // Hearts, dash meter, pause and mute buttons.
  for (let i = 0; i < 4; i++) {
    const hx = 920 + i * 34;
    ctx.fillStyle = i < w.lives ? '#ff5b7a' : 'rgba(255,255,255,0.25)';
    circle(ctx, hx, 32, 9);
    circle(ctx, hx + 9, 32, 9);
    ctx.beginPath();
    ctx.moveTo(hx - 8, 34); ctx.lineTo(hx + 4, 50); ctx.lineTo(hx + 17, 34);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  rr(ctx, 920, 52, 130, 8, 4);
  ctx.fill();
  const dashFrac = w.dashCd <= 0 ? 1 : 1 - w.dashCd / 3.2;
  ctx.fillStyle = w.dashCd <= 0 ? '#ffd94a' : '#9fd8ff';
  rr(ctx, 920, 52, 130 * dashFrac, 8, 4);
  ctx.fill();
  drawButton(ctx, g.input, 'pause', 1132, 20, 46, 40, '❚❚', 'rgba(255,255,255,0.25)');
  drawButton(ctx, g.input, 'mute', 1078, 20, 46, 40, g.muted ? '✕' : '♪', 'rgba(255,255,255,0.25)');
}
// The title screen: the turkey, the stakes, the controls, the big START.
export function drawTitle(ctx, g) {
  drawBackground(ctx, g.world, g.time);
  ctx.fillStyle = 'rgba(20, 40, 20, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 92px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TURKEY RUN', VIEW_W / 2, 150);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText('Escape the Farm!', VIEW_W / 2, 205);
  ctx.fillStyle = '#fff';
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillText("Thanksgiving is coming. The farmer is coming too.", VIEW_W / 2, 262);
  ctx.fillText('Run 1500 m to the forest. Dodge the oven, the knives and the farmer.', VIEW_W / 2, 300);
  // A big turkey on the title screen.
  const tw = { laneY: 560, jumpH: 0, hurtT: 0, dashT: 0, shield: false, runPhase: g.time * 2, grounded: true };
  ctx.save();
  ctx.translate(640, 560);
  drawTurkey(ctx, tw, 1.9);
  ctx.restore();
  ctx.fillStyle = '#fff';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('↑ / ↓ or W / S — change lane      SPACE or CLICK — jump', VIEW_W / 2, 640);
  ctx.fillText('SHIFT — dash      P — pause      M — mute', VIEW_W / 2, 672);
  drawButton(ctx, g.input, 'start', 520, 340, 240, 72, '▶  START', '#2e7d32');
  if (g.best > 0) {
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Best score: ' + Math.floor(g.best), 24, 700);
    ctx.textAlign = 'center';
  }
}
// The end screen: escaped (win) or caught (lose), with the run's numbers.
export function drawEnd(ctx, g) {
  const w = g.world;
  const won = w.over === 'escaped';
  drawBackground(ctx, w, g.time);
  ctx.fillStyle = won ? 'rgba(20, 60, 25, 0.55)' : 'rgba(60, 15, 15, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#7fd06a' : '#ff8a7a';
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 190);
  ctx.fillStyle = '#fff';
  ctx.font = '30px system-ui, sans-serif';
  ctx.fillText(won
    ? 'You made it to the forest. No Thanksgiving dinner today!'
    : 'The farmer got you… but every turkey deserves a second run.', VIEW_W / 2, 245);
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText('SCORE  ' + Math.floor(w.score), VIEW_W / 2, 320);
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillText('Distance: ' + Math.floor(w.meters) + ' m      Corn: ' + w.corn + '      Golden corn: ' + w.gold, VIEW_W / 2, 368);
  drawButton(ctx, g.input, 'again', 500, 420, 280, 72, '↻  PLAY AGAIN', won ? '#2e7d32' : '#b3402f');
  ctx.fillStyle = '#fff';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('or press R to run again', VIEW_W / 2, 540);
}
// The pause overlay.
export function drawPaused(ctx, g) {
  ctx.fillStyle = 'rgba(15, 25, 15, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', VIEW_W / 2, 300);
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillText('The turkey waits. The farmer does not — well, right now he does.', VIEW_W / 2, 350);
  drawButton(ctx, g.input, 'resume', 520, 400, 240, 72, '▶  RESUME', '#2e7d32');
}
// One frame: background, world, turkey, HUD, and the screen for the state.
export function render(ctx, g) {
  g.input.buttons = [];
  const w = g.world;
  drawBackground(ctx, w, g.time);
  if (g.state === 'title') { drawTitle(ctx, g); return; }
  for (const o of w.obstacles) drawObstacle(ctx, o);
  for (const k of w.knives) drawKnife(ctx, k);
  for (const p of w.pickups) drawPickup(ctx, p, g.time);
  drawParticles(ctx, w);
  drawChase(ctx, w);
  drawTurkey(ctx, w);
  drawHUD(ctx, g);
  if (g.state === 'paused') drawPaused(ctx, g);
  if (g.state === 'end') drawEnd(ctx, g);
}

