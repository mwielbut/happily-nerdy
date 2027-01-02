// One letter of the display. x runs along the shaft, +y is the front, z is up, in millimetres from the axis.
// Sizes come from barrel_left_v3, barrel_right_v4, motor_mount_v4 and front_mount_v4, and the parts list.
import * as k from "./iso-kit.js";
import * as M from "./model.js";
import { COLOURS, GLYPHS } from "./glyphs.js";
import { RD, circle, maker, rect } from "./solid.js";

const P = k.fitProjection([[-60, 0, 0], [170, 0, 0], [0, 40, 70], [0, 0, -80]], 600, 430, { pad: 10, azimuth: 55, elevation: 24 });
const { V, sheet, X, Y, dots, at, d2 } = maker(P);
const iso = (p) => k.iso(p, P);
const FRONT = 23.5;                    // front fold of the bracket
const PLATE = 57;                      // inner face of the bracket: 2 mm clear of the open ring
const MOTOR = [PLATE - 42, PLATE];     // NEMA 8, 20 x 20 x 42

// ---------- what each view does ----------
const POSES = [
  { flaps: 1, front: 0, motor: 0, disc: 0, hub: 0, ring: 0, plate: 0, board: 0, screws: 0 },
  { flaps: 0, front: 62, motor: 0, disc: 0, hub: 0, ring: 0, plate: 0, board: 0, screws: 0 },
  { flaps: 0, front: 62, motor: 74, disc: 0, hub: 0, ring: 0, plate: 74, board: 0, screws: 0 },
  { flaps: 0, front: 62, motor: 46, disc: -40, hub: -20, ring: 20, plate: 92, board: -30, screws: 128 },
];
const VIEWS = [[0.86, 35, -12, -11], [0.9, 34, -12, -11], [0.76, 70, -12, -12], [0.68, 74, -14, -10]]; // zoom, then the point to centre
const SAY = [
  "<b>Nothing sticks out.</b> The barrel is 55 mm wide and the motor adds nothing to that, so letters can sit 75 mm apart.",
  "<b>The barrel turns. The motor doesn't.</b> The black block hanging inside the spinning barrel is the whole motor, 42 mm long in a 49 mm gap.",
  "<b>The right-hand disc is only a ring.</b> That leaves a hole big enough for the motor to slide through. It's held by its back end, so its shaft points into the barrel.",
  "<b>The left-hand disc does the driving.</b> A small metal hub clamps the motor shaft and screws to the disc. Four nylon standoffs carry the turn across to the ring.",
];

