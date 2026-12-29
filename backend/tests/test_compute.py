import pytest
import numpy as np
from app.compute import calculate, engines
from app.native import OPS


@pytest.mark.parametrize("op", OPS)
@pytest.mark.parametrize("engine", ["NumPy", "Mojo"])
@pytest.mark.parametrize("n", [1, 7, 64])
def test_engines(engine, op, n):
    if not engines()[engine]:
        pytest.skip("Native library unavailable")
    a = np.random.default_rng(5).random((n, 6))
    np.testing.assert_allclose(
        calculate(engine, op, a), calculate("Python", op, a), atol=1e-11, rtol=1e-11
    )


def test_parallel_tiles():
    if not engines()["Mojo"]:
        pytest.skip("Native library unavailable")
    a = np.random.default_rng(7).random((4097, 6))
    np.testing.assert_equal(
        calculate("Mojo", "fractal", a), calculate("NumPy", "fractal", a)
    )
