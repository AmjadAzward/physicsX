import json
from datetime import datetime
from pathlib import Path
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator

CATALOG = json.loads(
    (
        Path(__file__).resolve().parents[2] / "frontend/simulations/catalog.json"
    ).read_text()
)
Number = Annotated[float, Field(ge=-1e4, le=1e4)]


class Safe(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)


class Body(Safe):
    x: Number
    y: Number
    vx: Number
    vy: Number
    m: float = Field(ge=1e-6, le=1e5)
    r: float = Field(ge=0.001, le=1)
    kind: Literal["box", "sphere", "particle", "anchor"] = "sphere"


class Config(Safe):
    lab: str
    preset: str
    seed: int = Field(ge=0, le=2147483647)
    method: Literal["Euler", "Verlet", "RK4"]
    engine: Literal["Auto", "Browser", "NumPy", "Python", "Mojo"]
    hz: Literal[60, 120, 240] | None = None
    substeps: int = Field(ge=1, le=8)
    initial: list[Body] | None = Field(default=None, max_length=256)
    links: list[tuple[int, int, float]] | None = Field(default=None, max_length=512)
    p: dict[str, Number]

    @model_validator(mode="after")
    def check(self):
        entry = CATALOG.get(self.lab)
        if (
            not entry
            or self.preset not in entry["presets"]
            or self.p.keys() != entry["controls"].keys()
        ):
            raise ValueError("Unknown preset or controls")
        for key, v in self.p.items():
            _, low, high, step = entry["controls"][key]
            if not low <= v <= high or (step == 1 and v != int(v)):
                raise ValueError(f"Invalid {key}")
        if self.initial is not None and self.lab not in ("gravity", "sandbox"):
            raise ValueError("Custom bodies unsupported")
        for i, j, rest_length in self.links or []:
            if (
                self.lab != "sandbox"
                or i == j
                or min(i, j) < 0
                or max(i, j) >= len(self.initial or [])
                or not 0 < rest_length <= 100
            ):
                raise ValueError("Invalid spring")
        return self


class View(Safe):
    x: Number
    y: Number
    zoom: float = Field(ge=0.1, le=1e12)
    grid: bool
    quality: Literal["Auto", "Low", "Medium", "High", "Ultra"]
    vectors: Literal["Off", "Velocity", "Force"]
    trails: int = Field(ge=0, le=800)
    three: bool
    ortho: bool
    effects: bool
    shadows: bool
    antialias: bool


class Experiment(Safe):
    version: Literal[1]
    id: UUID
    name: str = Field(min_length=1, max_length=80)
    description: str = Field(max_length=500)
    config: Config
    view: View
    created: datetime
    modified: datetime


class Start(Safe):
    config: Config
    bodies: list[Body] = Field(max_length=256)


class Command(Safe):
    type: Literal[
        "step", "reset", "pause", "resume", "parameters", "add", "delete", "state"
    ]
    steps: int = Field(default=1, ge=1, le=16)
    config: Config | None = None
    body: Body | None = None
    index: int = Field(default=0, ge=0, le=255)
