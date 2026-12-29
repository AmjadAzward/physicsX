# PHYSICSX — High-Performance Interactive Physics Simulation Engine

**Tagline: Simulate reality. Explore possibilities.**

## 1. Your role

Act as a senior computational physics engineer, scientific computing specialist, graphics programmer, full-stack developer, UI/UX designer and DevOps engineer.

Build a complete, functional, open-source application named PhysicsX.

PhysicsX is an interactive scientific simulation laboratory powered by Mojo, Python and WebGL, allowing users to explore physics, mathematical models and computational simulations through an immersive browser-based interface.

Build the entire project inside a single Git repository.

Do not stop at planning, scaffolding, mock interfaces or placeholder implementations. Implement, integrate, test and document the application.

## 2. Project vision

Create an accessible computational physics platform that combines:

- Interactive scientific experiments
- Real-time 2D and 3D simulations
- High-performance numerical computation
- Mojo-powered computational kernels
- Interactive mathematical visualization
- Custom physics environments
- Scientific experimentation
- Reproducible simulation results
- Performance benchmarking
- Educational explanations

The platform should be useful for students, educators, developers, engineers and scientific computing enthusiasts.

PhysicsX must not resemble a conventional CRUD application, AI chatbot, vector database or administrative dashboard.

The simulation canvas must be the central experience.

## 3. Technology stack

### Frontend

- Next.js with App Router
- TypeScript
- React
- Tailwind CSS
- shadcn/ui
- Three.js
- React Three Fiber
- React Three Drei
- WebGL
- HTML5 Canvas
- Zustand
- Recharts
- Lucide React
- Framer Motion

### Backend

- Python
- FastAPI
- Uvicorn
- NumPy
- SciPy
- Pydantic
- WebSockets
- SQLite
- SQLAlchemy
- Pytest

### Scientific compute engine

- Mojo
- SIMD vectorization
- CPU parallelization where supported
- Efficient numerical algorithms
- Contiguous memory layouts
- Optional verified GPU acceleration

### Infrastructure

- Docker
- Docker Compose
- GitHub Actions
- Vercel-compatible frontend
- Linux-compatible compute backend

Select mutually compatible dependency versions and pin them.

Avoid unnecessary dependencies.

## 4. Hardware compatibility

The development environment may be an older Intel-based MacBook Air.

Before implementing the compute engine:

1. Detect the operating system.
2. Detect CPU architecture and available memory.
3. Verify current official Mojo installation requirements.
4. Check available SIMD and hardware capabilities.
5. Determine whether Mojo can execute natively.
6. Provide a compatible Linux or remote execution environment if necessary.
7. Implement a NumPy fallback engine.
8. Implement a browser-based JavaScript simulation engine for supported lightweight simulations.

The application must remain functional without Mojo installed.

Available execution modes:

- Browser engine
- Python engine
- NumPy engine
- Mojo engine
- Auto selection

Never represent JavaScript, Python or NumPy execution as Mojo execution.

Clearly display the active compute engine.

Do not invent unsupported Mojo syntax, libraries or APIs.

## 5. System architecture

Implement a modular architecture:

```text
PhysicsX Interactive Laboratory
              |
              v
     Simulation Controller
              |
      +-------+-------+
      |               |
      v               v
Browser Engine    FastAPI Backend
      |               |
      |       +-------+-------+
      |       |               |
      |       v               v
      |   NumPy Engine    Mojo Engine
      |       |               |
      +-------+-------+-------+
                      |
                      v
            Simulation State
                      |
                      v
          WebGL / Three.js Renderer
                      |
                      v
          Scientific Visualization
```

Separate:

- Physics computation
- Simulation state
- Rendering
- User interaction
- Experiment persistence
- Scientific measurements
- Benchmarking

Use a fixed simulation timestep where appropriate.

Decouple physics updates from rendering frame rates.

Use interpolation to maintain smooth rendering.

Do not make an HTTP request for every rendered frame.

For server-based simulations, use WebSockets and batched simulation state updates.

## 6. Simulation modules

Implement eight independent simulation laboratories.

Prioritize Gravity Lab, Particle Lab and Fractal Lab first. Complete and validate these before implementing more complex simulations.

### Module 1 — Gravity Lab

