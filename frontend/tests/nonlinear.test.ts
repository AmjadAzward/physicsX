import test from "node:test";
import assert from "node:assert/strict";
import { chaos } from "../simulations/chaos";
import { wave } from "../simulations/waves";
import { defaults, empty } from "../simulations/core";
test("pendulum half period for small angles", () => {
  const c = defaults("chaos", "Simple pendulum"),
    w = empty(c);
  c.p.initial = 0.01;
  for (let i = 0; i < 100; i++)
    chaos(w, c, Math.PI / Math.sqrt(c.p.gravity) / 100);
  assert.ok(Math.abs(w.stats.x + 0.01) < 1e-9);
});
test("propagation and exact midpoint cancellation", () => {
  const c = defaults("waves");
  assert.ok(
    Math.abs(wave(0, 0, 0, c) - wave(c.p.speed * 0.1, 0, 0.1, c)) < 1e-12,
  );
  c.preset = "Destructive interference";
  assert.ok(Math.abs(wave(0, 0, 0.26, c)) < 1e-12);
});
