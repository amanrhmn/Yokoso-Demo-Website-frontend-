# Yōkoso | Local Blender upgrade

Recovery starts in blender/baseline. Leave the original public pair and original Blender Scene intact. Checkpoint names below are relative to blender/checkpoints. No deployment.

## 01 · Audit passed
Clean bcd0c28d347a724f31d937e0adbd640ebfdc3d38. Node 24.16, npm 11.13, Chrome, Blender 5.3.1 MCP 2.12. Untitled dirty metric Scene, Object mode, Cube and Light. Saved copy original.blend. v1 GLB 1767928 bytes SHA256 0F331A6715FE1EDC68B812295871D66973D3DA0F56F7698FDA217476C5D725C6 and poster 114752 bytes 9D3A56F770B836083C8B532C46133574D61B378757E39F71A3F352DFA9992470. Restore only these files from blender/baseline to public/models and public/images. Baseline screenshots and logs there via scripts/capture.mjs. Check 4/4, webpack build and Chrome 7/7 passed. One initial 404 in desktop console. Mobile sheet overlaps camera tools. No CI regeneration. Next freeze layout.

## 02 · Layout passed, reference match partial
Generated layout.json, layout.svg and references/plan.png via scripts/layout.mjs. Nine IDs, 34 places, T07 bench counts twice. See references/index.md for five concepts, logo and missing original photos. Original scene and v1 remain recovery points. Next isolated proof.

## 03 · Proof passed
03-test-table through 03-final.blend. Corrected bevel profile and reopened final in background Blender. exports/t04-test.glb, validation/t04-test.json and renders/t04-test-overview.png. Chrome GLTFLoader + resolveMesh hit table_T04 at X −4.4 Z 0, surface 0.75, missed outside, excluded both chairs, verified asymmetric witness at −3.55. V1 roots nested, check Blender roots separately. Next blockout.

## 04 · Blockout passed
04-blockout.blend. scripts/core, trial, layout and block Python stages. Nine centers asserted. Four views in renders/04. Negative web Z glazing confirmed. Offset physical threshold to X −2.27 to avoid T08, reserve 1.3 m illustrative lane. Align entry label during integration. Roof hidden. v1 untouched. Next T01–03.

## 05 · Window passed
05-window.blend, scripts/chairs.py and window.py. Linked feet checked. Six chairs with slim stays, 0.465 m cushions, pale 0.75 m tops. Isolated front, side, rear and oblique views in 05-chair. Approximately 0.84 m behind rear chairs. Next lounge.

## 06 · Lounge passed
06-lounge.blend, scripts/lounge.py. Reviewed wraparound backs, tapered feet and four-chair set. 06-draft.glb loaded in Chrome, all nine surface hits including table_T04 at (−4.4, 0.722, 0), 18 direct chair roots including 12 lounge chairs. Next group seating.

## 07 · Seating passed
07-seating.blend, scripts/group.py. T07 teal channel bench plus two chairs, T08–09 six cream seats each. 32 individual roots plus two bench places. Centers verified, nearest chair origins >0.72 m, clear 1.3 m planning strip, top and seated views inspected. See layout.json for all shapes, centers and capacities. Next finishes.

## 08 · Interior passed with concept references
08-interior and 08-finished.blend. Seven locally generated packed JPEG maps. 08-interior.glb tested under warm browser lights, 1237 raw calls. Render showed cropped header and noisy glass. Adjusted camera, excluded glass from still, added soil, extra leaves, bench ribs and flowering stems. See 08-camera, 08-detail, 08-revised and web.png. Next clean export and instancing.

## 09 · Export passed
09-optimized-restaurant.blend, scripts/final.py and source.py, models/restaurant.blend and furniture sets. Reopened the isolated source with no missing files. Browser proof in validation/restaurant-v2.json, renders/restaurant-v2-overview.png. 632020 bytes, 125588 triangles, 1442 raw calls, 18 materials. Nine hits, 32 chair roots, no mapping errors. Uncompressed export under exports. Next stage v2 locally.

## 10 · Candidate viewer passed
NEXT_PUBLIC_FLOOR=v2 staged through data/site.ts. Room.tsx and batch.ts instance static parts using world matrices, exclude non-tops from picking. Browser validator confirmed 107 batched calls, 125588 triangles and 9 hits. Adjusted Plan, mobile sheet, markers and layout icon. Baseline journeys 7/7. New surface/fixture tests initially found residual pan on reset. Cleared damping and rebuilt, both tests passed. See candidate screenshots and focus.png. v1 still default until poster switch. Next poster.

## 11 · Poster and pair passed
Rendered architecture.png with Cycles and captured web-poster.png after validating the browser GLB bytes. Switched src/data/site.ts to v2, 1200 × 850 preview-v2.webp at 128236 bytes. Guarded legacy scripts. All five tour links passed H01. No GLB or WebGLRenderer script found on Home in final desktop or phone traces. See final-* screenshots. V1 hashes unchanged. Next final regression and performance.

## 12 · Local QA complete
Final webpack production build passed. npm run check passed twice, npm run verify:model passed and npm run e2e passed 10/10 in 32.7 s. Port 3113 loopback returned HTTP 200. See testing.md, 3d-asset-specification.md, asset-inventory.md and ../blender/scene-documentation.md for the checks, reproduction, rollback and demo script. Full-size images live in ../blender/renders. Median runtime calls 108 at 74.8 drawn frames/s on the desktop GPU. The 390 px emulation used the same GPU. Physical device QA, actual photographs and measured layout remain open. Original live Scene still contains Cube and Light. Yokoso is active in camera view with overlays off. The untitled session remains unsaved by design. The separate handoff file is models/restaurant.blend. No public deployment. No live bookings.
