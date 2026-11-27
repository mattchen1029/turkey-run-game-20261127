// Gobble Run — all the drawing: the turkey, the farmer, the farm and the
// kitchen, every sprite painted with canvas paths (no image files, no network).
// One job: how things look. The world decides where things are; this file
// only paints them.

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** The hero turkey, facing right. `frame` is the run-cycle phase. */
export function drawTurkey(ctx, x, y, w, h, frame, sliding, invuln, hidden) {
  if (hidden) return;
  ctx.save();
  if (invuln && Math.floor(frame * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  const bob = sliding ? 0 : Math.sin(frame * 14) * 2;
  const legSwing = Math.sin(frame * 14) * 7;

  // Fanned tail feathers, autumn colours.
  const tailColors = ['#c96a2e', '#e8a13a', '#8a5a2b', '#d97b2f', '#b3541e'];
  for (let i = 0; i < 5; i += 1) {
    const angle = -Math.PI / 2 + (i - 2) * 0.42;
    ctx.save();
    ctx.translate(x + 14, y + h * 0.42 + bob);
    ctx.rotate(angle);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4d35e';
    ctx.beginPath();
    ctx.ellipse(0, -34, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body.
  ctx.fillStyle = '#7a4a21';
  ellipse(ctx, x + w * 0.52, y + h * 0.55 + bob, w * 0.34, h * 0.38);
  ctx.fillStyle = '#8f5a2a';
  ellipse(ctx, x + w * 0.52, y + h * 0.6 + bob, w * 0.26, h * 0.28);

  // Wing.
  ctx.fillStyle = '#5d3517';
  ctx.save();
  ctx.translate(x + w * 0.5, y + h * 0.55 + bob);
  ctx.rotate(sliding ? -0.5 : Math.sin(frame * 14) * 0.25 - 0.2);
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Neck and head.
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(x + w * 0.78, y + h * 0.08 + bob, 9, h * 0.4);
  ctx.fillStyle = '#a86a35';
  circle(ctx, x + w * 0.84, y + h * 0.12 + bob, 11);
  // Beak.
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.84 + 8, y + h * 0.12 + bob - 2);
  ctx.lineTo(x + w * 0.84 + 20, y + h * 0.12 + bob + 3);
  ctx.lineTo(x + w * 0.84 + 8, y + h * 0.12 + bob + 7);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, x + w * 0.84 + 6, y + h * 0.12 + bob + 10, 4, 7);
  // Eye.
  ctx.fillStyle = '#fff';
  circle(ctx, x + w * 0.84 + 4, y + h * 0.12 + bob - 4, 4);
  ctx.fillStyle = '#222';
  circle(ctx, x + w * 0.84 + 5, y + h * 0.12 + bob - 4, 2);
  // Snood.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.84 + 2, y + h * 0.12 + bob - 10);
  ctx.lineTo(x + w * 0.84 + 8, y + h * 0.12 + bob - 16);
  ctx.lineTo(x + w * 0.84 + 9, y + h * 0.12 + bob - 8);
  ctx.closePath();
  ctx.fill();

  // Legs.
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.42, y + h * 0.9);
  ctx.lineTo(x + w * 0.42 + legSwing, y + h);
  ctx.moveTo(x + w * 0.6, y + h * 0.9);
  ctx.lineTo(x + w * 0.6 - legSwing, y + h);
  ctx.stroke();
  ctx.restore();
}

/** The farmer, chasing from the left, pitchfork in hand. */
export function drawFarmer(ctx, x, y, w, h, frame, searching) {
  ctx.save();
  const bob = Math.abs(Math.sin(frame * 11)) * 3;
  const legSwing = Math.sin(frame * 11) * 9;

  // Legs (overalls).
  ctx.strokeStyle = '#3a5a8a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.35, y + h * 0.62);
  ctx.lineTo(x + w * 0.35 + legSwing, y + h);
  ctx.moveTo(x + w * 0.62, y + h * 0.62);
  ctx.lineTo(x + w * 0.62 - legSwing, y + h);
  ctx.stroke();

  // Body: checked shirt and overalls.
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(x + w * 0.2, y + h * 0.3 - bob, w * 0.6, h * 0.36);
  ctx.fillStyle = '#3a5a8a';
  ctx.fillRect(x + w * 0.24, y + h * 0.52 - bob, w * 0.52, h * 0.16);
  ctx.fillStyle = '#f4d35e';
  ctx.fillRect(x + w * 0.44, y + h * 0.52 - bob, 6, 6);

  // Arm reaching forward, pitchfork.
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.7, y + h * 0.36 - bob);
  ctx.lineTo(x + w * 0.95, y + h * 0.3 - bob);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.92, y + h * 0.05 - bob);
  ctx.lineTo(x + w * 0.98, y + h * 0.62 - bob);
  ctx.stroke();
  ctx.strokeStyle = '#c0c0c0';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + w * 0.92 + i * 5, y + h * 0.05 - bob);
    ctx.lineTo(x + w * 0.92 + i * 7, y + h * 0.05 - bob - 12);
    ctx.stroke();
  }

  // Head, beard, straw hat.
  ctx.fillStyle = '#e8b88a';
  circle(ctx, x + w * 0.5, y + h * 0.2 - bob, 13);
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.arc(x + w * 0.5, y + h * 0.24 - bob, 11, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.fill();
  ctx.fillStyle = '#e8c832';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + h * 0.1 - bob, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d4a017';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + h * 0.08 - bob, 13, 9, 0, Math.PI, 0);
  ctx.fill();
  // Angry eyes.
  ctx.fillStyle = '#222';
  circle(ctx, x + w * 0.56, y + h * 0.18 - bob, 2);
  circle(ctx, x + w * 0.66, y + h * 0.18 - bob, 2);
  if (searching) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('?', x + w * 0.5, y - 8 - bob);
  }
  ctx.restore();
}

