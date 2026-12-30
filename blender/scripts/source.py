"""Run on the checkpoint in background Blender only. Save only the project scene."""
import bpy
from pathlib import Path
root=Path(__file__).resolve().parents[1]
assert bpy.app.background and Path(bpy.data.filepath).name=='09-optimized-restaurant.blend'
s=bpy.context.scene
assert s.name=='Yokoso'
for scene in list(bpy.data.scenes):
    if scene!=s:bpy.data.scenes.remove(scene)
for im in bpy.data.images:
    if im.packed_file:im.filepath='//../textures/'+im.name
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.region_3d.view_perspective='CAMERA'
        space.shading.color_type='MATERIAL'
        space.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(root/'models/restaurant.blend'),relative_remap=False,compress=True)
for i in [1,4,8]:
    items=[o for o in s.objects if o.name=='chair_T0%d_01'%i or o.name=='table_T0%d'%i]
    assert len(items)==2
    bpy.data.libraries.write(str(root/('furniture/set-T0%d.blend'%i)),set(items+list(items[0].children)+list(items[1].children)),compress=True)
