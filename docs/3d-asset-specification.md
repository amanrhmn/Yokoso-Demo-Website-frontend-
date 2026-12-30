# Floor v2
Source [restaurant.blend](../blender/models/restaurant.blend) in Blender 5.3.1. [Editing and export](../blender/scene-documentation.md) · [Layout](../blender/layout.svg) · [Hit report](../blender/validation/restaurant-v2.json).

Coordinates are illustrative metres, Y up with a floor-centred origin. Convert web (x, height, z) to Blender (x, −z, height). The 14 × 11 cutaway has rear glazing at negative Z and a positive Z entrance at X −2.27. The clearance estimates are illustrative. Use the manifest in src/data/site.ts. Availability stays in src/services/demo.ts.

| Pickable mesh | Web X | Web Z | Shape | Seats |
|---|---:|---:|---|---:|
| table_T01 | −4.4 | −3.55 | Rectangle | 2 |
| table_T02 | 0 | −3.55 | Rectangle | 2 |
| table_T03 | 4.4 | −3.55 | Rectangle | 2 |
| table_T04 | −4.4 | 0 | Round | 4 |
| table_T05 | 0 | 0 | Round | 4 |
| table_T06 | 4.4 | 0 | Round | 4 |
| table_T07 | −4.4 | 3.55 | Rectangle | 4 |
| table_T08 | 0 | 3.55 | Rectangle | 6 |
| table_T09 | 4.4 | 3.55 | Rectangle | 6 |

All nine single-material hits measured 0.75 m high. Rectangular mesh centers are 0.725 m above the floor and round centers 0.722 m. Keep drift below 0.02 m. There are 32 chair_Txx_nn roots plus two places on the bench. Keep visible seat geometry static. The runtime batches matching geometry and material in world space and excludes decorations from picking. Keep each selectable top separate. Runtime lights and a single contact-shadow pass illuminate the web model.

Set NEXT_PUBLIC_FLOOR=v1 before building for the original public/models/restaurant.glb and public/images/preview.webp. The v2 default uses the corresponding -v2 filenames. Historical generation commands now write to private folders.
