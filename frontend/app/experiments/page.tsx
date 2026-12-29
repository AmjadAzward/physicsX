"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { experiment, Experiment, download } from "../../lib/files";
import { records, remove, save, uid, server } from "../../lib/client";
import { catalog } from "../../simulations/core";
export default function Library() {
  const [items, list] = useState<Experiment[]>([]),
    [msg, set] = useState("Loading…");
  async function refresh() {
    try {
      list(await records());
      set(server() ? "Server library" : "Browser library");
    } catch (e) {
      set(String(e));
    }
  }
  useEffect(() => {
    refresh();
  }, []);
  async function edit(item: Experiment, mode: string) {
    try {
      if (mode === "delete") {
        if (!confirm("Delete " + item.name + "?")) return;
        await remove(item.id);
      } else if (mode === "rename") {
        const name = prompt("Experiment name", item.name);
        if (!name) return;
        await save({ ...item, name }, true);
      } else
        await save({
          ...item,
          id: uid(),
          created: new Date().toISOString(),
          name: mode === "copy" ? item.name.slice(0, 74) + " copy" : item.name,
        });
      await refresh();
    } catch (e) {
      set(String(e).slice(0, 140));
    }
  }
  return (
    <main className="shell page stack">
      <div className="row justify-between">
        <h1>Experiments</h1>
        <div className="row">
          <label className="btn">
            Import JSON
            <input
              className="sr-only"
              type="file"
              accept=".json"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                try {
                  if (f.size > 262144) throw Error();
                  await edit(
                    experiment.parse(JSON.parse(await f.text())),
                    "import",
                  );
                } catch {
                  set(
                    "Invalid experiment file. Check version, parameters and size (256 KiB maximum).",
                  );
                }
              }}
            />
          </label>
          <Link className="btn primary" href="/lab">
            New experiment
          </Link>
        </div>
      </div>
      <output role="status">{msg}</output>
      {!items.length && (
        <div className="panel">
          Save a setup from a lab or import a PhysicsX JSON file to start your
          library.
        </div>
      )}
      {items.map((i) => (
        <section className="panel" key={i.id}>
          <small>
            {catalog[i.config.lab].title} ·{" "}
            {new Date(i.modified).toLocaleString()}
          </small>
          <h2>
            <Link href={"/experiments/" + i.id}>{i.name}</Link>
          </h2>
          <p>{i.description || i.config.preset}</p>
          <div className="row">
            <Link className="btn primary" href={"/experiments/" + i.id}>
              Open
            </Link>
            <button onClick={() => edit(i, "rename")}>Rename</button>
            <button onClick={() => edit(i, "copy")}>Duplicate</button>
            <button
              onClick={() =>
                download(i.id + ".json", JSON.stringify(i, null, 2))
              }
            >
              Export JSON
            </button>
            <button onClick={() => edit(i, "delete")}>Delete</button>
          </div>
        </section>
      ))}
    </main>
  );
}
