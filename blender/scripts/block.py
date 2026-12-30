if S.name=='YK Trial':
    for o in S.objects:o.name='Trial '+o.name
S=start('Yokoso')
layer('Structure')
box('Foundation',(0,0,-.18),(14.08,11.08,.32),iron,.03)
box('Window tile study',(0,4,-.01),(14,3,.02),iron)
box('Main tile study',(0,-1.5,-.01),(14,8,.02),stone)
for x in range(-7,8):box('Mullion',(x,5.46,1.55),(.065,.09,3.1),iron)
for h in [.09,1.15,2.5,3.07]:box('Rail',(0,5.46,h),(14,.09,.065),iron)
for x in [-6.94,6.94]:
    box('Sill',(x,0,.16),(.12,11,.32),wood)
    for y in [2.42,5.4]:box('Column',(x,y,1.56),(.15,.19,3.12),iron)
    box('Beam',(x,3.93,3.05),(.15,3.14,.18),iron)
box('Feature',(-6.93,-1,1.18),(.14,6.6,2.36),wood)
box('Threshold',(-2.27,-5.36,.012),(1.68,.25,.024),brass)
layer('Roof and enclosure')
box('Ceiling',(0,0,3.35),(14,11,.1),iron)
for y in range(-5,6,2):box('Joist',(0,y,3.17),(14,.15,.26),iron)
box('Right wall',(7,-1.5,1.6),(.1,8,3.2),stone)
C0=current[0]
C0.hide_viewport=True
C0.hide_render=True
layer('Planning')
box('Aisle',(-2.27,0,.01),(1.3,10,.02),brass)
for i in range(1,10):
    layer('Study '+str(i))
    x,y=center(i)
    if 4<=i<=6:rod('table_T0'+str(i),(x,y,.694),(x,y,.75),.6,wood,None,None,36)
    else:box('table_T0'+str(i),(x,y,.725),(width(i),.9,.05),stone)
    for u,v,a in places(i):box('Seat study',(u,v,.23),(.58,.54,.46),teal if i<4 else wine if i<7 else cream,0,None,a)
box('Bench study',(-4.4,-4.28,.4),(1.9,.6,.8),teal,0,None)
# Assign the bench study to T07
o=S.objects['Bench study']
current[0].objects.unlink(o)
S.collection.children['Study 7'].objects.link(o)
audit()
save('checkpoints/04-blockout')
