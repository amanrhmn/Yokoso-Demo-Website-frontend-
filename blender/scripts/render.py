"""Offline stills from saved project. Does not save any scene edits."""
import bpy
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parents[1]
s=bpy.context.scene
assert bpy.app.background and s.name=='Yokoso'
cam=s.camera
def shoot(name):
    s.render.filepath=str(root/'renders'/(name+'.png'))
    bpy.ops.render.render(write_still=True)
cam.location=(7,-20,17)
cam.rotation_euler=Vector((-7,20,-15.84)).to_track_quat('-Z','Y').to_euler()
cam.data.ortho_scale=18.65
s.cycles.samples=28
s.render.resolution_x=1680
s.render.resolution_y=1190
shoot('architecture')
s.render.resolution_x=720
s.render.resolution_y=720
s.cycles.samples=12
for i in [1,4,8]:
    g=s.objects['chair_T0%d_01'%i]
    for o in s.objects:
        if o.type=='MESH':o.hide_render=o.parent!=g and not o.name.startswith('Tile')
    p=g.location+Vector((0,0,.438))
    cam.location=p+g.rotation_euler.to_matrix()@Vector((1.2,-2,.84))
    cam.rotation_euler=(p-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale=1.23
    shoot('chair-T0%d'%i)
