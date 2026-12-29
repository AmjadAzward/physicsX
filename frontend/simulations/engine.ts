import { Config, World, dt, empty, validate, mechanical } from "./core";
import { gravity, orbit, energy } from "./gravity";
import { populate, particles } from "./particles";
import { chaos } from "./chaos";
import { cloth, weave } from "./cloth";
import { fluid, fill } from "./fluid";
import { waves } from "./waves";
export function measure(w: World, c: Config) {
  if (c.lab === "gravity") w.stats = energy(w, c);
  if (c.lab === "particles" || c.lab === "sandbox") w.stats = mechanical(w.b);
  return { time: w.t, ...w.stats };
}
export function create(c: Config) {
  const w = empty(c);
  switch (c.lab) {
    case "gravity":
      if (!c.initial) orbit(w, c);
      break;
    case "particles":
    case "sandbox":
      if (!c.initial) populate(w, c);
      break;
    case "fluid":
      fill(w, c);
      break;
    case "cloth":
      weave(w, c);
      break;
    case "chaos":
      chaos(w, c, 0);
      break;
    case "waves":
      waves(w, c);
  }
  validate(w);
  measure(w, c);
  return w;
}
export function advance(w: World, c: Config) {
  const h = (c.hz ? 1 / c.hz : dt) / c.substeps;
  for (let i = 0; i < c.substeps; i++) {
    switch (c.lab) {
      case "gravity":
        gravity(w, c, h);
        break;
      case "particles":
      case "sandbox":
        particles(w, c, h);
        break;
      case "fluid":
        fluid(w, c, h);
        break;
      case "cloth":
        cloth(w, c, h);
        break;
      case "chaos":
        chaos(w, c, h);
        break;
    }
    w.t += h;
  }
  if (c.lab === "waves") waves(w, c);
  validate(w);
}
