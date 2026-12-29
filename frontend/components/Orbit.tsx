"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { random } from "../simulations/core";
type C = CanvasRenderingContext2D;
function glow(
  ctx: C,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha = 1,
) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "transparent");
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.globalAlpha = 1;
}
function disc(
  ctx: C,
  x: number,
  y: number,
  r: number,
  fill: string | CanvasGradient,
) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}
function texture(hue: number, index: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 192;
  const ctx = canvas.getContext("2d")!,
    rand = random(index);
  for (let j = 0; j < 192; j++) {
    const v = (j - 96) / 96,
      band = Math.cos(v * 25) + Math.sin(v * 18) * 0.7 + rand() * 0.5;
    for (let i = 0; i < 192; i++) {
      const u = (i - 96) / 96,
        z = Math.sqrt(1 - u * u - v * v);
      if (!z) continue;
      const cloud =
        Math.sin(u * 11 + Math.cos(v * 17 + z * 6) + Math.sin(u * 14 + v * 4)) +
        Math.cos(v * 19 + u * 9 + z * 6);
      const n = index === 2 ? cloud : band + cloud * 0.25;
      ctx.fillStyle =
        "hsl(" + (hue + 8 * n) + " 80% " + (51 + 10 * n + 9 * rand()) + "%)";
      ctx.fillRect(i, j, 1, 1);
    }
  }
  return canvas;
}
const planets = [
  [88, 2.36, 7, 32],
  [158, 4.4, 12, 275],
  [241, 1.88, 25, 204],
  [332, 0.8, 16, 23],
  [454, 3.28, 20, 178],
  [535, 5.42, 11, 217],
];
export default function Orbit() {
  const ref = useRef<HTMLCanvasElement>(null),
    time = useRef(0),
    [paused, set] = useState(false),
    [offset, rotate] = useState(0);
  useEffect(() => {
    const cv = ref.current!,
      c = cv.getContext("2d")!,
      rand = random(87);
    const maps = planets.map((v, i) => texture(v[3], i));
    const sky = document.createElement("canvas");
    sky.width = 2100;
    sky.height = 1400;
    const sc = sky.getContext("2d")!;
    sc.translate(1050, 700);
    sc.globalCompositeOperation = "lighter";
    for (let i = 0; i < 750; i++) {
      const x = rand() * 1750 - 875,
        y = (rand() + rand() - 1) * 250 - x * 0.36;
      glow(
        sc,
        x,
        y,
        rand() * 105 + 5,
        i % 4 ? "#246fcf" : "#5943ac",
        rand() * 0.085,
      );
    }
    for (let i = 0; i < 4200; i++) {
      const x = rand() * 2000 - 1000,
        y = rand() * 1400 - 700,
        r = rand() ** 5 * 1.5 + 0.18;
      if (i % 42 === 0) glow(sc, x, y, r * 10, "#4892ff", 0.55);
      sc.globalAlpha = rand() * 0.9;
      disc(sc, x, y, r, "#b6dffd");
    }
    const rocks = Array.from({ length: 2100 }, () => [
      rand() * 6.283,
      376 + (rand() + rand() - 1) * 37,
      rand() ** 3 + 0.18,
    ]);
    let frame = 0,
      last = performance.now();
    function draw(now: number) {
      const rect = cv.getBoundingClientRect(),
        d = Math.min(devicePixelRatio, 2),
        s = Math.min(rect.width / 800, rect.height / 495);
      if (
        cv.width !== Math.round(rect.width * d) ||
        cv.height !== Math.round(rect.height * d)
      ) {
        cv.width = Math.round(rect.width * d);
        cv.height = Math.round(rect.height * d);
      }
      c.setTransform(d, 0, 0, d, 0, 0);
      c.clearRect(0, 0, rect.width, rect.height);
      c.translate(rect.width * 0.52, rect.height * 0.49);
      c.scale(s, s);
      c.drawImage(sky, -525, -350, 1050, 700);
      if (!paused) time.current += Math.min(0.06, (now - last) / 1000);
      last = now;
      c.rotate(-0.33 + offset);
      const tilt = 0.48;
      c.strokeStyle = "#80baff61";
      c.lineWidth = 0.85;
      for (const [r] of planets) {
        c.beginPath();
        c.ellipse(0, 0, r, r * tilt, 0, 0, Math.PI * 2);
        c.stroke();
      }
      for (const [a, r, size] of rocks) {
        const angle = a + time.current * 0.032;
        c.globalAlpha = 0.5 * size;
        disc(
          c,
          r * Math.cos(angle),
          r * tilt * Math.sin(angle),
          size,
          "#b7ccff",
        );
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = "lighter";
      for (const [r, col] of [
        [230, "#1459aa"],
        [132, "#198fff"],
        [70, "#4dbbff"],
        [48, "#d5f9ff"],
      ] as const)
        glow(c, 0, 0, r, col);
      c.save();
      c.scale(1, 0.018);
      glow(c, 0, 0, 240, "#afeeff");
      c.restore();
      disc(c, 0, 0, 32, "#f6ffff");
      c.globalCompositeOperation = "source-over";
      planets.forEach(([r, phase, radius, hue], i) => {
        // Kepler's law for circular test orbits about a fixed central mass.
        const a = phase + time.current * Math.sqrt(61000 / r ** 3),
          x = r * Math.cos(a),
          y = r * tilt * Math.sin(a),
          col = "hsl(" + hue + " 100% 72%)";
        c.lineWidth = 1.7;
        c.strokeStyle = col;
        for (let j = 0; j < 60; j++) {
          c.globalAlpha = (1 - j / 60) * 0.85;
          c.beginPath();
          c.ellipse(
            0,
            0,
            r,
            r * tilt,
            0,
            a - (j + 1) * 0.02,
            a - j * 0.02 + 0.001,
          );
          c.stroke();
        }
        c.globalAlpha = 1;
        glow(c, x, y, radius * 2.2, col, 0.39);
        c.save();
        c.translate(x, y);
        c.rotate(0.22);
        c.drawImage(maps[i], -radius, -radius, radius * 2, radius * 2);
        c.rotate(Math.atan2(y, x) - 0.22);
        const shade = c.createLinearGradient(-radius, 0, radius, 0);
        shade.addColorStop(0, "#fff");
        shade.addColorStop(0.09, "#ffffff55");
        shade.addColorStop(0.35, "#02071922");
        shade.addColorStop(0.72, "#030617dc");
        shade.addColorStop(0.97, "#020515f5");
        shade.addColorStop(1, col);
        disc(c, 0, 0, radius, shade);
        c.restore();
      });
      frame = requestAnimationFrame(draw);
    }
    draw(last);
    return () => cancelAnimationFrame(frame);
  }, [paused, offset]);
  return (
    <div className="orbit">
      <canvas
        ref={ref}
        aria-label="Circular Kepler orbits. Drag vertically to rotate."
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => {
          if (e.buttons) rotate((o) => o + e.movementY * 0.004);
        }}
      />
      <div className="preview row">
        <span className={paused ? "" : "live"} />
        {paused ? "Paused" : "Live"} · Orbital system
        <button
          aria-label={paused ? "Play preview" : "Pause preview"}
          onClick={() => set(!paused)}
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
        <button
          aria-label="Restart preview"
          onClick={() => {
            rotate(0);
            time.current = 0;
          }}
        >
          <RotateCcw size={14} />
        </button>
      </div>
    </div>
  );
}
