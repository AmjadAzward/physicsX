import { body, Config, World } from "./core";
export function weave(w: World, { p, preset }: Config) {
  const n = p.resolution,
    a = 4 / (n - 1);
  w.fields.z = new Float64Array(n * n);
  w.fields.vz = new Float64Array(n * n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = y * n + x,
        flat = !!p.sphere,
        pin =
          preset === "Flag in the wind"
            ? x === 0
            : preset === "Hanging fabric"
              ? y === 0 && (x === 0 || x === n - 1)
              : preset === "Elastic sheet" &&
                (x === 0 || x === n - 1) &&
                (y === 0 || y === n - 1);
      w.b.push(
        body(
          a * x - 2,
          flat ? 2 : 2 - a * y,
          0,
          0,
          1,
          0.04,
          pin ? "anchor" : "particle",
        ),
      );
      w.fields.z[i] = flat ? a * y - 2 : 0;
      for (const [u, v] of [
        [1, 0],
        [0, 1],
        [2, 0],
        [0, 2],
        [1, 1],
        [-1, 1],
      ])
        if (x + u < n && x + u >= 0 && y + v < n)
          w.links.push([i, i + u + v * n, a * Math.hypot(u, v)]);
    }
}
export function cloth(w: World, { p }: Config, h: number) {
  const { z, vz } = w.fields,
    b = w.b,
    prev = (w.fields.prev ??= new Float64Array(b.length * 3));
  const fixed = (i: number) => i === w.drag || b[i].kind === "anchor";
  b.forEach((a, i) => {
    prev[i * 3] = a.x;
    prev[i * 3 + 1] = a.y;
    prev[i * 3 + 2] = z[i];
    if (fixed(i)) return;
    a.x += h * (a.vx + h * p.wind * 0.25);
    a.y += h * (a.vy - h * p.gravity);
    z[i] += h * (vz[i] + h * p.wind * (0.3 + Math.sin(3 * w.t + a.x)));
  });
  for (let k = 0; k < p.iterations; k++) {
    for (const [i, j, l] of w.links) {
      const u = b[i],
        v = b[j],
        x = v.x - u.x,
        y = v.y - u.y,
        dz = z[j] - z[i],
        d = Math.sqrt(x * x + y * y + dz * dz) || 1;
      const f = p.stiffness * (1 - l / d) * (fixed(i) || fixed(j) ? 1 : 0.5);
      if (!fixed(i)) {
        u.x += f * x;
        u.y += f * y;
        z[i] += f * dz;
      }
      if (!fixed(j)) {
        v.x -= f * x;
        v.y -= f * y;
        z[j] -= f * dz;
      }
    }
    b.forEach((a, i) => {
      if (fixed(i)) return;
      a.y = Math.max(-2.6, a.y);
      if (p.sphere) {
        const d = Math.hypot(a.x, a.y, z[i]);
        if (d < 1.04 && d > 0) {
          a.x *= 1.04 / d;
          a.y *= 1.04 / d;
          z[i] *= 1.04 / d;
        }
      }
    });
  }
  const factor = Math.pow(1 - p.damping, h * 120) / h;
  b.forEach((a, i) => {
    a.vx = (a.x - prev[i * 3]) * factor;
    a.vy = (a.y - prev[i * 3 + 1]) * factor;
    vz[i] = (z[i] - prev[i * 3 + 2]) * factor;
  });
  w.stats = {
    vertices: b.length,
    constraints: w.links.length,
    height: b[Math.floor(b.length / 2)].y,
  };
}
