import { z } from "zod";
import { catalog, controls, labs, Lab, Config } from "../simulations/core";
const finite = z.number().min(-10000).max(10000);
const body = z.strictObject({
  x: finite,
  y: finite,
  vx: finite,
  vy: finite,
  m: z.number().min(0.000001).max(1e5),
  r: z.number().min(0.001).max(1),
  kind: z.enum(["box", "sphere", "particle", "anchor"]),
});
const index = z.int().min(0).max(255);
export const schema = z
  .strictObject({
    lab: z.enum(labs),
    preset: z.string(),
    seed: z.int().min(0).max(2147483647),
    method: z.enum(["Euler", "Verlet", "RK4"]),
    engine: z.enum(["Browser", "Auto", "Python", "NumPy", "Mojo"]),
    hz: z.union([z.literal(60), z.literal(120), z.literal(240)]).optional(),
    substeps: z.int().min(1).max(8),
    p: z.record(z.string(), finite),
    initial: z.array(body).max(256).optional(),
    links: z
      .array(z.tuple([index, index, z.number().positive().max(100)]))
      .max(512)
      .optional(),
  })
  .refine((c) => {
    const limits = controls(c.lab as Lab);
    if (
      !Object.hasOwn(catalog[c.lab].presets, c.preset) ||
      Object.keys(c.p).length !== Object.keys(limits).length
    )
      return false;
    if (
      (c.initial && !["gravity", "sandbox"].includes(c.lab)) ||
      (c.links &&
        (c.lab !== "sandbox" ||
          c.links.some(
            ([a, b]) => a === b || !c.initial?.[a] || !c.initial[b],
          )))
    )
      return false;
    return Object.entries(limits).every(
      ([k, [, min, max, step]]) =>
        c.p[k] >= min &&
        c.p[k] <= max &&
        (step !== 1 || Number.isInteger(c.p[k])),
    );
  }, "Invalid preset, object link or parameter range");
export const viewSchema = z.strictObject({
  x: finite,
  y: finite,
  zoom: z.number().min(0.1).max(1e12),
  grid: z.boolean(),
  vectors: z.enum(["Off", "Velocity", "Force"]),
  quality: z.enum(["Auto", "Low", "Medium", "High", "Ultra"]),
  trails: z.int().min(0).max(800),
  three: z.boolean(),
  ortho: z.boolean(),
  effects: z.boolean(),
  shadows: z.boolean(),
  antialias: z.boolean(),
});
export type View = z.infer<typeof viewSchema>;
export const baseView: View = {
  x: 0,
  y: 0,
  zoom: 1,
  grid: true,
  vectors: "Off",
  quality: "Auto",
  trails: 240,
  three: false,
  ortho: false,
  effects: true,
  shadows: false,
  antialias: true,
};
export const experiment = z.strictObject({
  version: z.literal(1),
  id: z.uuid(),
  name: z.string().trim().min(1).max(80),
  description: z.string().max(500),
  created: z.iso.datetime(),
  modified: z.iso.datetime(),
  config: schema,
  view: viewSchema,
});
export type Experiment = Omit<z.infer<typeof experiment>, "config"> & {
  config: Config;
};
export function download(name: string, content: string | Blob) {
  const blob = typeof content === "string" ? new Blob([content]) : content;
  if (blob.size > 40e6) throw Error("Export exceeds 40 MB");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
export function csv(rows: Record<string, number | string>[]) {
  if (!rows.length) return "";
  const keys = Object.keys(rows[0]);
  return [
    keys.join(","),
    ...rows.map((r) => keys.map((k) => r[k]).join(",")),
  ].join("\n");
}
