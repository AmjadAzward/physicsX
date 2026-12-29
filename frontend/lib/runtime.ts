import { Config, World, Params } from "../simulations/core";
import { advance, create, measure } from "../simulations/engine";
import { Remote } from "./client";
import { draw, Paths, sample } from "./render";
import { View } from "./files";
import { play, usePlayer } from "./playback";
export type Telemetry = {
  fps: number;
  ups: number;
  compute: number;
  render: number;
  network: number;
  metrics: Params;
};
// In comparison mode a slow worker holds back both clocks until a batch completes.
const peers = new Set<Runtime>();
let target = 0;
export class Runtime {
  w: World;
  paths: Paths = [];
  history: Params[] = [];
  previous: number[] = [];
  selection = 0;
  remote?: Remote;
  get server() {
    return (
      this.c.lab === "gravity" && !["Auto", "Browser"].includes(this.c.engine)
    );
  }
  constructor(
    public c: Config,
    public v: View,
    public paired = false,
  ) {
    this.w = create(c);
    this.history = [measure(this.w, c)];
  }
  run(
    canvas: HTMLCanvasElement | null,
    update: (t: Telemetry) => void,
    error: (e: string) => void,
  ) {
    if (this.c.lab === "fractals") return;
    const dt = 1 / (this.c.hz ?? 120);
    let dead = false,
      frame = 0,
      start = performance.now(),
      last = start,
      since = start,
      frames = 0,
      updates = 0,
      compute = 0,
      render = 0,
      accum = 0,
      step = usePlayer.getState().step;
    const fail = (msg: string) => {
      if (!dead) {
        play("pause");
        error(msg);
      }
    };
    if (this.paired) {
      if (!peers.size) target = 0;
      peers.add(this);
    }
    if (this.server) this.remote = new Remote(this.c, this.w, fail);
    const arrived = (n: number) => {
      updates += n;
      sample(this.w, this.paths, this.v);
    };
    const loop = (now: number) => {
      const player = usePlayer.getState(),
        elapsed = Math.max(0, Math.min(0.1, (now - last) / 1000));
      last = now;
      if (player.playing) accum = Math.min(accum + elapsed * player.speed, 0.3);
      else accum = 0;
      const single = step !== player.step;
      let n = single ? 1 : Math.min(16, Math.floor(accum / dt));
      if (this.paired && !single) {
        const tick = Math.round(this.w.t / dt);
        if (
          peers.size === 2 &&
          n &&
          [...peers].every(
            (r) => Math.round(r.w.t / dt) >= target && !r.remote?.pending,
          )
        ) {
          target += n;
        }
        n = Math.max(0, Math.min(16, target - tick));
      }
      const begin = performance.now();
      try {
        if (n && !this.remote?.pending) {
          step = player.step;
          if (single && this.paired)
            target = Math.max(target, Math.round(this.w.t / dt) + 1);
          accum = Math.max(0, accum - n * dt);
          if (this.remote) this.remote.send(n, () => arrived(n));
          else {
            let done = 0;
            for (let i = 0; i < n; i++) {
              if (canvas && this.c.lab !== "cloth")
                this.w.b.forEach((a, j) => {
                  this.previous[j * 2] = a.x;
                  this.previous[j * 2 + 1] = a.y;
                });
              advance(this.w, this.c);
              done++;
              if (this.c.lab === "chaos") sample(this.w, this.paths, this.v);
              if (performance.now() - begin > 10) break;
            }
            updates += done;
            if (this.c.lab !== "chaos") sample(this.w, this.paths, this.v);
            compute = performance.now() - begin;
          }
        }
        const before = performance.now();
        if (canvas)
          draw(
            canvas,
            this.w,
            this.c,
            this.v,
            this.paths,
            this.selection,
            this.previous,
            player.playing && !this.remote && this.w.drag === undefined
              ? Math.max(0, 1 - accum / dt)
              : 0,
          );
        render = performance.now() - before;
        frames++;
        if (now - since > 180 || single) {
          const metrics = measure(this.w, this.c);
          if (metrics.time !== this.history.at(-1)?.time) {
            this.history.push(metrics);
            if (this.history.length > 1200) this.history.shift();
          }
          const duration = (now - start) / 1000;
          update({
            metrics,
            compute: this.remote?.ms ?? compute,
            network: this.remote
              ? Math.max(0, this.remote.time - this.remote.ms)
              : 0,
            render,
            fps: Math.round(frames / duration),
            ups: Math.round(updates / duration),
          });
          since = now;
          if (duration >= 1) {
            frames = updates = 0;
            start = now;
          }
        }
        frame = requestAnimationFrame(loop);
      } catch (e) {
        fail(String(e));
      }
    };
    frame = requestAnimationFrame(loop);
    return () => {
      dead = true;
      peers.delete(this);
      cancelAnimationFrame(frame);
      this.remote?.close();
      this.remote = undefined;
    };
  }
}
