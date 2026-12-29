# PhysicsX

**Simulate reality. Explore possibilities.**

[Open PhysicsX](https://physicsx.vercel.app) · [Try Gravity Lab](https://physicsx.vercel.app/lab/gravity) · [Compare experiments](https://physicsx.vercel.app/compare) · [Read the lab guides](https://physicsx.vercel.app/learn)

PhysicsX is an interactive laboratory for computational physics by Amjad Azward. Start with a preset, change a force, watch the trajectory and export the measurements. All eight laboratories run in a browser. An optional local service adds SQLite storage, server gravity simulations and CPU benchmarks with Python, NumPy and Mojo.

![PhysicsX landing page with interactive orbital preview](docs/screens/home.png)

## First experiment

1. Open Gravity Lab and choose **Binary stars**. The default solver is velocity Verlet.
2. Press Space to pause. Change the gravitational strength, step with the period key and inspect the energy graph.
3. Save the experiment. Reopen it from Experiments to reproduce the initial setup. Export the configuration as JSON or the measurement history as CSV.
4. Open Compare, choose the same saved setup twice and switch one integrator to Euler. Restart both. Watch how the energy drift changes.

![Gravity Lab with live trails, solver controls and energy measurements](docs/screens/gravity.png)

## Eight labs and 46 presets

| Laboratory | Explore | Numerical approach |
| --- | --- | --- |
| [Gravity](docs/gravity-lab.md) | Binary stars, three-body orbits, clusters | Softened pair forces, Euler, Verlet or RK4 |
| [Particle](docs/particle-lab.md) | Emitters, wind, drag, repulsion | Uniform grid and restitution impulses |
| [Fractal](docs/fractal-lab.md) | Mandelbrot, Julia, Burning Ship, Newton and Sierpiński | Tiled worker with cancellation |
| [Fluid](docs/fluid-lab.md) | Stirring, dye mixing, vortices and obstacles | Semi-Lagrangian advection and pressure projection |
| [Cloth](docs/cloth-lab.md) | Pinned fabric, wind and sphere contact | 3D position-based constraints |
| [Wave](docs/wave-lab.md) | Standing waves, double slits and interference | Analytic sources and superposition |
| [Chaos](docs/chaos-lab.md) | Pendulums, Lorenz, Rössler and logistic map | RK4 and map iteration |
| [Sandbox](docs/sandbox-lab.md) | Boxes, disks, anchors, springs and forces | Planar dynamics and contact resolution |

| Julia set | Cloth over a sphere |
| --- | --- |
| ![Fractal Lab rendering Julia](docs/screens/fractals.png) | ![Cloth Lab in WebGL](docs/screens/cloth.png) |

## Run locally

Use Node.js 24 LTS, npm, Python 3.12 and uv. No account or native compiler is needed to run the browser application. WebGL 2 enables the 3D views. Choose Low quality and a smaller grid on older hardware.

```sh
git clone https://github.com/AmjadAzward/physicsX.git
cd physicsX
make setup
make dev
```

Open [the local app](http://127.0.0.1:3000) and [API documentation](http://127.0.0.1:8000/docs). The checkout requires repository access while the source is private. For a frontend-only installation run `cd frontend && npm ci && npm run dev -- --webpack`. Leave the server address blank in Settings for browser storage.

| Command | Purpose |
| --- | --- |
| make setup | Install locked frontend and backend packages |
| make dev | Start the loopback API and Next.js |
| make test | Run lint checks, TypeScript model tests and Pytest |
| make e2e | Exercise Chromium with a temporary API database |
| make build | Validate backend imports and generate the production frontend |
| make benchmark | Print a measured seeded gravity comparison |
| make mojo-build | Install the optional compiler and build native code |
| make mojo-test | Compile, check kernel parity and run the benchmark |
| make clean | Remove generated output, keeping experiment data |

See [manual commands](docs/installation.md), [troubleshooting](docs/troubleshooting.md) and [deployment](docs/deployment.md). For the self-hosted stack configure a private key in .env and run `docker compose up --build`. Set WITH_MOJO=1 on compatible hosts. The Vercel demo serves the browser application. Persistent sessions require a separate WebSocket-capable service.

## Controls and data

| Input | Action |
| --- | --- |
| Space | Play or pause |
| R | Restart |
| Period | Advance one tick |
| Drag, scroll | Pan or zoom. Drag an object in supported labs to move it |
| Right click | Open the 2D canvas menu |
| Camera button | Download the current canvas as PNG |
| Sliders button | Open the inspector on mobile or in Compare |

Saved documents describe starting conditions, seeds, parameter values and view settings. Browser and server libraries are separate. To move between them, export JSON and import it into the other library. Keep a backup before clearing browser data. See [security](SECURITY.md).

## Architecture and engines

```mermaid
flowchart TD
  Workspace --> Runtime
  Runtime --> Browser[TypeScript and Web Workers]
  Runtime <-->|REST and WebSocket| API[FastAPI]
  API --> SQLite
  API --> Python
  API --> NumPy
  API --> Mojo[Mojo shared library]
  Browser --> State
  API --> State
  State --> Canvas[Canvas and Three.js]
  State --> Measurements[Plots and exports]
```

- **Frontend** uses Next.js 16.5.3, React 19.3.1, TypeScript 5.9.3, Tailwind 4.3.5, Three.js 0.188.0, React Three Fiber, Drei, Zustand, Recharts, Lucide, Framer Motion and KaTeX. See [package versions](frontend/package.json).
- **Service** uses FastAPI 0.170.1, Uvicorn 0.58.0, Pydantic 2.14.4, NumPy 2.6.0, SciPy 1.18.1 and SQLAlchemy 2.1.10. See [Python pins](backend/requirements.txt).
- **Native CPU** uses Mojo 1.3.0 with Float64 buffers and a C ABI. Vector arithmetic and reduction handle SIMD tails. Larger fractal inputs can use parallel calls. See the [hardware and verification guide](docs/mojo-engine.md).

Auto uses the browser in the editor. Server-side Auto uses NumPy. The server advertises Mojo only if the compiled library loads. Live server execution currently covers Gravity. The performance lab exercises all seven CPU workloads. The other interactive labs compute in the browser.

## Performance and accuracy

One Apple M1 run with 64 bodies, one warm-up and five measured batches produced median acceleration-call times of **0.583 ms** for Python, **0.105 ms** for NumPy and **0.011 ms** for Mojo. The maximum Mojo deviation from the scalar reference was 6.40 × 10⁻¹⁴. These results exclude rendering, networking and compilation. See [methodology](docs/benchmark-methodology.md) and [raw samples](benchmarks/apple-m1-gravity.json).

The models use normalized units and explicit simplifying assumptions. Astronomical presets are illustrative. Dye moves in a full grid, fabric has no self-contact, slit diffraction uses secondary sources, and boxes do not rotate. These educational models have limited numerical tests. Review the [model guide](docs/simulation-models.md) and [test tolerances](docs/numerical-methods.md) before interpreting results.

## Repository

| Path | Contents |
| --- | --- |
| frontend/app, components | Routes, editor, renderers and controls |
| frontend/simulations, lib | Physics models, workers, shared catalog, schemas and runtime |
| backend/app, migrations | API, sessions, storage and reference kernels |
| mojo-engine | Native source, compiler and verification scripts |
| frontend/tests, frontend/e2e, backend/tests | Scientific, API and browser tests |
| docs, benchmarks | Guides, protocol, screenshots and measured data |
| scripts, .github/workflows | Local startup, proxy, tests and Linux CI |

[Architecture](docs/architecture.md) · [REST API](docs/api-reference.md) · [WebSocket protocol](docs/websocket-protocol.md) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

## Roadmap and license

Further work includes full 3D camera-pose restoration, additional live server solvers, broader device coverage and extended convergence studies. Original code is available under the [MIT license](LICENSE). See [third-party notices](THIRD_PARTY.md).
