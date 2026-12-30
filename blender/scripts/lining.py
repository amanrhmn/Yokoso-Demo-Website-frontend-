from detail import *
layer('Architectural lining')
paper=mat('Washi','ffce88',.64,0,1.8)
sumi=mat('Sumi','ffffff',.88)
# Continuous ink wash ridgelines on mulberry paper.
y,x=np.mgrid[:384,:1536].astype('f')
x/=1536
y/=384
wash=np.array([236,203,150])+np.zeros((*x.shape,1))
wash[((x-.67)*4)**2+(y-.69)**2<.129**2]=[182,66,31]
for j in range(5):
    ridge=.58-j*.108+.12*np.cos(14*x+j*2)+.05*np.cos(32*x+3*j)
    for k in [6,15,39,88,200,510]:
        ridge+=noise(x,x*0,k,1)*.20/k**.69
    depth=np.maximum(0,ridge-y)
    alpha=np.where(depth>0,(.52+j*.11)*np.exp(-depth*2.9),0)
    wash+=(np.array([26,51,50])-wash)*alpha[:,:,None]
wash+=(noise(x,y,768,230)*3+noise(x,y,32,8)*2)[:,:,None]
wash*= (.75+.25*np.sin(pi*y)+.18*np.cos(8*pi*x)*y**4)[:,:,None]
paint(sumi,'Base Color',wash/255)
def panel(name,p,w,h,m,a=0):
    v=[(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)]
    obj=shape(name,name,p,m,(v,[(0,1,2,3)]),None,a)
    uv=obj.data.uv_layers.active or obj.data.uv_layers.new()
    for loop in obj.data.loops:uv.data[loop.index].uv=[(0,0),(1,0),(1,1),(0,1)][loop.vertex_index]
    return obj
panel('Mountains',(6.83,0,1.85),8.8,1.91,sumi,-pi/2)
panel('Dawn',(2.65,-5.38,1.85),7.6,1.91,sumi,pi)
for side in [-1,1]:
    for h in [.79,2.89,3.17]:
        box('Rail',(6.84*side,0,h),(.14,11,.11),ink)
        box('Light',(6.76*side,0,h-.057),(.025,11,.017),paper)
    for i in range(88):
        yy=(i-43.5)*.124
        box('Slat',(6.89*side,yy,1.58),(.1,.064,3.16),wood)
    for yy in [-4.55,-2.22,0,2.22,4.55]:
        box('Mullion',(side*6.78,yy,1.85),(.09,.045,2.04),ink)
        if abs(yy)>4:
            rod('Shade',(6.62*side,yy,1.46),(6.62*side,yy,2.15),.103,paper,None,None,24)
            for h in [1.46,2.15]:rod('Cap',(6.62*side,yy,h-.021),(6.62*side,yy,h+.021),.113,brass,None,None,24)
for h in [.79,2.89,3.17]:
    box('Rail',(0,-5.4,h),(14,.095,.11),ink)
    box('Light',(0,-5.34,h-.057),(14,.025,.017),paper)
for i in range(111):
    box('Slat',((i-55)*.125,-5.46,1.58),(.067,.09,3.16),wood)
for i in range(5):box('Divider',(-1.15+i*1.9,-5.33,1.85),(.046,.09,2.04),ink)
for u in [-2.79,-1.75]:
    box('Door',(u,-5.29,1.26),(1.04,.12,2.52),ink)
    box('Screen',(u,-5.22,1.41),(.92,.016,1.94),paper)
    for j in range(5):box('Upright',(u+.18*(j-2),-5.2,1.41),(.024,.03,2),ink)
    for j in range(9):box('Crosspiece',(u,-5.2,1.41+.21*(j-4)),(.96,.03,.025),ink)
    box('Pull',((u+4*(-2.27))/5,-5.155,1.15),(.033,.05,.44),brass)
for i in range(67):box('Batten',((i-33)*.205,0,3.204),(.072,11,.074),wood)
for o in current[0].objects:
    o.name='Interior_'+o.name
    if o.active_material==wood:uvmesh(o.data,.6)
