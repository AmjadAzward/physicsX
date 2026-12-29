import { Experiment, experiment, viewSchema, baseView, View } from "./files";
import { Config, World, body } from "../simulations/core";
export const uid = () => crypto.randomUUID();
export function server() {
  return (
    localStorage.getItem("px.url") ?? (process.env.NEXT_PUBLIC_API_URL || "")
  );
}
function tokens() {
  let owner = localStorage.getItem("px.client");
  if (!owner) {
    owner = uid();
    localStorage.setItem("px.client", owner);
  }
  return { owner, key: sessionStorage.getItem("px.key") || "" };
}
export async function request(path: string, method = "GET", data?: unknown) {
  const { owner, key } = tokens();
  const res = await fetch(server() + "/api/v1/" + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      "X-Client": owner,
      ...(key ? { Authorization: "Bearer " + key } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    const d = await res.json().catch(() => ({}));
    throw Error(
      typeof d.detail === "string"
        ? d.detail
        : d.detail?.[0]?.msg || "API error " + res.status,
    );
  }
  return res.json();
}
export function localView(): View {
  try {
    return viewSchema.parse(JSON.parse(localStorage.getItem("px.view") || ""));
  } catch {
    return baseView;
  }
}
export async function records(): Promise<Experiment[]> {
  const values = server()
    ? await request("experiments")
    : JSON.parse(localStorage.getItem("px.data") || "[]");
  return experiment
    .array()
    .parse(values)
    .sort((a, b) => b.modified.localeCompare(a.modified));
}
export async function save(item: Experiment, update = false) {
  const data = experiment.parse({
    ...item,
    modified: new Date().toISOString(),
  });
  if (server())
    await request(
      "experiments" + (update ? "/" + item.id : ""),
      update ? "PATCH" : "POST",
      data,
    );
  else
    localStorage.setItem(
      "px.data",
      JSON.stringify([
        data,
        ...(await records()).filter((x) => x.id !== item.id),
      ]),
    );
  return data;
}
export async function remove(id: string) {
  if (server()) await request("experiments/" + id, "DELETE");
  else
    localStorage.setItem(
      "px.data",
      JSON.stringify((await records()).filter((x) => x.id !== id)),
    );
}

export class Remote {
  socket?: WebSocket;
  engine = "Connecting…";
  pending = true;
  closed = false;
  id = "";
  ms = 0;
  time = 0;
  private sent = 0;
  private reply?: () => void;
  constructor(
    c: Config,
    w: World,
    public fail: (e: string) => void,
  ) {
    request("sessions", "POST", { config: c, bodies: w.b })
      .then((data) => {
        this.id = data.id;
        if (this.closed) {
          this.close();
          return;
        }
        const { owner, key } = tokens();
        const url = new URL(
          server() + "/api/v1/ws/simulation/" + this.id,
          location.href,
        );
        url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
        const ws = (this.socket = new WebSocket(url, [
          "physicsx",
          owner,
          ...(key ? [key] : []),
        ]));
        ws.onopen = () => {
          this.engine = data.engine;
          this.pending = false;
        };
        ws.onclose = () => {
          this.engine = "Disconnected";
          if (!this.closed) fail("Server disconnected. Reset to reconnect.");
        };
        ws.onmessage = (e) => {
          if (this.closed) return;
          const state = JSON.parse(e.data);
          if (state.type === "error") {
            fail(state.message);
            return;
          }
          this.engine = state.engine;
          w.t = state.time;
          w.b = state.bodies.map(([x, y, u, v, m, r]: number[]) =>
            body(x, y, u, v, m, r),
          );
          this.ms = state.computeMs;
          this.time = performance.now() - this.sent;
          this.pending = false;
          this.reply?.();
          this.reply = undefined;
        };
      })
      .catch((e) => {
        this.engine = "Unavailable";
        if (!this.closed) fail(e.message);
      });
  }
  send(steps: number, done: () => void) {
    if (!this.socket || this.pending || this.closed) return;
    this.pending = true;
    this.reply = done;
    this.sent = performance.now();
    this.socket.send(JSON.stringify({ type: "step", steps }));
  }
  close() {
    this.closed = true;
    this.socket?.close();
    if (this.id) request("sessions/" + this.id, "DELETE").catch(() => {});
  }
}
