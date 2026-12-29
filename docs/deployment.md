# Three deployment modes

## Browser demo

[Open the deployed application](https://physicsx.vercel.app). The Vercel project uses the Next.js preset with `frontend` as its root. The build command is `npm run build`. Keep NEXT_PUBLIC_API_URL unset for standalone use. Pushes to main with frontend changes trigger a production build. Browser data stays in local storage unless a user connects a server in Settings. Only the client runs here. The Python service, native binary and databases remain separate.

## Workstation

Follow [installation](installation.md). Start with `make setup`, optionally `make mojo-test`, then `make dev`. Uvicorn binds loopback. Open http://127.0.0.1:3000 and check Settings. Browser simulations work independently of the engine service. Full local mode uses server storage by default. To switch to local storage, clear the address and save.

## Linux with Docker Compose

Install Docker with Compose v2. From the repository root create a private environment file if none exists.

```sh
(umask 077 && test ! -e .env && printf 'PHYSICSX_KEY=%s\n' "$(openssl rand -hex 32)" > .env)
docker compose up --build -d
docker compose ps
```

Open http://localhost:8080. In Settings use `/compute` and the generated key. The client stores that key in session storage. nginx strips the prefix and forwards WebSocket upgrades. The API requires the key for persistent records, compute and capabilities. The frontend and service run as unprivileged users. SQLite data lives in the data volume. Stop with `docker compose down` to keep the volume. Back up the database while the service is stopped.

For a compatible CPU, build the optional native variant with `WITH_MOJO=1 docker compose up --build -d`. Its image build compiles the shared library, checks detection and runs the kernel suite. Build on hardware matching the target. Do not distribute a machine-specific native binary across unlike CPUs.

The gateway binds localhost. For remote hosting configure an HTTPS reverse proxy forwarding to this gateway, allow WebSocket upgrade and set PHYSICSX_ORIGINS to the exact browser origin. Use a strong unique API key and restrict access. Keep a single backend worker because sessions use process memory. The shared deployment key is for trusted groups. The current stack lacks multi-tenant identity management and distributed rate limiting.
