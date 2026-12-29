# Simulation protocol

Create a session by posting to /api/v1/sessions with a Config from a gravity experiment and an explicit array of starting bodies. Each body has x, y, vx, vy, m and r. Use the returned UUID as the last segment in `ws://127.0.0.1:8000/api/v1/ws/simulation/{id}`. Use WSS behind TLS.

Pass an ordered subprotocol array containing "physicsx", the private client token and optionally the server key. The agreed protocol is "physicsx". Do not log the subprotocol header. Only URL-safe token characters are supported by the UI. The WebSocket and REST operations check the same owner and origin.

The client drives time and sends one JSON text request at a time. A pause means the client stops requesting batches. Explicit steps are allowed while paused. There is no autonomous server timer.

| Request type | Other fields |
| --- | --- |
| state, pause, resume, reset | None |
| step | steps from 1 through 16 |
| parameters | config containing the complete validated gravity Config |
| add | body containing a validated object |
| delete | index of a current row |

```json
{"type":"step","steps":4}
```

Each response has type state, engine, paused, time, kinetic, computeMs and bodies in [x,y,vx,vy,m,r] order. A failed operation returns type error and a message. The browser holds one batch in flight. The service awaits the reply before reading more. Session size is bounded to 256 bodies, so the transport uses JSON. Uvicorn limits queue depth to two and payloads to 128 KiB with the supplied scripts. A stale session expires after 900 seconds. Reopen the experiment after expiration or restart.
