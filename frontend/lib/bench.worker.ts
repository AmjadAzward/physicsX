import { random, defaults } from "../simulations/core";
import { escape } from "../simulations/fractals";
self.onmessage = ({ data: w }) => {
  const start = performance.now(),
    rand = random(w.seed),
    n = w.op === "fractal" ? w.resolution ** 2 : w.count;
  const a = new Float64Array(n * 6),
    c = defaults("fractals");
  c.p.iterations = w.limit;
  c.p.smooth = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 6; j++) a[i * 6 + j] = rand();
    a[i * 6 + 4] += 0.1;
    a[i * 6 + 5] *= 0.1;
    if (w.op === "fractal") {
      a[i * 6] = (3 * (i % w.resolution)) / w.resolution - 2;
      a[i * 6 + 1] = (3 * Math.floor(i / w.resolution)) / w.resolution - 1.5;
    }
  }
  function compute() {
    const out = new Float64Array(
      w.op === "sum" ? 1 : w.op === "vector" ? n : 2 * n,
    );
    for (let i = 0; i < n; i++) {
      const k = i * 6,
        x = a[k],
        y = a[k + 1];
      switch (w.op) {
        case "sum":
          out[0] += a[i];
          break;
        case "vector":
          out[i] = a[i] * 2 + 1;
          break;
        case "fractal":
          out[2 * i] = escape(x, y, c);
          break;
        case "integrate":
          out[2 * i] = x + 0.04 * a[k + 2];
          out[2 * i + 1] = y + 0.04 * a[k + 3];
          break;
        default:
          if (w.op === "energy")
            out[2 * i] = 0.5 * a[k + 4] * (a[k + 2] ** 2 + a[k + 3] ** 2);
          for (let l = 0; l < 6 * n; l += 6) {
            if (l === k) continue;
            const dx = a[l] - x,
              dy = a[l + 1] - y,
              r = dx * dx + dy * dy,
              d = r + 0.04 ** 2;
            if (w.op === "collision")
              out[2 * i] += Number(r < (a[k + 5] + a[l + 5]) ** 2);
            else if (w.op === "energy")
              out[2 * i + 1] -= (0.5 * a[k + 4] * a[l + 4]) / Math.sqrt(d);
            else {
              const f = a[l + 4] / (d * Math.sqrt(d));
              out[2 * i] += dx * f;
              out[2 * i + 1] += dy * f;
            }
          }
      }
    }
    return out;
  }
  const initMs = performance.now() - start,
    samples: number[] = [];
  let result = new Float64Array(0);
  for (let i = -w.warmup; i < w.repeats; i++) {
    const t = performance.now();
    for (let j = 0; j < w.steps; j++) result = compute();
    if (i >= 0) samples.push(performance.now() - t);
  }
  const sorted = samples.slice().sort((a, b) => a - b);
  const percentile = (q: number) => {
    const k = (sorted.length - 1) * q;
    return (
      sorted[Math.floor(k)] * (1 - (k % 1)) + sorted[Math.ceil(k)] * (k % 1)
    );
  };
  const median = percentile(0.5);
  self.postMessage({
    engine: "Browser",
    samples,
    median,
    p95: percentile(0.95),
    p99: percentile(0.99),
    rate: median ? (1000 * w.steps) / median : null,
    initMs,
    bytes: a.byteLength,
    checksum: result.reduce((a, b) => a + b, 0),
  });
};
