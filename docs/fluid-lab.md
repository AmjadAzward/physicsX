# Fluid Lab

Velocity u carries two dye concentrations through a unit square. Pressure p helps enforce small divergence. Density ρ scales the dye load, and viscosity ν controls smoothing in squared lengths per second.

$$\partial_t u+(u\cdot\nabla)u=-\nabla p/\rho+\nu\nabla^2u+f$$

## Numerical model

Backtraced bilinear advection, iterative implicit diffusion and a pressure projection approximate incompressible flow. Solid faces block normal flow. Pressure is a relative projection estimate. Gravity acts on dye loading. The dam releases a dyed region with initial velocity in a full tank. There is no free surface or engineering validation.

## Lab exercise

Drag across the tank to stir. Raise viscosity and compare the persistence of vortices. Switch Display to Velocity to see the flow, or Pressure for the projection field. Resolution and iteration count affect diffusion.
