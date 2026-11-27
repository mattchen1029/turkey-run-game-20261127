// Gobble Run — configuration: field, physics, stages and tuning.
// One job: every number the game balances on lives here, so tuning never
// means hunting through the world or the renderer.
export const VIEW = { width: 960, height: 540, groundY: 460 };

export const PLAYER = {
  x: 180,
  width: 62,
  height: 50,
  slideHeight: 26,
  gravity: 2200,
  jumpVelocity: -780,
  doubleJumpVelocity: -660,
  baseSpeed: 265,
  sprintBonus: 70,
  easePenalty: 110,
  slideSeconds: 0.55,
  invulnSeconds: 1.3,
};

export const FARMER = {
  width: 66,
  height: 92,
  startGap: 340,
  catchGap: 26,
  closeGap: 150,
  hitGain: 78,
  cornLoss: 14,
  featherLoss: 190,
  hideLoss: 250,
  driftBack: 7,
  driftForward: 4,
};

export const STAGES = [
  {
    name: 'THE FARMYARD',
    sub: 'Stage 1 — run for the barn',
    lengthFeet: 900,
    speed: 265,
    gapMin: 300,
    gapMax: 520,
    sky: ['#ffd9a0', '#ffbe78'],
    ground: '#c98f4e',
    grass: '#7fae4c',
    obstacles: ['fence', 'haybale', 'pumpkin', 'puddle'],
  },
  {
    name: 'THE BARN',
    sub: 'Stage 2 — through the dark barn',
    lengthFeet: 900,
    speed: 300,
    gapMin: 270,
    gapMax: 470,
    sky: ['#8a5a3c', '#5d3a28'],
    ground: '#6e4a2f',
    grass: '#5d7a35',
    obstacles: ['crate', 'knife', 'haybale', 'pumpkin'],
  },
  {
    name: 'THE KITCHEN',
    sub: 'Stage 3 — past the oven, out the door',
    lengthFeet: 900,
    speed: 335,
    gapMin: 240,
    gapMax: 430,
    sky: ['#f7c873', '#e8965a'],
    ground: '#a0663a',
    grass: '#8a6a3f',
    obstacles: ['oven', 'knife', 'pot', 'table', 'puddle'],
  },
];

export const TOTAL_FEET = STAGES.reduce((sum, stage) => sum + stage.lengthFeet, 0);
export const PX_PER_FOOT = 12;

export const OBSTACLES = {
  fence: { width: 34, height: 56, kind: 'jump' },
  haybale: { width: 58, height: 46, kind: 'jump' },
  pumpkin: { width: 52, height: 40, kind: 'jump' },
  puddle: { width: 90, height: 12, kind: 'slow' },
  crate: { width: 56, height: 64, kind: 'jump' },
  knife: { width: 30, height: 150, kind: 'slide' },
  oven: { width: 64, height: 96, kind: 'jump' },
  pot: { width: 48, height: 44, kind: 'jump' },
  table: { width: 84, height: 58, kind: 'jump' },
};

export const PICKUPS = {
  corn: { width: 26, height: 30, score: 10 },
  feather: { width: 34, height: 30, score: 25 },
  pie: { width: 34, height: 30, score: 50 },
};

export const HAYSTACK = { width: 84, height: 70, hideSeconds: 2.5 };
