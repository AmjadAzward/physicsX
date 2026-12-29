# Physics Sandbox

A stretched spring of length ℓ pulls toward its rest length ℓ₀. The stiffness k has units of mass per second squared. Uniform forces accelerate lighter bodies more strongly. Anchors stay fixed.

$$F_s=-k(\ell-\ell_0)\hat r,\quad a=F/m$$

## Numerical model

The particle integrator combines spring forces and contact impulses in a planar box. Axis-aligned boxes translate without torque or rotation. Positions and velocities are in scene units and scene units per second. Stiff springs need small steps.

## Lab exercise

Start Empty. Add an anchor and a sphere. Select the sphere and attach a spring to the next object, wrapping to the first. Drag it aside, release and watch the oscillation. Double the mass and compare the period.