/** One obstacle, by type, drawn inside its box (x, y, w, h). */
export function drawObstacle(ctx, type, x, y, w, h, time, phase) {
  ctx.save();
  if (type === 'fence') {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x, y + 8, w, 8);
    ctx.fillRect(x, y + h - 18, w, 8);
    ctx.fillStyle = '#6e4520';
    ctx.fillRect(x + 4, y, 7, h);
    ctx.fillRect(x + w - 11, y, 7, h);
  } else if (type === 'haybale') {
    ctx.fillStyle = '#d4a017';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a67c00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2 - 8, h / 2 - 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2 - 16, h / 2 - 12, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (type === 'pumpkin') {
    ctx.fillStyle = '#e67e22';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.ellipse(x + w / 2 + (i - 1) * 11, y + h / 2 + 4, 13, h / 2 - 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5d7a35';
    ctx.fillRect(x + w / 2 - 3, y - 4, 6, 10);
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - 8, y + h / 2 - 2);
    ctx.lineTo(x + w / 2 - 4, y + h / 2 + 3);
    ctx.lineTo(x + w / 2 - 1, y + h / 2 - 2);
    ctx.moveTo(x + w / 2 + 2, y + h / 2 - 2);
    ctx.lineTo(x + w / 2 + 6, y + h / 2 + 3);
    ctx.lineTo(x + w / 2 + 10, y + h / 2 - 2);
    ctx.stroke();
  } else if (type === 'puddle') {
    ctx.fillStyle = '#7a5a3a';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2 + 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9a7a52';
    ctx.beginPath();
    ctx.ellipse(x + w / 2 - 14, y + h / 2, w / 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'crate') {
    ctx.fillStyle = '#a0663a';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y + h);
    ctx.moveTo(x + w, y);
    ctx.lineTo(x, y + h);
    ctx.stroke();
  } else if (type === 'knife') {
    // A carving knife hanging from the ceiling, swinging: phase 0 = up (safe),
    // phase 1 = slashing down (danger). The blade is drawn at its current angle.
    const swing = phase < 0.5 ? -0.5 + phase * 1.6 : 1.1 - (phase - 0.5) * 1.6;
    ctx.translate(x + w / 2, y);
    ctx.rotate(swing * 0.35);
    ctx.fillStyle = '#c0c0c0';
    ctx.beginPath();
    ctx.moveTo(-7, 10);
    ctx.lineTo(7, 10);
    ctx.lineTo(4, h - 18);
    ctx.lineTo(0, h);
    ctx.lineTo(-4, h - 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(-6, -6, 12, 18);
    ctx.fillStyle = phase >= 0.5 ? '#ffdf3a' : '#fff';
    circle(ctx, 0, h - 26, 3);
  } else if (type === 'oven') {
    ctx.fillStyle = '#4a4a52';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#2e2e34';
    ctx.fillRect(x + 8, y + 10, w - 16, h - 34);
    // Fire glow in the oven window.
    const flicker = 0.7 + Math.sin(time * 9 + x) * 0.3;
    ctx.fillStyle = `rgba(255, ${Math.floor(120 + 80 * flicker)}, 30, ${0.75 + 0.25 * flicker})`;
    ctx.fillRect(x + 14, y + 18, w - 28, h - 48);
    ctx.fillStyle = '#e8e0cc';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('HOT!', x + w / 2 - 13, y + h - 8);
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(x + 6, y + h - 6, w - 12, 4);
  } else if (type === 'pot') {
    ctx.fillStyle = '#5a5a62';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 8, w / 2, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 2, y + 8, w - 4, h - 14);
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h - 6, w / 2 - 2, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(x - 6, y + 12, 6, 6);
    ctx.fillRect(x + w, y + 12, 6, 6);
  } else if (type === 'table') {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x, y, w, 12);
    ctx.fillRect(x + 6, y + 12, 8, h - 12);
    ctx.fillRect(x + w - 14, y + 12, 8, h - 12);
    ctx.fillStyle = '#e8e0cc';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y - 2, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    circle(ctx, x + w / 2 - 12, y - 6, 4);
  }
  ctx.restore();
}