Build an interactive gravitational N-body simulation.

Features:

- Planetary systems
- Binary star systems
- Galaxy-like particle systems
- Gravitational attraction
- Orbital trajectories
- Adjustable object mass
- Adjustable initial velocity
- Gravitational softening
- Object creation and deletion
- Camera movement
- Orbit trails
- Collision handling
- Time acceleration
- Simulation reset

Implement Newtonian gravitational calculations.

Provide numerical integration options:

- Semi-implicit Euler
- Velocity Verlet
- Runge-Kutta 4 where appropriate

Implement direct pairwise gravitational calculations.

Implement Barnes-Hut approximation as an advanced feature only if correctly validated.

Provide configurable particle limits.

Include presets:

- Solar system approximation
- Earth and Moon
- Binary stars
- Three-body problem
- Orbital resonance demonstration
- Random star cluster
- Galaxy-like particle distribution

Scientific measurements:

- Kinetic energy
- Potential energy
- Total energy
- Momentum
- Angular momentum
- Orbital distance
- Energy drift

Clearly identify simplified physical assumptions.

Do not claim astronomical accuracy for illustrative presets.

### Module 2 — Particle Lab

Build an interactive particle physics sandbox.

Features:

- Particle emitters
- Gravity
- Wind forces
- Drag
- Attraction
- Repulsion
- Boundary collisions
- Particle collisions
- Adjustable particle radius
- Adjustable mass
- Adjustable restitution
- Particle trails
- Color mapping by velocity
- Configurable particle count

Implement spatial partitioning where practical to improve collision detection.

Support:

- Uniform spatial grids
- Elastic collisions
- Inelastic collisions
- Boundary reflection
- Force fields

Presets:

- Bouncing particles
- Particle fountain
- Gravity chamber
- Repulsion field
- Collision chamber
- Magnetic-style attraction visualization
- Random particle motion

Ensure that any magnetic-style demonstration is labeled as a simplified force model unless actual electromagnetic equations are implemented.

### Module 3 — Fluid Lab

Build a simplified interactive fluid simulation.

Implement a validated educational fluid model using either:

- Smoothed Particle Hydrodynamics
- A grid-based stable fluids method

Choose the approach based on implementation feasibility and numerical stability.

Features:

- Fluid particle injection
- Adjustable viscosity
- Adjustable density
- Gravity
- Pressure visualization
- Velocity visualization
- Obstacles
- Interactive stirring
- Fluid boundaries
- Color mixing
- Adjustable simulation resolution

Presets:

- Water container
- Dam break
- Fluid fountain
- Flow around an obstacle
- Vortex demonstration
- Dye diffusion

Provide numerical stability controls.

Do not describe the simulation as engineering-grade CFD unless independently validated.

### Module 4 — Cloth Lab

Build an interactive cloth and soft-body simulation.

Implement a mass-spring system or position-based dynamics.

Features:

- Cloth mesh
- Structural constraints
- Shear constraints
- Bending constraints
- Gravity
- Wind
- Adjustable stiffness
- Damping
- Pinned vertices
- Cloth dragging
- Sphere collision
- Ground collision
- Mesh resolution controls

Presets:

- Hanging fabric
- Flag in the wind
- Falling cloth
- Cloth over a sphere
- Elastic sheet

Support wireframe and solid rendering.

Implement stable constraint solving with configurable iteration limits.

### Module 5 — Wave Lab

Build an interactive wave propagation laboratory.

Features:

- Transverse waves
- Longitudinal wave visualization
- Standing waves
- Wave interference
- Reflection
- Diffraction approximation
- Adjustable frequency
- Adjustable amplitude
- Adjustable wavelength
- Adjustable propagation speed
- Multiple wave sources

Include:

- One-dimensional wave simulation
- Two-dimensional wave field
- Wave intensity heatmap
- Animated wavefronts
- Real-time amplitude graphs

Presets:

- Single wave source
- Double-slit interference demonstration
- Standing wave
- Circular ripple
- Constructive interference
- Destructive interference

Document mathematical equations and boundary conditions.

### Module 6 — Chaos Lab

Build an interactive nonlinear dynamics laboratory.

Implement:

- Simple pendulum
- Double pendulum
- Lorenz attractor
- Rössler attractor
- Logistic map

