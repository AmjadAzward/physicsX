// From the repository root, run frontend/node_modules/.bin/tsx docs/assets/banner.ts
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { defaults } from "../../frontend/simulations/core";
import { create, advance } from "../../frontend/simulations/engine";

const config = defaults("chaos", "Lorenz attractor");
const world = create(config);
const points: string[] = [];
for (let step = 0; step < 8400; step++) {
  advance(world, config);
  if (step < 2400 || step % 2 !== 0) continue;
  const { x, z } = world.stats;
  points.push(
    [(930 + x * 13.2).toFixed(1), (173 - (z - 24) * 6.6).toFixed(1)].join(","),
  );
}

const mark = readFileSync(
  join(__dirname, "../../frontend/public/physicsx.svg"),
  "utf8",
).replace("<svg ", '<svg x="56" y="103" width="96" height="96" ');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="348" viewBox="0 0 1280 348" role="img" aria-labelledby="title description">
  <title id="title">PhysicsX · Interactive physics laboratory</title>
  <desc id="description">Simulate reality. Explore possibilities. The right panel plots the x and z coordinates of the Lorenz attractor calculated in Chaos Lab.</desc>
  <defs>
    <linearGradient id="sky"><stop stop-color="#080c16"/><stop offset="1" stop-color="#0e1a31"/></linearGradient>
    <radialGradient id="haze"><stop stop-color="#104776" stop-opacity=".6"/><stop offset="1" stop-color="#141b39" stop-opacity="0"/></radialGradient>
    <linearGradient id="spectrum"><stop stop-color="#2dd4bf"/><stop offset=".4" stop-color="#4dd8ff"/><stop offset=".64" stop-color="#689bff"/><stop offset="1" stop-color="#cd91ff"/></linearGradient>
    <pattern id="graph" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M0 40V0H40" fill="none" stroke="#799cde" stroke-opacity=".13"/>
      <circle r="1.5" fill="#85adf1" opacity=".3"/>
    </pattern>
    <linearGradient id="fade"><stop stop-color="white" stop-opacity="0"/><stop offset=".5" stop-color="white"/></linearGradient>
    <mask id="grid"><rect width="1280" height="348" fill="url(#fade)"/></mask>
    <polyline id="orbit" points="${points.join(" ")}" fill="none" stroke="url(#spectrum)" stroke-linejoin="round"/>
    <clipPath id="frame"><rect width="1280" height="348" rx="20"/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="1280" height="348" fill="url(#sky)"/>
    <ellipse cx="920" cy="181" rx="480" ry="350" fill="url(#haze)"/>
    <rect width="1280" height="348" fill="url(#graph)" mask="url(#grid)"/>
    <g transform="rotate(-8 930 173)">
      <use href="#orbit" stroke-width="9" opacity=".045"/>
      <use href="#orbit" stroke-width="1.45" opacity=".84"/>
    </g>
    <path d="M64 65h35" stroke="#38bdf8" stroke-width="3"/>
    <text x="115" y="71" fill="#65d8ff" font-family="Menlo,Consolas,monospace" font-size="17" letter-spacing="2.4">INTERACTIVE PHYSICS LABORATORY</text>
    ${mark.trim()}
    <text x="167" y="188" fill="#f4f9ff" font-family="Arial,Helvetica,sans-serif" font-size="102" font-weight="700" letter-spacing="-5">Physics<tspan fill="#38bdf8">X</tspan></text>
    <text x="62" y="257" fill="#cfddf2" font-family="Arial,Helvetica,sans-serif" font-size="30" letter-spacing="-.55">Simulate reality. Explore possibilities.</text>
    <text x="1228" y="316" text-anchor="end" fill="#8eaad0" font-family="Menlo,Consolas,monospace" font-size="13" letter-spacing="2">LORENZ ATTRACTOR</text>
  </g>
</svg>\n`;
writeFileSync(join(__dirname, "banner.svg"), svg);
