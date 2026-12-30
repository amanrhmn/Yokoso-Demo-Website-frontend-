"""Run only in background Blender on restaurant.blend. Outputs stay under blender/."""
import sys, bpy, math, random
from pathlib import Path
import numpy as np
base=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(base/'scripts'))
from core import *
from layout import audit,center,places
assert bpy.app.background and S.name=='Yokoso' and Path(bpy.data.filepath).name=='restaurant.blend'
random.seed(44)
rng=np.random.default_rng(73)
maps=base/'textures/v3'
maps.mkdir(exist_ok=True)
def shader(m):
    return next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
def paint(m,slot,pixels,normal=False,amount=.3):
    tree=m.node_tree
    bs=shader(m)
    name=m.name[3:]+'-'+slot
    pixels=np.clip(pixels,0,1).astype(np.float32)
    h,w=pixels.shape[:2]
    img=bpy.data.images.new(name,w,h,alpha=False)
    img.colorspace_settings.name='Non-Color'
    img.pixels.foreach_set(np.dstack((pixels,np.ones((h,w),dtype=np.float32))).ravel())
    img.filepath_raw=str(maps/(name+'.jpg'))
    img.file_format='JPEG'
    img.save()
    img=bpy.data.images.load(img.filepath_raw)
    if normal:img.colorspace_settings.name='Non-Color'
    img.pack()
    node=tree.nodes.new('ShaderNodeTexImage')
    node.image=img
    node.location=(-740,-60 if normal else 300)
    if normal:
        bump=tree.nodes.new('ShaderNodeNormalMap')
        bump.location=(-360,-150)
        bump.inputs['Strength'].default_value=amount
        tree.links.new(node.outputs[0],bump.inputs['Color'])
        tree.links.new(bump.outputs[0],bs.inputs['Normal'])
    else:tree.links.new(node.outputs[0],bs.inputs[slot])
def grid(n):
    y,x=np.mgrid[0:n,0:n].astype('f')/n
    return x,y
def noise(x,y,k,l=None):
    l=l or k
    field=rng.normal(size=(l,k)).astype('f')
    a,b=x*k,y*l
    i,j=np.floor(a).astype(int),np.floor(b).astype(int)
    u,v=a-i,b-j
    u=u*u*(3-2*u)
    v=v*v*(3-2*v)
    return sum(field[(j+t)%l,(i+s)%k]*(u if s else 1-u)*(v if t else 1-v) for t in [0,1] for s in [0,1])
def surface(m,basecolor,variation,height,rough,strength):
    bs=shader(m)
    bs.inputs['Roughness'].default_value=rough
    rgb=(np.array(basecolor,dtype='f')+variation[:,:,None])/255
    paint(m,'Base Color',rgb)
    dy,dx=np.gradient(height)
    paint(m,'Normal',np.stack([.5-dx,.5-dy,np.ones_like(dx)],axis=2),True,strength)
x,y=grid(1024)
bend=y+.019*noise(x,y,3,5)+.004*noise(x,y,6,18)
grain=noise(x,bend,7,195)
rings=np.sin(2*pi*(bend*61+.32*noise(x,bend,6,22)))
v=grain*9+rings*5+noise(x,bend,3,33)*11+noise(x,y,460)*2
surface(wood,[135,74,38],v,v*.009,.32,.32)
for m,tint in [(stone,[226,213,193]),(mat('Limestone','ffffff'),[167,145,120]),(mat('Smoke tile','ffffff'),[65,62,59])]:
    cloud=sum(noise(x,y,4*2**i)/(1.65**i) for i in range(7))
    veins=np.exp(-np.abs(cloud)*42)*32
    fleck=noise(x,y,710)
    surface(m,tint,cloud*5-veins+fleck*2,cloud*.24+fleck*.085,.35,.16)
x,y=grid(512)
for m,tint in [(wine,[104,17,39]),(teal,[12,68,64]),(cream,[201,170,130])]:
    weave=np.sin(x*2*pi*120)*np.sin(y*2*pi*108)+rng.normal(0,.7,x.shape)
    v=weave*7+noise(x,y,24)*3+noise(x,y,6)*5
    surface(m,tint,v,weave*.15,.82,.36)
    shader(m).inputs['Sheen Weight'].default_value=.32
# Reproject the linked wood and seat parts in metres.
def uvmesh(mesh,scale=1):
    uv=mesh.uv_layers.active or mesh.uv_layers.new()
    for f in mesh.polygons:
        x,y,z=[abs(k) for k in f.normal]
        for i in f.loop_indices:
            a,b,c=mesh.vertices[mesh.loops[i].vertex_index].co
            u,v=(a,b) if z>=max(x,y) else (b,c) if x>y else (a,c)
            uv.data[i].uv=(scale*u+.5,scale*v+.5)
for mesh in bpy.data.meshes:
    if mesh.materials and mesh.materials[0] in (wood,teal,wine,cream,stone):
        uvmesh(mesh,.72 if mesh.materials[0] in (wood,stone) else 1.32)
print('PBR ready')
