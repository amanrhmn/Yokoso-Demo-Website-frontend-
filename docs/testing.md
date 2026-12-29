# Release 1 test report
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