// ---------- fixed outlines ----------
const big = [0, 1, 2, 3].map((i) => i * 90 * RD);
const ringInner = Array.from({ length: 144 }, (_, i) => { const a = (i / 144) * 2 * Math.PI, d = Math.min(...[1, 3, 5, 7].map((q) => Math.abs(((a - (q * Math.PI) / 4 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI))); const s = 18.1 * Math.sin(d); let r = 18.86; if (Math.abs(s) < 3.4 && d < 1) r = Math.min(r, 18.1 * Math.cos(d) - Math.sqrt(3.4 ** 2 - s * s)); return [r, a]; });
const spin = (pts, t) => pts.map(([r, a]) => [r * Math.cos(a + t), r * Math.sin(a + t)]);
const oct = (h, c) => [[-h + c, -h], [h - c, -h], [h, -h + c], [h, h - c], [h - c, h], [-h + c, h], [-h, h - c], [-h, -h + c]];
const pinHoles = (t) => Array.from({ length: M.N }, (_, i) => { const a = (i * M.PITCH + M.REST) * RD + t; return [M.R * Math.cos(a), M.R * Math.sin(a)]; });

const glyph = (c) => (COLOURS[c] ? `<rect class="sf-block" data-c="${COLOURS[c]}" x="-22" y="-60" width="44" height="120"/>` : GLYPHS[c] ? `<path class="sf-ink" transform="scale(1.3 1.24) translate(-15 -25)" d="${GLYPHS[c]}"/>` : "");
const zoom = document.querySelector("[data-zoom]");
zoom.innerHTML = `<defs><clipPath id="top"><rect x="-27" y="${-M.H}" width="54" height="${M.H + M.E}"/></clipPath><clipPath id="bot"><rect x="-27" y="${-M.E}" width="54" height="${M.H + M.E}"/></clipPath></defs>` + ["board", "disc", "behind", "core", "before", "ring", "plate", "front", "out", "marks"].map((n) => `<g data-l="${n}"></g>`).join("");
const L = Object.fromEntries([...zoom.querySelectorAll("[data-l]")].map((g) => [g.dataset.l, g]));
const NS = "http://www.w3.org/2000/svg";
const flaps = [...M.ALPHABET].map((c, i) => {
  const g = document.createElementNS(NS, "g");
  g.innerHTML = `<path class="sf-face"/><g><g clip-path="url(#top)"><g transform="translate(0 ${M.E})">${glyph(c)}</g></g><g clip-path="url(#bot)"><g transform="translate(0 ${-M.E})">${glyph(M.ALPHABET[(i + 1) % M.N])}</g></g></g><path class="sf-side"/>`;
  const [face, print, side] = g.children;
  return { g, face, side, print, up: print.children[0], down: print.children[1] };
});

// ---------- flaps ----------
const O = iso([0, 0, 0]), axis = (p) => { const q = iso(p); return [q[0] - O[0], q[1] - O[1]]; };
const UX = axis([1, 0, 0]), UY = axis([0, 1, 0]), UZ = axis([0, 0, 1]), VIEW = [V[1], V[2]], MID = 27.5;
const p3 = (x, y, z) => [O[0] + x * UX[0] + y * UY[0] + z * UZ[0], O[1] + x * UX[1] + y * UY[1] + z * UZ[1]];
const SHAPE = [[-24, -M.E], [24, -M.E], [24, -0.8], [27, -0.8], [27, 0.8], [24, 0.8], [24, 17], [27, 17], [27, M.H - 2], [25, M.H], [-25, M.H], [-27, M.H - 2], [-27, 17], [-24, 17], [-24, 0.8], [-27, 0.8], [-27, -0.8], [-24, -0.8]];
function drawFlap(n, f) {
  const hy = M.R * Math.cos(f.theta * RD), hz = M.R * Math.sin(f.theta * RD), c = Math.cos(f.psi * RD), s = Math.sin(f.psi * RD);
  n.face.setAttribute("d", d2(SHAPE.map(([x, t]) => p3(MID + x, hy + c * t, hz + s * t)), true));
  n.side.setAttribute("d", d2([p3(MID + 27, hy + c * 17, hz + s * 17), p3(MID + 27, hy + c * (M.H - 2), hz + s * (M.H - 2))]));
  const front = s * VIEW[0] - c * VIEW[1] > 0, ny = front ? s : -s, nz = front ? -c : c, lum = Math.round(25 + 27 * Math.max(0, ny * 0.35 + nz * 0.94));
  n.face.setAttribute("fill", `rgb(${lum},${lum + 1},${lum + 4})`);
  const g = front ? -1 : 1, o = p3(MID, hy, hz);
  n.print.setAttribute("transform", `matrix(${[UX[0], UX[1], (c * UY[0] + s * UZ[0]) * g, (c * UY[1] + s * UZ[1]) * g, ...o].map((v) => v.toFixed(4)).join(" ")})`);
  n.up.style.display = front ? "" : "none"; n.down.style.display = front ? "none" : "";
  return hy + c * M.H > FRONT + 1;
}

// ---------- hard parts ----------
const shift = (pts, s) => pts.map(([a, b]) => [a + s[0], b + s[1]]);
function bar(x0, x1, y, z, r, cls, n = 12) { return x1 <= x0 ? "" : sheet(X(y, z), circle(0, 0, r, n, 0.26), [], x0, x1, cls); }
function motorPart(x0, x1, dx) {        // the motor between two x planes: end caps and laminations
  const out = [], [a, b] = [MOTOR[0] + dx, MOTOR[1] + dx];
  const span = (s0, s1, h, c, cls) => { const lo = Math.max(s0, x0), hi = Math.min(s1, x1); if (hi > lo + 0.01) out.push(sheet(X(), oct(h, c), [], lo, hi, cls)); };
  span(a - 1.5, a, 7.5, 2.2, "bright"); span(a, a + 8, 10, 2.4, "bright"); span(a + 8, a + 32, 9.8, 2.2, "steel"); span(a + 32, b, 10, 2.4, "bright");
  return out.join("");
}
const winds = [[0, "#1b1c1f"], [1, "#2f8f5b"], [2, "#c8403a"], [3, "#3a62c4"]];
function parts(pose, t) {
  const half = (front) => [1, 3, 5, 7].map((q) => (q * Math.PI) / 4 + t).filter((a) => (Math.cos(a) * VIEW[0] + Math.sin(a) * VIEW[1] > 0) === front).map((a) => bar(3, 52, 18.1 * Math.cos(a), 18.1 * Math.sin(a), 3, "nylon", 6)).join("");
  const d = pose.disc, h = pose.hub, r = pose.ring, m = pose.motor, pl = PLATE + pose.plate, RING = [52 + r, 55 + r];
  // far disc: spokes, four windows, 52 pin holes
  L.disc.innerHTML = sheet(X(), circle(0, 0, 28.5, 96), big.map((a) => circle(16.2 * Math.cos(a + t), 16.2 * Math.sin(a + t), 7.42, 36)), d, 3 + d, "acrylic", dots(X(), 3 + d, pinHoles(t), 0.95) + (d ? dots(X(), 3 + d, [1, 3, 5, 7].map((q) => [18.1 * Math.cos((q * Math.PI) / 4 + t), 18.1 * Math.sin((q * Math.PI) / 4 + t)]), 1.55) : ""));
  const bolts = [1, 3, 5, 7].map((q) => [8 * Math.cos((q * Math.PI) / 4 + t), 8 * Math.sin((q * Math.PI) / 4 + t)]);
  const hub = `<g data-part="hub">${sheet(X(), circle(0, 0, 11, 48), [], 3 + h, 7 + h, "bright", dots(X(), 7 + h, bolts, 1.3))}${sheet(X(), circle(0, 0, 5.5, 28), [], 7 + h, 15 + h, "bright", pose.hub ? dots(X(), 15 + h, [[0, 0]], 2) : "")}</g>`;
  const shaft = m ? bar(MOTOR[0] + m - 13.5, MOTOR[0] + m - 1.5, 0, 0, 2, "bright", 16) : "";
  const shaftBefore = MOTOR[0] + m - 13.5 < RING[1], inside = motorPart(-99, RING[0], m), outside = motorPart(RING[0], 999, m);
  L.core.innerHTML = half(false) + hub + (shaftBefore ? shaft : "") + `<g data-part="motor">${inside}</g>` + half(true);
  const mag = [[26.3 * Math.cos(t + 2.2), 26.3 * Math.sin(t + 2.2)]];
  L.ring.innerHTML = sheet(X(), circle(0, 0, 28.5, 96), [spin(ringInner, t)], RING[0], RING[1], "acrylic", dots(X(), RING[1], pinHoles(t), 0.95) + dots(X(), RING[1], [1, 3, 5, 7].map((q) => [18.1 * Math.cos((q * Math.PI) / 4 + t), 18.1 * Math.sin((q * Math.PI) / 4 + t)]), 2.5, "magnet") + dots(X(), RING[1], mag, 1.1, "magnet"))
    + (shaftBefore ? "" : shaft) + `<g data-part="motor">${outside}</g>`;
  // bracket: back leaf, then side plate with its windows, sensor slot and motor pattern
  const q = pl + 1.6;
  L.board.innerHTML = `<g data-part="board">${sheet(Y(), rect(-28.4, q - 54.6, 46.4, q - 2.6), [], -61.8 + pose.board, -60.2 + pose.board, "pcb")}</g>` + sheet(Y(), rect(-69.5, q - 56.5, 46.7, q), [rect(-58.8, q - 44.5, 41.6, q - 35.1), rect(-58.8, q - 23.2, 41.6, q - 13.8)], -55.2, -53.6, "alu");
  const plug = sheet(X(), rect(-51, -4.5, -41.5, 6.5, 0.8), [], q, q + 5, "nylon");
  const wires = plug + winds.map(([i, c]) => `<path class="wire" stroke="${c}" d="M${iso([q, -3.6 + i * 2.4, 10])}C${iso([q + 20, -3.6 + i * 2.4, 11])} ${iso([q + 12, -32, 8 - i * 2.7])} ${iso([q + 2.5, -41.5, 5 - i * 2.7])}"/>`).join("");
  const screwX = PLATE + pose.screws;
  const screws = [[-8, -8], [-8, 8], [8, -8], [8, 8]].map(([y, z]) => (pose.screws ? bar(screwX - 38, screwX, y, z, 1, "bright", 10) : "") + bar(pose.screws ? screwX : q, (pose.screws ? screwX : q) + 1.8, y, z, 1.9, "bright", 18)).join("");
  L.plate.innerHTML = sheet(X(), rect(-53.6, -69.5, FRONT, 46.7), [rect(-40.4, -60.5, 9, -18.9, 1), rect(-40.4, 23.2, 9, 42.4, 1), rect(-40.4, -4.5, -12.2, 4.5, 1), circle(0, 0, 3.5, 24), rect(-5.5, 8, 5.5, 12, 1.9)], pl, q, "alu", dots(X(), q, pose.screws ? [[-8, -8], [-8, 8], [8, -8], [8, 8]] : [], 1.05))
    + `<g data-part="sensor">${sheet(X(), [...circle(-29.9, 0, 5.4, 28).map(([y, z]) => [y, z + Math.sign(z || 1) * 7.5])], [], q, q + 3, "steel", dots(X(), q + 3, [[-29.9, 8.3], [-29.9, -8.3]], 1.9, "magnet"))}</g>` + wires + screws
    + sheet(Y(), rect(-69.5, q, 46.7, q + 10), [], FRONT - 1.6, FRONT, "alu");
  const f = pose.front, hide = Math.max(0, 1 - f / 45);
  L.front.style.display = hide ? "" : "none"; L.front.style.opacity = hide;
  L.front.innerHTML = hide ? sheet(Y(), rect(-72, -4.8, 55, 70.2, 1), [rect(-61.2, -1, 43.8, 56, 0.6)], FRONT + f, FRONT + 1.6 + f, "alu", dots(Y(), FRONT + 1.6 + f, [[49.8, 27], [-66.6, 27], [-8.7, 64]], 1.5)) : "";
}

// ---------- running it ----------
const still = matchMedia("(prefers-reduced-motion: reduce)");
const drum = M.drumAt(19), pose = { ...POSES[0] }, view = [...VIEWS[0]];
const buttons = [...document.querySelectorAll("[data-state]")], say = document.querySelector(".say"), read = document.querySelector("[data-read]");
let state = 0, steps = drum.s, beat = 0, seq = "", touched = false, clock = 0;
const ease = (a, b, dt) => (Math.abs(b - a) < 0.005 ? b : a + (b - a) * (1 - Math.exp(-dt * 4.5)));
function draw() {
  parts(pose, -drum.s * M.STEP_DEG * RD);
  const show = pose.flaps > 0.01;
  for (const n of ["behind", "before", "out"]) { L[n].style.display = show ? "" : "none"; L[n].style.opacity = pose.flaps; }
  if (show) {
    const out = drum.flaps.map((f, i) => drawFlap(flaps[i], f)), order = M.orderOf(drum.flaps, VIEW), sig = order.map((i) => (out[i] ? "o" : "") + i).join();
    if (sig !== seq) { seq = sig; const a = [], b = [], c = []; let past = false; for (const i of order) { if (i === M.N) { past = true; continue; } (out[i] ? c : past ? b : a).push(flaps[i].g); } L.behind.replaceChildren(...a); L.before.replaceChildren(...b); L.out.replaceChildren(...c); }
  }
  const c = iso(view.slice(1)), z = view[0];
  zoom.setAttribute("transform", `translate(${(300 - c[0] * z).toFixed(2)} ${(222 - c[1] * z).toFixed(2)}) scale(${z.toFixed(4)})`);
  read.textContent = state === 3 ? "" : `step ${Math.floor(((drum.s % 200) + 200) % 200)} of 200`;
}
function go(n) { state = n; buttons.forEach((b, i) => b.setAttribute("aria-pressed", i === n)); say.innerHTML = SAY[n]; if (still.matches) { Object.assign(pose, POSES[n]); VIEWS[n].forEach((v, i) => (view[i] = v)); draw(); } else run(); }
let raf = 0, last = 0, seen = false;
function tick(now) {
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now; clock += dt;
  for (const key in pose) pose[key] = ease(pose[key], POSES[state][key], dt);
  VIEWS[state].forEach((v, i) => (view[i] = ease(view[i], v, dt)));
  if (state < 3) { beat += dt / (state ? 0.08 : 0.16); while (beat >= 1) { beat--; steps++; } const e = Math.min(1, beat / 0.6); M.advance(drum, steps + e * e * (3 - 2 * e), dt * 0.5); if (steps >= 200) { steps -= 200; M.advance(drum, steps, 0, false); } }
  draw();
  if (!touched && clock > 7) { clock = 0; go((state + 1) % 4); }
  raf = seen ? requestAnimationFrame(tick) : 0;
}
function run() { if (!raf && seen && !still.matches) { last = 0; raf = requestAnimationFrame(tick); } }
buttons.forEach((b, i) => b.addEventListener("click", () => { touched = true; go(i); }));
new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { rootMargin: "60px" }).observe(document.querySelector(".card"));
const start = new URLSearchParams(location.search).get("view");
if (start) { touched = true; go(+start); Object.assign(pose, POSES[+start]); VIEWS[+start].forEach((v, i) => (view[i] = v)); } else go(0);
draw();