Features:

- Adjustable initial conditions
- Adjustable system parameters
- Phase-space visualization
- Trajectory trails
- Side-by-side experiments
- Sensitivity to initial conditions
- Time-series graphs
- Poincaré section where appropriate

Allow users to compare two simulations with slightly different starting conditions.

Demonstrate chaotic behavior without implying randomness where the model is deterministic.

### Module 7 — Fractal Lab

Build a high-performance mathematical fractal explorer.

Implement:

- Mandelbrot set
- Julia sets
- Burning Ship fractal
- Newton fractal
- Sierpiński triangle

Features:

- Interactive zoom
- Pan
- Adjustable iteration limits
- Color palettes
- Smooth coloring
- Resolution selection
- Coordinate inspection
- Julia parameter selection
- High-resolution image export
- Progressive rendering

Implement a Mojo numerical kernel for Mandelbrot or Julia computation.

Support CPU rendering.

Optional GPU rendering may be added only when supported and tested.

Use tiled rendering and cancellation for expensive operations.

Document floating-point precision limitations during deep zooming.

### Module 8 — Physics Sandbox

Create a customizable experimental environment.

Allow users to:

- Create physical objects
- Add particles
- Add spheres and boxes
- Configure mass
- Configure velocity
- Apply forces
- Configure gravity
- Add boundaries
- Add springs
- Add attractors
- Configure collision properties
- Pause and resume
- Step through simulation
- Save experiments
- Import experiments
- Export experiments

Use a safe declarative experiment configuration format.

Do not allow arbitrary uploaded executable code.

## 7. Mojo compute engine

Create a dedicated Mojo compute module.

Implement performance-critical kernels for:

- Gravitational acceleration
- Pairwise force calculations
- Particle integration
- Vector arithmetic
- Collision candidate calculations
- Fractal iteration
- Numerical reductions
- Energy calculations

Add additional kernels for fluid or cloth calculations only after the primary kernels are verified.

Use supported Mojo capabilities:

- SIMD operations
- Efficient numerical types
- Parallel execution
- Contiguous arrays
- Optimized loops
- Memory-efficient calculations

Handle SIMD remainder elements correctly.

Avoid unnecessary allocations inside computational loops.

Use Float32 or Float64 according to numerical accuracy requirements.

Document precision trade-offs.

Provide:

- Mojo source files
- Build scripts
- Standalone verification programs
- Numerical correctness tests
- Benchmark scripts
- Engine capability detection

Verify results against reference Python and NumPy implementations.

Use official interoperability mechanisms when supported.

Otherwise, implement a documented compiled executable or persistent subprocess bridge with structured binary data, validated inputs and timeouts.

Do not launch a new process for every simulation frame.

Do not claim acceleration unless measurements demonstrate it.

## 8. Numerical accuracy and scientific correctness

Prioritize scientific correctness over visual effects.

Implement:

- Fixed timesteps
- Configurable substeps
- Numerical stability checks
- Floating-point validation
- Energy conservation monitoring
- Momentum conservation monitoring
- Boundary condition validation
- Maximum force limits where appropriate
- Gravitational softening
- Safe handling of zero-distance calculations

Detect:

- NaN values
- Infinity
- Unstable simulation states
- Invalid physical parameters
- Excessive memory allocation

Pause unstable simulations and provide understandable error messages.

Use known analytical solutions where available to validate results.

Include deterministic test cases.

Document assumptions and limitations for every simulation.

## 9. Interactive simulation workspace

The main application should resemble a professional scientific laboratory or simulation editor.

Desktop layout:

```text
+-----------------------------------------------------------+
| PhysicsX | Experiment Name | Engine | FPS | Play Controls |
+------------+------------------------------+---------------+
|            |                              |               |
| Simulation |                              | Properties    |
| Modules    |       Simulation Canvas      | Parameters    |
|            |                              | Objects       |
| Presets    |       Interactive 2D/3D      | Forces        |
|            |          Environment         | Settings      |
| Experiments|                              |               |
+------------+------------------------------+---------------+
| Timeline | Energy Graph | Velocity | Simulation Statistics|
+-----------------------------------------------------------+
```

Features:

