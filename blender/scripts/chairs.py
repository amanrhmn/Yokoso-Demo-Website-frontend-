def chair(i,j,p):
    x,y,a=p
    g=put('chair_T0%d_%02d'%(i,j+1),None,(x,y,0),None,a)
    kind=0 if i<=3 or i==7 else 1 if i<=6 else 2
    fabric=[teal,wine,cream][kind]
    r=[.257,.3,.273][kind]
    for u in [-1,1]:
        for v in [-1,1]:
            k=.19 if kind!=1 else .205
            rod('Splayed foot',(u*(k+.033),v*.213,.009),(u*k,v*.163,.377),.012 if not kind else .016,iron,g,.018 if not kind else .029)
            rod('Shoe',(u*(k+.033),v*.213,0),(u*(k+.033),v*.213,.027),.0165,brass,g)
    rod('Underseat',(0,0,.32),(0,0,.364),r*.89,iron,g,None,24)
    pad=[]
    for scale,z in [(.76,.334),(.96,.354),(1,.386),(.99,.423),(.92,.45),(.68,.461),(.23,.465)]:
        ring=[]
        for k in range(24):
            t=k*pi/12
            u,v=cos(t),sin(t)
            ring.append((r*.94*scale*u*(1+.25*v*v),-.037+r*.91*scale*v*(1+.25*u*u),z))
        pad.append(ring)
    shape('Inset cushion','Pad'+str(kind),(0,0,0),fabric,loft(pad),g,0,0,True)
    # Sweep a rolled section along the back, lowering towards each arm
    shell=[]
    for k in range(25):
        f=k/12-1
        t=f*[1.24,1.99,1.77][kind]
        hi=[.874,.855,.826][kind]-[.082,.214,.175][kind]*abs(f)**1.75
        lo=.565 if not kind else .342
        w=[.041,.059,.045][kind]
        if k in [0,24]:w*=.67
        rim=[]
        for d,h in [(-.65,0),(.65,0),(1,.09),(1,.88),(.86,.963),(.48,.997),(0,1),(-.52,.991),(-.88,.95),(-1,.84),(-1,.16)]:
            radius=r+w*d+.032*h
            rim.append((radius*sin(t),radius*cos(t)*.955,lo+(hi-lo)*h))
        shell.append(rim)
    shape('Rolled back','Shell'+str(kind),(0,0,0),fabric,loft(shell),g,0,0,True)
    if kind==0:
        for u in [-1,1]:
            rod('Back stay',(u*.19,.16,.335),(u*.218,.175,.654),.012,iron,g)
            rod('Seat rail',(u*.19,-.17,.337),(u*.19,.17,.337),.014,iron,g)
    return g
def rectangle(i):
    x,y=center(i)
    w=width(i)
    box('table_T0'+str(i),(x,y,.725),(w,.9,.05),stone,.013)
    box('Shadow line',(x,y,.695),(w-.044,.86,.012),brass,.004)
    for s in [-1,1]:
        u=x+s*(w/2-.088)
        box('Stretcher',(x,y+s*.322,.661),(w-.13,.042,.052),iron,.004)
        for t in [-1,1]:box('Post',(u,y+t*.322,.344),(.047,.047,.688),iron,.004)
        box('Crossbar',(u,y,.044),(.046,.671,.037),iron,.004)
def zone(name,ids):
    clear_proxies(ids)
    layer(name)
    for i in ids:
        if 4<=i<=6:
            x,y=center(i)
            roundtop(i,x,y)
        else:rectangle(i)
        for j,p in enumerate(places(i)):chair(i,j,p)
    audit()
