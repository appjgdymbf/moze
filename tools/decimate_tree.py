import bpy, time, os
from mathutils import Vector
root=r'E:\deepseek harness\moze\assets\models\jacaranda_tree'
out=os.path.join(root,'jacaranda_lod.glb')
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(root,'model.gltf'))
o=[x for x in bpy.data.objects if x.type=='MESH'][0]
bpy.context.view_layer.objects.active=o; o.select_set(True)
print('before', len(o.data.vertices), len(o.data.polygons))
t=time.time()
mod=o.modifiers.new('dec','DECIMATE'); mod.decimate_type='COLLAPSE'; mod.ratio=0.035; mod.use_collapse_triangulate=True
bpy.ops.object.modifier_apply(modifier=mod.name)
print('decimated', round(time.time()-t,1),'s ->', len(o.data.vertices), len(o.data.polygons))
# remove color attributes + shape keys/extra uv to shrink
for ca in list(o.data.color_attributes):
    try: o.data.color_attributes.remove(ca)
    except Exception as e: print('attr rm fail',e)
print('uv layers', [u.name for u in o.data.uv_layers])
while len(o.data.uv_layers)>1: o.data.uv_layers.remove(o.data.uv_layers[-1])
# export glb
t=time.time(); bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=True, export_image_format='AUTO')
print('exported', round(time.time()-t,1),'s', round(os.path.getsize(out)/1048576,1),'MB')
