// Thin sheet parts with real holes, drawn live: visible edge walls, then the near face.
import * as k from "./iso-kit.js";
import * as G from "./lathe.js";
export const RD = Math.PI / 180;
export const circle = (cx, cy, r, n = 40, a0 = 0) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(a0 + (i / n) * 2 * Math.PI), cy + r * Math.sin(a0 + (i / n) * 2 * Math.PI)]);
export const rect = (x0, y0, x1, y1, r = 0) => !r ? [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] : [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]].flatMap(([cx, cy, a]) => [0, 30, 60, 90].map((d) => [cx + r * Math.cos((a + d) * RD), cy + r * Math.sin((a + d) * RD)]));
const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
const ccw = (p) => (area(p) < 0 ? [...p].reverse() : p);
const d2 = (pts, close) => "M" + pts.map((p) => p[0].toFixed(2) + " " + p[1].toFixed(2)).join("L") + (close ? "Z" : "");

export function maker(P) {
  const V = G.viewOf(P), L = G.lightOf(P);
  const at = (F, s, [u, v]) => k.iso([0, 1, 2].map((i) => F.o[i] + F.a[i] * s + F.u[i] * u + F.v[i] * v), P);
  const nrm = (F, [u, v]) => [0, 1, 2].map((i) => F.u[i] * u + F.v[i] * v);
  // F.a must face the viewer. u x v = a.
  function sheet(F, outer, holes, s0, s1, cls, extra = "") {
    const walls = ["", "", "", ""]; let back = "", front = "", ends = "";
    const ring = (pts, inward) => {
      const p = ccw(pts), n = p.length, near = p.map((q) => at(F, s1, q)), far = p.map((q) => at(F, s0, q));
      front += d2(near, true);
      const see = p.map((a, i) => { const b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let m = nrm(F, [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]); if (inward) m = m.map((x) => -x); return G.dot3(m, V) > 1e-6 ? m : null; });
      see.forEach((m, i) => {
        if (!m) return;
        const j = (i + 1) % n, lit = G.dot3(m, L), t = lit > 0.6 ? 3 : lit > 0.3 ? 2 : lit > 0 ? 1 : 0;
        walls[t] += d2([near[i], near[j], far[j], far[i]], true); back += d2([far[i], far[j]]);
        if (!see[(i + n - 1) % n]) ends += d2([near[i], far[i]]);
        if (!see[j]) ends += d2([near[j], far[j]]);
        else { const q = see[j]; if (G.dot3(m, q) < 0.8) ends += d2([near[j], far[j]]); }
      });
    };
    ring(outer, false); holes.forEach((h) => ring(h, true));
    return `<g class="${cls}">${walls.map((d, t) => (d ? `<path class="t${t}" d="${d}"/>` : "")).join("")}<path class="edge" d="${back}${ends}"/><path class="face" d="${front}"/><path class="edge" d="${front}"/>${extra}</g>`;
  }
  const X = (y = 0, z = 0) => ({ o: [0, y, z], a: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] });
  const Y = (x = 0, z = 0) => ({ o: [x, 0, z], a: [0, 1, 0], u: [0, 0, 1], v: [1, 0, 0] });
  const dots = (F, s, pts, r, cls = "dot") => pts.map(([u, v]) => `<path class="${cls}" d="${d2(circle(u, v, r, 14).map((q) => at(F, s, q)), true)}"/>`).join("");
  return { V, sheet, X, Y, dots, at, d2 };
}
