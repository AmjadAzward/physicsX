# Troubleshooting

| Symptom | Check |
| --- | --- |
| Empty library | Check the active origin and Settings address. Browser and connected libraries are separate. Deleting browser storage also loses the private client token. |
| Engine unavailable | Start Uvicorn, confirm the address and exact CORS origin, then save Settings. For Mojo run make mojo-test and restart Uvicorn. |
| Socket fails | Verify the URL prefix, upgrade headers, credentials, origin and idle timeout. Reopen after 15 minutes without messages. |
| Physics pauses | Reset, lower forces, increase softening or add substeps. Reduce the speed multiplier if the machine cannot keep up. |
| Poor rendering | Set Low quality and decrease trails, count, resolution or solver iterations. Use 2D without WebGL. |
| Blurry fractal | Raise resolution, wait for the last tile, and avoid zooming beyond representable Float64 detail. |
| Benchmark displays zero | Increase count or steps to exceed browser timer precision. Keep the workload inside its budget. |
| macOS Mojo warning about Crashpad | The crash reporter may be unavailable. Check the compiler exit status and run the numerical verification suite. |
| Missing browser binary | Run cd frontend followed by npx playwright install chromium. Linux CI installs system dependencies too. |
