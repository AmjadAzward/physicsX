# Fractal Lab

The complex plane has a real and an imaginary axis. Each Mandelbrot pixel supplies c and starts at zero. Julia pixels start at z and share a fixed c. All coordinates are dimensionless.

$$z_{n+1}=z_n^2+c,\quad |z_n|>2$$

## Numerical model

A worker tests escape and colors by iteration count. Burning Ship uses absolute components. Newton iterates toward cube roots of unity. Sierpiński removes central triangles. Iteration limits approximate membership. Float64 loses fine coordinate differences at deep zoom.

## Lab exercise

Zoom near a boundary and double the iteration cap. More pixels can be classified as escaping. Drag to pan, scroll to zoom, and wait for 100% before saving a PNG.
