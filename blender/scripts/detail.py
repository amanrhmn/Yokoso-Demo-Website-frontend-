from finishes import *
import layout
layout.bpy,layout.S,layout.pi,layout.sin,layout.cos=bpy,S,pi,sin,cos
# Work only on the isolated background copy.
layer("At the table")
for o in list(S.objects):
    if o.name.split('.')[0] in ['Blossom','Sprig','Plate','Votive','Candle','Chopstick']:
        bpy.data.objects.remove(o,do_unlink=True)
gold=mat('Gilt','dcaa55',.24,.72)
ink=mat('Lacquer','291612',.21)
linen=mat('Flax','6a6751',.86)
china=mat('Glaze','f6e9d0',.22)
glass=mat('Crystal','dde7e6',.09,.15)
glass.surface_render_method='BLENDED'
shader(glass).inputs['Alpha'].default_value=.28
tea=mat('Tea','7f3210',.22)
petal=mat('Sakura','fac8b3',.52)
glow=mat('Flame','ff9e32',.36,0,4)
leaf=mat('Palm','426939')
def ring(name,p,r,h,m,g=None,n=28):
    v,f=loft([[( (r+dr)*cos(i*2*pi/n),(r+dr)*sin(i*2*pi/n),z) for i in range(n)] for dr,z in [(-h,0),(0,-h),(h,0),(0,h),(-h,0)]])
    return shape(name,str((r,h,n)),p,m,(v,f[2:]),g,0,0,True)
def blossom(g,p):
    v,f=[],[]
    for j in range(5):
        a=j*2*pi/5
        rows=[]
        for d,w,h in [(0,.002,0),(.012,.01,.002),(.022,.011,.009),(.028,.005,.014)]:
            rows.append([(d*cos(a)-b*sin(a),d*sin(a)+b*cos(a),h+c) for b,c in [(-w,.003),(0,0),(w,.003),(0,-.001)]])
        vs,fs=loft(rows)
        f.extend(tuple(idx+len(v) for idx in face) for face in fs)
        v.extend(vs)
    o=shape('Plum blossom','petals',p,petal,(v,f),g,0,0,True)
    o.rotation_euler=(random.uniform(-1,1),random.uniform(-1,1),random.random()*6)
for i in range(1,10):
    x,y=center(i)
    g=put('Spray',None,(x-.123,y,.904),None,i*1.33)
    for k in range(4):
        a=k*2.4
        tip=Vector((.115*cos(a),.115*sin(a),.16+k*.041))
        branch=rod('Stem',(0,0,0),tip,.0027,ink,g,.001,6)
        for j in range(3):
            p=tip*(1-.18*j)
            q=p+Vector((.032*cos(a+j*2),.032*sin(a+j*2),.024))
            rod('Twig',p,q,.0018,ink,g,.001,5)
            blossom(g,q)
    votive=put('Lantern base',None,(x+.035,y,.75))
    lathe('Amber silk',(0,0,0),[(.049,0),(.054,.017),(.054,.096),(.05,.106)],glow,votive,20)
    for k in range(16):
        a=k*pi/8
        rod('Filigree',(.055*cos(a),.055*sin(a),0),(.055*cos(a),.055*sin(a),.105),.0022,brass,votive,None,5)
    for h in [.007,.102]:ring('Rim',(0,0,h),.054,.004,gold,votive)
    spots=places(i)
    if i==7:spots+=[(x+u,y-.715,pi) for u in [-.41,.41]]
    for u,v,a in spots:
        d=.451 if 4<=i<=6 else .47
        place=put('Service',None,(u+d*sin(a),v-d*cos(a),.75),None,a)
        lathe('Porcelain',(0,0,0),[(.082,0),(.09,.005),(.124,.013),(.147,.026),(.149,.03),(.145,.032),(.129,.028),(.102,.015),(.083,.011)],china,place,40)
        ring('Gold lip',(0,0,.031),.145,.0017,gold,place,40)
        ring('Glaze line',(0,0,.014),.098,.0012,ink,place,36)
        box('Folded linen',(0,0,.026),(.093,.204,.018),linen,.008,place,.13)
        box('Silk band',(0,0,.034),(.097,.024,.009),brass,.003,place,.13)
        box('Hashioki',(-.183,-.057,.008),(.061,.023,.016),china,.005,place)
        for dx in [-.174,-.192]:
            rod('Ebony',(dx,-.119,.021),(dx,.109,.006),.003,ink,place,.005,8)
            rod('Tip',(dx,.081,.008),(dx,.094,.007),.0052,gold,place,None,8)
        # Water glass on the left, inside the tabletop perimeter
        glasspos=(.164,-.106,0)
        lathe('Tumbler',glasspos,[(.033,0),(.039,.008),(.043,.119),(.041,.12),(.037,.014)],glass,place,24)
        ring('Glass edge',(.164,-.106,.119),.042,.0012,china,place,24)
        lathe('Tea',glasspos,[(.036,.012),(.039,.066),(.037,.068)],tea,place,24)
layer("Tailoring")
pressed=set()
for o in list(S.objects):
    if o.name.startswith('Rolled back'):
        m=o.active_material
        trim=mat('Welt '+m.name[3:],{wine:'9b4046',teal:'397771',cream:'c2996d'}[m],.65)
        rows=[]
        for k in range(25):
            x,y,z=o.data.vertices[k*11+5].co
            r=math.hypot(x,y)
            rows.append([(x+.005*cos(t)*x/r,y+.005*cos(t)*y/r,z+.005*sin(t)) for t in [j*pi/3 for j in range(6)]])
        shape('Piping','Welt',(0,0,0),trim,loft(rows),o.parent,0,0,True)
    if o.name.startswith('Inset cushion') and o.data not in pressed:
        pressed.add(o.data)
        for vert in o.data.vertices:
            x,y,z=vert.co
            if z>.457:vert.co.z-=.013*max(0,1-(x*x+y*y)/.04)
        # shared data
        o.data.update()
for o in list(S.objects):
    if o.name.startswith('Kentia'):
        o.scale.z*=random.uniform(.86,1.09)
        for child in o.children:
            if child.name.startswith('Frond'):
                child.scale.x*=random.uniform(.86,1.15)
                child.scale.y*=random.uniform(.55,1.32)
                child.scale.z*=random.uniform(.94,1.09)
                child.rotation_euler.z+=random.uniform(-.22,.22)
for name,hue in [('Palm',[38,78,35]),('Tips',[87,104,40])]:
    m=mat(name,'ffffff')
    x,y=grid(256)
    ribs=np.cos((x+abs(y-.5)*.35)*pi*60)
    paint(m,'Base Color',(np.array(hue)+(ribs*5+noise(x,y,24)*5+25*np.exp(-abs(y-.5)*75))[:,:,None])/255)
    for mesh in bpy.data.meshes:
        if mesh.materials and mesh.materials[0]==m:
            uv=mesh.uv_layers.active or mesh.uv_layers.new()
            for loop in mesh.loops:
                idx=loop.vertex_index
                uv.data[loop.index].uv=(idx//4/9,[0,.5,1,.5][idx%4])
audit()
print('Service done',len(S.objects))
