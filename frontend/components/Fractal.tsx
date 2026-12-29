"use client";
import { useEffect, useRef, useState } from "react";
import { Config } from "../simulations/core";
import { View } from "../lib/files";
export default function Fractal({
  config: c,
  view: v,
  change,
}: {
  config: Config;
  view: View;
  change: (v: View) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    [size, resize] = useState(0),
    [msg, set] = useState("Rendering…"),
    [coord, show] = useState("");
  useEffect(() => {
    const ob = new ResizeObserver(() => resize((i) => i + 1));
    ob.observe(ref.current!);
    return () => ob.disconnect();
  }, []);
  useEffect(() => {
    const cv = ref.current!,
      ctx = cv.getContext("2d")!,
      width = (cv.width = Math.max(
        1,
        Math.round(
          c.p.resolution * Math.min(1, cv.clientWidth / cv.clientHeight),
        ),
      )),
      height = (cv.height = Math.min(
        2880,
        Math.max(1, Math.round((width * cv.clientHeight) / cv.clientWidth)),
      ));
    const worker = new Worker(
      new URL("../simulations/tile.worker.ts", import.meta.url),
    );
    set("Rendering…");
    worker.onmessage = ({ data: { pixels, rows, top } }) => {
      ctx.putImageData(new ImageData(pixels, width, rows), 0, top);
      set(Math.round(((top + rows) / height) * 100) + "%");
    };
    worker.onerror = () => set("Render failed");
    worker.postMessage({ c, width, height, ...v });
    return () => worker.terminate();
  }, [c, v, size]);
  return (
    <>
      <canvas
        ref={ref}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => {
          const el = e.currentTarget,
            k = 4 / (el.clientWidth * v.zoom);
          if (e.buttons)
            change({
              ...v,
              x: v.x - e.movementX * k,
              y: v.y + e.movementY * k,
            });
          show(
            (
              v.x +
              (e.nativeEvent.offsetX - el.clientWidth / 2) * k
            ).toPrecision(10) +
              " , " +
              (
                v.y -
                (e.nativeEvent.offsetY - el.clientHeight / 2) * k
              ).toPrecision(10),
          );
        }}
        onWheel={(e) => {
          const el = e.currentTarget,
            zoom = Math.max(
              0.1,
              Math.min(1e12, v.zoom * (e.deltaY > 0 ? 0.8 : 1.25)),
            ),
            k = (4 * (1 / v.zoom - 1 / zoom)) / el.clientWidth;
          change({
            ...v,
            zoom,
            x: v.x + (e.nativeEvent.offsetX - el.clientWidth / 2) * k,
            y: v.y - (e.nativeEvent.offsetY - el.clientHeight / 2) * k,
          });
        }}
      />
      <output className="coords">
        Browser · {msg} {coord}
      </output>
    </>
  );
}
