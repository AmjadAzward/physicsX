import asyncio
import os
import platform
import threading
import time
from contextlib import asynccontextmanager
from typing import Annotated
from uuid import UUID, uuid4

from fastapi import (
    APIRouter,
    Depends,
    FastAPI,
    HTTPException,
    Request,
    WebSocket,
    WebSocketDisconnect,
)
from fastapi.concurrency import run_in_threadpool
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from . import db
from .access import access, origins, throttle
from .benchmark import Workload, benchmark
from .compute import engines
from .schemas import CATALOG, Command, Config, Experiment, Start, View
from .session import Session

sessions: dict[UUID, Session] = {}
slots = threading.BoundedSemaphore(1)


def expire():
    for i, s in list(sessions.items()):
        if time.monotonic() - s.last > 900:
            sessions.pop(i, None)


@asynccontextmanager
async def lifespan(app):
    db.migrate()
    yield
    sessions.clear()


app = FastAPI(title="PhysicsX", version="1.0", lifespan=lifespan)


@app.middleware("http")
async def cap(request: Request, call_next):
    if request.method != "OPTIONS" and not request.url.path.endswith("/health"):
        try:
            throttle(request.client.host if request.client else "")
        except HTTPException:
            return JSONResponse({"detail": "Slow down"}, 429)
    if request.method in ("PATCH", "POST", "PUT"):
        size = request.headers.get("content-length", "")
        if not size.isdigit() or len(size) > 8 or int(size) > 262144:
            return JSONResponse({"detail": "Body limit 256 KiB"}, 413)
    return await call_next(request)


app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_headers=["X-Client", "Authorization", "Content-Type"],
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
)


@app.exception_handler(RequestValidationError)
async def bad_payload(request, exc):
    # Never echo a rejected input such as NaN into the JSON response.
    return JSONResponse(
        {
            "detail": [
                {"loc": e["loc"], "msg": e["msg"][:240]} for e in exc.errors()[:8]
            ]
        },
        422,
    )


@app.exception_handler(ValueError)
async def invalid(request, exc):
    return JSONResponse({"detail": str(exc)}, 422)


owner = Annotated[str, Depends(access)]
r = APIRouter(prefix="/api/v1")


@r.get("/health")
def health():
    return {"status": "ok"}


@r.get("/system")
def system(user: owner):
    return dict(os=platform.system(), cpu=platform.machine(), cores=os.cpu_count())


@r.get("/engines")
def available(user: owner):
    return engines()


@r.get("/simulations")
def labs():
    return CATALOG


@r.get("/simulations/{lab}")
def lab_info(lab: str):
    if lab not in CATALOG:
        raise HTTPException(404)
    return CATALOG[lab]


@r.get("/presets")
def presets():
    return {k: db.read("system", "presets", k) for k in CATALOG}


@r.get("/presets/{lab}")
def preset(lab: str):
    return db.read("system", "presets", lab)


@r.post("/experiments", status_code=201)
def save(data: Experiment, user: owner):
    return db.put(
        user,
        "experiments",
        data.id,
        data.model_dump(mode="json", exclude_none=True),
        True,
    )


@r.get("/experiments")
def experiments(user: owner):
    return db.read(user, "experiments")


@r.get("/experiments/{id}")
def load(id: UUID, user: owner):
    return db.read(user, "experiments", id)


@r.patch("/experiments/{id}")
def update(id: UUID, data: Experiment, user: owner):
    if id != data.id:
        raise HTTPException(422, "ID mismatch")
    load(id, user)
    return db.put(
        user, "experiments", id, data.model_dump(mode="json", exclude_none=True)
    )


@r.delete("/experiments/{id}")
def delete(id: UUID, user: owner):
    return db.remove(user, "experiments", id)


@r.get("/settings")
def settings(user: owner):
    return next(iter(db.read(user, "settings")), {})


@r.patch("/settings")
def change(data: View, user: owner):
    return db.put(user, "settings", "view", data.model_dump())


@r.post("/benchmarks")
def run(data: Workload, user: owner):
    if not slots.acquire(False):
        raise HTTPException(429, "Benchmark busy")
    try:
        id = uuid4()
        return db.put(user, "benchmarks", id, dict(id=str(id), **benchmark(data)), True)
    finally:
        slots.release()


@r.get("/benchmarks")
def results(user: owner):
    return db.read(user, "benchmarks")


@r.get("/benchmarks/{id}")
def result(id: UUID, user: owner):
    return db.read(user, "benchmarks", id)


@r.delete("/benchmarks/{id}")
def discard(id: UUID, user: owner):
    return db.remove(user, "benchmarks", id)


def get(id: UUID, user: str):
    expire()
    s = sessions.get(id)
    if not s or s.owner != user:
        raise HTTPException(404, "Unknown session")
    return s


@r.post("/sessions", status_code=201)
async def start(data: Start, user: owner):
    expire()
    if len(sessions) >= 32:
        raise HTTPException(429, "Session capacity reached")
    id = uuid4()
    s = Session(data, user)
    sessions[id] = s
    return dict(id=id, **s.apply(Command(type="state")))


@r.get("/sessions/{id}")
async def state(id: UUID, user: owner):
    return get(id, user).apply(Command(type="state"))


@r.delete("/sessions/{id}")
async def end(id: UUID, user: owner):
    get(id, user)
    del sessions[id]
    return dict(deleted=True)


@r.patch("/sessions/{id}")
async def parameters(id: UUID, data: Config, user: owner):
    return get(id, user).apply(Command(type="parameters", config=data))


@r.post("/sessions/{id}/step")
@r.post("/sessions/{id}/reset")
@r.post("/sessions/{id}/pause")
@r.post("/sessions/{id}/resume")
async def control(id: UUID, request: Request, user: owner):
    return await run_in_threadpool(
        get(id, user).apply, Command(type=request.url.path.split("/")[-1])
    )


@r.websocket("/ws/simulation/{id}")
async def stream(ws: WebSocket, id: UUID):
    try:
        user = access(ws)
        s = get(id, user)
        await ws.accept(subprotocol="physicsx")
        while True:
            raw = await asyncio.wait_for(ws.receive_text(), timeout=900)
            if len(raw) > 131072:
                await ws.close(1009)
                return
            throttle("ws" + user, 3600)
            if get(id, user) != s:
                break
            try:
                msg = Command.model_validate_json(raw)
                reply = await run_in_threadpool(s.apply, msg)
            except ValueError as exc:
                reply = dict(type="error", message=str(exc)[:250])
            await asyncio.wait_for(ws.send_json(reply), timeout=5)
    except (HTTPException, TimeoutError, KeyError):
        await ws.close(1008)
    except WebSocketDisconnect:
        return


app.include_router(r)
