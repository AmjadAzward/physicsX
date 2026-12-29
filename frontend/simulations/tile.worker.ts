import { escape, color } from "./fractals";
import type { Config } from "./core";
self.onmessage = ({
  data,
}: {
  data: {
    c: Config;
    width: number;
    height: number;
    x: number;
    y: number;
    zoom: number;
  };
}) => {
  const { c, width, height, x, y, zoom } = data,
    scale = 4 / (width * zoom);
  for (let top = 0; top < height; top += 16) {
    const rows = Math.min(16, height - top),
      pixels = new Uint8ClampedArray(width * rows * 4);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < width; i++) {
        const value = escape(
          x + (i - width / 2) * scale,
          y + (height / 2 - j - top) * scale,
          c,
        );
        const idx = (j * width + i) * 4;
        pixels.set(color(value, c.p.palette), idx);
        pixels[idx + 3] = 255;
      }
    self.postMessage({ pixels, top, rows }, { transfer: [pixels.buffer] });
  }
};
