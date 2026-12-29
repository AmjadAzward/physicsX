import json
import os
from pathlib import Path

from fastapi import HTTPException
from sqlalchemy import create_engine, text

from .schemas import CATALOG

db = create_engine(
    os.getenv("PHYSICSX_DB", "sqlite:///physicsx.sqlite"),
    connect_args={"check_same_thread": False},
)


def migrate():
    with db.begin() as con:
        version = con.exec_driver_sql("PRAGMA user_version").scalar()
        for path in sorted(
            (Path(__file__).resolve().parents[1] / "migrations").glob("*.sql")
        ):
            current = int(path.stem.split("_")[0])
            if version < current:
                con.exec_driver_sql(path.read_text())
                con.exec_driver_sql(f"PRAGMA user_version={current}")
    for lab, item in CATALOG.items():
        put("system", "presets", lab, item["presets"])


def put(owner, kind, key, data, create=False):
    with db.begin() as con:
        args = dict(o=owner, k=kind, i=str(key), d=json.dumps(data, allow_nan=False))
        if create:
            if (
                con.execute(
                    text("SELECT count(*) FROM records WHERE owner=:o AND kind=:k"),
                    args,
                ).scalar()
                >= 200
            ):
                raise HTTPException(409, "Storage limit reached")
            if con.execute(
                text("SELECT 1 FROM records WHERE owner=:o AND kind=:k AND id=:i"), args
            ).scalar():
                raise HTTPException(409, "Already exists")
        con.execute(
            text(
                "INSERT INTO records(owner,kind,id,data) VALUES(:o,:k,:i,:d) ON CONFLICT(owner,kind,id) DO UPDATE SET data=excluded.data,updated=CURRENT_TIMESTAMP"
            ),
            args,
        )
    return data


def read(owner, kind, key=None):
    with db.connect() as con:
        rows = con.execute(
            text(
                "SELECT data FROM records WHERE owner=:o AND kind=:k AND (:i IS NULL OR id=:i) ORDER BY updated DESC"
            ),
            dict(o=owner, k=kind, i=str(key) if key else None),
        )
        items = [json.loads(r[0]) for r in rows]
    if key is None:
        return items
    if not items:
        raise HTTPException(404, "Unknown record")
    return items[0]


def remove(owner, kind, key):
    with db.begin() as con:
        if not con.execute(
            text("DELETE FROM records WHERE owner=:o AND kind=:k AND id=:i"),
            dict(o=owner, k=kind, i=str(key)),
        ).rowcount:
            raise HTTPException(404, "Unknown record")
    return {"deleted": True}
