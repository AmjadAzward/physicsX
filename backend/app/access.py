import hashlib
import os
import secrets
import threading
import time
from collections import OrderedDict, deque

from fastapi import HTTPException
from starlette.requests import HTTPConnection

origins = os.getenv(
    "PHYSICSX_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
).split(",")
key = os.getenv("PHYSICSX_KEY", "")
buckets = OrderedDict()
lock = threading.Lock()


def throttle(ip, limit=240):
    with lock:
        _throttle(ip, limit)


def _throttle(ip, limit):
    now = time.monotonic()
    q = buckets.setdefault(ip, deque())
    buckets.move_to_end(ip)
    if len(buckets) > 1024:
        buckets.popitem(last=False)
    while q and q[0] < now - 60:
        q.popleft()
    if len(q) >= limit:
        raise HTTPException(429, "Slow down")
    q.append(now)


def access(conn: HTTPConnection):
    ip = conn.client.host if conn.client else ""
    if conn.scope["type"] == "websocket":
        throttle(ip)
    if conn.headers.get("origin") and conn.headers["origin"] not in origins:
        raise HTTPException(403, "Origin rejected")
    if not key and ip not in ("testclient", "127.0.0.1", "::1"):
        raise HTTPException(403, "Remote access requires PHYSICSX_KEY")
    value = conn.headers.get("authorization", "").removeprefix("Bearer ")
    owner = conn.headers.get("x-client", "")
    if conn.scope["type"] == "websocket":
        protocols = conn.scope.get("subprotocols", [])
        if not protocols or protocols[0] != "physicsx":
            raise HTTPException(400, "Unsupported protocol")
        owner = protocols[1] if len(protocols) > 1 else ""
        value = protocols[2] if len(protocols) > 2 else ""
    if key and not secrets.compare_digest(key.encode(), value.encode()):
        raise HTTPException(401, "Authentication required")
    if not 24 <= len(owner) <= 128:
        raise HTTPException(401, "Provide a private X-Client token")
    return hashlib.sha256(owner.encode()).hexdigest()
