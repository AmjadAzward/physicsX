PYTHON := $(CURDIR)/.venv/bin/python
.PHONY: setup dev test e2e build benchmark mojo-build mojo-test clean

setup:
	uv venv --allow-existing --python 3.12 .venv
	uv pip sync --python $(PYTHON) backend/requirements.txt
	npm ci --prefix frontend

dev:
	sh scripts/dev.sh

test:
	.venv/bin/ruff check backend --select E4,E7,E9,F,I
	npm test --prefix frontend
	cd backend && $(PYTHON) -m pytest -q

e2e:
	cd frontend && npx playwright install chromium
	sh scripts/e2e.sh

build:
	$(PYTHON) -m compileall -q backend/app
	cd backend && $(PYTHON) -c "from app.main import app; assert app.openapi()['paths']"
	npm run build --prefix frontend

benchmark:
	cd backend && $(PYTHON) -m app.benchmark

mojo-build:
	uv venv --allow-existing --python 3.12 .mojo
	uv pip install --python .mojo/bin/python -r mojo-engine/requirements.txt
	./mojo-engine/build.sh

mojo-test: mojo-build
	sh mojo-engine/verify.sh

clean:
	rm -rf frontend/.next frontend/test-results frontend/playwright-report backend/.pytest_cache mojo-engine/build
	find backend -name __pycache__ -type d -prune -exec rm -rf {} +
