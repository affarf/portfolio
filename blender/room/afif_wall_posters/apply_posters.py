"""AFIF ROOM — Real posters, non-destructive and repeatable.

Keep this script and PNGs in folder afif_wall_posters beside your saved .blend.
Open afif-room.blend, run this in Blender Scripting > Text Editor.
Only adds/replaces AFIF POSTER | texture planes, never moves furniture.
"""
import bpy
from pathlib import Path

POSTERS = [
    'blond_poster.png',
    'house_poster.png',
    'field_hockey_poster.png',
    'travel_poster.png',
]

# Find PNGs relative to saved Blender file first, then relative to script file.
blend_dir = Path(bpy.path.abspath('//')).resolve()
search_dirs = [blend_dir / 'afif_wall_posters', blend_dir]
if '__file__' in globals():
    search_dirs.insert(0, Path(__file__).resolve().parent)
asset_dir = next((p for p in search_dirs if (p / POSTERS[0]).is_file()), None)
if not asset_dir:
    raise FileNotFoundError(
        'Could not find posters. Put the entire afif_wall_posters folder beside your saved .blend file.'
    )

coll = bpy.data.collections.get('AFIF | Poster Textures')
if coll is None:
    coll = bpy.data.collections.new('AFIF | Poster Textures')
    bpy.context.scene.collection.children.link(coll)

for i, filename in enumerate(POSTERS):
    backing = bpy.data.objects.get(f'ART | picture {i}')
    if backing is None or backing.type != 'MESH':
        print(f'SKIP poster {i}: ART | picture {i} not found')
        continue

    # Idempotent: replace only our previously generated image plane.
    object_name = f'AFIF POSTER | image {i}'
    previous = bpy.data.objects.get(object_name)
    if previous:
        bpy.data.objects.remove(previous, do_unlink=True)

    # Existing poster is a thin block on rear wall with front face toward -Y.
    # Construct a UV-mapped plane slightly in front to avoid texture mirroring.
    x = backing.matrix_world.translation.x
    z = backing.matrix_world.translation.z
    w = backing.dimensions.x - .008
    h = backing.dimensions.z - .008
    y = backing.matrix_world.translation.y - backing.dimensions.y / 2 - .003

    verts = [
        (x-w/2, y, z-h/2),
        (x+w/2, y, z-h/2),
        (x+w/2, y, z+h/2),
        (x-w/2, y, z+h/2),
    ]
    mesh = bpy.data.meshes.new(f'AFIF POSTER | mesh {i}')
    mesh.from_pydata(verts, [], [(0, 1, 2, 3)])
    mesh.update()
    uv_layer = mesh.uv_layers.new(name='Poster UV')
    for loop, uv in zip(mesh.polygons[0].loop_indices, [(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv_layer.data[loop].uv = uv

    poster = bpy.data.objects.new(object_name, mesh)
    coll.objects.link(poster)
    poster['poster_file'] = filename

    material_name = f'AFIF POSTER | material {i}'
    mat = bpy.data.materials.get(material_name) or bpy.data.materials.new(material_name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()
    output = nodes.new('ShaderNodeOutputMaterial')
    shader = nodes.new('ShaderNodeBsdfPrincipled')
    shader.inputs['Roughness'].default_value = .85
    tex = nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(str(asset_dir / filename), check_existing=True)
    tex.interpolation = 'Linear'
    links.new(tex.outputs['Color'], shader.inputs['Base Color'])
    links.new(shader.outputs['BSDF'], output.inputs['Surface'])
    mesh.materials.append(mat)
    print('Applied', filename, 'to', object_name)

print('Poster update complete. F12 to render. Save the .blend file.')
