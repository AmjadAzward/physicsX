"use client";
import { useState, useEffect } from "react";
import { labs, catalog, Lab } from "../../simulations/core";
import { records } from "../../lib/client";
import type { Experiment } from "../../lib/files";
import { Transport } from "../../components/Transport";
import Workspace from "../../components/Workspace";
import { play } from "../../lib/playback";
export default function Compare() {
  const [options, list] = useState<Experiment[]>([]),
    [ids, set] = useState(["gravity", "gravity"]);
  useEffect(() => {
    records()
      .then(list)
      .catch(() => list([]));
    play("stop");
  }, []);
  return (
    <main className="compare">
      <div className="row justify-between px-4 py-3">
        <h2>Compare</h2>
        <Transport />
        <small>Adjust each inspector, then restart both.</small>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-slate-700">
        {ids.map((id, i) => {
          const item = options.find((o) => o.id === id);
          return (
            <div key={i} className="min-w-0 bg-slate-950">
              <select
                className="w-full"
                aria-label={"Experiment " + (i + 1)}
                value={id}
                onChange={(e) => {
                  set(ids.map((a, j) => (j === i ? e.target.value : a)));
                  play("stop");
                }}
              >
                {labs
                  .filter((l) => l !== "fractals")
                  .map((l) => (
                    <option key={l} value={l}>
                      {catalog[l].title}
                    </option>
                  ))}
                {options
                  .filter((o) => o.config.lab !== "fractals")
                  .map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
              </select>
              <Workspace
                key={id}
                compact
                saved={item}
                lab={item?.config.lab ?? (id as Lab)}
              />
            </div>
          );
        })}
      </div>
    </main>
  );
}
