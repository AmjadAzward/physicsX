import type { Config } from "./core";
export function escape(a: number, b: number, c: Config) {
  const { preset, p } = c;
  if (preset === "Sierpiński triangle") {
    let x = (a + 2 - b / Math.sqrt(3)) / 4,
      y = (b + 1.7) / 3.464;
    if (x < 0 || y < 0 || x + y > 1) return -1;
    for (let i = 0; i < Math.min(44, p.iterations); i++) {
      x *= 2;
      y *= 2;
      if (x + y > 1 && x < 1 && y < 1) return i;
      x %= 1;
      y %= 1;
    }
    return 44;
  }
  let x = 0,
    y = 0;
  if (preset === "Julia" || preset === "Newton") {
    x = a;
    y = b;
    a = p.real;
    b = p.imaginary;
  }
  for (let i = 1; i <= p.iterations; i++) {
    if (preset === "Newton") {
      const d = 3 * (x * x + y * y) ** 2;
      if (!d) return -1;
      const u = (2 * x) / 3 + (x * x - y * y) / d,
        v = (2 * y) / 3 - (2 * x * y) / d;
      if ((x - u) ** 2 + (y - v) ** 2 < 1e-14)
        return (u > 0 ? 0 : v > 0 ? 15 : 30) + i * 0.25;
      x = u;
      y = v;
      continue;
    }
    const u = x * x - y * y + a;
    y = (preset === "Burning Ship" ? Math.abs(2 * x * y) : 2 * x * y) + b;
    x = u;
    const d = x * x + y * y;
    if (d > 4) return p.smooth ? i + 1 - Math.log2(Math.log(Math.sqrt(d))) : i;
  }
  return -1;
}
export function color(n: number, palette: number) {
  if (n < 0) return [4, 7, 17];
  const a = Math.sqrt(Math.max(0, n)) * 1.55 + palette * 1.6;
  return [0, 1, 2].map(
    (k) =>
      12 +
      240 * (0.5 + 0.5 * Math.cos(a + k * (palette === 3 ? 0 : 0.94))) ** 2,
  );
}
