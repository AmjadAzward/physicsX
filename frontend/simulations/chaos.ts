import { body, Config, World } from "./core";
export function chaos(w: World, { preset, p }: Config, h: number) {
  const y = (w.fields.state ??= new Float64Array([
    p.initial,
    0,
    preset === "Double pendulum" ? 2 : 1,
    0,
  ]));
  const { length: l, gravity: g } = p;
  function f([a, b, c, d]: number[]) {
    switch (preset) {
      case "Lorenz attractor":
        return [p.sigma * (b - a), a * (p.rho - c) - b, a * b - p.beta * c, 0];
      case "Rössler attractor":
        return [-b - c, a + 0.2 * b, 0.2 + c * (a - 5.7), 0];
      case "Simple pendulum":
        return [b, (-g / l) * Math.sin(a), 0, 0];
      default: {
        const delta = a - c,
          cos = Math.cos(delta),
          sin = Math.sin(delta);
        const u = ((-2 * g) / l) * Math.sin(a) - d * d * sin,
          v = (-g / l) * Math.sin(c) + b * b * sin;
        return [
          b,
          (u - cos * v) / (2 - cos * cos),
          d,
          (2 * v - cos * u) / (2 - cos * cos),
        ];
      }
    }
  }
  if (preset === "Logistic map") {
    if (!w.t) y[0] = p.initial / 4;
    if (Math.floor((w.t + h) * 10) > Math.floor(w.t * 10)) {
      y[1] = y[0];
      y[0] = p.rate * y[0] * (1 - y[0]);
    }
    w.b = [body((y[1] - 0.5) * 5, (y[0] - 0.5) * 5)];
  } else {
    const prev = y[0],
      shift = (d: number[], s: number) =>
        Array.from(y, (v, i) => v + h * s * d[i]);
    const a = f([...y]),
      b = f(shift(a, 0.5)),
      c = f(shift(b, 0.5)),
      d = f(shift(c, 1));
    for (let i = 0; i < 4; i++)
      y[i] += (h * (a[i] + 2 * b[i] + 2 * c[i] + d[i])) / 6;
    if (preset.includes("pendulum")) {
      w.b = [body(l * Math.sin(y[0]), -l * Math.cos(y[0]))];
      if (preset === "Double pendulum")
        w.b.push(
          body(w.b[0].x + l * Math.sin(y[2]), w.b[0].y - l * Math.cos(y[2])),
        );
    } else {
      const lorenz = preset.startsWith("Lorenz");
      w.b = [
        body(
          y[0] / (lorenz ? 6 : 4),
          lorenz ? (y[2] - 25) / 9 : y[1] / 4,
          0,
          0,
          1,
          0.04,
        ),
      ];
      if (prev < 0 && y[0] >= 0) {
        const points = (w.fields.crossings ??= new Float64Array(256));
        points.copyWithin(0, 2);
        points[254] = y[1];
        points[255] = y[2];
      }
    }
  }
  w.stats = {
    x: y[0],
    y: y[1],
    ...(preset === "Logistic map" ? {} : { z: y[2] }),
  };
}
