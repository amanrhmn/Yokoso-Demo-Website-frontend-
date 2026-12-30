import bpy
from pathlib import Path
s=bpy.context.scene
assert bpy.app.background and Path(bpy.data.filepath).name=='restaurant-v3.blend'
base=Path(__file__).resolve().parents[1]
c=s.camera
s.render.engine="CYCLES"
s.cycles.samples=6
s.cycles.max_bounces=3
s.cycles.use_denoising=True
s.render.resolution_percentage=100
s.render.film_transparent=False
s.render.image_settings.file_format='JPEG'
s.render.image_settings.quality=94
c.constraints.clear()
c.parent=None
c.data.type='ORTHO'
c.location=(0,0,10)
c.rotation_euler=(0,0,0)
c.data.ortho_scale=14
s.render.resolution_x=1792
s.render.resolution_y=1408
tiles=[o for o in s.objects if o.name.startswith('Tile')]
print('tiles',len(tiles))
assert len(tiles)>=150
for o in s.objects:
    if o.type=='MESH':o.visible_camera=o in tiles
s.render.filepath=str(base/'textures/v3/Floor.jpg')
bpy.ops.render.render(write_still=True)
for o in s.objects:o.visible_camera=True
c.data.type='PANO'
c.data.panorama_type='EQUIRECTANGULAR'
c.location=(0,0,1.3)
c.rotation_euler=(1.5708,0,0)
s.render.resolution_x=768
s.render.resolution_y=384
s.render.filepath=str(base.parent/'public/images/room-reflection.jpg')
bpy.ops.render.render(write_still=True)
