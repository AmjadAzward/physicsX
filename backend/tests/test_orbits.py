"""Compare fixed-step gravity against an independent adaptive integration."""

import pytest
import numpy as np
from scipy.integrate import solve_ivp
from app.compute import engines
from app.schemas import Command, Start
from app.session import Session


@pytest.mark.parametrize("engine", ["Python", "NumPy", "Mojo"])
@pytest.mark.parametrize("hz", [60, 120, 240])
def test_softened_orbit(engine, hz):
    if not engines()[engine]:
        pytest.skip("Native library unavailable")
    data = Start.model_validate(
        dict(
            config=dict(
                lab="gravity",
                preset="Binary stars",
                p=dict(gravity=1, softening=0.04, count=40, collisions=0),
                seed=42,
                method="Verlet",
                engine=engine,
                hz=hz,
                substeps=2,
            ),
            bodies=[dict(x=i, y=0, vx=0, vy=i, r=0.1, m=4) for i in (-1, 1)],
        )
    )
    s = Session(data, "test")
    for _ in range(hz // 10):
        s.apply(Command(type="step", steps=10))

    def rhs(_, state):
        x, y, u, v = state
        f = -8 / (4 * (x * x + y * y) + 0.04**2) ** 1.5
        return [u, v, x * f, y * f]

    solution = solve_ivp(
        rhs, (0, 1), [1, 0, 0, 1], method="DOP853", rtol=1e-12, atol=1e-14
    )
    assert solution.success and s.t == pytest.approx(1.0)
    np.testing.assert_allclose(s.a[1, :4], solution.y[:, -1], atol=0.08 / hz**2, rtol=0)
    np.testing.assert_allclose(s.a[0, :4], -s.a[1, :4], atol=1e-13)
