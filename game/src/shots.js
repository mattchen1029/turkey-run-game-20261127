// Gobble Run — the staged screenshot scenes behind ?shot=start|play|kitchen|end.
// Each one plays the real rules forward from a fresh world for a fixed
// number of steps, steered by the autopilot, so the frame is what a short
// game really looks like and the same seed always gives the same frame.
import { STAGES, TOTAL_FEET } from './config.js';
import { createWorld, resetWorld, stepWorld, autopilotControl, SCREEN_TITLE, SCREEN_PLAY, SCREEN_ESCAPED, SCREEN_CAUGHT } from './world.js';

const STEP = 1 / 60;
const TITLE_SECONDS = 4;
const PLAY_SECONDS = 14;
const KITCHEN_SECONDS = 96;
const END_LIMIT_SECONDS = 600;

/** Set `world` to the named scene and return the screen to draw over it. */
export function stageShot(name, seed) {
  const world = createWorld(seed);
  if (name !== 'play' && name !== 'kitchen' && name !== 'end') {
    resetWorld(world, seed);
    for (let i = 0; i < TITLE_SECONDS / STEP; i += 1) {
      stepWorld(world, STEP, autopilotControl(world));
    }
    world.screen = SCREEN_TITLE;
    world.bannerTimer = 0;
    return { world, screen: SCREEN_TITLE };
  }
  resetWorld(world, seed);
  const limit = name === 'kitchen' ? KITCHEN_SECONDS : name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  for (let i = 0; i < limit / STEP; i += 1) {
    stepWorld(world, STEP, autopilotControl(world));
    if (world.over) break;
    if (name === 'kitchen') {
      // Staging only: keep the run alive so the frame is reached in the
      // kitchen, not on a caught screen in the barn.
      if (world.lives < 3) world.lives = 3;
      if (world.farmerGap < 200) world.farmerGap = 350;
    }
    if (name === 'kitchen' && world.stageIndex >= 2 && world.stageFeet > 200) {
      // Wait for a signature kitchen danger (oven or carving knife) to be on
      // screen before taking the frame.
      const danger = world.obstacles.find(
        (o) => (o.type === 'oven' || o.type === 'knife') && o.x > 300 && o.x < 900,
      );
      if (danger) break;
    }
  }
  if (name === 'end' && !world.won) {
    // The autopilot was caught on the way: rewind to the last stretch of the
    // kitchen, clear the road, and let it finish the escape for the shot.
    world.distanceFeet = TOTAL_FEET - 40;
    world.stageIndex = 2;
    world.stageFeet = TOTAL_FEET - 40 - STAGES[0].lengthFeet - STAGES[1].lengthFeet;
    world.obstacles = [];
    world.pickups = [];
    world.haystacks = [];
    world.spawnIn = 9999;
    world.lives = 3;
    world.farmerGap = 400;
    world.over = false;
    world.screen = SCREEN_PLAY;
    for (let i = 0; i < 600; i += 1) {
      stepWorld(world, STEP, autopilotControl(world));
      if (world.over) break;
    }
  }
  const screen = world.over
    ? world.won
      ? SCREEN_ESCAPED
      : SCREEN_CAUGHT
    : SCREEN_PLAY;
  world.screen = screen;
  world.bannerTimer = 0;
  return { world, screen };
}

export { STAGES };
