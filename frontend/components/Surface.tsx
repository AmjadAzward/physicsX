"use client";
import Recorder from "./Recorder";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Maximize, Camera, Focus, ZoomIn, ZoomOut } from "lucide-react";
import { Runtime, Telemetry } from "../lib/runtime";
import { View, download } from "../lib/files";
import { measure } from "../simulations/engine";
import { scale } from "../lib/render";
import { stir } from "../simulations/fluid";
import Fractal from "./Fractal";
const Chart = dynamic(() => import("./Chart"), { ssr: false });
const Scene = dynamic(() => import("./Scene"), {
  ssr: false,
  loading: () => <span>Loading 3D…</span>,
});
export default function Surface({
  run,
  select,
  change,
  view: v,
  fail,
  onEdit,
}: {
  run: Runtime;
  select: (i: number) => void;
  change: (v: View) => void;
  view: View;
  fail: (s: string) => void;
  onEdit: () => void;
}) {
  const [menu, context] = useState<{ x: number; y: number } | null>(null);
  const moved = useRef(false);
  const cv = useRef<HTMLCanvasElement>(null),
    area = useRef<HTMLDivElement>(null),
    [t, update] = useState<Telemetry>({
      fps: 0,
      ups: 0,
      render: 0,
      compute: 0,
      network: 0,
      metrics: measure(run.w, run.c),
    }),
    [camera, key] = useState(0);
  const { c, w } = run,
    fractal = c.lab === "fractals",
    three = v.three && ["cloth", "gravity", "particles"].includes(c.lab);
  useEffect(() => {
    const el = area.current!;
    const prevent = (e: WheelEvent) => e.preventDefault();
    el.addEventListener("wheel", prevent, { passive: false });
    return () => el.removeEventListener("wheel", prevent);
  }, []);
  useEffect(() => run.run(cv.current, update, fail), [run, three]);
  const zoom = (a: number) =>
    change({
      ...v,
      zoom: Math.min(fractal ? 1e12 : 50, Math.max(0.1, v.zoom * a)),
    });
  function position(e: React.PointerEvent<HTMLCanvasElement>) {
    const el = e.currentTarget,
      k = scale(el.clientWidth, el.clientHeight, v);
    return {
      x: v.x + (e.nativeEvent.offsetX - el.clientWidth / 2) / k,
      y: v.y - (e.nativeEvent.offsetY - el.clientHeight / 2) / k,
      k,
    };
  }
  return (
    <div className="surface">
      <div
        className="viewport"
        ref={area}
        onPointerDown={() => context(null)}
        onContextMenu={(e) => {
          e.preventDefault();
          if (three) return;
          const box = e.currentTarget.getBoundingClientRect();
          context({
            x: Math.max(0, Math.min(box.width - 150, e.clientX - box.left)),
            y: Math.max(0, Math.min(box.height - 150, e.clientY - box.top)),
          });
        }}
      >
        {menu && (
          <div
            className="absolute z-10 grid bg-slate-900 p-2 rounded-lg gap-1"
            style={{ left: menu.x, top: menu.y }}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => context(null)}
          >
            <button onClick={() => zoom(1.5)}>Zoom in</button>
            <button
              onClick={() =>
                change({ ...v, zoom: 1, x: fractal ? -0.5 : 0, y: 0 })
              }
            >
              Reset camera
            </button>
            {!fractal && (
              <button onClick={() => change({ ...v, grid: !v.grid })}>
                {v.grid ? "Hide" : "Show"} grid
              </button>
            )}
          </div>
        )}

        {fractal ? (
          <Fractal config={c} view={v} change={change} />
        ) : three ? (
          <Scene key={camera} w={w} v={v} c={c} select={select} />
        ) : (
          <canvas
            ref={cv}
            aria-label={c.lab + " simulation"}
            onWheel={(e) => zoom(e.deltaY > 0 ? 0.9 : 1.1)}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              moved.current = false;
              e.currentTarget.setPointerCapture(e.pointerId);
              const { x, y, k } = position(e);
              let i = -1,
                d = Infinity;
              w.b.forEach((a, j) => {
                const r = Math.hypot(x - a.x, y - a.y);
                if (r < d && r < a.r + 12 / k) {
                  i = j;
                  d = r;
                }
              });
              if (i >= 0) {
                select(i);
                if (
                  !run.server &&
                  ["cloth", "sandbox", "gravity"].includes(c.lab)
                )
                  w.drag = i;
              }
              if (c.lab === "fluid") stir(w, c, x / 8 + 0.5, 0.5 - y / 6, 0, 0);
            }}
            onPointerMove={(e) => {
              if (!e.buttons) return;
              moved.current = true;
              const { x, y, k } = position(e);
              if (c.lab === "fluid")
                stir(
                  w,
                  c,
                  x / 8 + 0.5,
                  0.5 - y / 6,
                  e.movementX * 0.02,
                  e.movementY * 0.02,
                );
              else if (w.drag !== undefined && w.b[w.drag])
                Object.assign(w.b[w.drag], { x, y, vx: 0, vy: 0 });
              else
                change({
                  ...v,
                  x: v.x - e.movementX / k,
                  y: v.y + e.movementY / k,
                });
            }}
            onLostPointerCapture={() => {
              if (
                moved.current &&
                w.drag !== undefined &&
                ["sandbox", "gravity"].includes(c.lab)
              )
                onEdit();
              w.drag = undefined;
            }}
          />
        )}
        <div className="float row">
          {!three && (
            <>
              <button title="Zoom in" onClick={() => zoom(1.5)}>
                <ZoomIn />
              </button>
              <button title="Zoom out" onClick={() => zoom(1 / 1.5)}>
                <ZoomOut />
              </button>
            </>
          )}
          <button
            title="Reset camera"
            onClick={() => {
              key((i) => i + 1);
              change({ ...v, x: fractal ? -0.5 : 0, y: 0, zoom: 1 });
            }}
          >
            <Focus />
          </button>
          <button
            title="Screenshot PNG"
            onClick={() =>
              area.current?.querySelector("canvas")?.toBlob((b) => {
                if (b) download(c.lab + ".png", b);
              })
            }
          >
            <Camera />
          </button>
          {!fractal && (
            <Recorder
              key={String(three) + "-" + camera}
              area={area}
              lab={c.lab}
              fail={fail}
            />
          )}
          <button
            title="Fullscreen"
            onClick={() =>
              document.fullscreenElement
                ? document.exitFullscreen()
                : area.current?.requestFullscreen()
            }
          >
            <Maximize />
          </button>
        </div>
        {!fractal && (
          <div className="coords">
            {run.server ? (run.remote?.engine ?? "Connecting…") : "Browser"} ·{" "}
            {t.fps} FPS · {t.ups} UPS ·{" "}
            {w.b.length ? w.b.length + " bodies · " : ""}
            {t.compute.toFixed(2)} ms compute{" "}
            {run.server
              ? "· " + t.network.toFixed(1) + " ms overhead"
              : !three
                ? "· " + t.render.toFixed(2) + " ms draw"
                : ""}
          </div>
        )}
      </div>
      {!fractal && <Chart t={t} run={run} />}
    </div>
  );
}
