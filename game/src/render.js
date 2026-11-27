// Gobble Run — the renderer: the world, the HUD and every screen.
// One job: paint one frame of whatever state the world is in.
import { VIEW, PLAYER, FARMER, STAGES, TOTAL_FEET } from './config.js';
import { drawTurkey, drawFarmer, drawObstacle, drawPickup, drawHaystack, drawScenery } from './art.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_ESCAPED, SCREEN_CAUGHT } from './world.js';

function heart(ctx, x, y, filled) {
  ctx.save();
  ctx.fillStyle = filled ? '#c0392b' : 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(x, y + 6);
  ctx.bezierCurveTo(x - 8, y - 2, x - 4, y - 9, x, y - 3);
  ctx.bezierCurveTo(x + 4, y - 9, x + 8, y - 2, x, y + 6);
  ctx.fill();
  ctx.restore();
}

function drawHud(ctx, world) {
  const stage = STAGES[world.stageIndex];
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(40, 24, 12, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, 52);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${world.score}`, 16, 32);
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`🌽 ${world.corn}`, 200, 30);
  ctx.fillText(`${Math.floor(world.distanceFeet)} ft`, 300, 30);
  ctx.fillStyle = '#f4d35e';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(stage.name, 430, 30);
  // Lives.
  for (let i = 0; i < 3; i += 1) heart(ctx, 700 + i * 26, 26, i < world.lives);
  // Farmer proximity: how close the farmer is behind the turkey.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('FARMER', 790, 22);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(790, 28, 150, 10);
  const danger = 1 - (world.farmerGap - 20) / 440;
  ctx.fillStyle = danger > 0.66 ? '#c0392b' : danger > 0.33 ? '#e8a13a' : '#7fae4c';
  ctx.fillRect(790, 28, 150 * Math.max(0, Math.min(1, danger)), 10);
  ctx.restore();

  // Stage progress bar.
  ctx.save();
  ctx.fillStyle = 'rgba(40, 24, 12, 0.55)';
  ctx.fillRect(16, VIEW.height - 24, 260, 10);
  ctx.fillStyle = '#f4d35e';
  ctx.fillRect(16, VIEW.height - 24, 260 * Math.min(1, world.distanceFeet / TOTAL_FEET), 10);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(`ESCAPE ${Math.floor((world.distanceFeet / TOTAL_FEET) * 100)}%`, 16, VIEW.height - 30);
  ctx.restore();

  // Stage banner.
  if (world.bannerTimer > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, world.bannerTimer);
    ctx.fillStyle = 'rgba(40, 24, 12, 0.6)';
    ctx.fillRect(0, 200, VIEW.width, 84);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 40px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.banner, VIEW.width / 2, 238);
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#f4d35e';
    ctx.fillText(world.bannerSub, VIEW.width / 2, 268);
    ctx.restore();
  }

  // Farmer-close warning.
  if (world.alarmOn && world.screen === SCREEN_PLAY) {
    ctx.save();
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.globalAlpha = 0.7 + Math.sin(world.time * 8) * 0.3;
    ctx.fillText("HE'S RIGHT BEHIND YOU!", VIEW.width / 2, 110);
    ctx.restore();
  }
  // Dash glow.
  if (world.player.dash > 0) {
    ctx.save();
    ctx.fillStyle = '#f4d35e';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚡ GOLDEN FEATHER DASH!', VIEW.width / 2, 140);
    ctx.restore();
  }
  // Hide hint.
  if (world.player.hidden) {
    ctx.save();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Hiding in the hay… shhh!', VIEW.width / 2, 110);
    ctx.restore();
  }
}

function drawWorld(ctx, world) {
  drawScenery(ctx, world.stageIndex, world.scroll, VIEW.width, VIEW.groundY, world.time);
  for (const stack of world.haystacks) drawHaystack(ctx, stack.x, stack.y, stack.width, stack.height);
  for (const o of world.obstacles) {
    if (o.type === 'knife') {
      drawObstacle(ctx, o.type, o.x, o.y, o.width, o.height, world.time, o.phase);
    } else {
      drawObstacle(ctx, o.type, o.x, o.y, o.width, o.height, world.time, 0);
    }
  }
  for (const p of world.pickups) {
    if (!p.taken) drawPickup(ctx, p.type, p.x, p.y, p.width, p.height, world.time);
  }
  // Farmer, behind the turkey.
  const farmerX = world.player.x - world.farmerGap;
  if (farmerX + FARMER.width > -20) {
    drawFarmer(ctx, farmerX, VIEW.groundY - FARMER.height, FARMER.width, FARMER.height, world.farmerFrame, world.farmerSearching);
  }
  // The turkey.
  const player = world.player;
  drawTurkey(ctx, player.x, player.y, PLAYER.width, PLAYER.height, player.frame, player.sliding, player.invuln > 0, player.hidden);
  // Particles.
  for (const p of world.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life * 2);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size);
    ctx.restore();
  }
}

function panel(ctx, title, lines, accent) {
  ctx.save();
  ctx.fillStyle = 'rgba(40, 24, 12, 0.82)';
  ctx.fillRect(180, 90, 600, 360);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(180, 90, 600, 360);
  ctx.fillStyle = accent;
  ctx.font = 'bold 46px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW.width / 2, 170);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = '21px sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, VIEW.width / 2, 220 + i * 34));
  ctx.restore();
}

function drawTitle(ctx, world) {
  drawWorld(ctx, world);
  ctx.save();
  ctx.fillStyle = 'rgba(40, 24, 12, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#f4d35e';
  ctx.font = 'bold 72px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOBBLE RUN', VIEW.width / 2, 150);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('A Thanksgiving Escape', VIEW.width / 2, 192);
  ctx.fillStyle = '#fff';
  ctx.font = '20px sans-serif';
  ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', VIEW.width / 2, 240);
  ctx.fillText('Outrun him from the farmyard, through the barn,', VIEW.width / 2, 272);
  ctx.fillText('past the oven — and out the kitchen door to freedom.', VIEW.width / 2, 304);
  ctx.fillStyle = '#f4d35e';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('SPACE / ↑ / CLICK — jump (twice for a double jump)', VIEW.width / 2, 352);
  ctx.fillText('↓ — slide under the carving knife · hide in a haystack', VIEW.width / 2, 380);
  ctx.fillText('→ sprint · ← ease off · P pause · M mute', VIEW.width / 2, 408);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.globalAlpha = 0.65 + Math.sin(world.time * 4) * 0.35;
  ctx.fillText('Press SPACE or click to start', VIEW.width / 2, 470);
  if (world.best > 0) {
    ctx.globalAlpha = 1;
    ctx.font = 'bold 18px sans-serif';
    ctx.fillStyle = '#f4d35e';
    ctx.fillText(`BEST SCORE ${world.best}`, VIEW.width / 2, 505);
  }
  ctx.restore();
}

function drawEnd(ctx, world, escaped) {
  drawWorld(ctx, world);
  ctx.save();
  ctx.fillStyle = 'rgba(40, 24, 12, 0.5)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  if (escaped) {
    panel(ctx, 'ESCAPED!', [
      'The turkey made it to the forest — no Thanksgiving dinner today!',
      '',
      `Score ${world.score}   •   Distance ${Math.floor(world.distanceFeet)} ft   •   Corn ${world.corn}`,
      world.score >= world.best && world.best > 0 ? 'A new best score!' : `Best score ${Math.max(world.best, world.score)}`,
      '',
      'Press SPACE or click to run again',
    ], '#7fae4c');
  } else {
    panel(ctx, 'CAUGHT!', [
      'The farmer got his turkey — dinner is served.',
      '',
      `Score ${world.score}   •   Distance ${Math.floor(world.distanceFeet)} ft   •   Corn ${world.corn}`,
      `Best score ${Math.max(world.best, world.score)}`,
      '',
      'Press SPACE or click to try again',
    ], '#c0392b');
  }
  ctx.restore();
}

function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(40, 24, 12, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', VIEW.width / 2, VIEW.height / 2);
  ctx.font = '20px sans-serif';
  ctx.fillText('Press P to keep running', VIEW.width / 2, VIEW.height / 2 + 40);
  ctx.restore();
}

/** Paint one frame for the world's current screen. */
export function render(ctx, world, paused) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (world.screen === SCREEN_TITLE) {
    drawTitle(ctx, world);
    return;
  }
  drawWorld(ctx, world);
  if (world.screen === SCREEN_PLAY) {
    drawHud(ctx, world);
    if (paused) drawPaused(ctx);
    return;
  }
  if (world.screen === SCREEN_ESCAPED) {
    drawEnd(ctx, world, true);
    return;
  }
  if (world.screen === SCREEN_CAUGHT) {
    drawEnd(ctx, world, false);
  }
}
