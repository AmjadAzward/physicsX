"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { useState, useEffect, useMemo } from "react";
import {
  Orbit,
  Atom,
  Waves,
  Grid3x3,
  Activity,
  Waypoints,
  Triangle,
  Boxes,
  Save,
  Download,
  PanelLeft,
  SlidersHorizontal,
  BookOpen,
  X,
  FolderOpen,
} from "lucide-react";
import { Config, Lab, catalog, defaults, labs } from "../simulations/core";
import { Runtime } from "../lib/runtime";
import {
  baseView,
  csv,
  View,
  Experiment,
  download,
  schema,
  viewSchema,
} from "../lib/files";
import { play, usePlayer } from "../lib/playback";
import { save, uid, localView, server } from "../lib/client";
import { Transport } from "./Transport";
import Surface from "./Surface";
import Inspector from "./Inspector";
const icons = {
  gravity: Orbit,
  particles: Atom,
  fluid: Waves,
  cloth: Grid3x3,
  waves: Activity,
  chaos: Waypoints,
  fractals: Triangle,
  sandbox: Boxes,
};
export default function Workspace({
  lab,
  saved,
  compact = false,
}: {
  lab: Lab;
  saved?: Experiment;
  compact?: boolean;
}) {
  const [c, config] = useState<Config>(() => {
      const initial = saved?.config ?? defaults(lab);
      return compact ? { ...initial, hz: 120 } : initial;
    }),
    [v, setView] = useState<View>(saved?.view ?? baseView);
  const [version, refresh] = useState(0),
    reset = usePlayer((s) => s.reset),
    [index, pick] = useState(0),
    [drawer, open] = useState(""),
    [hidden, hide] = useState(false),
    [dialog, modal] = useState(""),
    [msg, notice] = useState(""),
    [problem, fail] = useState(""),
    [record, store] = useState(saved);
  const run = useMemo(() => new Runtime(c, v, compact), [version, reset]);
  const fractal = lab === "fractals";
  function view(value: View) {
    value.x = Math.min(1e4, Math.max(-1e4, value.x));
    value.y = Math.min(1e4, Math.max(-1e4, value.y));
    run.v = value;
    setView(value);
  }
  useEffect(() => {
    if (!saved && !compact && location.hash.startsWith("#setup=")) {
      try {
        if (location.hash.length > 32000) throw Error();
        const data = JSON.parse(decodeURIComponent(location.hash.slice(7)));
        const next = schema.parse(data.config);
        if (next.lab !== lab) throw Error();
        view(viewSchema.parse(data.view));
        config({ ...next, engine: "Browser" });
        refresh((n) => n + 1);
        notice("Shared setup opened in Browser");
        return;
      } catch {
        notice("Invalid shared setup. Loaded the default preset.");
      }
    }
    if (!saved)
      view({
        ...localView(),
        x: fractal ? -0.5 : 0,
        three:
          lab === "cloth" &&
          !!document.createElement("canvas").getContext("webgl2"),
      });
    if (run.server && !server()) {
      config({ ...c, engine: "Browser" });
      refresh((n) => n + 1);
      notice("Server unavailable. Using Browser.");
    }
  }, []);
  useEffect(() => {
    fail("");
  }, [reset, version]);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => notice(""), 3200);
    return () => clearTimeout(t);
  }, [msg]);
  function apply(next: Config, rebuild = false) {
    if (!schema.safeParse(next).success) {
      notice("Outside allowed limits");
      return;
    }
    config(next);
    run.c = next;
    if (
      rebuild ||
      run.server ||
      ["Python", "NumPy", "Mojo"].includes(c.engine)
    ) {
      if (compact) play("stop");
      refresh((n) => n + 1);
      if (next.preset !== c.preset) {
        pick(0);
        view({
          ...v,
          zoom: 1,
          x: fractal && next.preset === "Mandelbrot" ? -0.5 : 0,
          y: 0,
        });
      }
    }
  }
  run.selection = index;
  function select(i: number) {
    run.selection = i;
    pick(i);
  }
  function build(name: string, description: string, copy = false): Experiment {
    const now = new Date().toISOString();
    return {
      version: 1,
      id: copy ? uid() : (record?.id ?? uid()),
      name,
      description,
      view: v,
      config: c,
      created: copy ? now : (record?.created ?? now),
      modified: now,
    };
  }
  const [share, setShare] = useState("");
  async function copySetup() {
    const url =
      location.origin +
      "/lab/" +
      lab +
      "#setup=" +
      encodeURIComponent(JSON.stringify({ config: c, view: v }));
    if (url.length > 32000) {
      setShare("Setup too large for a link. Export Config JSON instead.");
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      modal("");
      notice("Setup link copied");
    } catch {
      setShare(url);
    }
  }
  const exportFile = (type: string) => {
    const paths =
      type !== "Trajectory"
        ? []
        : run.paths.flatMap((arr, id) =>
            arr.map(([x, y, time]) => ({ id, time, x, y })),
          );
    if (type === "Trajectory" && !paths.length) {
      notice("No trajectories recorded yet");
      return;
    }
    if (type === "Config")
      download(
        lab + ".json",
        JSON.stringify(
          build(record?.name ?? c.preset, record?.description ?? ""),
          null,
          2,
        ),
      );
    else
      download(type + ".csv", csv(type === "Trajectory" ? paths : run.history));
    modal("");
  };
  return (
    <div className={"workspace " + (compact ? "compact" : "")}>
      <div className="bar row">
        {!compact && (
          <button
            title="Labs"
            onClick={() => {
              hide(!hidden);
              open(drawer === "labs" ? "" : "labs");
            }}
          >
            <PanelLeft />
          </button>
        )}
        <strong>{record?.name ?? catalog[lab].title}</strong>
        {!compact && !fractal && <Transport />}
        <div className="row actions">
          <button
            title="Save experiment"
            onClick={() => modal("Save experiment")}
          >
            <Save />
            <span>Save</span>
          </button>
          <button
            title="Export"
            onClick={() => {
              setShare("");
              modal("Export");
            }}
          >
            <Download />
            <span>Export</span>
          </button>
          <button
            className="toggle"
            aria-label="Inspector"
            onClick={() => open(drawer === "inspect" ? "" : "inspect")}
          >
            <SlidersHorizontal />
          </button>
        </div>
      </div>
      <div className="desk">
        {!compact && (
          <aside
            className={
              "labs " +
              (hidden ? "hiddenSide " : "") +
              (drawer === "labs" ? "shown" : "")
            }
          >
            <h3>Laboratories</h3>
            {labs.map((k) => {
              const Icon = icons[k];
              return (
                <Link
                  key={k}
                  href={"/lab/" + k}
                  className={lab === k ? "chosen" : ""}
                >
                  <Icon /> {catalog[k].title}
                </Link>
              );
            })}
            <hr />
            <Link href="/experiments">
              <FolderOpen />
              Experiments
            </Link>
            <Link href={"/learn#" + lab}>
              <BookOpen />
              Lab guide
            </Link>
          </aside>
        )}
        <Surface
          onEdit={() =>
            apply({ ...c, initial: structuredClone(run.w.b) }, true)
          }
          key={version + "-" + reset}
          run={run}
          select={select}
          change={view}
          view={v}
          fail={fail}
        />
        <aside className={"inspect " + (drawer === "inspect" ? "shown" : "")}>
          <button className="toggle" onClick={() => open("")}>
            Close <X />
          </button>
          <Inspector
            run={run}
            index={index}
            select={select}
            c={c}
            v={v}
            view={view}
            apply={apply}
          />
        </aside>
      </div>
      {(msg || problem) && (
        <button
          role="status"
          className={"toast " + (problem ? "error" : "")}
          onClick={() => {
            fail("");
            notice("");
          }}
        >
          {problem || msg}
          <X />
        </button>
      )}
      {dialog && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.12 }}
          className="backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) modal("");
          }}
        >
          <div role="dialog" aria-label={dialog} className="panel stack">
            <div className="row justify-between">
              <h3>{dialog}</h3>
              <button aria-label="Close" onClick={() => modal("")}>
                <X />
              </button>
            </div>
            {dialog === "Export" ? (
              <>
                <button onClick={copySetup}>Copy setup link</button>
                {share &&
                  (share.startsWith("http") ? (
                    <input
                      readOnly
                      aria-label="Setup link"
                      value={share}
                      onFocus={(e) => e.target.select()}
                    />
                  ) : (
                    <p>{share}</p>
                  ))}
                {[
                  "Config",
                  ...(!fractal
                    ? [
                        "Measurements",
                        ...(["waves", "fluid", "cloth"].includes(lab)
                          ? []
                          : ["Trajectory"]),
                      ]
                    : []),
                ].map((k) => (
                  <button key={k} onClick={() => exportFile(k)}>
                    {k} {k === "Config" ? "JSON" : "CSV"}
                  </button>
                ))}
              </>
            ) : (
              <form
                className="stack"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const data = new FormData(e.currentTarget);
                  const copy =
                    (e.nativeEvent as SubmitEvent).submitter?.id === "copy";
                  try {
                    const item = await save(
                      build(
                        String(data.get("name")),
                        String(data.get("description")),
                        copy,
                      ),
                      !!record && !copy,
                    );
                    store(item);
                    modal("");
                    notice("Saved " + item.name);
                  } catch (e) {
                    notice("Save failed. " + String(e).slice(0, 100));
                  }
                }}
              >
                <label>
                  Name
                  <input
                    className="block w-full"
                    required
                    name="name"
                    defaultValue={record?.name ?? c.preset}
                    maxLength={80}
                  />
                </label>
                <label>
                  Description
                  <textarea
                    className="block w-full"
                    name="description"
                    defaultValue={record?.description}
                    maxLength={500}
                  />
                </label>
                <p>
                  Saves initial conditions and settings. Playback starts at time
                  zero.
                </p>
                <button className="primary">Save experiment</button>
                {record && <button id="copy">Save a copy</button>}
              </form>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
