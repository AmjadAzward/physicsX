import type { Config, World } from "./core";
export function fill(w: World, { p, preset }: Config) {
  const n = p.resolution,
    f = w.fields;
  for (const key of [
    "u",
    "v",
    "red",
    "blue",
    "pressure",
    "div",
    "wall",
    "tmp",
    "tmp2",
    "base",
  ])
    f[key] = new Float64Array(n * n);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = i / n - 0.5,
        y = j / n - 0.5,
        k = i + n * j,
        r = Math.hypot(x, y);
      if (!i || !j || i === n - 1 || j === n - 1 || (p.obstacle && r < 0.105)) {
        f.wall[k] = 1;
        continue;
      }
      if (preset === "Dam break") {
        if (x < -0.18 && y > -0.35) {
          f.blue[k] = 1;
          f.u[k] = 0.45;
        }
      } else if (preset === "Vortex") {
        f.u[k] = -y;
        f.v[k] = x;
        if (Math.abs(y) < 0.04) f.blue[k] = 1;
        if (Math.abs(x) < 0.03) f.red[k] = 1;
      } else if (!p.inject) {
        f.red[k] = Math.exp(-65 * ((x + 0.18) ** 2 + y * y));
        f.blue[k] = Math.exp(-65 * ((x - 0.18) ** 2 + y * y));
      }
    }
}
export function stir(
  w: World,
  c: Config,
  x: number,
  y: number,
  dx: number,
  dy: number,
) {
  const n = c.p.resolution,
    f = w.fields;
  for (let i = 1; i < n - 1; i++)
    for (let j = 1; j < n - 1; j++) {
      const k = i + n * j,
        d = (i / n - x) ** 2 + (j / n - y) ** 2;
      if (d > 0.006 || f.wall[k]) continue;
      const a = Math.exp(-d * 650);
      f.u[k] += dx * a;
      f.v[k] += dy * a;
      f.red[k] = Math.min(1, f.red[k] + a);
      f.blue[k] = Math.min(1, f.blue[k] + a * 0.4);
    }
}
export function divergence(w: World, n: number) {
  const { u, v, wall, div } = w.fields;
  let sum = 0;
  for (let k = n; k < n * n - n; k++)
    if (!wall[k]) {
      div[k] = u[k] - u[k - 1] + v[k] - v[k - n];
      sum += div[k] ** 2;
    }
  return Math.sqrt(sum);
}
export function project(w: World, n: number) {
  const { u, v, wall, div, pressure: q } = w.fields;
  for (let k = 0; k < u.length; k++) {
    if (wall[k] || wall[k + 1]) u[k] = 0;
    if (wall[k] || wall[k + n]) v[k] = 0;
  }
  divergence(w, n);
  q.fill(0);
  for (let iter = 0; iter < 16; iter++)
    for (let k = n; k < n * n - n; k++)
      if (!wall[k])
        q[k] =
          (q[k + 1] + q[k - 1] + q[k + n] + q[k - n] - div[k]) /
          (4 - wall[k + 1] - wall[k - 1] - wall[k + n] - wall[k - n]);
  for (let k = n; k < n * n - n; k++)
    if (!wall[k]) {
      if (!wall[k + 1]) u[k] -= q[k + 1] - q[k];
      if (!wall[k + n]) v[k] -= q[k + n] - q[k];
    }
}
export function fluid(w: World, c: Config, h: number) {
  const { p } = c,
    n = p.resolution,
    f = w.fields,
    { u, v, red, blue, wall, tmp, tmp2, base } = f;
  if (p.inject) {
    if (p.obstacle) stir(w, c, 0.08, 0.5, 0.18, 0);
    else stir(w, c, 0.5, 0.9, 0.003 * Math.sin(w.t * 7), -0.16);
  }
  for (let k = n; k < u.length - n; k++)
    if (!wall[k]) {
      v[k] += (h * p.gravity * (red[k] + blue[k])) / p.density;
      u[k] = Math.max(-1, Math.min(1, u[k]));
      v[k] = Math.max(-1, Math.min(1, v[k]));
    }
  function diffuse(a: Float64Array) {
    const r = p.viscosity * h * n * n;
    base.set(a);
    for (let i = 0; i < 5; i++)
      for (let k = n; k < a.length - n; k++)
        if (!wall[k])
          a[k] =
            (base[k] + r * (a[k - 1] + a[k + 1] + a[k + n] + a[k - n])) /
            (1 + 4 * r);
  }
  function advect(a: Float64Array, out: Float64Array) {
    for (let k = n; k < a.length - n; k++)
      if (!wall[k]) {
        const x = Math.min(n - 1.01, Math.max(0, (k % n) - h * n * u[k])),
          y = Math.min(n - 1.01, Math.max(0, Math.floor(k / n) - h * n * v[k]));
        const l = Math.floor(x) + n * Math.floor(y),
          tx = x % 1,
          ty = y % 1;
        out[k] =
          (a[l] * (1 - tx) + a[l + 1] * tx) * (1 - ty) +
          (a[l + n] * (1 - tx) + a[l + n + 1] * tx) * ty;
      }
  }
  diffuse(u);
  diffuse(v);
  advect(u, tmp);
  advect(v, tmp2);
  u.set(tmp);
  v.set(tmp2);
  project(w, n);
  for (const a of [red, blue]) {
    diffuse(a);
    advect(a, tmp);
    a.set(tmp);
  }
  const k = Math.floor(n * 0.6) + n * Math.floor(n * 0.5);
  w.stats = {
    density: p.density,
    pressure: (f.pressure[k] * p.density) / (h * n),
    speed: Math.hypot(u[k], v[k]),
    divergence: divergence(w, n),
  };
}
