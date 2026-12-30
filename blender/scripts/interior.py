clay=mat('Smoke tile','524946',.41)
pearl=mat('Limestone','cebaa1',.52)
oak=mat('Smoked oak','59311e',.4)
light=mat('Rice paper','ffba61',.5,0,3)
honey=mat('Shoji','e09349',.67,0,.7)
white=mat('Porcelain','fff2d8',.29)
leaf=mat('Palm','426939',.62)
lime=mat('Tips','82934a',.66)
glass=mat('Glass','7ea7ab',.18)
glass.surface_render_method='BLENDED'
next(n for n in glass.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Alpha'].default_value=.11
layer('Tiles')
for o in ['Window tile study','Main tile study']:
    bpy.data.objects.remove(S.objects[o],do_unlink=True)
for i in range(14):
    for j in range(11):
        box('Tile',(i-6.5,j-5,-.01),(.995,.995,.02),clay if j>7 else pearl)
layer('Glazing')
for x in range(-7,7):box('Pane',(x+.5,5.47,1.55),(.94,.009,3),glass)
for x in [-6.89,6.89]:
    box('Inlay',(x,0,.333),(.16,11,.025),brass,.004)
    box('Pillar',(x,2.45,1.54),(.25,.29,3.08),oak,.007)
for y in [-5.43,5.43]:box('Skirt',(0,y,-.14),(14.11,.24,.023),brass)
layer('Moon screen')
for j in range(43):
    y=-4.19+.152*j
    box('Slat',(-6.817,y,1.18),(.095,.068,2.36),oak,.006)
for y in [-3.24,-1,.98]:
    box('Glow',(-6.754,y,1.27),(.042,1.76,1.94),honey)
    for d in range(-5,6):
        box('Lattice',(-6.71,y+.17*d,1.27),(.053,.028,1.96),iron)
        box('Lattice',(-6.71,y,1.27+.19*d),(.053,1.76,.028),iron)
    for x,r,m in [(-6.673,.71,oak),(-6.646,.665,brass),(-6.622,.642,wood)]:
        rod('Medallion',(x,y,1.27),(x+.03,y,1.27),r,m,None,None,48)
    for k in range(-3,4):
        h=sqrt(.58**2-(k*.14)**2)
        rod('Inlaid rib',(-6.58,y-h,1.27+k*.14),(-6.58,y+h,1.27+k*.14),.009,brass)
for h in [.25,2.29]:box('Cove',(-6.74,-1,h),(.09,6.59,.035),light)
layer('Lanterns')
box('Track',(0,4.8,3.05),(13.86,.085,.106),iron)
for x in [-6,-4.4,-2.2,0,2.2,4.4,6]:
    box('Brace',(x,5.12,3.055),(.075,.67,.09),iron)
    z=2.19 if abs(x) in [0,4.4] else 2.42
    rod('Drop',(x,4.8,z+.16),(x,4.8,3.04),.012,iron)
    rod('Socket',(x,4.8,z+.18),(x,4.8,z+.263),.059,brass)
    lathe('Lantern',(x,4.8,z),[(.216*cos(t*.15),.203*sin(t*.15)) for t in range(-9,10)],light,None,20)
    for h,r in [(0,.219),(-.194,.078),(.194,.078)]:rod('Hoop',(x,4.8,z+h-.009),(x,4.8,z+h+.009),r,oak,None,None,24)
layer('Ceramics')
for i in range(1,10):
    x,y=center(i)
    lathe('Votive',(x,y,.75),[(.057,0),(.06,.012),(.055,.107),(.052,.119)],brass,None,16)
    rod('Candle',(x,y,.775),(x,y,.856),.061,light,None,None,16)
    points=places(i)
    if i==7:points+=[(x+u,y-.715,pi) for u in [-.41,.41]]
    for u,v,a in points:
        d=.455 if 4<=i<=6 else .47
        u+=d*sin(a)
        v-=d*cos(a)
        lathe('Plate',(u,v,.75),[(.096,0),(.145,.024),(.146,.032),(.131,.032),(.087,.011)],white,None,20)
        for dx in [.174,.194]:
            box('Chopstick',(u+dx*cos(a),v+dx*sin(a),.757),(.009,.233,.012),oak,0,None,a)
print(len(S.objects))
