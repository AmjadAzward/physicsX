import time
from typing import Literal

import numpy as np
from pydantic import Field, model_validator

from .compute import calculate, engines
from .schemas import Safe


class Workload(Safe):
    op: Literal[
        "gravity", "integrate", "fractal", "vector", "sum", "collision", "energy"
    ] = "gravity"
    count: int = Field(64, ge=1, le=512)
    resolution: int = Field(32, ge=4, le=128)
    limit: int = Field(64, ge=1, le=256)
    seed: int = Field(42, ge=0, le=2147483647)
    warmup: int = Field(1, ge=0, le=5)
    repeats: int = Field(5, ge=2, le=30)
    steps: int = Field(1, ge=1, le=10)
    precision: Literal["Float64", "Float64 + Float32"] = "Float64"
    baseline: Literal["Python", "NumPy", "Mojo"] = "Python"

    @model_validator(mode="after")
    def bounded(self):
        cost = (
            self.count**2
            if self.op in ("gravity", "collision", "energy")
            else self.resolution**2 * self.limit
            if self.op == "fractal"
            else self.count
        )
        if cost * (self.warmup + self.repeats + 1) * self.steps > 8e6:
            raise ValueError("Reduce workload below eight million iterations")
        if not engines()[self.baseline]:
            raise ValueError("Baseline unavailable")
        return self


def dataset(w):
    n = w.resolution**2 if w.op == "fractal" else w.count
    x = w.seed
    a = np.empty((n, 6))
    for i in range(n):
        for j in range(6):
            x = (1664525 * x + 1013904223) % 2**32
            a[i, j] = x / 2**32
        a[i, 4] += 0.1
        a[i, 5] *= 0.1
        if w.op == "fractal":
            a[i, :2] = [
                3 * (i % w.resolution) / w.resolution - 2,
                3 * (i // w.resolution) / w.resolution - 1.5,
            ]
    return a


def benchmark(w: Workload):
    start = time.perf_counter()
    a = dataset(w)
    init = (time.perf_counter() - start) * 1000
    rows = []
    ref = None
    available_engines = engines()
    if w.precision != "Float64":
        available_engines["NumPy Float32"] = True
    for engine, available in available_engines.items():
        if not available:
            continue
        single = engine == "NumPy Float32"
        data = a.astype(np.float32) if single else a
        label = "NumPy" if single else engine
        times = []
        for i in range(w.warmup + w.repeats):
            start = time.perf_counter_ns()
            for _ in range(w.steps):
                result = calculate(label, w.op, data, limit=w.limit)
            if i >= w.warmup:
                times.append((time.perf_counter_ns() - start) / 1e6)
        if ref is None:
            ref = result
        median, p95, p99 = np.percentile(times, [50, 95, 99])
        rows.append(
            dict(
                engine=engine,
                precision=str(data.dtype),
                bytes=data.nbytes,
                median=float(median),
                p95=float(p95),
                p99=float(p99),
                rate=float(1000 * w.steps / median),
                error=float(np.max(np.abs(result - ref))),
                samples=times,
            )
        )
    baseline = next(r["median"] for r in rows if r["engine"] == w.baseline)
    for r in rows:
        r["speedup"] = baseline / r["median"] if r["precision"] == "float64" else None
    return dict(
        settings=w.model_dump(),
        initMs=init,
        bytes=a.nbytes,
        precision=w.precision,
        rows=rows,
    )


if __name__ == "__main__":
    import json

    print(json.dumps(benchmark(Workload()), indent=2))
