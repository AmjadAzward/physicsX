# Chaos Lab

Lorenz parameters σ, ρ and β govern coupling, forcing and damping in dimensionless time. Rössler uses a = b = 0.2 and c = 5.7. Pendulum angles are radians. For pendulums, length and gravity set the time scale.

$$\dot x=\sigma(y-x),\quad\dot y=x(\rho-z)-y,\quad\dot z=xy-\beta z$$

## Numerical model

RK4 integrates the differential equations. The logistic map instead updates x to r x(1−x) ten times per second starting at initial/4. Phase space plots the first two state coordinates. Section samples positive crossings of x = 0 for attractors, without event interpolation.

## Lab exercise

In Compare choose Lorenz on both sides. Change one initial x by 0.0001 and restart both. Nearby deterministic paths may eventually diverge. A single trajectory does not establish chaos.
