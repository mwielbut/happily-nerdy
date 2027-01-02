// The split-flap mechanism as numbers. Lengths are about 1 mm, angles in degrees, time in seconds.
// Drum constants come from flappy-worker-v4 (200 full steps a turn, 10 ms high + 10 ms low per step, home at step 101).
export const ALPHABET = " ABCDEFGHIJKLMNOPQRSTUVWXYZg0123456789r.?-$'#yp,!@&w";
export const N = ALPHABET.length;
export const STEPS = 200;
export const STEP_TIME = 0.02;
export const HOME = 101;
export const PITCH = 360 / N;
export const STEP_DEG = 360 / STEPS;
export const R = 22.7;        // hinge circle, from barrel_left_v3.ai
export const H = 44;          // hinge to tip
export const E = 1;           // flap edge past the hinge
export const REST = 2.6;      // hinge angle of the standing flap at a stop, 0..1.8 more after rounding to whole steps
export const RELEASE = -0.6;  // hinge angle where the tip clears the lip
export const LIP = R * Math.sin((RELEASE * Math.PI) / 180) + H; // lip height above the axis
const RAD = Math.PI / 180;
const FALL = (3 * 9810) / (2 * H); // a thin plate swinging about one edge

export const stepOf = (index) => Math.floor((index * STEPS) / N);
export const wrap = (deg) => ((((deg + 180) % 360) + 360) % 360) - 180;
export const thetaOf = (i, s) => wrap(REST + i * PITCH - s * STEP_DEG);

// A hinge above the front leans back on its neighbours; below it, the flap hangs.
export function restAngle(theta) {
  return theta > RELEASE ? Math.max(theta, 0) + 90 : -90;
}

export function drumAt(index) {
  const s = stepOf(index);
  return { s, flaps: Array.from({ length: N }, (_, i) => ({ theta: thetaOf(i, s), psi: restAngle(thetaOf(i, s)), w: 0, air: false, hit: false })) };
}

// Move the drum to step position s and let every released flap swing for dt.
export function advance(drum, s, dt, calm = false) {
  drum.s = s;
  for (let i = 0; i < N; i++) {
    const f = drum.flaps[i];
    const before = f.theta;
    f.theta = thetaOf(i, s);
    if (calm) { f.psi = restAngle(f.theta); f.air = false; f.w = 0; continue; }
    if (before > RELEASE && before < 60 && f.theta <= RELEASE) { f.air = true; f.hit = false; f.psi = 88.5; f.w = -2 / RAD; }
    if (!f.air) { f.psi = restAngle(f.theta); continue; }
    const n = Math.max(1, Math.ceil(dt / 0.001));
    for (let j = 0; j < n; j++) {
      f.w -= (FALL * Math.cos(f.psi * RAD) * dt) / n / RAD;
      f.psi += (f.w * dt) / n;
      if (f.psi < -90) {
        f.psi = -90;
        f.hit = true;
        f.w *= -0.2;
        if (f.w < 60) { f.air = false; f.w = 0; break; }
      }
    }
  }
  return drum;
}

// The flap standing at the front: the last one the lip still holds.
export const standing = (s) => ((Math.ceil((s * STEP_DEG + RELEASE - REST) / PITCH + 1e-9) % N) + N) % N;

// Back-to-front order for the flaps. Every flap is a line in the (y, z) plane swept along x, so along
// the fixed view direction [vy, vz] any set of flaps that don't cross has an exact order.
// The drum's core joins in as a line across its middle, square to the view: index flaps.length.
export const CORE = 19;
export function orderOf(flaps, [vy, vz]) {
  const segs = flaps.map(({ theta, psi }) => {
    const hy = R * Math.cos(theta * RAD), hz = R * Math.sin(theta * RAD), cy = Math.cos(psi * RAD), cz = Math.sin(psi * RAD);
    const at = (t) => { const y = hy + cy * t, z = hz + cz * t; return [z * vy - y * vz, y * vy + z * vz]; };
    const a = at(-E), b = at(H);
    return a[0] < b[0] ? [a, b] : [b, a];
  });
  segs.push([[-CORE * Math.hypot(vy, vz), 0], [CORE * Math.hypot(vy, vz), 0]]);
  const depthAt = ([a, b], u) => (b[0] - a[0] < 1e-6 ? (a[1] + b[1]) / 2 : a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]));
  const after = segs.map(() => []), waits = segs.map(() => 0);
  for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) {
    const lo = Math.max(segs[i][0][0], segs[j][0][0]), hi = Math.min(segs[i][1][0], segs[j][1][0]);
    if (hi - lo < 0.02) continue;
    const u = (lo + hi) / 2;
    if (depthAt(segs[i], u) < depthAt(segs[j], u)) { after[i].push(j); waits[j]++; } else { after[j].push(i); waits[i]++; }
  }
  const mid = segs.map(([a, b]) => a[1] + b[1]);
  const open = segs.map((_, i) => i).filter((i) => !waits[i]);
  const out = [];
  const done = new Set();
  while (out.length < segs.length) {
    if (!open.length) { // crossing flaps (never at rest): fall back to depth
      let best = -1;
      for (let i = 0; i < segs.length; i++) if (!done.has(i) && (best < 0 || waits[i] < waits[best] || (waits[i] === waits[best] && mid[i] < mid[best]))) best = i;
      open.push(best); waits[best] = 0;
    }
    let pick = 0;
    for (let i = 1; i < open.length; i++) if (mid[open[i]] < mid[open[pick]]) pick = i;
    const i = open.splice(pick, 1)[0];
    if (done.has(i)) continue;
    done.add(i); out.push(i);
    for (const j of after[i]) if (--waits[j] === 0 && !done.has(j)) open.push(j);
  }
  return out;
}
