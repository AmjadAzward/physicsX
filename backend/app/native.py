"""C ABI bridge. The only loaded object is the repository's compiled library."""

from concurrent.futures import ThreadPoolExecutor
from ctypes import CDLL, c_double, c_int32, c_size_t
from pathlib import Path

import numpy as np

LIB = Path(__file__).resolve().parents[2] / "mojo-engine/build/libphysicsx.so"
OPS = ("gravity", "integrate", "fractal", "vector", "sum", "collision", "energy")
pool = ThreadPoolExecutor(max_workers=4)
try:
    native = CDLL(str(LIB)).px_compute
    buf = np.ctypeslib.ndpointer(
        dtype=np.float64, flags=("C_CONTIGUOUS", "ALIGNED", "WRITEABLE")
    )
    native.argtypes = [buf, buf, c_size_t, c_int32, c_double, c_double, c_int32]
    native.restype = None
except (OSError, AttributeError):
    native = None


def compute(op, a, g=1.0, soft=0.04, limit=100):
    if native is None:
        raise ValueError("Mojo library unavailable")
    a = np.ascontiguousarray(a, dtype=np.float64)
    n = len(a)
    if (
        a.shape != (n, 6)
        or n > 65536
        or not np.isfinite(a).all()
        or not 0 < soft <= 10
        or not 1 <= limit <= 1200
    ):
        raise ValueError("Invalid kernel input")
    if op in ("gravity", "energy", "collision") and n > 1024:
        raise ValueError("Pair limit exceeded")
    out = np.zeros((n, 2))

    def run(lo, hi):
        native(a[lo:hi], out[lo:hi], hi - lo, OPS.index(op), g, soft, limit)

    if op == "fractal" and n >= 4096:
        chunk = (n + 3) // 4
        jobs = [pool.submit(run, i, min(i + chunk, n)) for i in range(0, n, chunk)]
        for job in jobs:
            job.result(timeout=10)
    elif n:
        run(0, n)
    if op in ("vector", "sum"):
        return out.ravel()[: n if op == "vector" else 1]
    return out
