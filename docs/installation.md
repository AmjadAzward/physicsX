# Installation

Use Node.js 24 LTS with npm, Python 3.12 and [uv](https://docs.astral.sh/uv/). The versioned dependency manifests live under frontend, backend and mojo-engine. Native builds need a supported compiler host. Read the [Mojo notes](mojo-engine.md).

```sh
make setup
make dev
```

The full local app starts on http://127.0.0.1:3000 with the API at http://127.0.0.1:8000. Browser storage preferences override the API URL. Check Settings if you previously saved a different address. Install and verify Mojo before starting the service if desired.

## Manual equivalents from repository root

```sh
uv venv --python 3.12 .venv
uv pip sync --python .venv/bin/python backend/requirements.txt
npm ci --prefix frontend
sh scripts/dev.sh
```

For browser-only development run `cd frontend && npm run dev -- --webpack`. For API-only development run `cd backend && ../.venv/bin/python -m uvicorn app.main:app --ws-max-size 131072 --ws-max-queue 2`.

```sh
npm test --prefix frontend
(cd backend && ../.venv/bin/python -m pytest -q)
(cd frontend && npx playwright install chromium)
sh scripts/e2e.sh
.venv/bin/python -m compileall -q backend/app
npm run build --prefix frontend
(cd backend && ../.venv/bin/python -m app.benchmark)
uv venv --python 3.12 .mojo
uv pip install --python .mojo/bin/python -r mojo-engine/requirements.txt
./mojo-engine/build.sh
sh mojo-engine/verify.sh
```

Clean generated output with `make clean` or remove frontend/.next, frontend/test-results, frontend/playwright-report, backend/.pytest_cache and mojo-engine/build. Retain the SQLite database and any private environment files.
