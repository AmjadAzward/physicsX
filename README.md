<div align="center">

<a href="https://physicsx.vercel.app"><img src="docs/assets/banner.svg" alt="PhysicsX | Simulate reality. Explore possibilities. A Lorenz attractor from Chaos Lab." width="100%" /></a>

[**Lab gallery**](#lab-gallery) · [Compare two orbits](#compare-two-orbits) · [**Open PhysicsX**](https://physicsx.vercel.app) · [User guide](https://physicsx.vercel.app/docs) · [Local setup](#quick-start-local-development)

[![Next.js 16 App Router](https://img.shields.io/badge/Next.js-16_App_Router-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](frontend/app)
[![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](frontend/simulations)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-0891B2?style=for-the-badge&logo=tailwindcss&logoColor=white)](frontend/package.json)
[![Three.js r188](https://img.shields.io/badge/Three.js-r188-334155?style=for-the-badge&logo=threedotjs&logoColor=white)](frontend/components)

[![FastAPI 0.170](https://img.shields.io/badge/FastAPI-0.170-0F766E?style=for-the-badge&logo=fastapi&logoColor=white)](backend/app)
[![Mojo 1.3.0](https://img.shields.io/badge/Mojo-1.3.0-C2410C?style=for-the-badge)](mojo-engine)
[![82 tests passed in the verification report](https://img.shields.io/badge/Tests-82_Passing-15803D?style=for-the-badge&logo=pytest&logoColor=white)](docs/verification.md)
[![MIT license](https://img.shields.io/badge/License-MIT-D97706?style=for-the-badge)](LICENSE)

</div>

---

# PhysicsX

How long does a vortex last when you make the fluid thicker? In **PhysicsX**, you can stir a tank of dye, change the viscosity, and watch the flow slow down. The same approach works across **8 interactive labs and 46 presets**. Change one setting, inspect the measurements, and save the experiment so you can repeat it.

**All eight labs run in your browser** without an account or installation. An optional Python service adds SQLite storage, server-side gravity simulations, and benchmarks for JavaScript, Python, NumPy, and Mojo.

## Explore PhysicsX

| Workspace | What to try |
| --- | --- |
| [Lab gallery](#lab-gallery) | Choose a simulation and open its model guide. |
| [Learn](https://physicsx.vercel.app/learn) | Follow a lab exercise and see which equations govern the motion. |
| [Experiments](https://physicsx.vercel.app/experiments) | Reopen a saved setup or import a JSON file. |
| [Compare](https://physicsx.vercel.app/compare) | Run two experiments on the same clock and compare their measurements. |
| [Performance Lab](https://physicsx.vercel.app/benchmarks) | Measure runtime and check numerical agreement across engines. |

### Try it without signing in

1. Open [Fluid Lab](https://physicsx.vercel.app/lab/fluid) and drag across the tank to stir the dye.
2. Switch **Display** to **Velocity**. Watch how long the vortices keep spinning after you release the pointer.
3. Press <kbd>R</kbd> to restart, raise **Viscosity**, and repeat the same stroke. Which vortices disappear first?

[![PhysicsX home screen with an interactive orbital system and lab previews](docs/screens/home.png)](https://physicsx.vercel.app)

---

## Simulations in motion

These short loops were captured from the running labs. Select a preview to open the simulation.

| Gravity · Orbital trails | Fluid · Dye and vortices |
| --- | --- |
| [![Planets tracing orbits](docs/assets/gravity.gif)](https://physicsx.vercel.app/lab/gravity) | [![Dye curling through a tank](docs/assets/fluid.gif)](https://physicsx.vercel.app/lab/fluid) |
| **Cloth · Hanging fabric** | **Chaos · Lorenz trajectory** |
| [![Fabric moving below two pinned corners](docs/assets/cloth.gif)](https://physicsx.vercel.app/lab/cloth) | [![A point tracing a chaotic trajectory](docs/assets/chaos.gif)](https://physicsx.vercel.app/lab/chaos) |

## Lab gallery

Select a lab name to open the live workspace. Each model guide explains the equations, units, numerical method, and limits.

| [Gravity Lab](https://physicsx.vercel.app/lab/gravity) | [Particle Lab](https://physicsx.vercel.app/lab/particles) |
| --- | --- |
| [![Planetary orbits, trails, and an energy plot in Gravity Lab](docs/screens/gravity.png)](docs/screens/gravity.png) | [![Fountain of particles with speed-colored trails and adjustable forces](docs/screens/particles.png)](docs/screens/particles.png) |
| Switch between Verlet, Euler, and RK4 to study orbits and energy drift. [Gravity model](docs/gravity-lab.md) | Change wind, drag, and restitution to see how a fountain spreads. [Particle model](docs/particle-lab.md) |
| **[Fluid Lab](https://physicsx.vercel.app/lab/fluid)** | **[Cloth Lab](https://physicsx.vercel.app/lab/cloth)** |
| [![Pink and blue dye stirred through a simulated vortex](docs/screens/fluid.png)](docs/screens/fluid.png) | [![Three-dimensional cloth draped over a sphere above the ground grid](docs/screens/cloth.png)](docs/screens/cloth.png) |
| Drag through the dye, then switch to the pressure or velocity field. [Fluid model](docs/fluid-lab.md) | Test pins, stiffness, wind, and sphere contact in a 3D mesh. [Cloth model](docs/cloth-lab.md) |
| **[Wave Lab](https://physicsx.vercel.app/lab/waves)** | **[Chaos Lab](https://physicsx.vercel.app/lab/chaos)** |
| [![Waves crossing two slits and forming an interference pattern](docs/screens/waves.png)](docs/screens/waves.png) | [![Two lobes of a Lorenz trajectory and its time series](docs/screens/chaos.png)](docs/screens/chaos.png) |
| Trace interference fringes as you change frequency and wavelength. [Wave model](docs/wave-lab.md) | Compare nearby starting states for attractors, pendulums, and the logistic map. [Chaos model](docs/chaos-lab.md) |
| **[Fractal Lab](https://physicsx.vercel.app/lab/fractals)** | **[Physics Sandbox](https://physicsx.vercel.app/lab/sandbox)** |
| [![Julia set in the fractal explorer with iteration and palette controls](docs/screens/fractals.png)](docs/screens/fractals.png) | [![A box and sphere connected by a spring with motion trails](docs/screens/sandbox.png)](docs/screens/sandbox.png) |
| Zoom into five fractal families, inspect complex coordinates, and export a PNG. [Fractal model](docs/fractal-lab.md) | Connect bodies with springs, add anchors, and apply forces. [Sandbox model](docs/sandbox-lab.md) |

---

## Compare two orbits

Both simulations start with the same pair of stars, positions, velocities, and gravity settings. The left panel uses velocity Verlet and the right uses semi-implicit Euler. How closely does each method conserve energy?

[![Synchronized binary stars using velocity Verlet on the left and semi-implicit Euler on the right, both plotting energy drift](docs/screens/compare.png)](https://physicsx.vercel.app/compare)

1. Download [Binary stars · Verlet](docs/examples/binary-verlet.json) and [Binary stars · Euler](docs/examples/binary-euler.json) using **Download raw file** on GitHub.
2. Open [Experiments](https://physicsx.vercel.app/experiments) and use **Import JSON** once for each file.
3. In [Compare](https://physicsx.vercel.app/compare), select Verlet on the left and Euler on the right. Choose **drift** in both measurement menus and press **Restart**.
4. Pause after a few seconds and compare the numerical drift values. The graphs scale independently, so similar-looking curves can represent very different changes in energy.

### Reading the result

Compare advances both simulations at 120 ticks per simulated second. At **4.65 seconds** (558 ticks), the browser solver gives the following fractional energy drift. The first row matches the screenshot.

| Substeps per tick | Velocity Verlet | Semi-implicit Euler |
| --- | ---: | ---: |
| 1 | 2.28 × 10⁻⁸ | 3.14 × 10⁻⁵ |
| 2 | 5.58 × 10⁻⁹ | 6.69 × 10⁻⁶ |

> [!TIP]
> To reproduce the second row, double the substeps in both panels and restart. Compare the drift at the same simulated time. Keep gravity and softening fixed, since changing either also changes the physical energy of the system.

<details>
<summary><strong>How PhysicsX calculates energy drift</strong></summary>

The [gravity solver](frontend/simulations/gravity.ts) adds kinetic and softened gravitational potential energy. It compares that total with the energy at the start of the run.

$$
\mathrm{drift}(t) = \frac{E(t)-E(0)}{\max(|E(0)|, 10^{-12})}
$$

The denominator has a lower bound so the calculation stays defined when the initial energy is zero. The two example files turn off collisions. In a run with merging enabled, a collision can dissipate kinetic energy.

</details>

## Using the workspace

A saved experiment records its initial conditions, seed, parameters, engine preference, and view settings. Reopening it starts at time zero.

> [!NOTE]
> Browser and server libraries are separate. Connecting a server leaves your browser experiments on the device. Export JSON to move a setup between libraries or back it up before clearing browser data.

<details>
<summary><strong>Experiment library and learning guides</strong></summary>

| [Saved experiments](https://physicsx.vercel.app/experiments) | [Lab guides](https://physicsx.vercel.app/learn) |
| --- | --- |
| ![Browser library containing both binary-star experiments and the particle fountain](docs/screens/experiments.png) | ![Gravity guide with the force equation, numerical method, and a suggested exercise](docs/screens/learn.png) |

</details>

<details>
<summary><strong>Mobile workspace</strong></summary>

| Gravity and measurements | Parameter drawer | Fractal explorer |
| --- | --- | --- |
| ![Mobile Gravity Lab with the plot below the simulation](docs/screens/phone.png) | ![Mobile inspector drawer with solver, gravity, and softening controls](docs/screens/drawer.png) | ![Mandelbrot set on a portrait screen](docs/screens/mobile-fractal.png) |

Tap the sliders button to open the inspector. These screenshots use a 390 × 844 Chromium viewport.

</details>

### Controls and exports

| Control | Action |
| --- | --- |
| <kbd>Space</kbd> | Play or pause |
| <kbd>R</kbd> | Restart the experiment |
| <kbd>.</kbd> | Advance one fixed step |
| Drag / scroll | Pan or zoom the 2D canvas. Drag a body or vertex in supported labs |
| Right-click | Open the 2D canvas menu |
| Camera | Download the current canvas as PNG |
| Record simulation | Select the video icon beside Camera, then the red square to download a silent canvas clip. Animated labs support up to 60 seconds, with an earlier stop near 35 MB. The browser selects WebM or MP4. |
| Save / Export | Save a setup, download its JSON, or export available measurements and trajectories as CSV |
| Export → Copy setup link | Share initial conditions and view settings. Links open in the browser engine at time zero. For large setups use Config JSON. |

---

## Performance lab

[Run a browser benchmark](https://physicsx.vercel.app/benchmarks) or connect the local service to compare CPU engines on the same seeded inputs. The seven workloads cover gravity, particle integration, Mandelbrot iteration, vector arithmetic, summation, collision detection, and energy.

[![Connected Performance Lab showing measured latency for the browser, Python, NumPy, and Mojo](docs/screens/benchmarks.png)](docs/screens/benchmarks.png)

The screenshot shows a local **Apple M1** run with 128 bodies, seed 42, and Float64 inputs. Each measured batch made five gravity calls. After one warm-up, the lab recorded 15 batches.

| Engine | Median per batch | P95 per batch | Maximum absolute error vs. Python |
| --- | ---: | ---: | ---: |
| Browser | 0.3 ms | 0.6 ms | Checksum only |
| Python | 12.134 ms | 12.676 ms | Reference |
| NumPy | 1.735 ms | 1.991 ms | 0 |
| Mojo | 0.124 ms | 0.127 ms | 1.14 × 10⁻¹³ |

Timing includes dispatch and array conversion. It excludes rendering, network transfer, and compilation. Browser timer resolution limits precision for short runs. These measurements describe one workload on one machine.

[Raw data for this screenshot](benchmarks/apple-m1-gravity-128.json) · [64-body reference run](benchmarks/apple-m1-gravity.json) · [Benchmark methodology](docs/benchmark-methodology.md)

## Architecture

Each workspace has its own simulation controller. It advances the model in fixed steps and sends samples to the plots. In Compare, both controllers wait for the same target step, even when one is waiting for a server response.

```mermaid
flowchart LR
  subgraph Client["Browser"]
    UI[Workspace] --> Runtime[Simulation controller]
    Runtime --> Models[TypeScript models]
    Runtime --> Workers[Fractal and benchmark workers]
    Models --> State[Simulation state]
    State --> View[Canvas and Three.js]
    State --> Data[Plots and exports]
    Workers --> View
    Workers --> Data
  end
  subgraph Server["Optional compute service"]
    API[FastAPI] --> DB[(SQLite)]
    API --> CPU[Python and NumPy]
    CPU -->|C ABI| Mojo[Mojo kernels]
  end
  Runtime <-->|REST and WebSocket| API
  API -->|Gravity frames| State
  classDef browser fill:#082f49,stroke:#38bdf8,color:#f0f9ff
  classDef compute fill:#2e1065,stroke:#a78bfa,color:#f5f3ff
  class UI,Runtime,Models,Workers,State,View,Data browser
  class API,DB,CPU,Mojo compute
```

**Auto** runs in the browser when selected in the editor. Direct API requests with Auto use NumPy. Live server execution currently covers Gravity Lab. The other interactive labs run in the browser, including the tiled fractal renderer.

## Tech stack

| Layer | Implementation | Source |
| --- | --- | --- |
| Interface | Next.js 16.5.3, React 19.3.1, TypeScript 5.9.3, Tailwind CSS 4.3.5 | [Routes](frontend/app) · [Components](frontend/components) |
| Rendering and state | Three.js 0.188.0, React Three Fiber, Drei, Canvas, Zustand, Recharts | [Models](frontend/simulations) · [Runtime](frontend/lib) |
| Compute and storage | FastAPI 0.170.1, NumPy 2.6.0, SciPy 1.18.1, SQLAlchemy 2.1.10, SQLite | [Backend](backend/app) · [Migrations](backend/migrations) |
| Native CPU | Mojo 1.3.0, contiguous Float64 buffers, SIMD vector operations and a C ABI | [Kernels and build scripts](mojo-engine) |

[Frontend dependencies](frontend/package.json) · [Backend dependencies](backend/requirements.txt)

---

<a id="run-locally"></a>

## Quick start (local development)

### Prerequisites

- **Browser app** requires Node.js 24 LTS and npm.
- **Full application** also requires Python 3.12, [uv](https://docs.astral.sh/uv/), and Make.
- **3D views** require WebGL 2. On older hardware, start with **Low** quality and fewer particles or grid cells.

### 1. Clone the repository

While the repository is private, sign in with a GitHub account that has access.

```sh
git clone https://github.com/AmjadAzward/physicsX.git
cd physicsX
```

### 2. Choose a setup

#### Option A · Browser only

```sh
cd frontend
npm ci
npm run dev -- --webpack
```

Open [localhost:3000](http://localhost:3000). Leave the API address blank in Settings to keep experiments in the browser.

#### Option B · Full application

From the repository root, run the following commands. Skip the middle command if you only need Python and NumPy.

```sh
make setup
make mojo-test    # Optional on a supported CPU
make dev
```

Open [PhysicsX](http://127.0.0.1:3000) or the [FastAPI reference](http://127.0.0.1:8000/docs). In **Settings**, check that the API address is `http://127.0.0.1:8000`. Gravity Lab’s engine selector shows which server engines are available.

<details>
<summary><strong>Rebuild the README banner</strong></summary>

The [banner generator](docs/assets/banner.ts) uses Chaos Lab’s RK4 solver to plot the Lorenz attractor. After installing the frontend dependencies, run this command from the repository root.

```sh
frontend/node_modules/.bin/tsx docs/assets/banner.ts
```

</details>

## Quality checks and tests

The [verification report](docs/verification.md) covers 15 frontend model tests, 60 backend tests with Mojo enabled, and seven Chromium workflows. Tests include orbital conservation, contact impulses, wave interference, cloth constraints, fluid divergence, and numerical agreement across CPU engines.

| Command | Purpose |
| --- | --- |
| `make test` | Run lint checks, TypeScript model tests, and Pytest |
| `make e2e` | Run Chromium workflows with a temporary API database |
| `make build` | Check backend imports and build the production frontend |
| `make benchmark` | Print a seeded gravity benchmark |
| `make mojo-build` / `make mojo-test` | Compile the native library / compile and verify the kernels |
| `make clean` | Remove generated output while keeping experiment data |

## Documentation

| Guide | What it covers |
| --- | --- |
| [User guide](https://physicsx.vercel.app/docs) · [Lab exercises](https://physicsx.vercel.app/learn) | Workspace controls, measurements, and guided experiments |
| [Model assumptions](docs/simulation-models.md) · [Numerical methods](docs/numerical-methods.md) | Units, integration steps, conservation checks, and error tolerances |
| [Architecture](docs/architecture.md) · [REST API](docs/api-reference.md) · [WebSocket protocol](docs/websocket-protocol.md) | Simulation state, data storage, endpoints, and live sessions |
| [Manual installation](docs/installation.md) · [Mojo requirements](docs/mojo-engine.md) · [Troubleshooting](docs/troubleshooting.md) | Local dependencies, supported CPUs, and common setup problems |
| [Deployment](docs/deployment.md) · [Security](SECURITY.md) | Docker Compose, service access, and vulnerability reporting |
| [Benchmark methodology](docs/benchmark-methodology.md) · [Verification report](docs/verification.md) | Reproducible workloads, test results, and hardware details |

---

## Deployment

| Environment | How it works |
| --- | --- |
| [Vercel demo](https://physicsx.vercel.app) | Vercel builds `frontend` with `npm run build`. Leave `NEXT_PUBLIC_API_URL` unset for standalone use. Experiments stay in browser storage by default. |
| [Local workstation](#quick-start-local-development) | `make dev` starts the frontend and FastAPI together. Clear the API address in Settings to switch back to the browser library. |
| [Docker Compose](docs/deployment.md) | Run the compute service on a separate host with a private key, persistent SQLite storage, and a WebSocket gateway. Use one backend worker because active sessions live in memory. |

## Scientific limits

PhysicsX uses educational models and normalized units. The planetary systems are illustrative, the fluid grid has no free surface, cloth omits self-contact, and sandbox boxes do not rotate. Review the [model assumptions](docs/simulation-models.md) and [numerical tolerances](docs/numerical-methods.md) before interpreting results.

## Contributing

Future work includes restoring full 3D camera poses, extending live server execution to more labs, and testing convergence over longer runs. See the [contribution guide](CONTRIBUTING.md), [CI runs](https://github.com/AmjadAzward/physicsX/actions), and [changelog](CHANGELOG.md).

## License

Created by **Amjad Azward**. Original code is licensed under [MIT](LICENSE). See [third-party notices](THIRD_PARTY.md) for dependencies.
