"use client";
import { useState, useEffect } from "react";
import { request, server } from "../../lib/client";
import { csv, download } from "../../lib/files";
const ranges = {
  count: [64, 1, 512],
  steps: [1, 1, 10],
  seed: [42, 0, 2147483647],
  warmup: [1, 0, 5],
  repeats: [5, 2, 30],
  resolution: [32, 4, 128],
  limit: [64, 1, 256],
};
type Row = {
  engine: string;
  median: number;
  p95: number;
  p99: number;
  rate: number;
  error?: number;
  samples: number[];
  speedup: number;
  checksum?: number;
  initMs?: number;
  bytes?: number;
};
type Result = {
  settings: Record<string, string | number>;
  rows: Row[];
  initMs?: number;
  bytes: number;
  id?: string;
};
function show(n?: number) {
  return n == null ? "—" : Number(n.toPrecision(5)).toString();
}
export default function Benchmarks() {
  const [op, choose] = useState("gravity"),
    [engines, set] = useState<Record<string, boolean>>({}),
    [result, publish] = useState<Result>(),
    [running, busy] = useState(false),
    [msg, say] = useState(""),
    [runs, history] = useState<Result[]>([]);
  useEffect(() => {
    if (server()) {
      request("engines")
        .then(set)
        .catch(() => say("Server unavailable. Browser only."));
      request("benchmarks")
        .then(history)
        .catch(() => {});
    } else history(JSON.parse(localStorage.getItem("px.runs") || "[]"));
  }, []);
  return (
    <main className="shell page stack">
      <h1>Performance lab</h1>
      <p>
        Float64 · seeded inputs · latency per batch in milliseconds. Timing
        includes dispatch and array conversion. Browser timing excludes worker
        startup. A zero means the timer could not resolve the duration.
      </p>
      <div className="row">
        {["Browser", "Python", "NumPy", "Mojo"].map((k) => (
          <output
            className={engines[k] || k === "Browser" ? "blue" : ""}
            key={k}
          >
            {k} {engines[k] || k === "Browser" ? "available" : "unavailable"}
          </output>
        ))}
      </div>
      <form
        className="panel stack"
        onSubmit={async (e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const p: Record<string, number> = {};
          for (const [k, [d]] of Object.entries(ranges))
            p[k] = Number(data.get(k) ?? d);
          const baseline = String(data.get("baseline")),
            settings = {
              op,
              ...p,
              baseline,
              precision: String(data.get("precision") || "Float64"),
            };
          const cost =
            op === "fractal"
              ? p.resolution ** 2 * p.limit
              : ["gravity", "energy", "collision"].includes(op)
                ? p.count ** 2
                : p.count;
          if (cost * (p.repeats + p.warmup + 1) * p.steps > 8e6) {
            say("Reduce workload below eight million iterations.");
            return;
          }
          busy(true);
          say("");
          const worker = new Worker(
            new URL("../../lib/bench.worker.ts", import.meta.url),
          );
          try {
            const local = await new Promise<Row>((resolve, reject) => {
              worker.onmessage = (e) => resolve(e.data);
              worker.onerror = () => reject(Error("Worker failed"));
              worker.postMessage(settings);
            });
            const remote: Result = engines.Python
              ? await request("benchmarks", "POST", {
                  ...settings,
                  baseline: baseline === "Browser" ? "Python" : baseline,
                })
              : { settings, rows: [], bytes: local.bytes! };
            const rows = [local, ...remote.rows],
              base = rows.find((r) => r.engine === baseline)!;
            rows.forEach(
              (r) =>
                (r.speedup =
                  r.engine !== "NumPy Float32" && r.median && base.median
                    ? base.median / r.median
                    : 0),
            );
            const final = { ...remote, rows, settings };
            publish(final);
            const saved = [final, ...runs].slice(0, 30);
            history(saved);
            if (!server())
              localStorage.setItem("px.runs", JSON.stringify(saved));
          } catch (e) {
            say(String(e));
          } finally {
            worker.terminate();
            busy(false);
          }
        }}
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <label>
            Kernel
            <select
              className="block w-full"
              value={op}
              onChange={(e) => choose(e.target.value)}
            >
              {[
                "gravity",
                "integrate",
                "fractal",
                "vector",
                "sum",
                "collision",
                "energy",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          {engines.NumPy && (
            <label>
              Precision study
              <select name="precision" className="block w-full">
                <option>Float64</option>
                <option>Float64 + Float32</option>
              </select>
            </label>
          )}
          {Object.entries(ranges)
            .filter(([k]) =>
              op === "fractal"
                ? k !== "count"
                : !["resolution", "limit"].includes(k),
            )
            .map(([k, [value, min, max]]) => (
              <label key={k} className="capitalize">
                {k}
                <input
                  required
                  className="block w-full"
                  name={k}
                  type="number"
                  min={min}
                  max={max}
                  defaultValue={value}
                />
              </label>
            ))}
          <label>
            Baseline
            <select className="block w-full" name="baseline">
              <option>Browser</option>
              {Object.keys(engines)
                .filter((k) => engines[k])
                .map((k) => (
                  <option key={k}>{k}</option>
                ))}
            </select>
          </label>
        </div>
        <button className="primary" disabled={running}>
          {running ? "Measuring…" : "Run benchmark"}
        </button>
      </form>
      {msg && <p role="alert">{msg}</p>}
      {result && (
        <section className="panel overflow-auto">
          <h2>
            {result.settings.op} · {result.bytes} input bytes
          </h2>
          <table className="w-full mono text-left">
            <thead>
              <tr>
                {[
                  "Engine",
                  "Median",
                  "P95",
                  "P99",
                  "Calls/s",
                  "Speedup",
                  "Max error vs Python",
                ].map((h) => (
                  <th className="p-2" key={h}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.rows.map((r) => (
                <tr key={r.engine}>
                  {[
                    r.engine,
                    show(r.median),
                    show(r.p95),
                    show(r.p99),
                    show(r.rate),
                    show(r.speedup || undefined),
                    show(r.error),
                  ].map((v, i) => (
                    <td className="p-2" key={i}>
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Baseline {result.settings.baseline}. A dash indicates unavailable
            data. Server error compares each output element to Python. Browser
            results include a checksum in JSON. The optional NumPy Float32 run
            measures rounding differences and is excluded from speedup
            comparisons.
          </p>
          <div className="row">
            <button
              onClick={() =>
                download("benchmark.json", JSON.stringify(result, null, 2))
              }
            >
              Export JSON
            </button>
            <button
              onClick={() =>
                download(
                  "benchmark.csv",
                  csv(
                    result.rows.map((r) => ({
                      ...result.settings,
                      engine: r.engine,
                      median: r.median,
                      p95: r.p95,
                      p99: r.p99,
                      rate: r.rate,
                      error: r.error ?? "",
                      speedup: r.speedup,
                    })),
                  ),
                )
              }
            >
              Export CSV
            </button>
          </div>
        </section>
      )}
      {runs.length > 0 && (
        <details>
          <summary>Recent runs</summary>
          <div className="row">
            {runs.map((r, i) => (
              <button key={i} onClick={() => publish(r)}>
                {r.settings.op} · seed {r.settings.seed}
              </button>
            ))}
          </div>
        </details>
      )}
    </main>
  );
}
