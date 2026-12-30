zone('Group dining',[7,8,9])
layer('Banquette')
box('Bench plinth',(-4.4,-4.33,.17),(1.93,.62,.34),wood,.025)
box('Inset toe',(-4.4,-4.02,.065),(1.9,.032,.085),iron,.008)
box('Bench carcass',(-4.4,-4.65,.59),(1.94,.12,1.18),wood,.035)
for j in range(2):box('Bench cushion',(-4.88+j*.96,-4.277,.398),(.955,.61,.144),teal,.064)
for j in range(12):
    o=box('Channel',(-5.28+.16*j,-4.55,.81),(.159,.165,.758),teal,.062)
    o.rotation_euler.x=.085
box('Crown',(-4.4,-4.65,1.183),(1.94,.125,.022),brass,.008)
for x in [-5.32,-3.48]:box('End cap',(x,-4.32,.344),(.092,.646,.68),wood,.035)
audit()
chairs_in_room=[o for o in S.objects if o.name.startswith('chair_')]
assert len(chairs_in_room)==32
for o in chairs_in_room:
    x,y,z=o.location
    assert abs(x+2.27)>.65+.37 and abs(x)<6.45 and abs(y)<5
    for b in chairs_in_room:
        if o!=b:assert (o.location-b.location).length>.72
print('32 seats clear')
save('checkpoints/07-seating')
