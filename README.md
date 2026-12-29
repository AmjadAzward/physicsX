<p align="center">
  <a href="https://physicsx.vercel.app"><img src="frontend/public/physicsx.svg" width="76" height="76" alt="PhysicsX orbital logo"></a>
</p>

<h1 align="center">PhysicsX</h1>
<p align="center"><strong>Simulate reality. Explore possibilities.</strong></p>
<p align="center">
  <a href="https://physicsx.vercel.app"><strong>Launch PhysicsX</strong></a> ·
  <a href="#lab-gallery">Lab gallery</a> ·
  <a href="#compare-two-orbits">Try an experiment</a> ·
  <a href="#run-locally">Run locally</a> ·
  <a href="https://physicsx.vercel.app/docs">User guide</a>
</p>

PhysicsX is an interactive physics laboratory with **8 labs and 46 presets**. Change a planet’s velocity, stir dye through a vortex, or pull a cloth mesh over a sphere. Watch the simulation respond, inspect the measurements, and save the setup to run it again.

[![PhysicsX home screen with an interactive orbital system and lab previews](docs/screens/home.png)](https://physicsx.vercel.app)

**All eight labs run in your browser.** No account or installation is required. Connect the optional Python service for SQLite storage, server-side gravity simulations, and comparisons between JavaScript, Python, NumPy, and Mojo.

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

## Compare two orbits

**How much does the integration method change an orbit?** These experiments start with the same two masses, positions, velocities, and gravitational parameters. Only the integrator changes.

[![Synchronized binary stars using velocity Verlet on the left and semi-implicit Euler on the right, both plotting energy drift](docs/screens/compare.png)](https://physicsx.vercel.app/compare)

1. Download [Binary stars · Verlet](docs/examples/binary-verlet.json) and [Binary stars · Euler](docs/examples/binary-euler.json) using **Download raw file** on GitHub.
2. Open [Experiments](https://physicsx.vercel.app/experiments) and use **Import JSON** once for each file.
3. In [Compare](https://physicsx.vercel.app/compare), select Verlet on the left and Euler on the right. Choose **drift** in both measurement menus and press **Restart**.
4. Pause after a few seconds and compare the numerical drift values. The graphs scale independently, so similar-looking curves can represent very different changes in energy.

At 4.65 simulated seconds in the capture above, the fractional energy drift was **2.28 × 10⁻⁸** for Verlet and **3.14 × 10⁻⁵** for Euler. Try increasing the substeps in both panels and repeating the run.

<details>
<summary><strong>Experiment library and learning guides</strong></summary>

| [Saved experiments](https://physicsx.vercel.app/experiments) | [Lab guides](https://physicsx.vercel.app/learn) |
| --- | --- |
| ![Browser library containing both binary-star experiments and the particle fountain](docs/screens/experiments.png) | ![Gravity guide with the force equation, numerical method, and a suggested exercise](docs/screens/learn.png) |

A saved experiment records its initial conditions, seed, parameters, engine preference, and view settings. Reopening it starts at time zero. Browser and server libraries are separate. Use JSON to move configurations between them or back them up before clearing browser data.

</details>

<details>
<summary><strong>Mobile workspace</strong></summary>

| Gravity and measurements | Parameter drawer | Fractal explorer |
| --- | --- | --- |
| ![Mobile Gravity Lab with the plot below the simulation](docs/screens/phone.png) | ![Mobile inspector drawer with solver, gravity, and softening controls](docs/screens/drawer.png) | ![Mandelbrot set on a portrait screen](docs/screens/mobile-fractal.png) |

Tap the sliders button to open the inspector. These screenshots use a 390 × 844 Chromium viewport.

</details>

## Controls and exports

| Control | Action |
| --- | --- |
| <kbd>Space</kbd> | Play or pause |
| <kbd>R</kbd> | Restart the experiment |
| <kbd>.</kbd> | Advance one fixed step |
| Drag / scroll | Pan or zoom the 2D canvas. Drag a body or vertex in supported labs |
| Right-click | Open the 2D canvas menu |
| Camera | Download the current canvas as PNG |
| Save / Export | Save a setup, download its JSON, or export available measurements and trajectories as CSV |

## Run locally

Use Node.js 24 LTS and npm. For the full application, add Python 3.12, [uv](https://docs.astral.sh/uv/), and Make. The 3D views require WebGL 2. On older hardware, start with **Low** quality and fewer particles or grid cells.

Clone the repository with an account that has access while it is private.

```sh
git clone https://github.com/AmjadAzward/physicsX.git
cd physicsX
```

### Browser only

```sh
cd frontend
npm ci
npm run dev -- --webpack
```

Open [localhost:3000](http://localhost:3000). Leave the API address blank in Settings to keep experiments in the browser.

### Full application

From the repository root, run the following commands. Skip the middle command if you only need Python and NumPy.

```sh
make setup
make mojo-test    # Optional on a supported CPU
make dev
```

Open [PhysicsX](http://127.0.0.1:3000) or the [FastAPI reference](http://127.0.0.1:8000/docs). In **Settings**, check that the API address is `http://127.0.0.1:8000`. Gravity Lab’s engine selector shows which server engines are available.

For self-hosting, follow the [Docker Compose guide](docs/deployment.md) to configure a private key, persistent storage, and the WebSocket gateway. The Vercel deployment serves the browser app. Persistent compute sessions run on a separate host.

[Manual installation](docs/installation.md) · [Mojo requirements](docs/mojo-engine.md) · [Troubleshooting](docs/troubleshooting.md) · [Security](SECURITY.md)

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

```mermaid
flowchart LR
  UI[Workspace] --> Runtime[Simulation controller]
  Runtime --> Browser[TypeScript and Web Workers]
  Runtime <-->|REST and WebSocket| API[FastAPI]
  API --> DB[(SQLite)]
  API --> CPU[Python, NumPy, Mojo]
  Browser --> State[Simulation state]
  CPU --> State
  State --> View[Canvas and Three.js]
  State --> Data[Plots and exports]
```

**Auto** runs in the browser when selected in the editor. Direct API requests with Auto use NumPy. Live server execution currently covers Gravity Lab. The other interactive labs run in the browser, including the tiled fractal renderer.

| Layer | Implementation | Source |
| --- | --- | --- |
| Interface | Next.js 16.5.3, React 19.3.1, TypeScript 5.9.3, Tailwind CSS 4.3.5 | [Routes](frontend/app) · [Components](frontend/components) |
| Rendering and state | Three.js 0.188.0, React Three Fiber, Drei, Canvas, Zustand, Recharts | [Models](frontend/simulations) · [Runtime](frontend/lib) |
| Compute and storage | FastAPI 0.170.1, NumPy 2.6.0, SciPy 1.18.1, SQLAlchemy 2.1.10, SQLite | [Backend](backend/app) · [Migrations](backend/migrations) |
| Native CPU | Mojo 1.3.0, contiguous Float64 buffers, SIMD vector operations and a C ABI | [Kernels and build scripts](mojo-engine) |

[Architecture notes](docs/architecture.md) · [REST API](docs/api-reference.md) · [WebSocket protocol](docs/websocket-protocol.md) · [Frontend dependencies](frontend/package.json) · [Backend dependencies](backend/requirements.txt)

## Testing and scientific limits

The [verification report](docs/verification.md) covers 15 frontend model tests, 60 backend tests with Mojo enabled, and five Chromium workflows. Tests include orbital conservation, contact impulses, wave interference, cloth constraints, fluid divergence, and numerical agreement across CPU engines.

| Command | Purpose |
| --- | --- |
| `make test` | Run lint checks, TypeScript model tests, and Pytest |
| `make e2e` | Run Chromium workflows with a temporary API database |
| `make build` | Check backend imports and build the production frontend |
| `make benchmark` | Print a seeded gravity benchmark |
| `make mojo-build` / `make mojo-test` | Compile the native library / compile and verify the kernels |
| `make clean` | Remove generated output while keeping experiment data |

PhysicsX uses educational models and normalized units. The planetary systems are illustrative, the fluid grid has no free surface, cloth omits self-contact, and sandbox boxes do not rotate. Review the [model assumptions](docs/simulation-models.md) and [numerical tolerances](docs/numerical-methods.md) before interpreting results.

## Contributing and license

Future work includes restoring full 3D camera poses, extending live server execution to more labs, and testing convergence over longer runs. See the [contribution guide](CONTRIBUTING.md), [CI runs](https://github.com/AmjadAzward/physicsX/actions), and [changelog](CHANGELOG.md).

Created by **Amjad Azward**. Original code is licensed under [MIT](LICENSE). See [third-party notices](THIRD_PARTY.md) for dependencies.
