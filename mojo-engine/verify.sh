#!/bin/sh
set -eu
cd "$(dirname "$0")/../backend"
../.venv/bin/python -c "from app.compute import engines; assert engines()['Mojo'], 'Native library did not load'"
../.venv/bin/python -m pytest -q tests/test_compute.py
../.venv/bin/python -m app.benchmark
