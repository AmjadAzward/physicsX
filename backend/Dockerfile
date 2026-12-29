FROM python:3.12-slim-bookworm
WORKDIR /srv
ARG WITH_MOJO=0
COPY backend/requirements.txt backend/
RUN pip install --no-cache-dir -r backend/requirements.txt
COPY mojo-engine/ mojo-engine/
RUN if [ "$WITH_MOJO" = "1" ]; then \
    apt-get update && apt-get install -y --no-install-recommends build-essential && \
    pip install --no-cache-dir -r mojo-engine/requirements.txt && \
    MOJO=mojo ./mojo-engine/build.sh; fi
COPY frontend/simulations/catalog.json frontend/simulations/
COPY backend/ backend/
WORKDIR /srv/backend
RUN if [ "$WITH_MOJO" = "1" ]; then python -c "from app.compute import engines; assert engines()['Mojo']" && python -m pytest tests/test_compute.py; fi
RUN useradd -m lab && mkdir /data && chown lab /data
USER lab
ENV PHYSICSX_DB=sqlite:////data/physicsx.sqlite
EXPOSE 8000
CMD ["python","-m","uvicorn","app.main:app","--host","0.0.0.0","--port","8000","--ws-max-size","131072","--ws-max-queue","2","--limit-concurrency","50"]