/** A pickup: corn, a golden feather, or a slice of pie. */
export function drawPickup(ctx, type, x, y, w, h, time) {
  ctx.save();
  const bobY = y + Math.sin(time * 4 + x) * 3;
  if (type === 'corn') {
    ctx.fillStyle = '#f4d35e';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, bobY + h / 2, 9, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b800';
    for (let i = 0; i < 3; i += 1) {
      circle(ctx, x + w / 2 - 4 + i * 4, bobY + h / 2 - 6, 1.5);
      circle(ctx, x + w / 2 - 4 + i * 4, bobY + h / 2, 1.5);
      circle(ctx, x + w / 2 - 4 + i * 4, bobY + h / 2 + 6, 1.5);
    }
    ctx.fillStyle = '#5d7a35';
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - 8, bobY + h - 2);
    ctx.lineTo(x + w / 2, bobY + h + 8);
    ctx.lineTo(x + w / 2 + 8, bobY + h - 2);
    ctx.closePath();
    ctx.fill();
  } else if (type === 'feather') {
    ctx.fillStyle = '#f4d35e';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, bobY + h / 2, 7, 15, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d4a017';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, bobY + 2);
    ctx.lineTo(x + w / 2 + 6, bobY + h - 2);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    circle(ctx, x + w / 2 - 10, bobY + 4, 2);
    circle(ctx, x + w / 2 + 10, bobY + 12, 2);
  } else if (type === 'pie') {
    ctx.fillStyle = '#c96a2e';
    ctx.beginPath();
    ctx.moveTo(x, bobY + h);
    ctx.lineTo(x + w, bobY + h);
    ctx.lineTo(x + w - 6, bobY + 6);
    ctx.lineTo(x + 6, bobY + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8a13a';
    ctx.fillRect(x + 4, bobY + 6, w - 8, 6);
    ctx.fillStyle = '#c0392b';
    circle(ctx, x + w / 2, bobY + 12, 4);
  }
  ctx.restore();
}

/** A haystack the turkey can hide in. */
export function drawHaystack(ctx, x, y, w, h) {
  ctx.fillStyle = '#d4a017';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a67c00';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + w / 2 + i * 12, y + 10);
    ctx.lineTo(x + w / 2 + i * 16, y + h - 6);
    ctx.stroke();
  }
  ctx.fillStyle = '#3a2a1a';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('HIDE! ↓', x + w / 2 - 24, y - 6);
}