- Resizable panels
- Collapsible sidebar
- Fullscreen canvas
- Object inspector
- Parameter inspector
- Experiment presets
- Simulation timeline
- Scientific measurements
- Keyboard shortcuts
- Context-sensitive controls

Simulation controls:

- Play
- Pause
- Stop
- Restart
- Single step
- Slow motion
- Fast forward
- Reset camera
- Reset parameters
- Fullscreen
- Screenshot
- Export

The simulation must respond immediately to supported parameter changes.

Use responsive layouts for smaller devices.

On mobile, collapse inspector panels into accessible drawers.

## 10. Rendering system

Use Three.js and React Three Fiber for suitable 3D simulations.

Use Canvas or WebGL shaders for suitable 2D simulations.

Implement:

- Perspective camera
- Orthographic camera
- Orbit controls
- Pan and zoom
- Object selection
- Instanced rendering
- Efficient geometry updates
- Particle rendering
- Trajectory trails
- Grid overlays
- Coordinate axes
- Velocity arrows
- Force vectors
- Heatmaps
- Wireframe rendering

Use typed arrays for large simulation states.

Avoid React state updates for every particle on every frame.

Dispose of unused GPU resources.

Adapt rendering quality to available hardware.

Provide quality settings:

- Low
- Medium
- High
- Ultra
- Auto

Include adjustable:

- Particle limits
- Render resolution
- Trail length
- Shadows
- Antialiasing
- Effects
- Simulation update frequency

Maintain a lightweight mode for older computers.

## 11. Scientific measurement tools

Provide real-time scientific measurements.

Depending on the active simulation, display:

- Simulation time
- Frame rate
- Physics updates per second
- Computation time
- Rendering time
- Particle count
- Object count
- Kinetic energy
- Potential energy
- Total energy
- Momentum
- Velocity
- Acceleration
- Pressure
- Density
- Temperature only for models that genuinely calculate it
- Numerical error
- Energy drift

Include:

- Time-series graphs
- Phase-space plots
- Histograms
- Vector field visualization
- Scientific units
- Measurement export

Do not fabricate measurements.

Clearly distinguish physical quantities from performance metrics.

## 12. Experiment management

Allow users to save and reopen experiments.

Each experiment should contain:

- Unique ID
- Name
- Description
- Simulation type
- Initial conditions
- Physical parameters
- Random seed
- Compute engine preference
- Camera settings
- Rendering settings
- Creation date
- Last modified date
- Optional preview image

Features:

- Create experiment
- Save experiment
- Duplicate experiment
- Rename experiment
- Delete experiment
- Import experiment
- Export experiment
- Restore defaults
- Share configuration through a downloadable file

Support versioned JSON experiment files.

Validate imported configurations.

Provide browser-local storage for standalone mode.

Provide backend persistence when connected.

Do not require user accounts for local usage.

## 13. Experiment comparison mode

Allow users to run two experiments side by side.

Support comparison of:

- Initial conditions
- Numerical integration methods
- Gravity values
- Particle counts
- Physical parameters
- Compute engines
- Numerical accuracy
- Simulation performance

Include synchronized playback controls.

Provide synchronized simulation time where appropriate.

Allow users to compare energy drift and trajectory differences.

This feature should be particularly useful for educational experiments and chaotic systems.

## 14. Performance laboratory

Create a separate performance benchmarking laboratory.

Compare supported workloads across:

- Pure Python
- NumPy
- Mojo
- JavaScript where equivalent comparisons are possible

Benchmark workloads:

- N-body gravitational calculations
- Particle integration
- Fractal generation
- Vector arithmetic
- Numerical reductions
- Collision detection where equivalent implementations exist

Configurable parameters:

- Particle count
- Iteration count
- Simulation steps
- Random seed
- Floating-point precision
- Warm-up runs
- Repeated measurements
- Fractal resolution
- Selected algorithm

Measure:

- Execution time
- Median latency
- P95 latency
- P99 latency
- Physics updates per second
- Operations per second where well-defined
- Memory consumption where measurable
- Speedup relative to the selected baseline
- Numerical error

Separate:

- Compute execution time
- Rendering time
- Network transfer time
- Initialization time
- Compilation time
- Interoperability overhead

Use equivalent algorithms and input datasets for fair comparisons.

Do not compare different precision levels or algorithms without explicitly identifying the difference.

