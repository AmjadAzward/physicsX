# Benchmark methodology

Run `make benchmark` after setup or open Performance lab. The reference workload uses seed 42, 64 bodies, gravity 1 and softening 0.04. The test builds six-column Float64 rows from a 32-bit linear congruential sequence (multiplier 1664525, increment 1013904223). The first four entries are x, y, vx and vy. Add 0.1 to column five for mass and scale column six by 0.1 for radius. Mandelbrot replaces the first two values with grid coordinates.

The choices are direct acceleration, position drift at constant velocity for 0.04 s, Mandelbrot escape counts, doubling and adding one, summation, per-body overlap counts and per-body kinetic and half-pair potential energies. Vector and sum use the first N contiguous scalars. This microbenchmark repeats calls on unchanged inputs. It does not evolve a full scene.

One warm-up precedes five measured batches by default. The server uses a monotonic nanosecond timer. The worker uses performance.now. Timings include dispatch, allocation, conversion and native bridge overhead. Server transfer, rendering, compilation and input initialization are outside the measured interval. JSON includes input bytes, initialization milliseconds and raw times. Memory refers to the input buffer only. Bridge overhead is not isolated. Rate is calls per second at median batch latency. Speedup divides baseline median by engine median. Latency percentiles use linear interpolation. Work is capped at eight million estimated inner iterations per engine.

The optional precision study repeats the NumPy calculation on Float32 inputs and compares against the original Float64 reference. It omits a speedup for the lower precision run. Input conversion occurs before timing.

## Local reference run

[Raw samples](../benchmarks/apple-m1-gravity.json) were measured on Apple M1, 8 GiB, macOS 26.5.2, Python 3.12.16, NumPy 2.6.0 and Mojo 1.3.0. Each batch contained one 64-body gravity call.

| Engine | Median ms | P95 ms | P99 ms | Maximum absolute error vs Python |
| --- | ---: | ---: | ---: | ---: |
| Python | 0.582625 | 0.628441 | 0.633121 | 0 |
| NumPy | 0.105125 | 0.112134 | 0.112860 | 0 |
| Mojo | 0.011083 | 0.016358 | 0.017038 | 6.40 × 10⁻¹⁴ |

The sample is small. Tail estimates are particularly sensitive to noise. Results apply to this input and machine. Browser timer granularity, other processes, hardware and network conditions can change user-visible performance.
