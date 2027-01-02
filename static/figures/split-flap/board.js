// A 2 x 20 display that moves the way flappy-worker-v4 does: every letter runs to its magnet, then counts steps.
import { ALPHABET, HOME, N, STEPS, STEP_TIME } from "./model.js";
import { COLOURS, GLYPHS } from "./glyphs.js";
const COLS = 20, ROWS = 2, WAKE = 0.2;           // the worker wakes its motor 200 ms before it moves
const INK = { green: "#3fa56a", red: "#d2483f", yellow: "#e3b53a", purple: "#8a5bc0", white: "#f1efe8" };
const canvas = document.querySelector("canvas"), ctx = canvas.getContext("2d"), live = document.querySelector("[aria-live]"), form = document.querySelector("form"), input = document.querySelector("input");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const stepOf = (i) => Math.floor((i * STEPS) / N);
const at = new Array(STEPS).fill(0).map((_, s) => { let i = 0; while (i + 1 < N && stepOf(i + 1) <= s) i++; return i; });
const cells = Array.from({ length: COLS * ROWS }, () => ({ step: 0, left: 0, shown: 0, from: 0, t: 1, goal: 0 }));
const paths = Object.fromEntries(Object.entries(GLYPHS).map(([c, d]) => [c, new Path2D(d)]));
const MESSAGES = ["HI, I'M FLAPPY", "TYPE SOMETHING BELOW", "THE MOTOR IS INSIDE  THE BARREL", "pppppwwwwwpppppwwwwwwwwwwpppppwwwwwppppp"];

function layout(text) {                          // wrap on words, then pad each row
  if (text.length === 40) return text;
  const rows = [""]; for (const word of text.split(" ")) { const r = rows.length - 1; if (rows[r] === "" ) rows[r] = word.slice(0, COLS); else if ((rows[r] + " " + word).length <= COLS) rows[r] += " " + word; else if (rows.length < ROWS) rows.push(word.slice(0, COLS)); }
  while (rows.length < ROWS) rows.push("");
  return rows.slice(0, ROWS).map((r) => r.padStart(r.length + ((COLS - r.length) >> 1)).padEnd(COLS)).join("");
}
function send(text) {
  const msg = layout(text);
  [...msg].forEach((ch, i) => {
    const c = cells[i], goal = Math.max(0, ALPHABET.indexOf(ch));
    if (goal === c.goal) return;                 // the worker skips a letter it already shows
    const now = (c.step + c.left) % STEPS, home = ((HOME - now + STEPS) % STEPS) || STEPS, out = ((stepOf(goal) - HOME + STEPS) % STEPS) || STEPS;
    c.goal = goal; c.left += home + out;
    if (still.matches) { c.step = stepOf(goal); c.left = 0; c.shown = c.from = goal; c.t = 1; }
  });
  wait = WAKE; live.textContent = msg.replace(/[a-z]/g, "").replace(/\s+/g, " ").trim(); run();
}
let W = 0, cw = 0, ch = 0, gap = 0, dpr = 1;
function fit() {
  const w = canvas.parentElement.clientWidth - 28; if (w < 50) return;
  dpr = Math.min(3, devicePixelRatio || 1); W = w; gap = Math.max(2, w * 0.007); cw = (w - gap * (COLS - 1)) / COLS; ch = cw * 1.62;
  const h = ch * ROWS + gap * 3.5; canvas.width = w * dpr; canvas.height = h * dpr; canvas.style.height = h + "px"; draw();
}
function half(i, top, x, y, squash, shade) {
  const c = ALPHABET[i], mid = y + ch / 2;
  ctx.save(); ctx.translate(x, mid); ctx.scale(1, squash); ctx.beginPath(); ctx.rect(0, top ? -ch / 2 : 0, cw, ch / 2); ctx.clip();
  ctx.fillStyle = `rgb(${shade},${shade + 1},${shade + 4})`; ctx.fillRect(0, -ch / 2, cw, ch);
  if (COLOURS[c]) { ctx.fillStyle = INK[COLOURS[c]]; ctx.fillRect(cw * 0.09, -ch * 0.44, cw * 0.82, ch * 0.88); }
  else if (paths[c]) { const s = (cw * 0.66) / 30, v = (ch * 0.7) / 50; ctx.translate(cw / 2 - 15 * s, -25 * v); ctx.scale(s, v); ctx.strokeStyle = "#f1efe8"; ctx.lineWidth = 5; ctx.lineJoin = "round"; ctx.stroke(paths[c]); }
  ctx.restore();
}
function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, 999);
  cells.forEach((c, n) => {
    const x = (n % COLS) * (cw + gap), y = Math.floor(n / COLS) * (ch + gap * 3.5), t = c.t;
    half(c.shown, true, x, y, 1, 33); half(t < 1 ? c.from : c.shown, false, x, y, 1, 30);
    if (t < 0.5) half(c.from, true, x, y, Math.cos(t * Math.PI), 44); else if (t < 1) half(c.shown, false, x, y, -Math.cos(t * Math.PI), 48);
    ctx.fillStyle = "#0a0a0b"; ctx.fillRect(x, y + ch / 2 - 0.5, cw, 1);
  });
}
let raf = 0, last = 0, seen = false, wait = 0, beat = 0, idle = 0, next = 0, touched = false;
function tick(now) {
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
  if (wait > 0) wait -= dt; else beat += dt / STEP_TIME;
  const n = Math.floor(beat); beat -= n; let busy = wait > 0;
  for (const c of cells) {
    for (let i = 0; i < n && c.left; i++) { c.left--; c.step = (c.step + 1) % STEPS; const s = at[c.step]; if (s !== c.shown) { c.from = c.shown; c.shown = s; c.t = 0; } }
    if (c.t < 1) c.t = Math.min(1, c.t + dt / 0.075);
    if (c.left || c.t < 1) busy = true;
  }
  draw();
  if (!busy) { idle += dt; if (!touched && idle > 3.2) { idle = 0; send(MESSAGES[next++ % MESSAGES.length]); } } else idle = 0;
  raf = seen && (busy || !touched) ? requestAnimationFrame(tick) : 0;
}
function run() { if (still.matches) { draw(); return; } if (!raf && seen) { last = 0; raf = requestAnimationFrame(tick); } }
form.addEventListener("submit", (e) => { e.preventDefault(); touched = true; send(input.value.toUpperCase().trim()); input.select(); });
input.addEventListener("focus", () => { touched = true; });
new ResizeObserver(fit).observe(canvas.parentElement);
new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(canvas);
const first = layout(MESSAGES[next++]); [...first].forEach((c, i) => { const g = Math.max(0, ALPHABET.indexOf(c)); Object.assign(cells[i], { step: stepOf(g), shown: g, from: g, goal: g }); });
fit();
