from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from lining import *
import core
core.root=base.as_posix()+'/'
bpy.context.preferences.filepaths.save_version=0
if '--unlit' not in sys.argv:
    layer('Floor lighting')
    floor=mat('Baked stone','ffffff',.46)
    tex=floor.node_tree.nodes.new('ShaderNodeTexImage')
    tex.image=bpy.data.images.load(str(maps/'Floor.jpg'))
    tex.image.pack()
    floor.node_tree.links.new(tex.outputs[0],shader(floor).inputs['Base Color'])
    panel('Floor',(0,0,.001),14,11,floor).rotation_euler.x=-pi/2
    for o in S.objects:
        if o.name.startswith('Tile'):o.hide_render=o.hide_viewport=True
    for image in bpy.data.images:
        if image.packed_file:image.filepath=bpy.path.relpath(image.filepath,start=str(base/'models'))
export('restaurant-v3')
current_lining=S.collection.children['Architectural lining']
current_lining.hide_render=current_lining.hide_viewport=True
bpy.ops.wm.save_as_mainfile(filepath=str(base/'models/restaurant-v3.blend'),compress=True)
