# Material library

All materials are embedded in ../models/restaurant.blend under the YK prefix. Append the Material data blocks from that source. Graphite and brass use metallic response. The lamps use emission and separate local lights. Glass has low alpha in the GLB and is hidden from Cycles stills to avoid noise. Matte upholstery uses three dyed fabric maps, the tops use walnut and travertine and the square floors use smoke tile and limestone.

The seven packed images are also stored under ../textures. Generate their deterministic pixel data with node blender/scripts/textures.mjs. The mapping in texture.py uses local metric box projection and shared UVs. There are no remote or procedurally evaluated runtime shaders.