Do not fabricate benchmark results.

Allow CSV and JSON export.

Clearly label unavailable engines.

Apply workload limits to prevent crashes.

## 15. Educational laboratory

Each simulation must include an educational explanation.

Provide:

- Scientific background
- Relevant mathematical equations
- Variable definitions
- Physical units
- Explanation of adjustable parameters
- Example experiments
- Expected behavior
- Numerical method explanation
- Known limitations
- Suggested learning activities

Examples:

Gravity Lab:

- Newton's law of universal gravitation
- Orbital mechanics
- Conservation of energy
- Numerical integration

Chaos Lab:

- Deterministic chaos
- Sensitivity to initial conditions
- Phase space
- Nonlinear dynamics

Fractal Lab:

- Complex numbers
- Recursive mathematical structures
- Escape-time algorithms
- Floating-point precision

Render equations using KaTeX or another suitable mathematical rendering library.

Keep educational explanations accessible without sacrificing scientific accuracy.

Do not generate fake academic citations.

## 16. Application routes

Create the following routes:

```text
/
/lab
/lab/gravity
/lab/particles
/lab/fluid
/lab/cloth
/lab/waves
/lab/chaos
/lab/fractals
/lab/sandbox
/experiments
/experiments/[id]
/compare
/benchmarks
/learn
/docs
/settings
/about
```

### Landing page

Create an immersive landing page featuring:

- PhysicsX branding
- Interactive lightweight simulation preview
- Product introduction
- Simulation laboratory cards
- Scientific computing explanation
- Mojo compute engine introduction
- Technology stack
- Open-source information
- Getting started
- Documentation links
- GitHub repository link when configured

The landing page should communicate the product through actual simulation visuals.

Avoid generic SaaS marketing sections and fabricated statistics.

## 17. UI/UX design system

Design PhysicsX as a premium scientific instrument.

Visual direction:

- Dark scientific workspace
- Immersive simulation canvas
- Minimalistic controls
- Technical typography
- Compact property panels
- Professional desktop-editor experience
- Subtle animations
- Accessible interface
- Optional light theme

Use the following color palette:

```text
Background:      #080B12
Workspace:       #0D111A
Panel:           #111827
Surface:         #182130
Border:          #263244
Primary:         #38BDF8
Secondary:       #A78BFA
Accent:          #2DD4BF
Warning:         #F59E0B
Error:           #EF4444
Primary Text:    #F1F5F9
Secondary Text:  #94A3B8
```

Typography:

- Geist or Inter for interface text
- JetBrains Mono for numerical values
- Appropriate mathematical typography for equations

Use scientific visualization color palettes for simulations.

Include:

- Tooltips
- Accessible sliders
- Numeric inputs
- Dropdown controls
- Keyboard shortcuts
- Context menus
- Loading indicators
- Empty states
- Error messages
- Toast notifications
- Confirmation dialogs

Do not use emojis as interface icons.

Use Lucide icons consistently.

Avoid excessive gradients, glassmorphism and oversized decorative elements.

The application should look like a genuine scientific software product rather than an AI-generated dashboard.

## 18. Backend REST API

Implement versioned endpoints.

```text
GET    /api/v1/health
GET    /api/v1/system
GET    /api/v1/engines
GET    /api/v1/simulations
GET    /api/v1/simulations/{type}
GET    /api/v1/presets
GET    /api/v1/presets/{type}

POST   /api/v1/sessions
GET    /api/v1/sessions/{id}
PATCH  /api/v1/sessions/{id}
DELETE /api/v1/sessions/{id}

POST   /api/v1/sessions/{id}/step
POST   /api/v1/sessions/{id}/reset
POST   /api/v1/sessions/{id}/pause
POST   /api/v1/sessions/{id}/resume

GET    /api/v1/experiments
POST   /api/v1/experiments
GET    /api/v1/experiments/{id}
PATCH  /api/v1/experiments/{id}
DELETE /api/v1/experiments/{id}

POST   /api/v1/benchmarks
GET    /api/v1/benchmarks
GET    /api/v1/benchmarks/{id}
DELETE /api/v1/benchmarks/{id}

GET    /api/v1/settings
PATCH  /api/v1/settings
```

WebSocket endpoint:

```text
WS /api/v1/ws/simulation/{session_id}
```

Support structured messages for:

- Simulation state
- Parameter updates
- Playback controls
- Object creation
- Object deletion
- Scientific measurements
- Engine status
- Errors

Use efficient binary state transfers for large datasets where appropriate.

Implement backpressure and bounded queues.

Prevent unlimited message accumulation.

Provide OpenAPI documentation for REST endpoints and separate WebSocket protocol documentation.

## 19. Data persistence

Use SQLite for local backend persistence.

Store:

- Experiments
- Experiment configurations
- Presets
- Benchmark runs
- Benchmark results
- Application settings

Use browser IndexedDB or local storage for suitable standalone functionality.

Do not continuously write every simulation frame to the database.

Store experiment snapshots only when requested or required.

Use database migrations.

Ensure experiment deletion maintains data consistency.

## 20. Export functionality

Support:

- Experiment configuration JSON
- Scientific measurements CSV
- Benchmark results CSV
- Benchmark results JSON
- Simulation screenshots PNG
- Fractal images PNG
- Trajectory data CSV

Optional:

- WebM simulation recording using supported browser APIs
- Simulation state snapshots

Validate export sizes.

Do not claim video export support unless it is implemented and tested.

## 21. Security and resource management

Implement:

- Input validation
- Safe experiment imports
- Maximum particle limits
- Maximum simulation resolution
- Maximum benchmark workload
- Session timeouts
- Request rate limits
- Memory limits
- WebSocket message validation
- Configurable CORS
- API authentication for exposed deployments
- Safe subprocess execution
- Structured error handling
- Secure environment configuration

Prevent:

- Arbitrary code execution
- Path traversal
- Unbounded computation
- Uncontrolled process creation
- Excessive memory allocation
- Unauthorized access to other simulation sessions

Do not expose private keys or secrets.

Public demo deployments must use conservative resource limits.

## 22. Repository structure

Create a monorepo similar to:

```text
PhysicsX/
├── frontend/
│   ├── app/
│   ├── components/
│   │   ├── laboratory/
│   │   ├── canvas/
│   │   ├── controls/
│   │   ├── inspector/
│   │   ├── charts/
│   │   └── ui/
│   ├── simulations/
│   │   ├── gravity/
│   │   ├── particles/
│   │   ├── fluid/
│   │   ├── cloth/
│   │   ├── waves/
│   │   ├── chaos/
│   │   ├── fractals/
│   │   └── sandbox/
│   ├── engines/
│   ├── hooks/
│   ├── stores/
│   ├── lib/
│   ├── types/
│   ├── workers/
│   ├── public/
│   └── package.json
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── engines/
│   │   ├── simulations/
│   │   ├── services/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── main.py
│   ├── tests/
│   ├── migrations/
│   └── requirements.txt
├── mojo-engine/
│   ├── src/
│   │   ├── gravity/
│   │   ├── particles/
│   │   ├── fractals/
│   │   ├── math/
│   │   └── main.mojo
│   ├── tests/
│   ├── benchmarks/
│   └── build.sh
├── presets/
├── experiments/
├── benchmarks/
├── scripts/
├── docs/
├── .github/
│   └── workflows/
├── docker-compose.yml
├── .env.example
├── .gitignore
├── Makefile
├── README.md
├── CONTRIBUTING.md
├── SECURITY.md
├── CHANGELOG.md
└── LICENSE
```

Adjust the structure when technically necessary.

Maintain separation between rendering, scientific computation and application infrastructure.

## 23. Testing requirements

Implement comprehensive tests for:

### Scientific correctness

- Gravitational force calculations
- Two-body orbital behavior
- Momentum conservation
- Energy conservation within documented numerical tolerances
- Elastic collisions
- Particle integration
- Spring constraints
- Wave propagation
- Pendulum dynamics
- Fractal iteration
- Numerical stability
- Invalid physical parameters

### Compute engines

- Python reference implementation
- NumPy implementation
- Mojo implementation
- Cross-engine numerical agreement
- Engine selection
- Engine availability
- SIMD remainder handling
- Precision differences
- Fallback behavior

### Backend

- API validation
- Experiment CRUD
- Simulation session management
- WebSocket communication
- Benchmark execution
- Persistence
- Resource limits
- Import validation
- Authentication