/** Farm and kitchen scenery behind the playfield, by stage. */
export function drawScenery(ctx, stageIndex, scroll, width, groundY, time) {
  // Sky.
  const stage = stageIndex;
  const skies = [
    ['#ffd9a0', '#ffbe78'],
    ['#8a5a3c', '#5d3a28'],
    ['#f7c873', '#e8965a'],
  ];
  const [top, bottom] = skies[stage];
  const grad = ctx.createLinearGradient(0, 0, 0, groundY);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, groundY);

  // Sun and clouds.
  ctx.fillStyle = 'rgba(255, 244, 200, 0.9)';
  circle(ctx, 830 - (scroll * 0.02) % 200, 70, 34);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 340 - scroll * 0.08) % (width + 200) + width + 200) % (width + 200) - 100;
    ellipse(ctx, cx, 60 + i * 26, 46, 15);
    ellipse(ctx, cx + 30, 66 + i * 26, 34, 12);
  }

  // Distant hills / barn silhouette.
  ctx.fillStyle = stage === 1 ? '#b07a3a' : stage === 2 ? '#4a2c1e' : '#c98a4e';
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  for (let x = 0; x <= width; x += 60) {
    ctx.lineTo(x, groundY - 60 - Math.sin((x + scroll * 0.3) * 0.01) * 26);
  }
  ctx.lineTo(width, groundY);
  ctx.closePath();
  ctx.fill();

  if (stage === 0) {
    // Red barn in the farmyard.
    const bx = 620 - (scroll * 0.25) % (width + 400);
    ctx.fillStyle = '#a03028';
    ctx.fillRect(bx, groundY - 120, 130, 120);
    ctx.fillStyle = '#7a2018';
    ctx.beginPath();
    ctx.moveTo(bx - 8, groundY - 120);
    ctx.lineTo(bx + 65, groundY - 165);
    ctx.lineTo(bx + 138, groundY - 120);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8e0cc';
    ctx.fillRect(bx + 45, groundY - 60, 40, 60);
    ctx.strokeStyle = '#e8e0cc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx + 45, groundY - 60);
    ctx.lineTo(bx + 85, groundY);
    ctx.moveTo(bx + 85, groundY - 60);
    ctx.lineTo(bx + 45, groundY);
    ctx.stroke();
  }

  if (stage === 2) {
    // Kitchen window and hanging pots.
    ctx.fillStyle = '#7a4a2b';
    ctx.fillRect(0, 0, width, 26);
    ctx.fillStyle = '#ffe9b0';
    ctx.fillRect(60, 40, 120, 90);
    ctx.strokeStyle = '#7a4a2b';
    ctx.lineWidth = 6;
    ctx.strokeRect(60, 40, 120, 90);
    ctx.beginPath();
    ctx.moveTo(120, 40);
    ctx.lineTo(120, 130);
    ctx.moveTo(60, 85);
    ctx.lineTo(180, 85);
    ctx.stroke();
  }

  // Falling autumn leaves.
  ctx.fillStyle = 'rgba(217, 123, 47, 0.8)';
  for (let i = 0; i < 10; i += 1) {
    const lx = (i * 137 + time * 22) % (width + 40) - 20;
    const ly = (i * 89 + time * 34) % groundY;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(time * 1.5 + i);
    ctx.fillRect(-4, -2, 8, 4);
    ctx.restore();
  }

  // Ground.
  const grounds = ['#c98f4e', '#6e4a2f', '#a0663a'];
  ctx.fillStyle = grounds[stage];
  ctx.fillRect(0, groundY, width, 540 - groundY);
  ctx.fillStyle = stage === 0 ? '#7fae4c' : stage === 1 ? '#5d7a35' : '#8a6a3f';
  ctx.fillRect(0, groundY, width, 10);
  // Fence posts scrolling past on the ground.
  ctx.fillStyle = '#8a5a2b';
  for (let x = -((scroll * 1) % 90); x < width; x += 90) {
    ctx.fillRect(x, groundY - 26, 6, 26);
  }
}
