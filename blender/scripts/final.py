assert S.name=='Yokoso'
audit()
assert len([o for o in S.objects if o.name.startswith('chair_')])==32
save('checkpoints/09-optimized-restaurant')
export('restaurant-v2')
