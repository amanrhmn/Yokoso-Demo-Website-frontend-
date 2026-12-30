S.camera.data.ortho_scale=19.15
S.camera.rotation_euler=Vector((-8,19,-15.67)).to_track_quat('-Z','Y').to_euler()
layer('Ceramics')
sage=mat('Celadon','597568',.28)
petal=mat('Quince','cd5739',.62)
oak=mat('Smoked oak','59311e')
for i in range(1,10):
    x,y=center(i)
    x-=.123
    lathe('Bud vase',(x,y,.75),[(.042,0),(.063,.026),(.064,.079),(.027,.124),(.028,.161)],sage,None,14)
    for j in range(3):
        a=j*2.4+i
        u,v=x+.082*cos(a),y+.082*sin(a)
        h=1.056+j*.043
        rod('Sprig',(x,y,.897),(u,v,h),.003,oak,None,None,5)
        for k in range(3):
            lathe('Blossom',(u+.011*cos(2.1*k),v+.011*sin(2.1*k),h-.016*k),[(.007,-.014),(.021,0),(.016,.015)],petal,None,6)
layer('Courtyard')
for o in list(S.objects):
    if o.name.startswith('Kentia'):
        lathe('Soil',(0,0,.623),[(.291,0),(.289,.008)],oak,o,24)
        for k in range(7):
            f=put('Frond tier',bpy.data.meshes.get('YK Palm Palm'+str(10+k)) or bpy.data.meshes.get('YK Tips Palm'+str(10+k)),(0,0,.12),o,k*2.4+.6)
            f.scale=(1.09,1.09,.8)
for o in S.objects:
    if o.name.startswith('Pane'):o.hide_render=True
S.world.color=(.23,.204,.185)
S.cycles.samples=20
audit()
save('checkpoints/08-finished')
