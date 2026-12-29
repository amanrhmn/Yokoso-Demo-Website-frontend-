# Floor v1
The procedural source is scripts/model.mjs. Run npm run model on Node 24. With the demo on port 3100 run npm run poster to capture a WebP. Chrome is required. The runtime file is public/models/restaurant.glb. Blender was unavailable. No .blend source is supplied.

Coordinates are illustrative metres, Y up, origin at floor centre. The entrance is at positive Z, windows at negative Z. The 14 × 11 shell has an open front, a feature wall and nine tops. Keep table_T01 through table_T09 unique. Chairs use chair_Txx_nn. T07 uses a continuous bench for two places. Repeated chair geometry is instanced at runtime. Decor is merged by material. No bitmap textures are required. Lighting uses runtime lights and a single contact-shadow pass.

For an artist handoff, match the manifest, preserve the axis convention and mesh names, measure actual circulation and seating, bake light, test Meshopt and KTX2 where applicable, provide a versioned .blend and replace the GLB and poster together. Recheck orbit, touch, focus and object mapping after export.
