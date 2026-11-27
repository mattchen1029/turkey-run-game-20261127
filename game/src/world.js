// Gobble Run — the world: game state, the step function, spawning,
// collisions, the farmer chase, stages and the win/lose rules.
// One job: what happens. Drawing lives in art.js and render.js;
// input lives in input.js; this file only moves the pieces.
import { VIEW, PLAYER, FARMER, STAGES, TOTAL_FEET, PX_PER_FOOT, OBSTACLES, PICKUPS, HAYSTACK } from './config.js';
import { makeRandom, pick, range } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ESCAPED = 'escaped';
export const SCREEN_CAUGHT = 'caught';

export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_FEATHER = 4;
export const EVENT_PIE = 8;
export const EVENT_HIDE = 16;
export const EVENT_STAGE = 32;
export const EVENT_ESCAPED = 64;
export const EVENT_CAUGHT = 128;
export const EVENT_ALARM = 256;
export const EVENT_JUMP = 512;

const KNIFE_PERIOD = 1.8;

function newPlayer() {
  return {
    x: PLAYER.x,
    y: VIEW.groundY - PLAYER.height,
    vy: 0,
    onGround: true,
    jumps: 0,
    sliding: false,
    slideTimer: 0,
    invuln: 0,
    hidden: false,
    hideTimer: 0,
    hideCooldown: 0,
    dash: 0,
    frame: 0,
  };
}

export function createWorld(seed = 7) {
  const random = makeRandom(seed);
  const world = {
    random,
    seed,
    time: 0,
    screen: SCREEN_TITLE,
    best: 0,
    lives: 3,
    score: 0,
    bonus: 0,
    corn: 0,
    distanceFeet: 0,
    stageIndex: 0,
    stageFeet: 0,
    scroll: 0,
    farmerGap: FARMER.startGap,
    farmerFrame: 0,
    farmerSearching: false,
    player: newPlayer(),
    obstacles: [],
    pickups: [],
    haystacks: [],
    particles: [],
    banner: '',
    bannerSub: '',
    bannerTimer: 0,
    spawnIn: 420,
    haystackIn: 520,
    featherIn: 900,
    pieGiven: false,
    alarmOn: false,
    won: false,
    over: false,
  };
  return world;
}

export function resetWorld(world, seed) {
  const fresh = createWorld(seed === undefined ? world.seed : seed);
  fresh.best = world.best;
  Object.keys(fresh).forEach((key) => {
    world[key] = fresh[key];
  });
  world.screen = SCREEN_PLAY;
  world.banner = STAGES[0].name;
  world.bannerSub = STAGES[0].sub;
  world.bannerTimer = 2.2;
}

function stageOf(distanceFeet) {
  let acc = 0;
  for (let i = 0; i < STAGES.length; i += 1) {
    acc += STAGES[i].lengthFeet;
    if (distanceFeet < acc) return i;
  }
  return STAGES.length - 1;
}

function spawnObstacle(world) {
  const stage = STAGES[world.stageIndex];
  const type = pick(world.random, stage.obstacles);
  const def = OBSTACLES[type];
  const x = VIEW.width + 60;
  const obstacle = {
    type,
    x,
    y: type === 'knife' ? 0 : VIEW.groundY - def.height,
    width: def.width,
    height: def.height,
    kind: def.kind,
    phase: world.random(),
    passed: false,
    hitDone: false,
  };
  world.obstacles.push(obstacle);
  // Sometimes a corn arc rides over the obstacle just placed.
  if (world.random() < 0.55) {
    const arcY = VIEW.groundY - def.height - 95;
    for (let i = 0; i < 3; i += 1) {
      world.pickups.push({
        type: 'corn',
        x: x + i * 30 - 10,
        y: arcY + (i === 1 ? -14 : 0),
        width: PICKUPS.corn.width,
        height: PICKUPS.corn.height,
        taken: false,
      });
    }
  }
}

function spawnPickup(world, type) {
  const def = PICKUPS[type];
  world.pickups.push({
    type,
    x: VIEW.width + 80,
    y: VIEW.groundY - 110 - world.random() * 60,
    width: def.width,
    height: def.height,
    taken: false,
  });
}

function spawnHaystack(world) {
  world.haystacks.push({
    x: VIEW.width + 80,
    y: VIEW.groundY - HAYSTACK.height,
    width: HAYSTACK.width,
    height: HAYSTACK.height,
  });
}

function burst(world, x, y, color, count) {
  for (let i = 0; i < count; i += 1) {
    world.particles.push({
      x,
      y,
      vx: (world.random() - 0.5) * 260,
      vy: -world.random() * 220 - 40,
      life: 0.5 + world.random() * 0.4,
      color,
      size: 3 + world.random() * 4,
    });
  }
}

function overlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function playerBox(player) {
  const height = player.sliding ? PLAYER.slideHeight : PLAYER.height;
  return {
    x: player.x,
    y: player.y + PLAYER.height - height,
    width: PLAYER.width,
    height,
  };
}

