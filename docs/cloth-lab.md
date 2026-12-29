# Cloth Lab

Cloth vertices at positions x are connected by rest lengths L in scene units. Structural, diagonal shear and second-neighbor bending links resist stretching. Gravity acts in length units per second squared.

$$C_{ij}=\lVert x_i-x_j\rVert-L_{ij}=0$$

## Numerical model

Predict positions, repeatedly project link lengths, resolve floor and optional sphere contacts, then estimate damped velocities. Pins have zero mobility. Stiffness is a dimensionless solver weight that depends on iterations. There is no self-contact or calibrated textile law.

## Lab exercise

Try Cloth over a sphere. Compare wireframe and solid views and reduce iterations to see more extension. In 2D drag a vertex. In 3D use orbit controls to inspect folds.
