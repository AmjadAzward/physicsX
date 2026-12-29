# Numerical methods

A tick defaults to 1/120 simulated second. Standalone panels also offer 60 and 240 Hz. Compare always uses 120 Hz to align the timelines. Substeps divide this interval from one to eight ways. Speed changes accumulated time. When the processor falls behind, fewer ticks complete. Browser body rendering interpolates the last pair of samples. The orbit preview uses an analytic circular solution for negligible test masses in a fixed central potential and projects it onto a tilted plane.

Gravity uses softened inverse-square pair interactions. Potential energy uses the same softened distance. Kinetic energy is half the sum of mass times squared speed. The fractional drift divides the energy change by max(|initial energy|, 10⁻¹²). Momentum components sum mass times velocity. Angular momentum is the planar z component. Distance uses the first pair. Speed is the mean speed. Geometry and masses in the astronomical presets are illustrative. Contact merging dissipates kinetic energy.

In the binary test both masses are 4, the separation is 2, speeds are 1 and G is 1. At softening 0.001 after 754 steps the position error bound is 0.005, fractional energy drift is below 10⁻⁵ and summed absolute linear momentum components are below 10⁻¹². These short-run bounds do not generalize to arbitrary initial conditions.

The test suite checks a small-angle pendulum at half its analytical period, positional constraint error, wave propagation and midpoint cancellation, reduced velocity divergence after projection, restitution, Mandelbrot escape counts and invalid inputs. Float64 kernel comparisons use absolute and relative tolerance 10⁻¹¹ for seeded small inputs. Boundary classifications can differ across machines near fractal edges.

## Reading

- [OpenStax on universal gravitation](https://openstax.org/books/university-physics-volume-1/pages/13-1-newtons-law-of-universal-gravitation)
- [Stam on grid fluids](https://www.dgp.toronto.edu/public_user/stam/reality/Research/pdf/GDC03.pdf)
- [Müller and coauthors on position-based dynamics](https://matthias-research.github.io/pages/publications/posBasedDyn.pdf)
- [MathWorld on the Mandelbrot set](https://mathworld.wolfram.com/MandelbrotSet.html)
- [MathWorld on the Lorenz attractor](https://mathworld.wolfram.com/LorenzAttractor.html)
