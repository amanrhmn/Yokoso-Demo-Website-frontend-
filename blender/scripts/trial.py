S=start('YK Trial')
layer('Proof')
roundtop(4,-4.4,0)
for i,y in enumerate([.88,-.88]):
    g=put('chair_T04_0'+str(i+1),None,(-4.4,y,0),None,i*pi)
    box('Test cushion',(0,0,.405),(.53,.5,.11),wine,.05,g)
    for x in [-.19,.19]:
        for t in [-.17,.17]:rod('Leg',(x*1.15,t*1.15,0),(x,t,.37),.014,iron,g,.025)
box('Window_witness',(-3.2,3.55,.5),(.09,.12,1),brass)
save('checkpoints/03-test-table')
export('t04-test')
