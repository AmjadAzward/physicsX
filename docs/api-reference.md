# REST API

Start the service and open [Swagger UI](http://127.0.0.1:8000/docs). Machine-readable schemas are available at [openapi.json](http://127.0.0.1:8000/openapi.json). Endpoints share the `/api/v1` prefix. Under Compose add `/compute` before this prefix.

Public GET routes include `/health`, `/simulations`, `/simulations/{lab}`, `/presets` and `/presets/{lab}`. The catalog supplies ranges and defaults. Preset values override defaults. Use a private randomly generated X-Client token of 24–128 characters on the remaining routes. When PHYSICSX_KEY is set supply the same key as a Bearer credential. The browser generates its own client token.

| Path | Methods | Payload or behavior |
| --- | --- | --- |
| /system, /engines | GET | Server and compute capabilities |
| /sessions | POST | Gravity configuration and starting body array |
| /sessions/{id} | GET, PATCH, DELETE | Read state, replace Config or release session |
| /sessions/{id}/step | POST | Advance one tick |
| /sessions/{id}/reset | POST | Restore initial rows and pause |
| /sessions/{id}/pause, /sessions/{id}/resume | POST | Set playback state |
| /experiments | GET, POST | List or create version 1 documents |
| /experiments/{id} | GET, PATCH, DELETE | Read, replace document with matching ID or remove |
| /benchmarks | GET, POST | List or run and persist one bounded workload |
| /benchmarks/{id} | GET, DELETE | Read or remove a result |
| /settings | GET, PATCH | Read or replace View |

```sh
export CLIENT=$(openssl rand -hex 24)
curl -H "X-Client: $CLIENT" http://127.0.0.1:8000/api/v1/engines
curl -H "X-Client: $CLIENT" -H 'Content-Type: application/json' \
  -d '{"op":"gravity","count":32,"seed":42}' \
  http://127.0.0.1:8000/api/v1/benchmarks
```

POST and PATCH requests need a Content-Length of at most 256 KiB. Validation errors use 422, missing records 404, capacity or throttling 429 and conflicts 409. Records are capped at 200 per owner per collection. See the [socket protocol](websocket-protocol.md) for batch execution.