### Frontend

- Simulation controls
- Parameter changes
- Canvas initialization
- Experiment saving
- Experiment loading
- Responsive layouts
- Error states
- Engine availability indicators

### End-to-end testing

Verify the following workflow:

```text
Open PhysicsX
→ Select Gravity Lab
→ Load a preset
→ Start simulation
→ Modify gravity
→ Pause simulation
→ Inspect scientific measurements
→ Save experiment
→ Reload experiment
→ Export results
```

Run tests on supported environments.

Clearly report skipped tests and unavailable hardware.

Do not mark untested functionality as verified.

## 24. Performance optimization

Implement:

- Typed arrays
- Instanced rendering
- Web Workers for suitable browser computation
- Efficient animation loops
- Object pooling where useful
- Batched state updates
- Memory reuse
- Adaptive rendering quality
- Lazy loading
- Dynamic imports
- Simulation cancellation
- Efficient numerical kernels

Keep rendering responsive during expensive computations.

Do not block the browser's main thread with large synchronous workloads.

Implement sensible low-performance device defaults.

Avoid promising specific frame rates or particle counts without measurements.

## 25. Deployment

Provide three deployment modes.

### Mode A — Browser-only public demo

Deploy the frontend to Vercel.

Supported lightweight simulations execute using browser-based engines.

Provide:

- Gravity Lab
- Particle Lab
- Fractal Lab
- Other browser-compatible laboratories
- Local experiment persistence
- Scientific measurements
- Browser-compatible exports

Clearly display Browser Engine mode.

Do not advertise Mojo execution in browser-only mode.

### Mode B — Full local application

Run:

- Next.js frontend
- FastAPI backend
- NumPy compute engine
- Mojo compute engine where supported

Provide setup scripts and local configuration.

### Mode C — Full self-hosted deployment

Run the frontend and backend on compatible infrastructure.

Use:

- Docker
- Docker Compose
- Persistent storage
- Supported Linux environment
- Mojo runtime and compiled kernels
- WebSocket-compatible reverse proxy

Do not assume Vercel supports persistent Mojo processes or long-running WebSocket compute services.

Document deployment limitations.

## 26. Development commands

Provide commands for:

```bash
make setup
make dev
make test
make build
make benchmark
make mojo-build
make clean
```

Provide equivalent manual commands for users without Make.

Include:

- Frontend Dockerfile
- Backend Dockerfile
- Optional Mojo-compatible container configuration
- Docker Compose
- Environment templates
- Dependency lockfiles
- GitHub Actions CI
- Build verification scripts

Use current official installation instructions for Mojo.

Do not invent installation commands.

## 27. Documentation

Create a professional GitHub README.

Include:

- PhysicsX branding
- Project introduction
- Simulation modules
- Screenshots of the actual application
- Architecture diagram
- Scientific computing approach
- Technology stack
- Mojo implementation details
- Browser fallback explanation
- Installation instructions
- Hardware requirements
- Usage guide
- Keyboard shortcuts
- Scientific assumptions
- Benchmark methodology
- Measured performance results when available
- Deployment instructions
- Troubleshooting
- Contribution guidelines
- Roadmap
- License

Create additional documentation:

```text
docs/
├── architecture.md
├── installation.md
├── mojo-engine.md
├── simulation-models.md
├── numerical-methods.md
├── gravity-lab.md
├── particle-lab.md
├── fluid-lab.md
├── cloth-lab.md
├── wave-lab.md
├── chaos-lab.md
├── fractal-lab.md
├── benchmark-methodology.md
├── api-reference.md
├── websocket-protocol.md
├── deployment.md
└── troubleshooting.md
```

Use accurate scientific explanations.

Include references to official documentation and reliable scientific resources.

Do not fabricate citations or benchmark results.

Use MIT as the default license for original project code.

Document third-party licenses separately.

Project author: Amjad Azward.

## 28. Branding

Project name: PhysicsX

Tagline: Simulate reality. Explore possibilities.

Category: Scientific Computing, Computational Physics and Developer Tools

Business model: Free and open source

Create:

- Minimalistic SVG logo
- Favicon
- Application icon
- Open Graph metadata
- Social sharing preview
- Consistent application branding

