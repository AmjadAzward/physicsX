import math

import numpy as np

from . import native


def engines():
    return {"Python": True, "NumPy": True, "Mojo": native.native is not None}


def scalar(op, rows, g, s, limit):
    if op in ("sum", "vector"):
        x = [v for row in rows for v in row][: len(rows)]
        return [sum(x)] if op == "sum" else [2 * v + 1 for v in x]
    result = []
    for i, (x, y, vx, vy, m, r) in enumerate(rows):
        u = v = 0.0
        if op == "integrate":
            u, v = x + s * vx, y + s * vy
        elif op == "fractal":
            a = b = 0.0
            u = -1
            for j in range(limit):
                a, b = a * a - b * b + x, 2 * a * b + y
                if a * a + b * b > 4:
                    u = j + 1
                    break
        else:
            if op == "energy":
                u = 0.5 * m * (vx * vx + vy * vy)
            for j, other in enumerate(rows):
                if i == j:
                    continue
                dx, dy = other[0] - x, other[1] - y
                d = dx * dx + dy * dy
                if op == "collision":
                    u += int(d < (r + other[5]) ** 2)
                elif op == "energy":
                    v -= 0.5 * g * m * other[4] / math.sqrt(d + s * s)
                else:
                    d += s * s
                    f = g * other[4] / (d * math.sqrt(d))
                    u += dx * f
                    v += dy * f
        result.append([u, v])
    return result


def vectorized(op, a, g, s, limit):
    if op == "vector":
        return 2 * a.ravel()[: len(a)] + 1
    if op == "sum":
        return np.array([a.ravel()[: len(a)].sum()])
    if op == "integrate":
        return a[:, :2] + s * a[:, 2:4]
    if op == "fractal":
        xy = np.zeros((len(a), 2), dtype=a.dtype)
        xy[:, 0] = -1
        ids = np.arange(len(a))
        x = np.zeros(len(a), dtype=a.dtype)
        y = x.copy()
        for j in range(limit):
            x, y = x * x - y * y + a[ids, 0], 2 * x * y + a[ids, 1]
            escaped = x * x + y * y > 4
            xy[ids[escaped], 0] = j + 1
            ids = ids[~escaped]
            x = x[~escaped]
            y = y[~escaped]
            if not len(ids):
                break
        return xy
    delta = a[None, :, :2] - a[:, None, :2]
    d = (delta**2).sum(axis=-1)
    np.fill_diagonal(d, np.inf)
    if op == "collision":
        return np.column_stack(
            ((d < (a[:, 5, None] + a[:, 5]) ** 2).sum(axis=1), np.zeros(len(a)))
        )
    d += s * s
    if op == "energy":
        return np.column_stack(
            (
                0.5 * a[:, 4] * (a[:, 2:4] ** 2).sum(axis=1),
                -0.5 * g * a[:, 4] * (a[:, 4] / np.sqrt(d)).sum(axis=1),
            )
        )
    return ((g * a[:, 4] / (d * np.sqrt(d)))[:, :, None] * delta).sum(axis=1)


def calculate(engine, op, a, g=1.0, s=0.04, limit=100):
    if engine == "Python":
        return np.asarray(scalar(op, a.tolist(), g, s, limit)).reshape(
            (-1, 2) if op not in ("sum", "vector") else (-1,)
        )
    if engine == "NumPy":
        return vectorized(op, a, g, s, limit)
    if engine == "Mojo":
        return native.compute(op, a, g, s, limit)
    raise ValueError("Unavailable engine")
