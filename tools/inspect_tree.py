import bpy, sys, time, os
from mathutils import Vector
root=r'E:\deepseek harness\moze\assets\models\jacaranda_tree'
bpy.ops.wm.read_factory_settings(use_empty=True)
t=time.time()
bpy.ops.import_scene.gltf(filepath=os.path.join(root,'model.gltf'))
print('imported',round(time.time()-t,1),'s')
for o in bpy.data.objects:
    print('OBJ',o.name,o.type, 'verts', len(o.data.vertices) if o.type=='MESH' else '', 'polys', len(o.data.polygons) if o.type=='MESH' else '', 'dims', [round(v,2) for v in o.dimensions], 'loc', [round(v,2) for v in o.location], 'rot', [round(v,2) for v in o.rotation_euler], 'scale', [round(v,3) for v in o.scale])
    if o.type=='MESH':
        print('MATS',[m.name for m in o.data.materials])
        for m in o.data.materials:
            print('  mat',m.name,'blend',getattr(m,'blend_method',''), 'alpha', getattr(m,'alpha_threshold',''))
            if m.use_nodes:
                for n in m.node_tree.nodes:
                    if n.type=='BSDF_PRINCIPLED':
                        print('   alpha input linked', n.inputs['Alpha'].is_linked, 'alpha value', n.inputs['Alpha'].default_value)
        # bbox
        bb=[o.matrix_world @ Vector(c) for c in o.bound_box]
        print('BBOX', [round(min(v[i] for v in bb),2) for i in range(3)], [round(max(v[i] for v in bb),2) for i in range(3)])
