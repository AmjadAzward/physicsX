# Gravity Lab

Each mass m attracts the others. G sets the strength and ε softens close passes. Distances r, masses and seconds use a normalized system. Acceleration is in distance units per second squared.

$$a_i=G\sum_{j\ne i}\frac{m_j(r_j-r_i)}{(\lVert r_j-r_i\rVert^2+\epsilon^2)^{3/2}}$$

## Numerical model

Velocity Verlet splits the velocity kick around a drift. Semi-implicit Euler kicks before drifting. RK4 samples four slopes. Direct summation scales quadratically. Enabling collisions merges overlapping disks, conserving linear momentum but dissipating kinetic energy.

## Lab exercise

Start Binary stars. Compare Verlet against Euler and watch relative total energy drift. Increase substeps, keeping G fixed. Expect less integration error. A parameter change also changes physical energy. These are illustrative systems, without calibrated astronomical scales.
