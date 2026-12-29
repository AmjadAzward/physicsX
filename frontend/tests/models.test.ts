import test from "node:test";
import assert from "node:assert/strict";
import { catalog, labs, defaults } from "../simulations/core";
import { advance, create } from "../simulations/engine";
import { schema } from "../lib/files";
test("every preset initializes and steps deterministically", () => {
  for (const lab of labs)
    for (const preset of Object.keys(catalog[lab].presets)) {
      const c = defaults(lab, preset);
      schema.parse(c);
      const a = create(c),
        b = create(c);
      for (let i = 0; i < 5; i++) {
        advance(a, c);
        advance(b, c);
      }
      assert.deepEqual(a.b, b.b);
    }
});
test("reject excessive counts, bad links, scripts and invalid masses", () => {
  const c = defaults("particles");
  c.p.count = 1e9;
  assert.throws(() => schema.parse(c));
  assert.throws(() =>
    schema.parse({ ...defaults("sandbox"), links: [[1, 2, 3]] }),
  );
  assert.throws(() => schema.parse({ ...defaults("waves"), script: "eval" }));
  c.p.count = 20;
  c.p.mass = -1;
  assert.throws(() => schema.parse(c));
});
