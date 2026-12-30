# Yōkoso · Private frontend demo
A Next.js App Router demonstration for Ultra Bulb IT. All availability is simulated. No customer data is sent to a restaurant.

The default floor uses the local [Blender source and handoff guide](blender/scene-documentation.md). See [model checks](docs/3d-asset-specification.md) and [phase history](docs/blender-progress.md). Set NEXT_PUBLIC_FLOOR=v1 before building to restore the original pair.

![Yōkoso desktop homepage](docs/previews/home1440.png)

[Mobile preview](docs/previews/home390.png) · [3D dining floor](docs/previews/floor.png) · [Test report](docs/testing.md)

## Explore the updated room

Open the homepage floor preview. Use the tag icon to hide table labels or select a table and choose **View from** for a seated perspective. Drag to look around. **Walk inside** starts at the entrance. Move with WASD or hold the on-screen arrows. **Overview** returns to the plan with the table still selected. Escape closes the expanded view.

The v3 viewer uses baked floor lighting, room reflections and a cutaway that closes for seated and walking views. The camera positions and walking boundaries approximate the illustrated layout. The homepage poster is a static capture in `public/images/preview-v4.webp`. The dusk backdrop and menu pictures are illustrative. Set `NEXT_PUBLIC_FLOOR=v2` before building to restore the previous model and poster.

## Run locally
Use Node 24 and npm. From the repository root run `npm ci`, then `npm run dev` and open http://localhost:3000. No environment variables or credentials are required.

In Windows PowerShell, use `npm.cmd ci` and `npm.cmd run dev -- --webpack` if script execution is disabled.

## Verify and present
Run `npm run check` for TypeScript, ESLint and Vitest. Run `npm run build` and `npm start -- -p 3100` to serve the optimized build at http://localhost:3100. With Chrome installed, run `npm run e2e` in another terminal. Set BASE_URL to test a different local port.

Open the homepage poster, orbit, inspect T04, and choose a future Friday at 7 PM for four. Switch to 2D or List and continue. Use fictitious details. Review and confirm. Start another demo to show that T04 stays locked. To clear all session locks, use Reset demo on confirmation or close the tab.

## Routes
- /, /menu, /gallery, /about and /contact
- /floor-plan, /floor-plan?mode=explore and /floor-plan?mode=book with optional date, time and guests
- /reservations, /reservations/details, /reservations/review and /reservations/confirmation

## Repository
- src/app — public pages, reservation routes, theme, metadata and failure states
- src/components and src/features — reusable interface and page interactions
- src/data, src/domain, src/services and src/stores — fixtures, rules, provider and ephemeral state
- src/scene and scripts — runtime viewer, geometry generation and poster capture
- public/images and public/models — local imagery and GLB
- tests, e2e and .github/workflows — checks and browser journeys
- docs — architecture, asset provenance, test evidence and remaining approvals

## Private hosting
Use a protected Vercel preview with the Next.js preset and project root. Enable access protection before sharing. Robots directives alone do not restrict access. No project or deployment credentials are included.
