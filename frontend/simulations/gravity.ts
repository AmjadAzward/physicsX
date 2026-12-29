import { Body, World, Config, body, mechanical } from "./core";
export function orbit(w: World, { preset, p }: Config) {
  const b = w.b;
  if (preset === "Binary stars")
    return b.push(body(-1, 0, 0, -1, 4, 0.18), body(1, 0, 0, 1, 4, 0.18));
  if (preset === "Three-body problem")
    return b.push(
      body(0.97000436, -0.24308753, 0.466203685, 0.43236573),
      body(-0.97000436, 0.24308753, 0.466203685, 0.43236573),
      body(0, 0, -0.93240737, -0.86473146),
    );
  const cloud = preset === "Star cluster" || preset === "Spiral galaxy";
  b.push(body(0, 0, 0, 0, 8, 0.19));
  const radii =
    preset === "Earth and Moon"
      ? [2]
      : preset === "Orbital resonance"
        ? [1, 2 ** (2 / 3), 2 ** (4 / 3)]
        : [0.58, 0.94, 1.33, 1.8, 2.38, 3.02, 3.62];
  for (let i = 0; i < (cloud ? p.count - 1 : radii.length); i++) {
    const r = cloud ? 0.4 + 3.1 * w.rand() : radii[i],
      a =
        preset === "Spiral galaxy"
          ? (i % 2) * Math.PI + r * 1.7 + w.rand() * 0.5
          : w.rand() * Math.PI * 2;
    const v =
      Math.sqrt((8 * p.gravity) / r) *
      (preset === "Star cluster" ? 0.35 + 0.8 * w.rand() : 1);
    b.push(
      body(
        r * Math.cos(a),
        r * Math.sin(a),
        -v * Math.sin(a),
        v * Math.cos(a),
        cloud ? 0.001 : preset === "Earth and Moon" ? 0.098 : 0.003,
        cloud ? 0.026 : 0.055 + i * 0.007,
      ),
    );
  }
  const { px, py } = mechanical(b);
  b[0].vx = -px / 8;
  b[0].vy = -py / 8;
}
export function acceleration(b: Body[], g: number, s: number) {
  const a = new Float64Array(2 * b.length);
  for (let i = 0; i < b.length; i++)
    for (let j = i + 1; j < b.length; j++) {
      const u = b[i],
        v = b[j],
        x = v.x - u.x,
        y = v.y - u.y,
        d = x * x + y * y + s * s;
      if (!d) continue;
      const f = g / (d * Math.sqrt(d));
      a[2 * i] += x * f * v.m;
      a[2 * i + 1] += y * f * v.m;
      a[2 * j] -= x * f * u.m;
      a[2 * j + 1] -= y * f * u.m;
    }
  return a;
}
function merge(b: Body[]) {
  for (let i = 0; i < b.length; i++)
    for (let j = b.length - 1; j > i; j--) {
      const a = b[i],
        c = b[j];
      if (Math.hypot(a.x - c.x, a.y - c.y) > a.r + c.r) continue;
      for (const key of ["x", "y", "vx", "vy"] as const)
        a[key] = (a[key] * a.m + c[key] * c.m) / (a.m + c.m);
      a.r = Math.hypot(a.r, c.r);
      a.m += c.m;
      b.splice(j, 1);
    }
}
export function gravity(w: World, { p, method }: Config, h: number) {
  const b = w.b,
    acc = (z: Body[]) => acceleration(z, p.gravity, p.softening);
  if (method === "RK4") {
    const derivative = (z: Body[]) => {
      const a = acc(z);
      return z.map((v, i) => ({
        x: v.vx,
        y: v.vy,
        vx: a[2 * i],
        vy: a[2 * i + 1],
      }));
    };
    const k1 = derivative(b);
    function shift(k: typeof k1, t: number) {
      return b.map((v, i) => ({
        ...v,
        x: v.x + t * k[i].x,
        y: v.y + t * k[i].y,
        vx: v.vx + t * k[i].vx,
        vy: v.vy + t * k[i].vy,
      }));
    }
    const k2 = derivative(shift(k1, h / 2)),
      k3 = derivative(shift(k2, h / 2)),
      k4 = derivative(shift(k3, h));
    b.forEach((v, i) => {
      for (const k of ["x", "y", "vx", "vy"] as const)
        v[k] += (h * (k1[i][k] + 2 * k2[i][k] + 2 * k3[i][k] + k4[i][k])) / 6;
    });
  } else {
    function kick(dt: number) {
      const a = acc(b);
      b.forEach((v, i) => {
        v.vx += dt * a[2 * i];
        v.vy += dt * a[2 * i + 1];
      });
    }
    kick(method === "Euler" ? h : h / 2);
    for (const v of b) {
      v.x += h * v.vx;
      v.y += h * v.vy;
    }
    if (method === "Verlet") kick(h / 2);
  }
  if (p.collisions) merge(b);
}
export function energy(w: World, { p }: Config) {
  const b = w.b,
    m = mechanical(b);
  let potential = 0;
  for (let i = 0; i < b.length; i++)
    for (let j = i + 1; j < b.length; j++)
      potential -=
        (p.gravity * b[i].m * b[j].m) /
        Math.hypot(b[i].x - b[j].x, b[i].y - b[j].y, p.softening);
  const energy = potential + m.kinetic;
  w.baseline ??= energy;
  return {
    ...m,
    potential,
    energy,
    drift: (energy - w.baseline) / Math.max(1e-12, Math.abs(w.baseline)),
    distance: b.length > 1 ? Math.hypot(b[0].x - b[1].x, b[0].y - b[1].y) : 0,
  };
}
