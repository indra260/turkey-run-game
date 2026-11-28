// Gobble Dash — deterministic screenshot states.
// One job: ?shot=start|play|end (and &seed=) puts the game into a
// fixed, readable pose so screenshots are reproducible renders.

import { stageAt } from './config.js';

export function parseShot() {
  const q = new URLSearchParams(window.location.search);
  const shot = q.get('shot');
  if (!shot) return null;
  const seed = Number(q.get('seed') || '1') || 1;
  return { shot, seed, outcome: q.get('outcome') || 'escaped' };
}

// Build the exact state a screenshot needs, before the first frame.
export function applyShot(game, shotInfo) {
  const { shot, seed, outcome } = shotInfo;
  if (shot === 'start') {
    game.state = 'title';
    game.best = 1250;
    return;
  }
  if (shot === 'play') {
    game.startRun(seed);
    // v4 pose: ACTION, not a lineup — the turkey is mid-jump clearing
    // the fence, wings flapping, a corn arc over the fence, every
    // mechanic visible at once (fence, pumpkin, haystack, knife).
    // v3 stood the turkey on the ground far from the obstacles, which
    // read as an empty field with props queued at the right edge.
    game.world.distance = 148;
    game.world.speed = 330;
    game.score = 740;
    game.corn = 6;
    game.farmer.gap = 118;
    game.farmer.suspicion = 1;
    game.world.entities = [
      { kind: 'fence', x: 252, y: 388, w: 26, h: 64, passed: false, bob: 0, bobPhase: 0 },
      { kind: 'corn', x: 306, y: 296, w: 26, h: 30, passed: false, bob: 0, bobPhase: 0.5 },
      { kind: 'corn', x: 340, y: 282, w: 26, h: 30, passed: false, bob: 0, bobPhase: 0.5 },
      { kind: 'corn', x: 374, y: 296, w: 26, h: 30, passed: false, bob: 0, bobPhase: 0.5 },
      { kind: 'pumpkin', x: 520, y: 412, w: 46, h: 40, passed: false, bob: 0, bobPhase: 0 },
      { kind: 'haystack', x: 648, y: 390, w: 70, h: 62, passed: false, bob: 0, bobPhase: 0, hideUsed: false },
      // v3: knife at x=800 (was 830) so the blade + red handle sit fully
      // inside the frame instead of clipping at the right edge.
      { kind: 'knife', x: 812, y: 390, w: 58, h: 30, passed: false, bob: 0, bobPhase: 0, swing: 0.3 },
    ];
    // Airborne over the fence: bottom edge ~70 px above the ground,
    // still rising, so the renderer stretches him and flaps the wing.
    game.turkey.y = 452 - 58 - 72;
    game.turkey.vy = -320;
    game.turkey.onGround = false;
    game.turkey.runTime = 1.2;
    game.farmer.runTime = 1.2;
    return;
  }
  if (shot === 'end') {
    game.startRun(seed);
    game.score = 2480;
    game.corn = 14;
    game.distance = outcome === 'escaped' ? 1000 : 612;
    game.world.distance = game.distance;
    // Keep the stage in step with the distance: v1 set the distance
    // directly, so an escape at 1000 m rendered in farmyard colours
    // instead of the woods, and a 612 m catch in farmyard, not barn.
    game.world.stage = stageAt(game.distance);
    game.best = 2480;
    // v4: on the CAUGHT cover the farmer must be fully in frame and
    // visibly ON the turkey — at the default start gap (160) he hangs
    // half off the left edge, so the "caught" story doesn't read.
    if (outcome === 'caught') game.farmer.gap = 74;
    game.turkey.runTime = 2.3;
    game.farmer.runTime = 2.3;
    game.finish(outcome);
  }
}
