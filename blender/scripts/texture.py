layer('Banquette')
for i in range(19):
    box('Tambour',(-5.3+i*.1,-4.726,.62),(.076,.044,1.06),mat('Smoked oak','59311e'),.008)
layer('Structure')
for x in [-3.115,-1.425]:
    box('Portal base',(x,-5.31,.239),(.133,.25,.478),iron,.009)
    box('Entry lamp',(x,-5.31,.515),(.12,.23,.075),mat('Rice paper','ffba61'),.008)
for name,scale in [('Walnut',.88),('Smoke tile',.99),('Limestone',.99),('Travertine',.7),('Claret',3.5),('Lagoon',3.5),('Linen',3.5)]:
    m=bpy.data.materials['YK '+name]
    im=bpy.data.images.load(root+'textures/'+name+'.jpg',check_existing=True)
    im.pack()
    tree=m.node_tree
    node=tree.nodes.new('ShaderNodeTexImage')
    node.image=im
    node.location=(-510,280)
    bs=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
    tree.links.new(node.outputs[0],bs.inputs['Base Color'])
    for o in S.objects:
        if o.type!='MESH' or o.active_material!=m or o.data.uv_layers:continue
        mesh=o.data
        uv=mesh.uv_layers.new()
        for f in mesh.polygons:
            x,y,z=[abs(k) for k in f.normal]
            for i in f.loop_indices:
                a,b,c=mesh.vertices[mesh.loops[i].vertex_index].co
                u,v=(a,b) if z>=max(x,y) else (b,c) if x>y else (a,c)
                uv.data[i].uv=(scale*u+.5,scale*v+.5)
audit()
save('checkpoints/08-interior')
export('08-interior')
