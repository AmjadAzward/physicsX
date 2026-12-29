import test from "node:test";
import assert from "node:assert/strict";
import { escape } from "../simulations/fractals";
import { defaults } from "../simulations/core";
test("escape convention at cardioid, real axis and Julia fixed point", () => {
  const c = defaults("fractals");
  c.p.smooth = 0;
  assert.equal(escape(0, 0, c), -1);
  assert.equal(escape(-2, 0, c), -1);
  assert.equal(escape(1, 0, c), 3);
  c.preset = "Julia";
  c.p.real = c.p.imaginary = 0;
  assert.equal(escape(1, 0, c), -1);
});
test("Newton roots separate into basins", () => {
  const c = defaults("fractals", "Newton");
  assert.notEqual(escape(1, 0, c), escape(-0.5, 0.8660254, c));
});
