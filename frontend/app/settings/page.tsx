"use client";
import { useEffect, useState } from "react";
import { localView, server, request } from "../../lib/client";
import { baseView, View } from "../../lib/files";
export default function Settings() {
  const [url, set] = useState(""),
    [key, token] = useState(""),
    [v, view] = useState<View>(baseView),
    [ready, loaded] = useState(false),
    [msg, show] = useState("");
  useEffect(() => {
    set(server());
    token(sessionStorage.getItem("px.key") || "");
    view(localView());
    loaded(true);
  }, []);
  return (
    <main className="page shell max-w-2xl">
      <h1>Settings</h1>
      {!ready ? (
        <p>Loading settings…</p>
      ) : (
        <form
          className="panel stack"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              if (url && !/^https?:\/\/[^?#]+$/.test(url) && url !== "/compute")
                throw Error("Enter an HTTP or HTTPS server address");
              if (key && !/^[a-z0-9_-]+$/i.test(key))
                throw Error(
                  "Use only letters, digits, _ or - in the server key",
                );
              localStorage.setItem("px.url", url.replace(/\/$/, ""));
              sessionStorage.setItem("px.key", key);
              localStorage.setItem("px.view", JSON.stringify(v));
              if (server()) {
                const engines = await request("engines");
                await request("settings", "PATCH", v);
                show(
                  "Connected · " +
                    Object.keys(engines)
                      .filter((k) => engines[k])
                      .join(" · "),
                );
              } else show("Browser mode saved");
            } catch (e) {
              show(
                "Connection failed. Clear the address for offline use. " +
                  String(e),
              );
            }
          }}
        >
          <h3>Compute server</h3>
          <p>
            Leave blank for browser-only use. Connecting switches the experiment
            library to your private server records. Only use a trusted address.
          </p>
          <label>
            API address
            <input
              className="block w-full"
              placeholder="http://localhost:8000"
              value={url}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <label>
            Access key · this tab only
            <input
              type="password"
              className="block w-full"
              value={key}
              onChange={(e) => token(e.target.value)}
            />
          </label>
          <label>
            Default quality{" "}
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
          {(["effects", "antialias", "shadows", "grid"] as const).map((k) => (
            <label key={k}>
              <input
                type="checkbox"
                checked={v[k]}
                onChange={() => view({ ...v, [k]: !v[k] })}
              />{" "}
              {k}
            </label>
          ))}
          <button className="primary">Save settings</button>
          <output role="status">{msg}</output>
        </form>
      )}
    </main>
  );
}
