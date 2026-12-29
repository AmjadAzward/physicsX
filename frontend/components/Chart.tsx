"use client";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
} from "recharts";
import { useState } from "react";
import { Runtime, Telemetry } from "../lib/runtime";
export const num = (v: number) =>
  Math.abs(v) > 1e4 || (Math.abs(v) > 0 && Math.abs(v) < 0.001)
    ? v.toExponential(2)
    : Number(v.toFixed(5)).toString();
export default function Chart({ run, t }: { run: Runtime; t: Telemetry }) {
  const [choice, set] = useState("");
  const keys = Object.keys(t.metrics).filter((k) => k !== "time");
  const metric =
    keys.includes(choice) || choice === "Histogram" || choice === "Phase space"
      ? choice
      : keys.includes("energy")
        ? "energy"
        : keys[0];
  const data = run.history.slice(-200),
    h = Array.from({ length: 16 }, (_, i) => ({ speed: i / 2, count: 0 }));
  for (const a of run.w.b)
    h[Math.min(15, Math.floor(Math.hypot(a.vx, a.vy) * 2))].count++;
  const phase = run.c.lab === "chaos";
  return (
    <section className="readout">
      <div>
        <div className="row justify-between">
          <strong>Measurements</strong>
          <select
            aria-label="Plot"
            value={metric ?? ""}
            onChange={(e) => set(e.target.value)}
          >
            {keys.map((k) => (
              <option key={k}>{k}</option>
            ))}
            {phase && <option>Phase space</option>}
            {run.w.b.length > 0 && <option>Histogram</option>}
          </select>
        </div>
        <div style={{ height: 98 }}>
          <ResponsiveContainer
            width="100%"
            height="100%"
            minWidth={1}
            minHeight={1}
          >
            {metric === "Histogram" ? (
              <BarChart data={h}>
                <XAxis dataKey="speed" fontSize={10} />
                <Tooltip />
                <Bar dataKey="count" fill="#38bdf8" />
              </BarChart>
            ) : metric === "Phase space" ? (
              <ScatterChart>
                <XAxis type="number" dataKey="x" />
                <YAxis type="number" dataKey="y" />
                <Scatter data={data} fill="#a78bfa" isAnimationActive={false} />
              </ScatterChart>
            ) : (
              <LineChart data={data}>
                <XAxis
                  dataKey="time"
                  tickFormatter={(v) => v.toFixed(1) + "s"}
                  fontSize={10}
                  minTickGap={26}
                />
                <YAxis domain={["auto", "auto"]} hide />
                <Tooltip contentStyle={{ background: "#111827", border: 0 }} />
                <Line
                  dataKey={metric || "time"}
                  stroke="#38bdf8"
                  strokeWidth={2}
                  isAnimationActive={false}
                  dot={false}
                />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
      <div className="metrics">
        {Object.entries(t.metrics).map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <output>
              {num(v)}
              {k === "time" ? " s" : ""}
            </output>
          </div>
        ))}
      </div>
    </section>
  );
}
