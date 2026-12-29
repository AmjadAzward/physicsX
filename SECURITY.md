# Security

Report suspected security issues privately to the repository owner. Include versions, impact and a minimal reproduction with secrets removed. Keep access keys, client tokens, private experiment contents and socket headers out of public issues and logs.

Use trusted servers and TLS. PHYSICSX_KEY protects remote compute and records. X-Client isolates records within a deployment and is a bearer capability. Keep the SQLite volume and server environment private. Losing the client token can make stored records inaccessible. Export configurations separately.

Use exact CORS origins, a single worker, authenticated access and the resource limits in the supplied deployment. The unauthenticated workstation configuration is restricted to loopback. Do not expose it through an untrusted proxy. Treat imported data as untrusted. Only bounded declarative version 1 experiments are supported.

The CPU engine loads a local compiled library. Build it from reviewed source. An imported experiment cannot specify a path or upload code. Review [deployment](docs/deployment.md) before self-hosting.
