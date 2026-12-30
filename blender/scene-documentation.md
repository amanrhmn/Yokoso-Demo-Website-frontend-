# Yōkoso | Editable dining room

## Current model (v3)

Open [restaurant-v3.blend](models/restaurant-v3.blend) in Blender 5.3.1. Toggle the Architectural lining collection to inspect the interior walls and ceiling. Keep the Interior_ prefix so the browser can hide those pieces in the overview. The floor lighting matches the existing furniture positions. Moving furniture requires a new bake. The 34 places include two bench seats at T07.

The mobile export uses the same geometry with smaller textures. The viewer chooses it at initial widths up to 760 CSS pixels. Both exports keep all nine selectable tops. Use NEXT_PUBLIC_FLOOR=v2 at build time for the preceding model and poster.

### Regenerating from the v2 source

Run these steps from the project root in a working copy. They replace generated v3 files, including the editable v3 project. Save any manual changes separately first.

1. Run `blender -b blender/models/restaurant.blend --python-exit-code 1 -P blender/scripts/upgrade.py -- --unlit`.
2. Run `blender -b blender/models/restaurant-v3.blend --python-exit-code 1 -P blender/scripts/bake.py` for the floor and reflection map.
3. Repeat step 1 without `-- --unlit` to pack the floor, export and save the cutaway.
4. Run `node blender/scripts/mobile.mjs` and `npm run verify:model`. Copy both restaurant-v3 GLBs from blender/exports into public/models after verification.
5. Build and serve locally on port 3113. Run `node blender/scripts/audit.mjs release --poster` and `node blender/scripts/perf.mjs`. Review the poster, both screen sizes and the performance report before publishing.

## Previous model (v2)

Open [restaurant.blend](models/restaurant.blend) in Blender 5.3.1. The source contains the Yokoso scene and packed maps. The original untitled work is separate in baseline/original.blend. Intermediate numbered files are private session snapshots and include earlier scenes. Use the isolated source for handoff.

## Layout and materials

The room is an illustrative cutaway. Read [the visual notes](references/index.md), [layout](layout.svg) and [material library](materials/README.md). Dark tile meets stone along the window aisle. The two posts mark the entrance between T07 and T08. Keep Roof and enclosure and Planning hidden in viewport and render for web export. Lighting has an orthographic camera, area lights and warm spill. Browser illumination comes from Room.tsx.

Each chair is an empty with linked shell, seat and foot meshes. Edit shared mesh data to propagate a change or make it single user for a variant. The small files in furniture contain chair roots with their linked parts and the corresponding top. Append the entire assembly including children. Pedestals, group frames, the continuous bench and table service are in the main file. Keep copied tops out of the active scene until uniquely mapped.

## Reproduction and replacement

1. Use Node 24 and the installed dependencies from the repository root. Run `node blender/scripts/layout.mjs` to check the snapshot. After an approved manifest change use `--write`, adjust layout.py and check center mapping before deployment. No booking state belongs in the asset.
2. The editable file is the starting point for routine changes. To reproduce stages from scratch use an empty output tree with checkpoints, exports and a copy of textures. In a fresh session run `node blender/scripts/stage.mjs 03 "F:/Yokoso Demo Website/blender/replay"` and send the printed script through Blender MCP. Repeat for 04–09 in order, inspecting each stage. Run in the generated scene, never on unrelated user objects. The emitter checks destination filenames. Phase 03 uses the corrected bevel profile. Phase 04 archives trial object names. For source cleanup run source.py only in background Blender on a copy of the 09 checkpoint. It writes the canonical source and furniture files, so archive manual edits first.
3. For a manual change save a versioned copy. Export glTF Binary with Y up, visible objects in active scene only, materials, normals and UVs enabled, no animation, no lights or cameras, no compression. Keep shared meshes linked. The export function in core.py implements these settings. Choose a new stem in exports for each revision. Use `node blender/scripts/verify.mjs STEM` for a full Chrome test before copying to public/models. Use `npm run verify:model` for v2. Vite serves the proof locally only. Inspect validation JSON, renders and compare hashes with the staged artifact. No Meshopt or KTX2 decoder is needed at this size.
4. For the v2 still run background Blender with `-b blender/models/restaurant.blend -P blender/scripts/render.py` from the root. This writes the Cycles overview and chair closeups without saving changes to the model. Start the v2 production app locally on port 3112 or set BASE_URL to a loopback server. Run `npm run poster:v2`. The script checks the served GLB byte for byte, captures the browser comparison without labels and flattens the matching architectural still onto ivory. For another revision update the versioned paths together in the poster script and src/data/site.ts. Keep only the optimized poster and GLB in public.
5. Rebuild, run the checks in [testing](../docs/testing.md) and review the floor and Home on mobile and desktop. To revert both assets set NEXT_PUBLIC_FLOOR=v1 before building or starting dev. Unset it and rebuild to return to v2. Legacy model and poster scripts write only to private development folders.

## Two-minute walkthrough

- 0:00–0:25 · Open the overview image. Orbit, tap T04, focus and reset. Explain that this is an estimated floor plan with simulated availability.
- 0:25–0:55 · Return Home. Pick a future Friday at 7 PM for four. Show the unavailable and smaller seats. Select T04 and switch to 2D and List.
- 0:55–1:30 · Enter fictional details, review, then create the demo reservation. Point out the notice that nothing was sent. Start another demo to show the T04 lock.
- 1:30–2:00 · Choose another eligible table from List, confirm, then reset. Show the menu and directions. No live reservation or external publication is involved.