/** One fixed step of play. `control` is {jumpEdge, slideHeld, sprintHeld, easeHeld}. Returns event flags. */
export function stepWorld(world, dt, control) {
  let events = 0;
  const player = world.player;
  const stage = STAGES[world.stageIndex];
  world.time += dt;
  player.frame += dt;
  world.farmerFrame += dt;

  // Speed: stage base, sprint up, easing off, dash burst, puddle drag.
  let speed = stage.speed;
  if (control.sprintHeld) speed += PLAYER.sprintBonus;
  if (control.easeHeld) speed -= PLAYER.easePenalty;
  if (player.dash > 0) {
    speed *= 1.4;
    player.dash -= dt;
  }
  const inPuddle = world.obstacles.some(
    (o) => o.type === 'puddle' && overlap(playerBox(player), o),
  );
  if (inPuddle) speed *= 0.55;
  speed = Math.max(120, speed);

  // Distance and scrolling.
  const feet = (speed * dt) / PX_PER_FOOT;
  world.distanceFeet += feet;
  world.scroll += speed * dt;
  world.stageFeet += feet;

  // Stage changes.
  const nextStage = stageOf(world.distanceFeet);
  if (nextStage !== world.stageIndex) {
    world.stageIndex = nextStage;
    world.banner = STAGES[nextStage].name;
    world.bannerSub = STAGES[nextStage].sub;
    world.bannerTimer = 2.4;
    events |= EVENT_STAGE;
  }
  if (world.bannerTimer > 0) world.bannerTimer -= dt;

  // Jump, double jump, slide.
  if (control.jumpEdge && !player.hidden) {
    if (player.onGround) {
      player.vy = PLAYER.jumpVelocity;
      player.onGround = false;
      player.jumps = 1;
      events |= EVENT_JUMP;
    } else if (player.jumps < 2) {
      player.vy = PLAYER.doubleJumpVelocity;
      player.jumps = 2;
      events |= EVENT_JUMP;
      burst(world, player.x + 30, player.y + PLAYER.height, '#fff', 5);
    }
  }
  player.sliding = control.slideHeld && player.onGround && !player.hidden;
  if (player.sliding) player.slideTimer = PLAYER.slideSeconds;
  if (player.slideTimer > 0) player.slideTimer -= dt;

  // Vertical physics.
  if (!player.onGround) {
    player.vy += PLAYER.gravity * dt;
    player.y += player.vy * dt;
    if (player.y >= VIEW.groundY - PLAYER.height) {
      player.y = VIEW.groundY - PLAYER.height;
      player.vy = 0;
      player.onGround = true;
      player.jumps = 0;
    }
  }

  // Hiding in a haystack.
  if (player.hideCooldown > 0) player.hideCooldown -= dt;
  if (player.hidden) {
    player.hideTimer -= dt;
    if (player.hideTimer <= 0) {
      player.hidden = false;
      player.hideCooldown = 1.5;
    }
  } else if (control.slideHeld && player.hideCooldown <= 0) {
    const stack = world.haystacks.find((h) => overlap(playerBox(player), h));
    if (stack) {
      player.hidden = true;
      player.hideTimer = HAYSTACK.hideSeconds;
      world.farmerGap = Math.min(460, world.farmerGap + FARMER.hideLoss);
      events |= EVENT_HIDE;
      burst(world, stack.x + 40, stack.y + 20, '#d4a017', 10);
    }
  }

  // Spawning.
  world.spawnIn -= speed * dt;
  if (world.spawnIn <= 0) {
    spawnObstacle(world);
    world.spawnIn = range(world.random, stage.gapMin, stage.gapMax);
  }
  world.haystackIn -= speed * dt;
  if (world.haystackIn <= 0) {
    if (world.stageIndex < 2) spawnHaystack(world);
    world.haystackIn = range(world.random, 900, 1500);
  }
  world.featherIn -= speed * dt;
  if (world.featherIn <= 0) {
    spawnPickup(world, 'feather');
    world.featherIn = range(world.random, 1400, 2200);
  }
  if (!world.pieGiven && world.distanceFeet > 1200 && world.random() < dt * 0.2) {
    spawnPickup(world, 'pie');
    world.pieGiven = true;
  }

  // Move obstacles, pickups, haystacks left; cull the ones off screen.
  const move = (list) => {
    for (let i = list.length - 1; i >= 0; i -= 1) {
      list[i].x -= speed * dt;
      if (list[i].x + list[i].width < -80) list.splice(i, 1);
    }
  };
  move(world.obstacles);
  move(world.pickups);
  move(world.haystacks);
  for (let i = world.particles.length - 1; i >= 0; i -= 1) {
    const p = world.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 500 * dt;
    p.life -= dt;
    if (p.life <= 0) world.particles.splice(i, 1);
  }

  // Knife cycle.
  for (const o of world.obstacles) {
    if (o.type === 'knife') o.phase = (o.phase + dt / KNIFE_PERIOD) % 1;
  }

  // Collisions with obstacles.
  const box = playerBox(player);
  if (player.invuln > 0) player.invuln -= dt;
  for (const o of world.obstacles) {
    if (o.passed) continue;
    if (o.x + o.width < player.x) {
      o.passed = true;
      if (o.kind !== 'slow') {
        world.farmerGap = Math.min(460, world.farmerGap + 8);
        world.bonus += 5;
      }
      continue;
    }
    if (o.type === 'puddle') continue;
    let danger = o;
    if (o.type === 'knife') {
      if (o.phase < 0.5) continue;
      danger = { x: o.x, y: 0, width: o.width, height: 420 };
    }
    if (player.invuln <= 0 && !player.hidden && !player.dash && overlap(box, danger)) {
      o.passed = true;
      world.lives -= 1;
      player.invuln = PLAYER.invulnSeconds;
      world.farmerGap = Math.min(460, world.farmerGap + FARMER.hitGain);
      events |= EVENT_HIT;
      burst(world, player.x + 30, player.y + 20, '#c0392b', 14);
      if (world.lives <= 0) {
        world.over = true;
        world.screen = SCREEN_CAUGHT;
        events |= EVENT_CAUGHT;
      }
    }
  }

  // Pickups.
  for (const p of world.pickups) {
    if (p.taken) continue;
    if (overlap(box, p)) {
      p.taken = true;
      if (p.type === 'corn') {
        world.corn += 1;
        world.farmerGap = Math.max(40, world.farmerGap - FARMER.cornLoss);
        events |= EVENT_CORN;
      } else if (p.type === 'feather') {
        player.dash = 4;
        world.bonus += PICKUPS.feather.score;
        world.farmerGap = Math.max(40, world.farmerGap - FARMER.featherLoss);
        events |= EVENT_FEATHER;
        burst(world, player.x + 30, player.y, '#f4d35e', 16);
      } else if (p.type === 'pie') {
        world.lives = Math.min(3, world.lives + 1);
        world.bonus += PICKUPS.pie.score;
        events |= EVENT_PIE;
      }
    }
  }

  // The farmer chase: baseline pressure, puddle and easing let him gain,
  // sprinting and dashing push him back.
  world.farmerGap -= 2 * dt;
  if (inPuddle) world.farmerGap -= 25 * dt;
  if (control.easeHeld) world.farmerGap -= 40 * dt;
  if (control.sprintHeld) world.farmerGap += 25 * dt;
  if (player.dash > 0) world.farmerGap += 60 * dt;
  world.farmerGap = Math.max(20, Math.min(460, world.farmerGap));
  world.farmerSearching = world.farmerGap > 300;
  const wasAlarming = world.alarmOn;
  world.alarmOn = world.farmerGap < FARMER.closeGap;
  if (world.alarmOn && !wasAlarming) events |= EVENT_ALARM;

  if (world.farmerGap <= FARMER.catchGap && !world.over) {
    world.over = true;
    world.screen = SCREEN_CAUGHT;
    events |= EVENT_CAUGHT;
  }

  // Score and the win.
  world.score = Math.floor(world.distanceFeet) + world.corn * 10 + world.bonus;
  if (world.distanceFeet >= TOTAL_FEET && !world.over) {
    world.over = true;
    world.won = true;
    world.screen = SCREEN_ESCAPED;
    world.bonus += 500;
    world.score = Math.floor(world.distanceFeet) + world.corn * 10 + world.bonus;
    events |= EVENT_ESCAPED;
  }
  return events;
}

