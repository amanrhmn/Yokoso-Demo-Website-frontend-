import bpy, bmesh
from math import sin,cos,pi,sqrt,atan2
from mathutils import Vector
root='F:/Yokoso Demo Website/blender/'
S=bpy.context.scene
def start(name):
    assert name not in bpy.data.scenes and not bpy.data.objects.get('table_T04')
    S=bpy.data.scenes.new(name)
    bpy.context.window.scene=S
    S.unit_settings.system='METRIC'
    S.world=bpy.data.worlds.new(name+' sky')
    S.world.color=(.36,.31,.26)
    return S
current=[]
def layer(name):
    C=S.collection.children.get(name)
    if C is None:
        C=bpy.data.collections.new(name)
        S.collection.children.link(C)
    current[:]=[C]
def mat(name,h,r=.5,m=0,light=0):
    a=bpy.data.materials.get('YK '+name)
    if a:return a
    a=bpy.data.materials.new('YK '+name)
    a.use_nodes=True
    rgb=tuple((int(h[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
    a.diffuse_color=rgb
    n=next(n for n in a.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    for k,v in [('Base Color',rgb),('Roughness',r),('Metallic',m),('Emission Color',rgb),('Emission Strength',light)]:
        n.inputs[k].default_value=v
    return a
iron=mat('Graphite','252022',.34,.55)
brass=mat('Antique brass','c18945',.32,.68)
wood=mat('Walnut','a36439',.38)
teal=mat('Lagoon','116361',.89)
wine=mat('Claret','86223a',.91)
cream=mat('Linen','e0c7a1',.84)
stone=mat('Travertine','e5d7bc',.38)
def put(name,data,p,parent=None,a=0):
    o=bpy.data.objects.new(name,data)
    current[0].objects.link(o)
    o.parent=parent
    o.location=p
    o.rotation_euler.z=a
    return o
def shape(name,key,p,material,make,parent=None,a=0,edge=0,smooth=False):
    token='YK '+material.name[3:]+' '+key
    data=bpy.data.meshes.get(token)
    if not data:
        data=bpy.data.meshes.new(token)
        v,f=make
        data.from_pydata(v,[],f)
        bm=bmesh.new()
        bm.from_mesh(data)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.normal_update()
        if edge:bmesh.ops.bevel(bm,geom=list(bm.verts)+list(bm.edges),offset=edge,segments=3,profile=.5,affect='EDGES',clamp_overlap=True)
        for face in bm.faces:face.smooth=smooth or (edge>0 and max(abs(n) for n in face.normal)<.9999)
        bm.to_mesh(data)
        bm.free()
        data.materials.append(material)
        data.update()
    return put(name,data,p,parent,a)
def loft(rings):
    n=len(rings[0])
    v=[p for row in rings for p in row]
    f=[tuple(range(n)),tuple(range(len(v)-n,len(v)))]
    for j in range(0,len(v)-n,n):
        for i in range(n):
            k=j+(i+1)%n
            f.append((j+i,k,k+n,j+i+n))
    return v,f
def box(name,p,d,material,edge=0,parent=None,a=0):
    x,y,z=[q/2 for q in d]
    return shape(name,'Roll'+str(tuple(round(i,4) for i in d))+'_'+str(edge),p,material,loft([[(-x,-y,t),(x,-y,t),(x,y,t),(-x,y,t)] for t in (-z,z)]),parent,a,edge)
def lathe(name,p,profile,material,parent=None,n=32):
    key='L'+str(n)+' '+str([(round(r,5),round(z,5)) for r,z in profile])
    # Concise key even for long profiles
    return shape(name,'R'+str(sum((i+1)*ord(c)*131**(i%7) for i,c in enumerate(key))),p,material,loft([[(r*cos(i*2*pi/n),r*sin(i*2*pi/n),z) for i in range(n)] for r,z in profile]),parent,0,0,True)
def rod(name,p,q,r,material,parent=None,r2=None,n=10):
    v=Vector(q)-Vector(p)
    o=lathe(name,p,[(r,0),(r2 or r,v.length)],material,parent,n)
    o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
    for face in o.data.polygons:
        if len(face.vertices)>4:face.use_smooth=False
    return o
def roundtop(i,x,y):
    o=lathe('table_T0'+str(i),(x,y,.722),[(.572,-.028),(.594,-.022),(.6,-.014),(.6,.018),(.596,.025),(.589,.028)],wood,None,56)
    for face in o.data.polygons:
        if len(face.vertices)>4:face.use_smooth=False
    lathe('Turned pedestal',(x,y,0),[(.32,0),(.32,.024),(.222,.052),(.211,.09),(.195,.62),(.36,.694)],wood)
    rod('Ferrule',(x,y,.03),(x,y,.055),.237,brass,None,None,32)
def save(name):
    bpy.context.view_layer.update()
    print(S.name,len(S.objects),bpy.ops.wm.save_as_mainfile(filepath=root+name+'.blend',copy=True,relative_remap=False))
def export(name):
    bpy.context.view_layer.update()
    print(bpy.ops.export_scene.gltf(filepath=root+'exports/'+name+'.glb',export_format='GLB',use_active_scene=True,use_visible=True,export_yup=True,export_cameras=False,export_lights=False,export_animations=False,export_extras=False))
