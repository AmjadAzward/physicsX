# Particle Lab

For approaching disks, the impulse J along the contact normal n depends on relative speed, masses and restitution e. Speed uses length units per second. Wind is a force, drag opposes velocity, and gravity is downward acceleration.

$$J=\frac{-(1+e)\,v_{rel}\cdot n}{1/m_1+1/m_2}$$

## Numerical model

A uniform grid finds nearby centers. The integrator updates velocity first, then position. Positional correction separates overlaps. Discrete contacts can miss fast disks. The magnetic-style preset applies a radial force without modeling electromagnetism.

## Lab exercise

Set drag and gravity to zero in Collision chamber. Lower restitution from 1 to 0.6 and compare kinetic energy loss. Increase substeps if particles tunnel.
