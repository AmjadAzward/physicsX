import threading
import time

import numpy as np

from .compute import calculate, engines
from .schemas import Command, Start


def engine_for(c):
    if c.lab != "gravity":
        raise ValueError("Live server execution supports Gravity Lab")
    if c.engine == "Auto":
        return "NumPy"
    if not engines().get(c.engine):
        raise ValueError("Requested engine unavailable")
    return c.engine


def pack(b):
    return [b.x, b.y, b.vx, b.vy, b.m, b.r]


class Session:
    def __init__(self, data: Start, owner: str):
        self.c = data.config
        self.engine = engine_for(self.c)
        self.owner = owner
        self.initial = np.array([pack(b) for b in data.bodies], dtype=float).reshape(
            -1, 6
        )
        self.lock = threading.Lock()
        self.last = time.monotonic()
        self.reset()

    def reset(self):
        self.a = self.initial.copy()
        self.t = 0.0
        self.paused = True

    def step(self, h):
        a = self.a
        p = self.c.p

        def acc(b):
            return calculate(self.engine, "gravity", b, p["gravity"], p["softening"])

        if self.c.method == "RK4":

            def derivative(b):
                k = np.zeros_like(b)
                k[:, :2] = b[:, 2:4]
                k[:, 2:4] = acc(b)
                return k

            k1 = derivative(a)
            k2 = derivative(a + h * k1 / 2)
            k3 = derivative(a + h * k2 / 2)
            k4 = derivative(a + h * k3)
            a += h * (k1 + 2 * k2 + 2 * k3 + k4) / 6
        else:
            verlet = self.c.method == "Verlet"
            a[:, 2:4] += h * acc(a) * (0.5 if verlet else 1)
            a[:, :2] += h * a[:, 2:4]
            if verlet:
                a[:, 2:4] += h * 0.5 * acc(a)
        if p["collisions"]:
            i = 0
            while i < len(a):
                matches = np.flatnonzero(
                    np.linalg.norm(a[i + 1 :, :2] - a[i, :2], axis=1)
                    <= a[i + 1 :, 5] + a[i, 5]
                )
                for j in reversed(matches + i + 1):
                    m = a[i, 4] + a[j, 4]
                    a[i, :4] = (a[i, :4] * a[i, 4] + a[j, :4] * a[j, 4]) / m
                    a[i, 4] = m
                    a[i, 5] = np.hypot(a[i, 5], a[j, 5])
                    a = np.delete(a, j, 0)
                i += 1
            self.a = a
        if not np.isfinite(a).all() or (np.abs(a[:, :4]) > 1e6).any():
            raise ValueError("Unstable state. Reset or increase substeps")
        self.t += h

    def apply(self, msg: Command):
        with self.lock:
            self.last = time.monotonic()
            start = time.perf_counter()
            match msg.type:
                case "parameters":
                    if not msg.config:
                        raise ValueError("Config required")
                    self.engine = engine_for(msg.config)
                    self.c = msg.config
                case "add":
                    if not msg.body or len(self.a) >= 256:
                        raise ValueError("Invalid body or capacity")
                    self.a = np.vstack((self.a, pack(msg.body)))
                case "delete":
                    if msg.index >= len(self.a):
                        raise ValueError("Unknown body")
                    self.a = np.delete(self.a, msg.index, 0)
                case "reset":
                    self.reset()
                case "resume" | "pause":
                    self.paused = msg.type == "pause"
                case "step":
                    old = self.a.copy(), self.t
                    try:
                        for _ in range(msg.steps * self.c.substeps):
                            self.step(1 / ((self.c.hz or 120) * self.c.substeps))
                    except ValueError:
                        self.paused = True
                        self.a, self.t = old
                        raise
            ms = 1000 * (time.perf_counter() - start)
            return dict(
                type="state",
                engine=self.engine,
                paused=self.paused,
                time=self.t,
                bodies=self.a.tolist(),
                computeMs=ms,
                kinetic=float(
                    (self.a[:, 4] * (self.a[:, 2:4] ** 2).sum(axis=1)).sum() / 2
                ),
            )
