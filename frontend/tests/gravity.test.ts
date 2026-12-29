import test from "node:test";
import assert from "node:assert/strict";
import { defaults, empty, dt, body, validate } from "../simulations/core";
import { gravity, acceleration, orbit, energy } from "../simulations/gravity";
test("pair force and zero separation", () => {
  assert.deepEqual(
    [...acceleration([body(0, 0), body(2, 0, 0, 0, 4)], 1, 0)],
    [1, 0, -0.25, 0],
  );
  assert.equal(acceleration([body(0, 0), body(0, 0)], 1, 0)[0], 0);
});
for (const method of ["Verlet", "Euler", "RK4"] as const)
  test(method + " binary circular orbit", () => {
    const c = defaults("gravity", "Binary stars"),
      w = empty(c);
    c.method = method;
    c.p.softening = 0.001;
    orbit(w, c);
    energy(w, c);
    for (let i = 0; i < 754; i++) gravity(w, c, dt);
    const m = energy(w, c);
    assert.ok(Math.abs(m.drift) < 1e-5);
    assert.ok(Math.abs(m.py) + Math.abs(m.px) < 1e-12);
    assert.ok(Math.hypot(w.b[0].x + 1, w.b[0].y) < 0.005);
  });
test("reject nonfinite state", () => {
  const w = empty(defaults("gravity"));
  w.b.push(body(NaN, 0));
  assert.throws(() => validate(w));
});
