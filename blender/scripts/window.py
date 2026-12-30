S.collection.children['Planning'].hide_viewport=True
S.collection.children['Planning'].hide_render=True
zone('Window',[1,2,3])
assert S.objects['chair_T01_01'].children[0].data==S.objects['chair_T03_02'].children[0].data
save('checkpoints/05-window')
