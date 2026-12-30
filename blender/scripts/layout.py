def center(i):return ((i-1)%3-1)*4.4,(1-(i-1)//3)*3.55
def places(i):
    x,y=center(i)
    result=[]
    if 4<=i<=6:
        for j in range(4):
            a=pi/4+j*pi/2
            result.append((x-.84*sin(a),y+.84*cos(a),a))
    else:
        dx=[0] if i<4 else [-.41,.41] if i==7 else [-.73,0,.73]
        for s in ([1] if i==7 else [1,-1]):
            for u in dx:result.append((x+u,y+s*.715,0 if s==1 else pi))
    return result
def width(i):return 1.06 if i<4 else 1.76 if i==7 else 2.38
def audit():
    bpy.context.view_layer.update()
    for i in range(1,10):
        o=S.objects['table_T0'+str(i)]
        x,y=center(i)
        assert abs(o.location.x-x)+abs(o.location.y-y)<.001
    assert len([o for o in S.objects if o.name.startswith('table_')])==9
    print('chairs',len([o for o in S.objects if o.name.startswith('chair_')]))
def clear_proxies(ids):
    for i in ids:
        c=S.collection.children['Study '+str(i)]
        for o in list(c.objects):bpy.data.objects.remove(o,do_unlink=True)
        bpy.data.collections.remove(c)
