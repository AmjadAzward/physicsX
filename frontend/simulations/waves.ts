import type { Config, World } from "./core";
export function wave(x: number, y: number, t: number, { p, preset }: Config) {
  const k = (2 * Math.PI * p.frequency) / p.speed,
    phase = k * p.speed * t;
  const source = (r: number, delay = 0) =>
    (p.amplitude * Math.sin(k * r - phase + delay)) / Math.sqrt(1 + r);
  switch (preset) {
    case "Single source":
    case "Longitudinal":
      return p.amplitude * Math.sin(k * x - phase);
    case "Standing wave":
      return p.amplitude * Math.sin(k * (x + 4)) * Math.cos(phase);
    case "Circular ripple":
      return source(Math.hypot(x, y));
    case "Double slit":
      return x < -1
        ? p.amplitude * Math.sin(k * (x + 1) - phase)
        : source(Math.hypot(x + 1, y - 1)) + source(Math.hypot(x + 1, y + 1));
    default:
      return (
        source(Math.hypot(x - 1.3, y)) +
        source(
          Math.hypot(x + 1.3, y),
          preset.startsWith("Destructive") ? Math.PI : 0,
        )
      );
  }
}
export function waves(w: World, c: Config) {
  const amplitude = wave(0.5, 0, w.t, c);
  w.stats = {
    amplitude,
    intensity: amplitude ** 2,
    wavelength: c.p.speed / c.p.frequency,
  };
}
