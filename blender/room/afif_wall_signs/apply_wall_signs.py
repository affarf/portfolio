"""AFIF bedroom add-on: movable Playboi Carti-style concert print and ON AIR neon.

Run INSIDE Blender's Text Editor on your existing saved .blend file.
Extract folder afif_wall_signs alongside .blend, then run this script.
Only objects in the collection AFIF | Carti + ON AIR are replaced.
Move the two EMPTY parent objects after running to place them by hand.
"""

import bpy
import math
from pathlib import Path
from mathutils import Vector

# DEFAULT starting positions for the back wall (wall surface near Y=2.75).
# Adjust these here, or just select the EMPTY pivots and press G / R / S.
# The window, posters, desk, furniture, etc. are NOT changed.
POSTER_CENTER = (0.65, 2.60, 3.16)
SIGN_CENTER = (0.65, 2.59, 4.12)
POSTER_WIDTH = 1.46
SIGN_WIDTH = 1.35

COLLECTION_NAME = 'AFIF | Carti + ON AIR'
col = bpy.data.collections.get(COLLECTION_NAME)
if col:
    for obj in list(col.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
else:
    col = bpy.data.collections.new(COLLECTION_NAME)
    bpy.context.scene.collection.children.link(col)


def into_collection(obj):
    for old in list(obj.users_collection):
        old.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def make_mat(name, color, emission_strength=0):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get('Principled BSDF')
    if bsdf:
        bsdf.inputs['Base Color'].default_value = color
        bsdf.inputs['Roughness'].default_value = 0.48
        if emission_strength:
            bsdf.inputs['Emission Color'].default_value = color
            bsdf.inputs['Emission Strength'].default_value = emission_strength
    mat.diffuse_color = color
    return mat


def cube(name, pos, dimensions, mat, parent=None, bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    ob = into_collection(bpy.context.object)
    ob.name = name
    ob.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if mat:
        ob.data.materials.append(mat)
    if bevel:
        mod = ob.modifiers.new('Soft corners', 'BEVEL')
        mod.width = bevel
        mod.segments = 3
        ob.modifiers.new('Weighted normals', 'WEIGHTED_NORMAL')
    if parent:
        ob.parent = parent
        ob.matrix_parent_inverse.identity()
    return ob


def pivot(name, center):
    ob = bpy.data.objects.new(name, None)
    col.objects.link(ob)
    ob.empty_display_type = 'CUBE'
    ob.empty_display_size = 0.26
    ob.location = center
    return ob


def image_material(name, path):
    img = bpy.data.images.load(str(path), check_existing=True)
    img.pack()  # photo stays inside the .blend file after saving
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    nodes.clear()
    tex = nodes.new('ShaderNodeTexImage')
    tex.image = img
    tex.interpolation = 'Linear'
    shader = nodes.new('ShaderNodeBsdfPrincipled')
    shader.inputs['Roughness'].default_value = 0.76
    mat.node_tree.links.new(tex.outputs['Color'], shader.inputs['Base Color'])
    output = nodes.new('ShaderNodeOutputMaterial')
    mat.node_tree.links.new(shader.outputs['BSDF'], output.inputs['Surface'])
    return img, mat


# Search for image beside the .blend first, then beside the script.
relative_paths = [
    Path(bpy.path.abspath('//')) / 'afif_wall_signs' / 'carti_concert.png',
    Path(bpy.path.abspath('//')) / 'carti_concert.png',
]
try:
    relative_paths.append(Path(__file__).resolve().parent / 'carti_concert.png')
except NameError:
    pass
image_path = next((p for p in relative_paths if p.is_file()), None)

paper = make_mat('AFIF Carti | warm paper', (.90, .86, .80, 1))
frame = make_mat('AFIF Carti | charcoal frame', (.09, .085, .085, 1))
backing = make_mat('AFIF Neon | black-red casing', (.09, .025, .026, 1))
neon_red = make_mat('AFIF Neon | red tubes', (1.0, .035, .028, 1), 7.5)
neon_white = make_mat('AFIF Neon | warm-white text', (1.0, .78, .70, 1), 5.0)

# ===== CONCERT POSTER =====
poster = pivot('MOVE ME | CARTI POSTER', POSTER_CENTER)

# Artwork in a horizontal 3:2 frame. Scene axes X horizontal, Z up, Y depth.
poster_h = POSTER_WIDTH * (844 / 1266)
cube('Carti | black outer frame', (0, 0, 0),
     (POSTER_WIDTH + .10, .065, poster_h + .10), frame, poster, .012)
cube('Carti | paper margin', (0, -.041, 0),
     (POSTER_WIDTH + .018, .012, poster_h + .018), paper, poster)

if image_path:
    img, art_mat = image_material('AFIF Carti | actual concert photo', image_path)
    w, h = POSTER_WIDTH, POSTER_WIDTH * img.size[1] / img.size[0]
    verts = [(-w/2, -.057, -h/2), (w/2, -.057, -h/2),
             (w/2, -.057, h/2), (-w/2, -.057, h/2)]
    mesh = bpy.data.meshes.new('Carti | image mesh')
    mesh.from_pydata(verts, [], [(0,1,2,3)])
    mesh.update()
    uv = mesh.uv_layers.new(name='UVMap')
    for poly in mesh.polygons:
        for idx in poly.loop_indices:
            v = mesh.loops[idx].vertex_index
            uv.data[idx].uv = [(0,0),(1,0),(1,1),(0,1)][v]
    artwork = bpy.data.objects.new('Carti | IMAGE - real concert photo', mesh)
    col.objects.link(artwork)
    artwork.parent = poster
    mesh.materials.append(art_mat)
else:
    print('WARNING: carti_concert.png not found. Frame created, but image omitted.')
    print('Put image at afif_wall_signs/carti_concert.png beside your .blend and rerun.')

# ===== NEON SIGN =====
sign = pivot('MOVE ME | ON AIR SIGN', SIGN_CENTER)
cube('Neon | housing', (0, 0, 0), (SIGN_WIDTH, .075, .44), backing, sign, .05)

# Real 3D emission tube curves; rounded rectangular outline in XZ plane.
def neon_outline(name, width, height, radius, y, material, bevel=.010):
    points = []
    for cx, cz, start in [
        (width/2-radius, height/2-radius, 0),
        (-width/2+radius, height/2-radius, 90),
        (-width/2+radius, -height/2+radius, 180),
        (width/2-radius, -height/2+radius, 270),
    ]:
        # Traverse corners counter-clockwise in the XZ plane
        # (ordering doesn't affect the visual tube).
        for j in range(9):
            a = math.radians(start + 90*j/8)
            points.append((cx + radius*math.cos(a), y, cz + radius*math.sin(a)))
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.resolution_u = 2
    cu.bevel_depth = bevel
    cu.bevel_resolution = 3
    spline = cu.splines.new('POLY')
    spline.points.add(len(points)-1)
    for p, v in zip(spline.points, points):
        p.co = (*v, 1)
    spline.use_cyclic_u = True
    ob = bpy.data.objects.new(name, cu)
    col.objects.link(ob)
    ob.parent = sign
    cu.materials.append(material)
    return ob

# Simpler rounded frame with connected visual corners.
neon_outline('Neon | red glowing outline', SIGN_WIDTH-.085, .355, .08,
             -.062, neon_red, .012)

font_curve = bpy.data.curves.new('ON AIR lettering', 'FONT')
font_curve.body = 'ON AIR'
font_curve.align_x = 'CENTER'
font_curve.align_y = 'CENTER'
font_curve.size = .235
font_curve.extrude = .002
font_curve.bevel_depth = .0015
font_curve.bevel_resolution = 2
font_obj = bpy.data.objects.new('Neon | ON AIR letters', font_curve)
col.objects.link(font_obj)
font_obj.parent = sign
font_obj.location = (0, -.077, -.005)
font_obj.rotation_euler = (math.pi/2, 0, 0)
font_curve.materials.append(neon_white)

light_data = bpy.data.lights.new('Neon red bounce light', 'POINT')
light_data.energy = 32
light_data.color = (1.0, .08, .05)
light_data.shadow_soft_size = .85
light_obj = bpy.data.objects.new('Neon | soft red wall glow', light_data)
col.objects.link(light_obj)
light_obj.parent = sign
light_obj.location = (0, -.34, .01)

# Select poster root for easy placement.
bpy.ops.object.select_all(action='DESELECT')
poster.select_set(True)
bpy.context.view_layer.objects.active = poster

print('DONE: Created movable concert poster and ON AIR neon sign.')
print('In the Outliner, move the two EMPTY objects:')
print('  MOVE ME | CARTI POSTER')
print('  MOVE ME | ON AIR SIGN')
print('Each Empty controls ALL components of that item. G to move, R to rotate, S to scale.')