/** A simple autopilot for the staged screenshot scenes: jump the jumps,
 *  slide the knives, hide when the farmer is close and a haystack is near.
 *  A jump fired ~170 px out lands the turkey over the obstacle; the double
 *  jump stretches the airtime over the wide ones. */
export function autopilotControl(world) {
  const player = world.player;
  const box = playerBox(player);
  let jumpEdge = false;
  let slideHeld = false;
  let nearestJump = Infinity;
  for (const o of world.obstacles) {
    const ahead = o.x - (player.x + PLAYER.width);
    if (ahead < -40 || ahead > 320) continue;
    if (o.type === 'knife') {
      if (o.phase >= 0.4 && ahead < 200 && nearestJump > 280) slideHeld = true;
    } else if (o.kind === 'jump') {
      if (ahead < nearestJump) nearestJump = ahead;
      // A jump started ~170 px out puts the turkey over the obstacle; the
      // double jump, fired while still airborne and close, stretches the
      // airtime over the wide ones (oven, crate).
      if (ahead < 170) {
        if (player.onGround) jumpEdge = true;
        else if (player.jumps < 2 && ahead < 110) jumpEdge = true;
      }
    }
  }
  if (!jumpEdge && player.onGround && nearestJump > 300) {
    for (const p of world.pickups) {
      if (p.type === 'corn' && !p.taken && p.y < VIEW.groundY - 120 && p.x - player.x > 40 && p.x - player.x < 200) {
        jumpEdge = true;
      }
    }
  }
  if (world.farmerGap < 200) {
    const stack = world.haystacks.find((h) => overlap(box, h));
    if (stack) slideHeld = true;
  }
  return { jumpEdge, slideHeld, sprintHeld: false, easeHeld: false };
}
