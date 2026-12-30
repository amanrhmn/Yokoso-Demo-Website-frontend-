# Blender v2 verification

Local production build on Windows, Node 24.16.0, Next.js 16.5.3 and Chrome 159.0.8154.113. TypeScript, ESLint, four Vitest tests, production build and all ten Playwright tests passed. The full browser run took 32.7 seconds.

H01 and H02 passed all five links and the future Friday form. No GLB or WebGLRenderer script was observed before navigation, and the [desktop](../blender/renders/final-1440.json) and [phone](../blender/renders/final-390.json) captures logged no console errors. P01, P02, R01, C01 and Q01 repeat the baseline journeys below at all six widths. The new tests cover the actual T04 surface, hover, drag exclusion, right-button pan, reset during damping, zoom, focus, unchecked state, closed Friday 13:30, booked T02 and T05, inactive T07, phone poster, 44 px controls, sheet clearance and keyboard transfer. An initial reset drift of about 43 px was fixed by consuming residual movement before camera commands. The retest required less than 2 px difference.

Run npm run check, npm run verify:model, npm run build and npm run e2e against the running production server. Set BASE_URL to the loopback URL if using a port other than 3100. For a fresh performance sample use node blender/scripts/perf.mjs with BASE_URL set. [Measurements](../blender/validation/perf.json) cover about 4.1 seconds of simulated orbit per viewport in fresh headless Chrome pages on AMD Radeon Graphics via ANGLE D3D11.

| Viewport | Navigation to markers | GLB request | Frames with WebGL draws per second | Median calls |
|---|---:|---:|---:|---:|
| 1440 × 900 | 1355 ms | 12.6 ms | 74.8 | 108 |
| 390 × 844 emulated | 1024 ms | 14.2 ms | 74.8 | 108 |

These are animation callbacks containing draw submissions on the desktop GPU. Display delivery, sustained thermal load and physical phone performance remain unmeasured. Loopback timings exclude real network latency. No other browser engine or full assistive technology audit was tested.

| Chrome geometry proof | v1 | v2 |
|---|---:|---:|
| GLB bytes | 1,767,928 | 632,020 |
| Triangles | 78,240 | 125,588 |
| Materials | 16 | 18 |
| Raw calls | 262 | 1,442 |
| Calls with updated batcher, model only | 29 | 107 |
| Embedded maps | 0 | 4 × 256² and 3 × 128² |

The [GLB validator](../blender/scripts/proof.js) passed on all nine real surfaces and chair exclusions, before and after batching for the tabletop hits. The isolated v2 load took 98.9 ms in the final run. [Visual comparison](../blender/renders/final-1440-preview.png) · [Mobile selection](../blender/renders/final-390-selected.png).

## Historical v1 baseline
Windows, Node 24.16, Next 16.5.3, headless Chrome 159.0.8154.113. Production build succeeded. npm run check passed strict TypeScript, ESLint and 4 Vitest tests including React Testing Library and Three raycasting.

Seven Playwright tests passed against the optimized local build in 25.5 seconds.
- H01 checked the hero, image, 360° badge, lower tour and navigation targets plus a home request-name check for GLB and scene imports.
- H02 and P01 used Friday 16 January 2099 at 19:00 for four. Selected T04, exercised focus, zoom, rotation and reset, switched views, and verified clearing and explanation for six guests.
- P02 blocked WebGL and completed through List. A separate failed GLB request recovered through Retry and allowed selection in 2D.
- R01 covered contact validation, editing, repeat submission, notice, reference, session locks, another demo and reset. Sample name and phone were checked against captured requests, URL, console and storage.
- C01 covered combined menu filters, empty recovery, modal focus return, keyboard gallery and contact hrefs. External destinations were not contacted.
- Q01 checked document width across seven routes at 360, 390, 768, 1024, 1440 and 1920 CSS pixels. A 360px booking and a separate 390px touch-emulated 3D exploration reached confirmation.
- Q02 scripts/performance.mjs measured about 75.3 requestAnimationFrame callbacks per second during three seconds of simulated orbit at 1440 × 900 on AMD Radeon Graphics via ANGLE D3D11. Reset returned the tracked marker within 0.01 CSS px. This measures browser frame cadence, not GPU frame delivery. Physical mid-range mobile measurements remain open.

See previews/ for screenshots. Chrome was the available browser. Real-device touch, other browser engines, a full assistive technology audit and sustained-load testing remain outstanding. Intentional failure tests may emit WebGL or failed fetch errors in the development console. Three emits a Clock deprecation warning via its renderer dependencies.
