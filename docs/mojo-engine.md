# Mojo CPU engine

See the official [requirements](https://mojolang.org/docs/requirements/) and [quickstart](https://mojolang.org/docs/manual/quickstart/). This build pins Mojo 1.3.0 in an isolated Python 3.12 environment. The development machine is an eight-core Apple M1 with NEON and 8 GiB RAM on macOS 26.5.2. Use Apple silicon with macOS 15 or newer and Xcode Command Line Tools 16 or newer, or a supported Linux CPU with glibc 2.34+ and a linker. Intel Macs can run the browser and NumPy service or connect to a supported Linux host.

```sh
make setup
make mojo-test
```

The build script uses `mojo build --emit shared-lib`. macOS also uses the filename libphysicsx.so for the native Mach-O dynamic library. Start or restart the API after compiling. The application loads the repository-owned library once through ctypes. No submitted code, dynamic library name or process command is accepted. A missing library leaves Python and NumPy available.

The ABI accepts two contiguous Float64 pointers, row count, operation, gravity, positive softening or step, and an iteration limit. Input rows contain x, y, vx, vy, mass and radius. The caller owns input and output storage through return. Most outputs contain two values per row. Vector operations flatten the first N values, reduce or transform groups of four and process the scalar tail. Mandelbrot rows can be split across four Python worker threads calling native code without holding the GIL. Small datasets run serially.

The live backend uses the acceleration kernel for Gravity. Benchmarks exercise drift, pair potential, overlap, vector, reduction and fractal kernels as well. The UI's fractal explorer runs a separate JavaScript worker. All kernels use double precision. A lower precision option would change both memory traffic and rounding near singularities and escape boundaries. GPU acceleration is outside this build.

For standalone verification run `sh mojo-engine/verify.sh` after compiling. It requires a loadable library and checks seeded values against the scalar reference including lengths 1, 7 and 64 plus a 4,097-row fractal tile. See [measurements](benchmark-methodology.md).
