import test from "node:test";
import assert from "node:assert/strict";
import { defaults, empty, dt, validate } from "../simulations/core";
import { weave, cloth } from "../simulations/cloth";
test("pinned vertices and link lengths under load", () => {
  const c = defaults("cloth"),
    w = empty(c);
  c.p.resolution = 10;
  weave(w, c);
  for (let i = 0; i < 180; i++) cloth(w, c, dt);
  validate(w);
  assert.equal(w.b[0].y, 2);
  for (const [i, j, l] of w.links)
    assert.ok(
      Math.abs(
        Math.hypot(
          w.b[i].x - w.b[j].x,
          w.b[i].y - w.b[j].y,
          w.fields.z[i] - w.fields.z[j],
        ) - l,
      ) < 0.02,
    );
});
