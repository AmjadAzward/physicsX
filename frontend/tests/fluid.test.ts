import test from "node:test";
import assert from "node:assert/strict";
import { empty, defaults, dt, validate } from "../simulations/core";
import { fill, fluid, divergence, project, stir } from "../simulations/fluid";
test("pressure projection reduces divergence and keeps solid cells empty", () => {
  const c = defaults("fluid", "Obstacle flow"),
    w = empty(c);
  fill(w, c);
  stir(w, c, 0.25, 0.25, 1, 0.5);
  const before = divergence(w, 64);
  project(w, 64);
  assert.ok(divergence(w, 64) < before * 0.6);
  for (let i = 0; i < 70; i++) fluid(w, c, dt);
  validate(w);
  assert.equal(w.fields.red[32 * 65], 0);
});
