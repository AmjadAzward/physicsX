"use client";
import { useEffect, useState } from "react";
import {
  body,
  Body,
  catalog,
  Config,
  controls,
  defaults,
  Engine,
} from "../simulations/core";
import { View } from "../lib/files";
import { Runtime } from "../lib/runtime";
import { request, server } from "../lib/client";
const labels: Record<string, string[]> = {
  palette: ["Ocean", "Fire", "Solar", "Mono"],
  display: ["Dye", "Pressure", "Velocity"],
};
function Numeric({
  name,
  value,
  min,
  max,
  step,
  change,
}: {
  name: string;
  value: number;
  min: number;
  max: number;
  step: number;
  change: (n: number) => void;
}) {
  const [draft, write] = useState<string | null>(null);
  return (
    <label className="numeric">
      <span>{name}</span>
      <input
        type="number"
        aria-label={name}
        min={min}
        max={max}
        step={step}
        value={draft ?? value}
        onBlur={() => write(null)}
        onChange={(e) => {
          write(e.target.value);
          const n = e.target.valueAsNumber;
          if (n >= min && n <= max && (step !== 1 || Number.isInteger(n)))
            change(n);
        }}
      />
    </label>
  );
}
export default function Inspector({
  run,
  c,
  v,
  view,
  apply,
  index,
  select,
}: {
  run: Runtime;
  c: Config;
  v: View;
  view: (v: View) => void;
  apply: (c: Config, reset?: boolean) => void;
  index: number;
  select: (i: number) => void;
}) {
  const { lab, p, preset } = c,
    gravity = lab === "gravity",
    sandbox = lab === "sandbox",
    fractal = lab === "fractals";
  const [engines, available] = useState<Record<string, boolean>>({});
  useEffect(() => {
    if (server())
      request("engines")
        .then(available)
        .catch(() => available({}));
  }, []);
  const param = (k: string, n: number) =>
    apply(
      {
        ...c,
        p: { ...p, [k]: n },
        ...(k === "count" ? { initial: undefined } : {}),
      },
      ["resolution", "initial", "count", "obstacle", "emit", "sphere"].includes(
        k,
      ),
    );
  const b = run.w.b,
    a = b[index];
  function edit(change: (b: Body[], links: number[][]) => void) {
    const arr = structuredClone(run.w.b),
      links = structuredClone(run.w.links);
    change(arr, links);
    apply({ ...c, initial: arr, links: sandbox ? links : undefined }, true);
  }
  function visible(k: string) {
    if (gravity && k === "count")
      return ["Star cluster", "Spiral galaxy"].includes(preset);
    if (fractal && ["real", "imaginary"].includes(k)) return preset === "Julia";
    if (lab === "chaos")
      return (
        k === "initial" ||
        (preset === "Lorenz attractor" &&
          ["sigma", "rho", "beta"].includes(k)) ||
        (k === "section" && preset.includes("attractor")) ||
        (preset.includes("pendulum") && ["length", "gravity"].includes(k)) ||
        (preset === "Logistic map" && k === "rate")
      );
    return true;
  }
  return (
    <>
      <h3>Experiment</h3>
      <label>
        Preset
        <select
          aria-label="Preset"
          value={preset}
          onChange={(e) =>
            apply({ ...defaults(lab, e.target.value), engine: c.engine }, true)
          }
        >
          {Object.keys(catalog[lab].presets).map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      {gravity && (
        <>
          <label>
            Compute engine
            <select
              value={c.engine}
              onChange={(e) =>
                apply({ ...c, engine: e.target.value as Engine }, true)
              }
            >
              {["Auto", "Browser", "Python", "NumPy", "Mojo"].map((x) => (
                <option
                  key={x}
                  value={x}
                  disabled={!["Browser", "Auto"].includes(x) && !engines[x]}
                >
                  {x}
                  {!["Browser", "Auto"].includes(x) && !engines[x]
                    ? " · unavailable"
                    : ""}
                </option>
              ))}
            </select>
          </label>
          <label>
            Integrator
            <select
              value={c.method}
              onChange={(e) =>
                apply({ ...c, method: e.target.value as Config["method"] })
              }
            >
              {["Verlet", "Euler", "RK4"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        </>
      )}
      <h3>Parameters</h3>
      {Object.entries(controls(lab))
        .filter(([k]) => visible(k))
        .map(([k, [, min, max, step]]) =>
          labels[k] ? (
            <label key={k}>
              {k}
              <select value={p[k]} onChange={(e) => param(k, +e.target.value)}>
                {labels[k].map((x, i) => (
                  <option key={x} value={i}>
                    {x}
                  </option>
                ))}
              </select>
            </label>
          ) : step === 1 && max === 1 ? (
            <label className="check" key={k}>
              <input
                type="checkbox"
                checked={!!p[k]}
                onChange={() => param(k, 1 - p[k])}
              />
              {k}
            </label>
          ) : (
            <div key={k}>
              <Numeric
                name={k}
                value={p[k]}
                min={min}
                max={max}
                step={step}
                change={(n) => param(k, n)}
              />
              <input
                type="range"
                aria-label={k + " slider"}
                value={p[k]}
                min={min}
                max={max}
                step={step}
                onChange={(e) => param(k, +e.target.value)}
              />
            </div>
          ),
        )}
      {lab === "waves" && (
        <Numeric
          name="Wavelength"
          min={p.speed / 4}
          max={p.speed * 10}
          step={0.01}
          value={+(p.speed / p.frequency).toFixed(4)}
          change={(n) => param("frequency", p.speed / n)}
        />
      )}
      {preset.includes("Magnetic") && (
        <small>Simplified radial force, no electromagnetic field.</small>
      )}
      {!fractal && !run.paired && (
        <label>
          Update frequency
          <select
            value={c.hz ?? 120}
            onChange={(e) => apply({ ...c, hz: Number(e.target.value) }, true)}
          >
            {[60, 120, 240].map((hz) => (
              <option key={hz} value={hz}>
                {hz} Hz
              </option>
            ))}
          </select>
        </label>
      )}
      {!fractal && lab !== "waves" && (
        <Numeric
          name="Substeps"
          min={1}
          max={8}
          step={1}
          value={c.substeps}
          change={(substeps) => apply({ ...c, substeps })}
        />
      )}
      {(lab === "particles" || gravity) && (
        <Numeric
          name="Seed"
          min={0}
          max={2147483647}
          step={1}
          value={c.seed}
          change={(seed) => apply({ ...c, seed, initial: undefined }, true)}
        />
      )}
      {(gravity || sandbox) && (
        <details open={sandbox}>
          <summary>Objects · {b.length}</summary>
          {a && (
            <>
              <select
                aria-label="Selected body"
                value={index}
                onChange={(e) => select(+e.target.value)}
              >
                {b.map((a, i) => (
                  <option key={i} value={i}>
                    {a.kind} {i + 1}
                  </option>
                ))}
              </select>
              {(["m", "r", "vx", "vy", "x", "y"] as const).map((k) => (
                <Numeric
                  key={k}
                  name={k === "m" ? "Mass" : k === "r" ? "Radius" : k}
                  value={+a[k].toFixed(6)}
                  min={k === "m" ? 0.000001 : k === "r" ? 0.001 : -1e4}
                  max={k === "r" ? 1 : 1e4}
                  step={0.01}
                  change={(n) =>
                    edit((arr) => {
                      arr[index][k] = n;
                    })
                  }
                />
              ))}
              <button
                onClick={() => {
                  edit((arr, links) => {
                    arr.splice(index, 1);
                    for (let i = links.length - 1; i >= 0; i--) {
                      const l = links[i];
                      if (l[0] === index || l[1] === index) links.splice(i, 1);
                      else for (let j = 0; j < 2; j++) if (l[j] > index) l[j]--;
                    }
                  });
                  select(0);
                }}
              >
                Delete object
              </button>
            </>
          )}
          <div className="row">
            {(sandbox
              ? (["sphere", "box", "particle", "anchor"] as const)
              : (["sphere"] as const)
            ).map((k) => (
              <button
                key={k}
                disabled={b.length >= 256}
                onClick={() => {
                  edit((arr) =>
                    arr.push(
                      body(
                        v.x,
                        v.y + 1,
                        1,
                        0,
                        1,
                        k === "particle" ? 0.05 : 0.15,
                        k,
                      ),
                    ),
                  );
                  select(b.length);
                }}
              >
                + {k}
              </button>
            ))}
          </div>
          {sandbox && b.length >= 2 && (
            <button
              disabled={run.w.links.length >= 512}
              onClick={() =>
                edit((arr, links) =>
                  links.push([index, (index + 1) % arr.length, 1]),
                )
              }
            >
              Spring to next object
            </button>
          )}
        </details>
      )}
      {!fractal && (
        <details>
          <summary>Rendering</summary>
          <label className="check">
            <input
              type="checkbox"
              checked={v.grid}
              onChange={() => view({ ...v, grid: !v.grid })}
            />{" "}
            Grid & axes
          </label>
          {(gravity || ["particles", "cloth"].includes(lab)) && (
            <>
              <label className="check">
                <input
                  type="checkbox"
                  checked={v.three}
                  onChange={() => view({ ...v, three: !v.three })}
                />
                3D view
              </label>
              {v.three && (
                <label className="check">
                  <input
                    type="checkbox"
                    checked={v.ortho}
                    onChange={() => view({ ...v, ortho: !v.ortho })}
                  />
                  Orthographic
                </label>
              )}
            </>
          )}
          <label>
            Quality
            <select
              value={v.quality}
              onChange={(e) =>
                view({ ...v, quality: e.target.value as View["quality"] })
              }
            >
              {["Auto", "Low", "Medium", "High", "Ultra"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          {!["cloth", "fluid", "waves"].includes(lab) && !v.three && (
            <>
              <Numeric
                name="Trail length"
                min={0}
                max={800}
                step={1}
                value={v.trails}
                change={(trails) => view({ ...v, trails })}
              />
              {lab !== "chaos" && (
                <label>
                  Vectors
                  <select
                    value={v.vectors}
                    onChange={(e) =>
                      view({ ...v, vectors: e.target.value as View["vectors"] })
                    }
                  >
                    <option>Off</option>
                    <option>Velocity</option>
                    {gravity && <option>Force</option>}
                  </select>
                </label>
              )}
            </>
          )}
        </details>
      )}
      <button onClick={() => apply(defaults(lab, preset), true)}>
        Restore defaults
      </button>
    </>
  );
}
