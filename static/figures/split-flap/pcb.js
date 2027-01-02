// The V4 worker board. Positions in mm from the board corner, read from Flappy-V4-Worker.kicad_pcb.
import * as k from "./iso-kit.js";
import { TRACES } from "./traces.js";
import { SCHEMATIC } from "./schematic.js";
import { circle, maker, rect } from "./solid.js";
const P = k.fitProjection([[0, 0, 0], [52, 0, 0], [0, 75, 0], [52, 75, 0], [30, 0, 16]], 600, 400, { pad: 46, azimuth: 52, elevation: 38 });
const { sheet, V } = maker(P), iso = (p) => k.iso(p, P), KS = Math.hypot(...["0", "1"].map((i) => iso([0, 0, 1])[i] - iso([0, 0, 0])[i])) / Math.cos((38 * Math.PI) / 180);
const Z = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };
const box = (x0, y0, x1, y1, z0, z1, cls, r = 0) => sheet(Z, rect(x0, y0, x1, y1, r), [], z0, z1, cls);
const cyl = (x, y, r, z0, z1, cls, n = 32) => sheet(Z, circle(x, y, r, n), [], z0, z1, cls);
const row = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const T = 1.6, H = T + 8.5;                       // board top, and the height of the sockets
// a breakout board on two rows of sockets
const module = (x0, y0, x1, y1, rows, n, cls, chips) => rows.map(([a, b]) => box(...a, ...b, T, H, "steel")).join("") + box(x0, y0, x1, y1, H, H + 1.6, cls, 1)
  + rows.map(([a, b]) => { const along = b[1] - a[1] > b[0] - a[0]; return row(n, (i) => { const t = (i + 0.5) / n, x = along ? (a[0] + b[0]) / 2 : a[0] + (b[0] - a[0]) * t, y = along ? a[1] + (b[1] - a[1]) * t : (a[1] + b[1]) / 2; return cyl(x, y, 0.62, H + 1.6, H + 2.5, "bright", 10); }); }).join("") + chips;
const PARTS = [
  { id: "power", name: "Terminal block", key: 99, say: "<b>Power and message, daisy-chained.</b> There are two pins each for 12 volts, ground and the message line: one pair in, one pair out. Each board feeds the next.",
    draw: () => box(23.1, 55.6, 45.6, 65.6, T, T + 9, "lime") + row(6, (i) => box(25 + i * 3.5 - 0.4, 62.6, 25 + i * 3.5 + 1.9, 64.6, T + 9, T + 11, "orange", 0.3) + cyl(25.6 + i * 3.5, 58.4, 0.9, T + 9, T + 9.05, "steel", 14)) },
  { id: "brain", name: "Microcontroller", say: "<b>An ItsyBitsy 32u4 for every letter.</b> It hears the whole message, picks out the one character that belongs to it, and works out how far to turn.",
    draw: () => module(29.2, 11.8, 47, 47.8, [[[29.3, 12.4], [31.7, 47.2]], [[44.5, 12.4], [46.9, 47.2]]], 14, "blue", box(34.2, 27, 41.2, 34, H + 1.6, H + 2.6, "steel", 0.4) + box(34.4, 42.6, 41.6, 48.6, H + 1.6, H + 4.3, "bright", 0.5) + box(36.3, 16, 39.9, 19.4, H + 1.6, H + 3, "bright", 0.3)) },
  { id: "driver", name: "Motor driver", say: "<b>A Pololu A4988.</b> Every pulse from the microcontroller becomes one motor step, 1.8 degrees. Its reset pin lets the board switch the motor off between messages so it stays cool. Direction is wired straight to 5 volts, because a barrel only ever turns one way.",
    draw: () => module(3.2, 22.3, 23.5, 37.5, [[[3.4, 22.5], [23.3, 24.7]], [[3.4, 35.1], [23.3, 37.3]]], 8, "green", box(10.8, 27.2, 16, 32.4, H + 1.6, H + 2.6, "steel", 0.3) + cyl(20, 30, 1.7, H + 1.6, H + 3, "bright", 20)) },
  { id: "sensor", name: "Sensor plug", say: "<b>The hall sensor plugs in here.</b> It reads low when the barrel's magnet swings past, which tells the board exactly where the barrel is.",
    draw: () => box(2.8, 9.3, 13.8, 14.7, T, T + 7, "nylon") + box(3.8, 10.3, 12.8, 13.7, T + 7, T + 7.02, "cavity") + row(3, (i) => cyl(5.8 + i * 2.5, 12, 0.45, T + 7, T + 7.6, "bright", 8)) },
  { id: "motor", name: "Motor plug", say: "<b>Four wires to the motor.</b> Two coils, two wires each. They leave through the small slot at the motor's tail.",
    draw: () => box(4.7, 57.6, 18.2, 63, T, T + 7, "nylon") + box(5.7, 58.6, 17.2, 62, T + 7, T + 7.02, "cavity") + row(4, (i) => cyl(7.7 + i * 2.5, 60, 0.45, T + 7, T + 7.6, "bright", 8)) },
  { id: "caps", name: "Capacitors", say: "<b>A spare breath of current.</b> Dozens of motors start at the same moment. These two 100 µF capacitors smooth the dip, and one of them was new in V4.",
    draw: () => [[20.5, 15.85], [21, 46.3]].map(([x, y]) => cyl(x, y, 2.5, T, T + 11, "steel") + cyl(x, y, 2, T + 11, T + 11.1, "bright")).join("") },
];
const svg = document.querySelector(".board"), sch = document.querySelector(".sch"), tabs = document.querySelector(".tabs"), say = document.querySelector(".say");
const holes = [[4.25, 4.5], [47.5, 4.5], [4.25, 70.7], [47.5, 70.7]];
const traces = TRACES.map(([a, b, c, d, w]) => `<path class="trace" stroke-width="${(w * KS).toFixed(2)}" d="M${iso([a, b, T])}L${iso([c, d, T])}"/>`).join("");
const base = sheet(Z, rect(0, 0, 52, 75), holes.map(([x, y]) => circle(x, y, 1.6, 24)), 0, T, "pcb");
const order = ["sensor", "caps0", "driver", "brain", "caps1", "motor", "power"];
const draw = { ...Object.fromEntries(PARTS.map((p) => [p.id, p.draw])), caps0: () => cap(20.5, 15.85), caps1: () => cap(21, 46.3) };
const cap = (x, y) => cyl(x, y, 2.5, T, T + 11, "steel") + cyl(x, y, 1.9, T + 11, T + 11.1, "bright");
svg.innerHTML = `<path class="iso-halo" d="${k.haloOf({ x: 0, y: 0, w: 52, d: 75, r: 1 }, -2, 2, P)}"/>` + base + traces + order.map((id) => `<g data-p="${id.replace(/\d/, "")}">${draw[id]()}</g>`).join("");
sch.innerHTML = SCHEMATIC;
tabs.innerHTML = PARTS.map((p) => `<button data-b="${p.id}">${p.name}</button>`).join("");
function pick(id) {
  document.querySelectorAll("svg [data-p]").forEach((g) => g.toggleAttribute("data-hot", g.dataset.p === id));
  sch.querySelectorAll("[data-w]").forEach((w) => w.toggleAttribute("data-hot", w.dataset.w.split(" ").includes(id)));
  tabs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.b === id));
  say.innerHTML = PARTS.find((p) => p.id === id).say;
}
for (const s of [svg, sch]) s.addEventListener("click", (e) => { const g = e.target.closest("[data-p]"); if (g) pick(g.dataset.p); });
tabs.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) pick(b.dataset.b); });
pick("brain");
