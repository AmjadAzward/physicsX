from uuid import uuid4
import pytest
from sqlalchemy import create_engine
from fastapi.testclient import TestClient
from app.main import app, db, sessions
from app import access
from app.schemas import CATALOG

headers = {"x-client": "x" * 32}
root = "/api/v1"
cfg = dict(
    lab="gravity",
    preset="Binary stars",
    p={k: v[0] for k, v in CATALOG["gravity"]["controls"].items()},
    engine="Auto",
    method="Verlet",
    seed=42,
    substeps=1,
)
bodies = [dict(x=i, y=0, vx=0, vy=i, r=0.1, m=4) for i in (-1, 1)]
view = dict(
    x=0,
    y=0,
    zoom=1,
    grid=True,
    vectors="Off",
    quality="Low",
    trails=80,
    three=False,
    ortho=False,
    effects=True,
    shadows=False,
    antialias=True,
)


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setattr(db, "db", create_engine(f"sqlite:///{tmp_path}/data.sqlite"))
    monkeypatch.setattr(access, "key", "")
    with TestClient(app, headers=headers, base_url="http://testserver" + root) as c:
        yield c


def test_auth(client, monkeypatch):
    monkeypatch.setattr(access, "key", "test")
    assert client.get("/engines").status_code == 401
    assert (
        client.get("/engines", headers={"Authorization": "Bearer test"}).status_code
        == 200
    )
    assert client.post("/sessions", content="a" * 300000).status_code == 413


def test_sessions(client):
    url = "/sessions"
    assert (
        client.post(url, json=dict(config=cfg, bodies=bodies * 129)).status_code == 422
    )
    res = client.post(url, json=dict(config=cfg, bodies=bodies)).json()
    assert res["engine"] == "NumPy"
    path = url + "/" + res["id"]
    assert client.get(path, headers={"x-client": "z" * 32}).status_code == 404
    assert client.patch(path, json=cfg).status_code == 200
    assert client.post(path + "/resume").json()["paused"] == False
    assert client.post(path + "/step").json()["time"] > 0
    assert client.post(path + "/reset").json()["time"] == 0
    with client.websocket_connect(
        root + "/ws/simulation/" + res["id"],
        subprotocols=["physicsx", headers["x-client"]],
    ) as ws:
        ws.send_json({"type": "step", "steps": 1000})
        assert ws.receive_json()["type"] == "error"
        ws.send_json({"type": "step", "steps": 12})
        assert ws.receive_json()["time"] == pytest.approx(0.1)
        ws.send_json({"type": "delete", "index": 0})
        assert len(ws.receive_json()["bodies"]) == 1
    assert client.delete(path).status_code == 200
    assert not sessions


def test_records(client):
    now = "2026-01-01T00:00:00Z"
    data = dict(
        id=str(uuid4()),
        name="Orbit",
        description="",
        created=now,
        modified=now,
        version=1,
        config=cfg,
        view=view,
    )
    url = "/experiments/" + data["id"]
    assert client.post("/experiments", json={**data, "code": "x"}).status_code == 422
    assert client.post("/experiments", json=data).status_code == 201
    assert client.get(url).json()["config"] == cfg
    assert client.patch(url, json={**data, "name": "B"}).json()["name"] == "B"
    db.migrate()
    assert len(client.get("/experiments").json()) == 1
    assert client.delete(url).status_code == 200
    assert client.get(url).status_code == 404
    assert client.patch("/settings", json=view).json() == client.get("/settings").json()


def test_benchmark(client):
    assert (
        client.post(
            "/benchmarks", json={"steps": 10, "count": 512, "repeats": 30}
        ).status_code
        == 422
    )
    run = client.post("/benchmarks", json={}).json()
    assert len(run["rows"]) >= 2
    assert client.get("/benchmarks/" + run["id"]).json() == run


def test_nonfinite_values_and_foreign_origins(client):
    payload = '{"steps":NaN}'
    bad = client.post(
        "/benchmarks", content=payload, headers={"Content-Type": "application/json"}
    )
    assert bad.status_code == 422 and "NaN" not in bad.text
    assert (
        client.get(
            "/experiments", headers={"origin": "https://other.invalid"}
        ).status_code
        == 403
    )


def test_bounded_request_window():
    from fastapi import HTTPException

    access.throttle("budget", 1)
    with pytest.raises(HTTPException) as exc:
        access.throttle("budget", 1)
    assert exc.value.status_code == 429
