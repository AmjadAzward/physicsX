import catalog from "./catalog.json";
export { catalog };
export type Lab = keyof typeof catalog;
export const labs = Object.keys(catalog) as Lab[];
export type Params = Record<string, number>;
export function controls(lab: Lab): Record<string, number[]> {
  return catalog[lab].controls;
}
export type Body = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  m: number;
  r: number;
  kind: "sphere" | "box" | "particle" | "anchor";
};
export function body(
  x: number,
  y: number,
  vx = 0,
  vy = 0,
  m = 1,
  r = 0.1,
  kind: Body["kind"] = "sphere",
): Body {
  return { x, y, vx, vy, m, r, kind };
}
export type Method = "Verlet" | "Euler" | "RK4";
export type Engine = "Auto" | "Browser" | "NumPy" | "Python" | "Mojo";
export type Config = {
  lab: Lab;
  preset: string;
  p: Params;
  method: Method;
  seed: number;
  engine: Engine;
  substeps: number;
  hz?: number;
  initial?: Body[];
  links?: number[][];
};
export function defaults(
  lab: Lab,
  preset = Object.keys(catalog[lab].presets)[0],
): Config {
  const p: Params = {};
  for (const [key, [value]] of Object.entries(controls(lab))) p[key] = value;
  return {
    lab,
    preset,
    p: Object.assign(
      p,
      (catalog[lab].presets as Record<string, Params>)[preset],
    ),
    method: "Verlet",
    engine: "Auto",
    seed: 42,
    substeps: 1,
  };
}
export function random(seed: number) {
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
export type World = {
  t: number;
  b: Body[];
  links: number[][];
  fields: Record<string, Float64Array>;
  stats: Params;
  drag?: number;
  baseline?: number;
  rand: () => number;
};
export function empty(c: Config): World {
  return {
    t: 0,
    b: c.initial ? structuredClone(c.initial) : [],
    links: c.links ? structuredClone(c.links) : [],
    fields: {},
    stats: {},
    rand: random(c.seed),
  };
}
export const dt = 1 / 120;
export function validate(w: World) {
  for (const b of w.b)
    if (
      !Number.isFinite(b.x + b.y + b.vx + b.vy + b.m + b.r) ||
      Math.max(Math.abs(b.x), Math.abs(b.y), Math.abs(b.vx), Math.abs(b.vy)) >
        1e6 ||
      b.m <= 0 ||
      b.r <= 0
    )
      throw Error(
        "Unstable body. Reduce forces or increase substeps and reset.",
      );
  for (const field of Object.values(w.fields))
    for (const v of field)
      if (!(Math.abs(v) < 1e9))
        throw Error("Unstable field. Reduce input and reset.");
}
export function mechanical(b: Body[]) {
  let kinetic = 0,
    px = 0,
    py = 0,
    angular = 0,
    speed = 0;
  for (const a of b) {
    const v2 = a.vx * a.vx + a.vy * a.vy;
    kinetic += 0.5 * a.m * v2;
    px += a.m * a.vx;
    py += a.m * a.vy;
    angular += a.m * (a.x * a.vy - a.y * a.vx);
    speed += Math.sqrt(v2);
  }
  return { kinetic, px, py, angular, speed: speed / Math.max(1, b.length) };
}
