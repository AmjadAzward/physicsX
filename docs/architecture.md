# Architecture

The Next.js App Router renders the shell and static lab pages. Each editor owns a mutable Runtime. React receives configuration and sampled measurements. Zustand carries transport commands. A fixed-step accumulator feeds a bounded number of updates per frame and yields between slow batches. Two comparison runtimes share a target step and wait for pending server replies.

```mermaid
flowchart LR
  UI[Editor] --> R[Runtime]
  R --> JS[TypeScript models]
  R --> Worker[Fractal and benchmark workers]
  R <-->|REST and WebSocket| API[FastAPI]
  API --> DB[(SQLite)]
  API --> Py[Python and NumPy]
  Py -->|C ABI| Mojo[Mojo]
  JS --> W[World]
  API --> W
  W --> V[Canvas and React Three Fiber]
  W --> M[Telemetry and CSV]
```

## Data ownership

The frontend simulation catalog supplies preset names, overrides and control bounds to both languages. TypeScript constructs the bodies and sends those exact starting rows to the optional Gravity service. Auto chooses Browser in the editor and NumPy for direct API clients. Explicit engine requests fail visibly when unavailable.

Each animation loop owns its buffers and closes its remote session on disposal. The server supports 32 in-memory sessions in one process. The owner token is scoped to a browser origin. Records use SQLite schema version 1 with migrations under `backend/migrations`. Frames are transient. Experiments save configurations, including seed, edited bodies, spring lengths, view and metadata. A connection changes the active library and never silently uploads the browser library.

## Limits

Gravity and custom layouts cap at 256 bodies. Particle Lab caps at 1,200. Fluid uses up to 128² cells and cloth up to 36² vertices. Trail samples share a 64,000 point budget, reduced to 8,000 at Low quality. Plots retain 1,200 readings and show the most recent 200. Fractal requests cancel the preceding worker, use 16-row tiles and cap either dimension at 2,880. Exports cap at 40 MB.