Use a geometric logo inspired by orbital trajectories, mathematical curves or particle motion.

Do not copy existing scientific software logos.

## 29. Implementation phases

### Phase 1 — Foundation

- Inspect environment
- Verify dependencies
- Initialize repository
- Establish architecture
- Create simulation interfaces
- Configure frontend and backend

### Phase 2 — Browser simulation engine

- Implement Gravity Lab
- Implement Particle Lab
- Implement Fractal Lab
- Create rendering system
- Validate numerical calculations

### Phase 3 — Interactive laboratory

- Build simulation workspace
- Implement inspector panels
- Add playback controls
- Add presets
- Add scientific measurements

### Phase 4 — Python and NumPy engines

- Implement reference calculations
- Implement backend simulation sessions
- Implement WebSocket communication
- Validate cross-engine consistency

### Phase 5 — Mojo integration

- Implement supported computational kernels
- Compile and test on compatible hardware
- Implement engine detection
- Implement safe fallback
- Verify numerical agreement

### Phase 6 — Additional laboratories

- Implement Chaos Lab
- Implement Wave Lab
- Implement Cloth Lab
- Implement Fluid Lab
- Implement Physics Sandbox

### Phase 7 — Experiment management

- Save experiments
- Import and export
- Implement comparison mode
- Implement persistence

### Phase 8 — Benchmarking and education

- Implement performance laboratory
- Implement scientific explanations
- Add mathematical equations
- Add reproducible experiments

### Phase 9 — Optimization and testing

- Optimize rendering
- Optimize computation
- Test low-performance devices
- Validate scientific correctness
- Run automated tests

### Phase 10 — Deployment and documentation

- Configure Docker
- Configure CI
- Prepare Vercel-compatible browser demo
- Complete documentation
- Capture actual application screenshots
- Perform final repository audit

Continue through the phases autonomously.

If a complex module cannot be completed correctly, preserve the working application and explicitly report the incomplete functionality.

Do not replace missing scientific algorithms with fake animations.

## 30. Code quality requirements

- Use maintainable modular architecture.
- Use meaningful variable names.
- Use type annotations.
- Avoid duplicated numerical logic.
- Avoid unnecessary dependencies.
- Avoid excessive comments.
- Use reusable components.
- Handle errors properly.
- Validate all inputs.
- Avoid hardcoded secrets.
- Avoid mock APIs in the final application.
- Avoid fake scientific measurements.
- Avoid fabricated performance statistics.
- Avoid nonfunctional buttons.
- Avoid placeholder simulations.
- Do not overwrite unrelated existing files.

## 31. Final acceptance criteria

The project is complete when:

- The frontend builds successfully.
- The backend starts successfully.
- Gravity Lab performs real gravitational calculations.
- Particle Lab performs real particle dynamics.
- Fractal Lab computes real mathematical fractals.
- Additional laboratories implement their documented numerical models.
- Simulation controls function correctly.
- Parameters affect actual simulation behavior.
- Scientific measurements originate from real calculations.
- Experiments can be saved and restored.
- Exported experiment files can be imported.
- Browser-only mode works without a backend.
- NumPy fallback works.
- Mojo kernels are verified on supported hardware or clearly marked as unverified.
- Benchmark results originate from actual execution.
- Numerical correctness tests pass within documented tolerances.
- Resource limits are enforced.
- The interface is responsive.
- Deployment instructions are accurate.
- The README is complete.
- No core functionality depends on fabricated data.

## 32. Final delivery report

After implementation, provide:

1. Completed project summary.
2. Final repository structure.
3. Implemented simulation modules.
4. Numerical methods used.
5. Technology stack and dependency versions.
6. Supported compute engines.
7. Mojo compilation and verification status.
8. Scientific correctness test results.
9. Actual performance benchmark results.
10. Frontend and backend build results.
11. Local startup commands.
12. Deployment instructions.
13. Known limitations.
14. Unfinished or unverified functionality.

Clearly distinguish completed, tested, untested and unavailable functionality.

Do not claim scientific-grade accuracy, GPU acceleration or production readiness unless verified.

Start building PhysicsX now.

Create the complete working repository, execute the available tests, resolve implementation errors and deliver a functional scientific simulation laboratory rather than returning only a plan.