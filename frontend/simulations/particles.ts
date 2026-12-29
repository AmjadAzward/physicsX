import { body, Body, Config, World } from "./core";
export function populate(w: World, { p, lab, preset }: Config) {
  if (lab === "sandbox") {
    if (preset === "Empty") return;
    w.b.push(body(-1, 1, 0, 0, 1, 0.23, "box"), body(1, 1.5, 0, -1, 1, 0.2));
    if (preset === "Spring pair") w.links.push([0, 1, 1.2]);
    return;
  }
  while (w.b.length < (p.emit ? 1 : p.count)) spawn(w, p);
}
function spawn(w: World, p: Config["p"]) {
  const r = w.rand;
  w.b.push(
    p.emit
      ? body(
          r() * 0.2 - 0.1,
          -2.6,
          r() * 2 - 1,
          4 + r(),
          p.mass,
          p.radius,
          "particle",
        )
      : body(
          7 * r() - 3.5,
          5 * r() - 2.5,
          r() * 3 - 1.5,
          r() * 3 - 1.5,
          p.mass,
          p.radius,
          "particle",
        ),
  );
}
function inverse(a: Body) {
  return a.kind === "anchor" ? 0 : 1 / a.m;
}
export function collide(a: Body, b: Body, e: number) {
  let x = b.x - a.x,
    y = b.y - a.y;
  if (a.kind === "box" && b.kind === "box") {
    if (Math.abs(x) > Math.abs(y)) y = 0;
    else x = 0;
  } else if (a.kind === "box" || b.kind === "box") {
    const box = a.kind === "box" ? a : b;
    if (Math.max(Math.abs(x), Math.abs(y)) > box.r) {
      x -= Math.max(-box.r, Math.min(box.r, x));
      y -= Math.max(-box.r, Math.min(box.r, y));
    } else {
      if (Math.abs(x) > Math.abs(y)) y = 0;
      else x = 0;
    }
  }
  const d = Math.hypot(x, y),
    i = inverse(a),
    j = inverse(b);
  let r = a.r + b.r;
  if ((a.kind === "box") !== (b.kind === "box")) {
    const box = a.kind === "box" ? a : b;
    if (Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) > box.r) r -= box.r;
  }
  if (d >= r || !(i + j)) return;
  const nx = d ? x / d : 1,
    ny = d ? y / d : 0;
  const shift = (r - d) / (i + j),
    imp =
      (-(1 + e) * Math.min(0, (b.vx - a.vx) * nx + (b.vy - a.vy) * ny)) /
      (i + j);
  a.x -= nx * shift * i;
  a.y -= ny * shift * i;
  b.x += nx * shift * j;
  b.y += ny * shift * j;
  a.vx -= nx * imp * i;
  a.vy -= ny * imp * i;
  b.vx += nx * imp * j;
  b.vy += ny * imp * j;
}
export function particles(w: World, { p, lab }: Config, h: number) {
  const b = w.b;
  if (
    p.emit &&
    b.length < p.count &&
    Math.floor((w.t + h) * 24) > Math.floor(w.t * 24)
  )
    spawn(w, p);
  for (const [i, j, l] of w.links) {
    const a = b[i],
      c = b[j],
      x = c.x - a.x,
      y = c.y - a.y,
      d = Math.hypot(x, y) || 1,
      f = (h * p.spring * (d - l)) / d;
    a.vx += x * f * inverse(a);
    a.vy += y * f * inverse(a);
    c.vx -= x * f * inverse(c);
    c.vy -= y * f * inverse(c);
  }
  const grid = new Map<number, Body[]>(),
    size = lab === "particles" ? 2 * p.radius : 2;
  for (const a of b) {
    if (lab === "particles") {
      a.r = p.radius;
      a.m = p.mass;
    }
    if (inverse(a)) {
      const f = p.field / Math.sqrt(a.x * a.x + a.y * a.y + 0.1);
      a.vx +=
        (h * ((p.wind ?? p.forceX) - f * a.x - (p.drag || 0) * a.vx)) / a.m;
      a.vy +=
        (h * ((p.forceY || 0) - f * a.y - (p.drag || 0) * a.vy)) / a.m -
        h * p.gravity;
      a.x += h * a.vx;
      a.y += h * a.vy;
      if (p.emit && a.y < -2.8) {
        a.x = w.rand() * 0.2 - 0.1;
        a.y = -2.6;
        a.vy = 4 + w.rand();
        a.vx = w.rand() * 2 - 1;
      }
    }
    const key = Math.floor(a.x / size) + 4096 * Math.floor(a.y / size);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const list = grid.get(key + i + j * 4096);
        if (list) for (const other of list) collide(other, a, p.restitution);
      }
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key)!.push(a);
  }
  if (p.boundaries !== 0)
    for (const a of b) {
      if (!inverse(a)) continue;
      for (const k of ["x", "y"] as const) {
        const bound = (k === "x" ? 4 : 3) - a.r,
          v = k === "x" ? "vx" : "vy";
        if (Math.abs(a[k]) > bound) {
          const sign = Math.sign(a[k]);
          a[k] = sign * bound;
          if (sign * a[v] > 0) a[v] *= -p.restitution;
        }
      }
    }
}
