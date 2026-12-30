layer('Courtyard')
leaf=mat('Palm','426939')
lime=mat('Tips','82934a')
for j,(x,y) in enumerate([(-6.25,4.69),(6.25,4.69),(-2.24,4.85),(2.25,4.85),(-6.06,1.55),(-6.02,-1.69),(6.22,1.76),(6.21,-1.62),(2.2,-1.65),(6.36,-4.84),(-6.24,-4.82)]):
    g=put('Kentia',None,(x,y,0),None,j*1.13)
    if j>=4:g.scale=(.85,.85,.74 if j!=8 else .57)
    lathe('Cachepot',(0,0,0),[(.228,0),(.245,.032),(.316,.602),(.317,.647),(.293,.66),(.282,.55)],iron,g,24)
    rod('Pot rim',(0,0,.594),(0,0,.618),.32,brass,g,None,24)
    for k in range(17):
        a=k*2.4
        r=.26+.022*k
        h=1.36-.059*k
        rows=[]
        for l in range(10):
            t=l/9
            u=.066+r*t**1.23
            z=.55+h*t+.315*sin(pi*t)
            w=.004+.072*sin(pi*t)**.75
            rows.append([(u,-w,z-.026),(u+.009,0,z),(u,w,z-.026),(u-.003,0,z-.014)])
        shape('Frond','Palm'+str(k),(0,0,0),lime if k%3==0 else leaf,loft(rows),g,a,0,True)
layer('Lighting')
for x,y,z,power,size,col in [(-5,-1,7,780,5,(1,.69,.43)),(3,-4,8,990,6,(1,.86,.68)),(1,6,5,1000,7,(.85,.91,1))]:
    data=bpy.data.lights.new('Softbox','AREA')
    data.energy=power
    data.size=size
    data.color=col
    l=put('Softbox',data,(x,y,z))
    l.rotation_euler=Vector((-x*.45,-y*.6,-z)).to_track_quat('-Z','Y').to_euler()
for x in [-4.4,0,4.4]:
    data=bpy.data.lights.new('Warm spill','POINT')
    data.energy=46
    data.color=(1,.47,.16)
    data.shadow_soft_size=.45
    put('Warm spill',data,(x,4.44,2.05))
cam=bpy.data.cameras.new('Axonometric')
cam.type='ORTHO'
cam.ortho_scale=18.4
S.camera=put('Axonometric',cam,(8,-19,17))
S.camera.rotation_euler=Vector((-8,19,-16.3)).to_track_quat('-Z','Y').to_euler()
S.render.resolution_x=1440
S.render.resolution_y=1020
S.render.resolution_percentage=100
S.render.engine='CYCLES'
S.cycles.samples=8
S.cycles.use_denoising=True
S.render.film_transparent=True
print(len(S.objects))
