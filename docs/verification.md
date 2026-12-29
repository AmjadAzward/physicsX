# PhysicsX 0.1 verification report

## Sharing and recording

At [8feb9a2](https://github.com/AmjadAzward/physicsX/commit/8feb9a2), local checks passed for 15 frontend model tests, 60 backend tests and seven Chromium workflows. The new workflows open a shared binary-star setup in a second tab, handle a malformed link, and decode a downloaded Gravity Lab WebM clip. TypeScript also passed with `--noEmit`. A subsequent run passed all eight Chromium workflows, including a new MP4 fallback case. The test disables WebM detection while keeping the native MP4 encoder. Both recording tests check the container header and decode a frame. This covers Chromium on macOS. Safari and iOS remain unverified.

## Original verification pass

The last application change in this verification pass is [8406b79](https://github.com/AmjadAzward/physicsX/commit/8406b79). The [browser deployment](https://physicsx.vercel.app) runs independently of the private compute service. [README](../README.md) lists the directory structure, eight models, technology versions, startup commands and screenshots. The public demo does not change GitHub repository visibility.

## Local verification

The development host was an Apple M1 Mac with 8 GiB of memory, NEON, macOS 26.5.2, Node 25.9.0 and Python 3.12.16.

| Check | Result |
| --- | --- |
| Fresh archive of the application, make setup | Frontend and backend dependencies installed |
| make dev | HTTP 200 at health, landing page and Gravity Lab |
| make test without the native library | 15 browser model checks and 35 backend checks passed. 25 native tests skipped |
| make mojo-test | Mojo 1.3.0 compiled and 45 compute checks passed |
| make test with Mojo | 15 frontend and 60 backend tests passed. Zero skips |
| make build | Backend import and OpenAPI checks passed. Next.js compiled and generated 22 static pages including framework assets |
| make e2e | Five Chromium workflows passed including server selection, reload and synchronized comparison |
| Production build with a local API | Opened all 46 presets, checked calculated time or completed fractal tiles, reopened a server-backed Mojo record and exercised seven benchmark workloads with the precision study |
| Vercel smoke checks | Loaded the homepage, Gravity, Cloth, Fractal, Learn, Docs and Benchmarks. Ran a browser benchmark. Verified Settings persistence across four mobile-width reload cycles and downloaded a Particle Lab PNG |

The compute tests are a subset of backend tests. The with- and without-Mojo counts overlap. The preset sweep checks initialization and activity, not the accuracy of every preset. The [numerical tests](numerical-methods.md) include an independent SciPy DOP853 reference for a symmetric softened orbit at 60, 120 and 240 Hz. [Benchmark data](benchmark-methodology.md) include median, P95, P99 and numerical error from real runs.

## Linux and deployment

[GitHub Actions](https://github.com/AmjadAzward/physicsX/actions/runs/52535298127) passed for the Linux build, compiler, test suite and browser workflows. The Compose job builds with WITH_MOJO=1, checks native loading and kernel parity, starts the services and requests both the UI and proxied health route. A [separate earlier run](https://github.com/AmjadAzward/physicsX/actions/runs/52533396053) exercised the default container configuration. Docker was unavailable on the development Mac.

Use [installation](installation.md) for local commands, [deployment](deployment.md) for self-hosting and [the native guide](mojo-engine.md) for processor support.

## Boundaries

- Live server integration is limited to Gravity. The other interactive models execute in the browser. The native fractal and particle kernels are tested through the benchmark path. GPU compute, Barnes–Hut and WebM recording are absent.
- The full 3D orbit camera pose is transient. Saved view settings include planar pan and zoom, projection and quality. Saved experiments restart from the declared initial setup. No general timeline scrubbing or arbitrary frame replay is included.
- The browser benchmark exports a checksum. Element-wise error uses the server Python reference for server engines. Timings include native bridge and input conversion costs. Those costs are not separately profiled.
- Tests used Chromium and a mobile viewport. Physical phones, older Intel hardware, Safari, Firefox, long-term numerical convergence and a multi-user internet deployment have not been verified.
- The local compiler reported that its optional Crashpad reporter was unavailable. FastAPI's test client emitted a deprecation warning for the HTTPX adapter. Both suites completed.
- The repository remains private. The MIT license applies to original code. See [dependency notices](../THIRD_PARTY.md).
