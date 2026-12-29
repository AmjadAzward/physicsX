import test from "node:test";
import assert from "node:assert/strict";
import { body, defaults, empty, dt } from "../simulations/core";
import { collide, particles } from "../simulations/particles";
test("elastic exchange and inelastic stop", () => {
  const a = body(0, 0, 1),
    b = body(0.19, 0, -1);
  collide(a, b, 1);
  assert.equal(a.vx, -1);
  assert.equal(b.vx, 1);
  a.x = 0.02;
  a.vx = 1;
  b.vx = -1;
  collide(a, b, 0);
  assert.equal(a.vx, 0);
});
test("free fall and wall impulse", () => {
  const c = defaults("particles"),
    w = empty(c);
  w.b.push(body(0, 0));
  particles(w, c, dt);
  assert.equal(w.b[0].vy, -dt * c.p.gravity);
  w.b[0].y = -3;
  particles(w, c, dt);
  assert.ok(w.b[0].vy > 0);
});
