"""AFIF ROOM - Enlarge Blond and House posters without modifying the room.

Run AFTER apply_posters.py has already added the four image surfaces.
Safe to rerun. Only changes the 4 named frames/art panels/image surfaces,
and moves the 9 photo-tile placeholders to the right beneath the small prints.
"""
import bpy
from mathutils import Vector

# (X center, Z center, frame width, frame height)
# All artwork faces toward -Y on the existing back wall.
LAYOUT = [
    (-3.08, 3.57, 1.06, 1.44),  # Blond - large portrait
    (-1.82, 3.57, 1.06, 1.44),  # House - large portrait
    (-0.72, 3.73, 0.49, 0.69),  # Hockey - small print
    (-0.13, 3.73, 0.49, 0.69),  # Travel - small print
]

def set_box(name, x, z, width, height):
    o = bpy.data.objects.get(name)
    if o is None:
        raise RuntimeError(f"Missing: {name}. Open the room with existing frames first.")
    o.location.x = x
    o.location.z = z
    o.dimensions.x = width
    o.dimensions.z = height
    return o

for i, (x, z, w, h) in enumerate(LAYOUT):
    frame = set_box(f'ART | framed poster {i}', x, z, w, h)
    # Keep the original inset and backing panel rather than stacking new blocks.
    art = set_box(f'ART | picture {i}', x, z, w - .10, h - .10)
    img = bpy.data.objects.get(f'AFIF POSTER | image {i}')
    if img is None:
        raise RuntimeError(
            f'Missing AFIF POSTER | image {i}; run apply_posters.py first, then this script.'
        )

    bpy.context.view_layer.update()
    # Image plane from the prior apply_posters.py stores world coords in its local mesh
    # with a zero object location. Set exact quad vertices, retaining UV and materials.
    y = art.matrix_world.translation.y - art.dimensions.y / 2 - .006
    plane_width = art.dimensions.x - .006
    plane_height = art.dimensions.z - .006
    verts = [
        (x - plane_width/2, y, z - plane_height/2),
        (x + plane_width/2, y, z - plane_height/2),
        (x + plane_width/2, y, z + plane_height/2),
        (x - plane_width/2, y, z + plane_height/2),
    ]
    # If the image mesh is shared or a user edited the image transform, use a fresh
    # independent quad mesh but keep the image material and UV orientation.
    old_mesh = img.data
    mesh = bpy.data.meshes.new(f'AFIF POSTER | large artwork mesh {i}')
    mesh.from_pydata(verts, [], [(0, 1, 2, 3)])
    mesh.update()
    uv = mesh.uv_layers.new(name='Poster UV')
    for loop, coords in zip(mesh.polygons[0].loop_indices,
                            [(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[loop].uv = coords
    for m in old_mesh.materials:
        mesh.materials.append(m)
    img.data = mesh
    img.location = (0, 0, 0)
    img.rotation_euler = (0, 0, 0)
    img.scale = (1, 1, 1)
    img.parent = None
    if old_mesh.users == 0:
        bpy.data.meshes.remove(old_mesh)

# Relocate tiny empty photo placeholders to the right, below the two small prints.
# The large portraits now occupy their former area.
for col in range(3):
    for row in range(3):
        name = f'ART | photo tile {col}-{row}'
        o = bpy.data.objects.get(name)
        if o:
            o.location.x = -0.94 + col * .29
            o.location.z = 3.11 - row * .27
            o.dimensions = (.23, .02, .22)

bpy.context.view_layer.update()
print('Blond and House now large. Smaller prints and photo grid shifted right. F12 to inspect.')
print('No wardrobe, goalie bag, desk, bed, or camera objects modified.')
