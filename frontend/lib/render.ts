import { Config, World, random } from "../simulations/core";
import { View } from "./files";
import { wave } from "../simulations/waves";
import { acceleration } from "../simulations/gravity";
const rng = random(84);
const stars = Array.from({ length: 850 }, () => [rng(), rng(), rng() ** 4]);
export type Paths = number[][][];
export const scale = (width: number, height: number, v: View) =>
  Math.min(width / 8.7, height / 6.6) * Math.min(50, v.zoom);
const colors = [
  "#ffbe56",
  "#6ddcff",
  "#ac91fa",
  "#39e6c8",
  "#ff8866",
  "#447ffa",
  "#f9a8d4",
  "#bde9fe",
];
export function sample(w: World, paths: Paths, v: View) {
  if (w.fields.vz) return;
  const limit = Math.min(
    v.trails,
    Math.floor((v.quality === "Low" ? 8000 : 64000) / Math.max(1, w.b.length)),
  );
  if (paths.length > w.b.length) paths.length = 0;
  w.b.forEach((a, i) => {
    const path = (paths[i] ??= []);
    if (path.length > limit) path.splice(0, path.length - limit);
    if (!limit) return;
    const point = path.length === limit ? path.shift()! : [0, 0, 0];
    point[0] = a.x;
    point[1] = a.y;
    point[2] = w.t;
    path.push(point);
  });
}
export function draw(
  cv: HTMLCanvasElement,
  w: World,
  c: Config,
  v: View,
  paths: Paths,
  selected: number,
  prev: number[],
  alpha: number,
) {
  const ctx = cv.getContext("2d")!,
    { lab, p, preset } = c,
    W = cv.clientWidth,
    H = cv.clientHeight;
  if (!W || !H) return;
  const d = Math.min(
    devicePixelRatio,
    { Auto: 1.5, Low: 1, Medium: 1.25, High: 2, Ultra: 3 }[v.quality],
  );
  if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) {
    cv.width = Math.round(W * d);
    cv.height = Math.round(H * d);
  }
  ctx.setTransform(d, 0, 0, d, 0, 0);
  ctx.fillStyle = "#060a13";
  ctx.fillRect(0, 0, W, H);
  const s = scale(W, H, v),
    X = (x: number) => W / 2 + (x - v.x) * s,
    Y = (y: number) => H / 2 - (y - v.y) * s;
  function line(
    a: number,
    b: number,
    x: number,
    y: number,
    color: string,
    width = 1,
  ) {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(X(a), Y(b));
    ctx.lineTo(X(x), Y(y));
    ctx.stroke();
  }
  function circle(
    x: number,
    y: number,
    r: number,
    col: string | CanvasGradient,
  ) {
    ctx.beginPath();
    ctx.arc(X(x), Y(y), r, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
  }
  function arrow(x: number, y: number, u: number, z: number) {
    const angle = Math.atan2(z, u),
      len = Math.min(0.9, Math.hypot(u, z) * 0.25);
    if (!len) return;
    const a = x + len * Math.cos(angle),
      b = y + len * Math.sin(angle);
    line(x, y, a, b, "#61efd4", 1.6);
    for (const q of [-0.45, 0.45])
      line(
        a,
        b,
        a - 0.08 * Math.cos(angle + q),
        b - 0.08 * Math.sin(angle + q),
        "#61efd4",
        1.6,
      );
  }
  if (lab === "gravity")
    for (const [x, y, r] of stars) {
      ctx.fillStyle = "rgba(146,187,255," + (0.18 + 0.52 * r) + ")";
      ctx.fillRect(x * W, y * H, r + 1, r + 1);
    }
  if (v.grid) {
    const step = 2 ** Math.ceil(Math.log2(40 / s));
    for (
      let i = Math.floor(v.x / step - W / (s * 2 * step));
      i <= v.x / step + W / (s * 2 * step);
      i++
    )
      line(
        i * step,
        v.y - H / s,
        i * step,
        v.y + H / s,
        i ? "#19263b80" : "#34435d",
      );
    for (
      let i = Math.floor(v.y / step - H / (s * 2 * step));
      i <= v.y / step + H / (s * 2 * step);
      i++
    )
      line(
        v.x - W / s,
        i * step,
        v.x + W / s,
        i * step,
        i ? "#19263b80" : "#34435d",
      );
  }
  if (
    lab === "fluid" ||
    (lab === "waves" &&
      !["Single source", "Standing wave", "Longitudinal"].includes(preset))
  ) {
    const fluid = lab === "fluid",
      n = fluid ? p.resolution : v.quality === "Low" ? 68 : 138,
      f = w.fields;
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const k = j * n + i,
          x = (8 * i) / n - 4,
          y = 3 - (6 * j) / n;
        if (fluid && f.wall[k]) ctx.fillStyle = "#39455a";
        else if (fluid && !p.display)
          ctx.fillStyle =
            "rgb(" +
            (5 + 225 * f.red[k]) +
            "," +
            (12 + 140 * f.blue[k] + 36 * f.red[k]) +
            "," +
            (25 + 255 * f.blue[k] + 80 * f.red[k]) +
            ")";
        else {
          let a = fluid
            ? p.display === 1
              ? f.pressure[k] * 18
              : Math.hypot(f.u[k], f.v[k]) * 4
            : wave(x, y, w.t, c) / 2;
          if (!fluid && p.intensity) a = a * a;
          ctx.fillStyle =
            "rgb(" +
            (18 + 235 * Math.max(0, -a)) +
            "," +
            (35 + 195 * Math.max(0, a)) +
            "," +
            (65 + 180 * Math.abs(a)) +
            ")";
        }
        ctx.fillRect(X(x), Y(y), (8 * s) / n + 1, (6 * s) / n + 1);
      }
    if (fluid && p.display === 2)
      for (let i = 0; i < n * n; i += 4)
        if (Math.floor(i / n) % 4 === 0)
          arrow(
            (8 * (i % n)) / n - 4,
            3 - (6 * Math.floor(i / n)) / n,
            f.u[i] * 4,
            -f.v[i] * 4,
          );
    if (preset === "Double slit")
      for (const [a, b] of [
        [-3, -1.12],
        [-0.88, 0.88],
        [1.12, 3],
      ])
        line(-1, a, -1, b, "#b8c4dd", 4);
    return;
  }
  if (lab === "waves") {
    for (let i = 0; i < 500; i++) {
      const x = i * 0.016 - 4,
        a = wave(x, 0, w.t, c);
      if (preset === "Longitudinal") {
        if (i % 5 === 0)
          line(x + a * 0.12, -0.75, x + a * 0.12, 0.75, "#66dafa", 2);
      } else line(x, a, x + 0.016, wave(x + 0.016, 0, w.t, c), "#50caff", 3);
    }
    return;
  }
  if (lab === "particles" || (lab === "sandbox" && p.boundaries)) {
    ctx.strokeStyle = "#506487";
    ctx.strokeRect(X(-4), Y(3), 8 * s, 6 * s);
  }
  if (lab === "chaos" && p.section && w.fields.crossings) {
    const a = w.fields.crossings;
    for (let i = 0; i < a.length; i += 2)
      if (a[i + 1]) circle(a[i] / 8, (a[i + 1] - 20) / 10, 2, "#fbba60");
    return;
  }
  if (lab === "cloth" && p.sphere) circle(0, 0, s, "#365071");
  for (const [i, j] of w.links) {
    const a = w.b[i],
      b = w.b[j];
    if (
      lab === "cloth" &&
      !p.wireframe &&
      j - i !== 1 &&
      j - i !== p.resolution
    )
      continue;
    line(
      a.x,
      a.y,
      b.x,
      b.y,
      lab === "cloth" ? "#8475ff99" : "#5ce3bf",
      lab === "cloth" ? 1 : 2,
    );
  }
  if (preset.includes("pendulum"))
    w.b.forEach((a, i) =>
      line(w.b[i - 1]?.x || 0, w.b[i - 1]?.y || 0, a.x, a.y, "#e2e8f0", 2),
    );
  const acc =
    v.vectors === "Force" && lab === "gravity"
      ? acceleration(w.b, p.gravity, p.softening)
      : null;
  w.b.forEach((a, i) => {
    const x = alpha * (prev[2 * i] ?? a.x) + (1 - alpha) * a.x,
      y = alpha * (prev[2 * i + 1] ?? a.y) + (1 - alpha) * a.y;
    const col =
      lab === "particles"
        ? "hsl(" + Math.max(4, 217 - 42 * Math.hypot(a.vx, a.vy)) + " 95% 65%)"
        : lab === "cloth"
          ? a.kind === "anchor"
            ? "#ffd065"
            : "#ac98ff"
          : colors[(i + 1) % 8];
    const path = paths[i];
    if (path?.length > 1 && lab !== "cloth") {
      ctx.beginPath();
      ctx.lineWidth = lab === "chaos" ? 1.6 : 1;
      ctx.strokeStyle = col;
      ctx.globalAlpha = w.b.length > 70 ? 0.27 : 0.76;
      for (const [px, py] of path) ctx.lineTo(X(px), Y(py));
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    const r = Math.max(1.3, a.r * s);
    if (a.kind === "box") {
      ctx.fillStyle = col;
      ctx.fillRect(X(x) - r, Y(y) - r, r * 2, r * 2);
    } else if (v.effects && lab === "gravity" && r > 2) {
      const glow = ctx.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), r * 5);
      glow.addColorStop(0, col);
      glow.addColorStop(1, "transparent");
      ctx.globalAlpha = 0.5;
      circle(x, y, r * 5, glow);
      ctx.globalAlpha = 1;
      const grad = ctx.createRadialGradient(
        X(x) - r * 0.35,
        Y(y) - r * 0.4,
        0,
        X(x),
        Y(y),
        r,
      );
      grad.addColorStop(0, "white");
      grad.addColorStop(0.54, col);
      grad.addColorStop(1, a.m > 3 ? col : "#182d5b");
      circle(x, y, r, grad);
    } else circle(x, y, r, col);
    if (i === selected) {
      ctx.strokeStyle = "#f7fafc";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(X(x), Y(y), r + 5, 0, 6.29);
      ctx.stroke();
    }
    if (v.vectors === "Velocity") arrow(x, y, a.vx, a.vy);
    if (acc) arrow(x, y, acc[2 * i] * a.m, acc[2 * i + 1] * a.m);
  });
}
