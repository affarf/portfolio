"""AFIF'S ROOM | Lived-in add-on
Open the CURRENT afif-room.blend, not a new empty project.
Extract afif_room_lived_in/ next to afif-room.blend, then run via Blender Text Editor.
Safe to rerun: only replaces objects in AFIF | Lived In Upgrade.
Does not move existing furniture or change the original photo tiles.
"""
import bpy
from mathutils import Vector
from pathlib import Path
from math import radians

COLLECTION_NAME = 'AFIF | Lived In Upgrade'
# File names correspond to the 3x3 wall grid, read by existing tile names.
PHOTO_FILES = [
    '01_mountains.jpg', '02_desert.jpg', '03_neon.jpg',
    '04_sunset.jpg', '05_hockey.jpg', '06_paris.jpg',
    '07_nightscape.jpg', '08_moments.jpg', '09_notes.jpg',
]

# Find the actual extracted folder. Prefer the folder beside .blend.
root_candidates = [Path(bpy.path.abspath('//')) / 'afif_room_lived_in']
try:
    root_candidates.append(Path(__file__).resolve().parent)
except (NameError, RuntimeError):
    pass
root = next((p for p in root_candidates if (p / 'photos' / PHOTO_FILES[0]).is_file()), None)
if root is None:
    raise FileNotFoundError(
        'Cannot find photos. Extract afif_room_lived_in beside afif-room.blend; '
        'the folder must contain photos/01_mountains.jpg.'
    )

# Read all target objects first. Do not edit anything if they're missing.
tiles = []
for c in range(3):
    for r in range(3):
        name = f'ART | photo tile {c}-{r}'
        tile = bpy.data.objects.get(name)
        if tile is None:
            raise RuntimeError(f'Missing wall tile: {name}. Open your current room file.')
        tiles.append(tile)
desk = bpy.data.objects.get('DESK | black desktop')
if desk is None:
    raise RuntimeError('Missing DESK | black desktop. Open your current room file.')

# Idempotent: remove only our previous additions, never original room assets.
old = bpy.data.collections.get(COLLECTION_NAME)
if old:
    for obj in list(old.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    bpy.data.collections.remove(old)
coll = bpy.data.collections.new(COLLECTION_NAME)
bpy.context.scene.collection.children.link(coll)

def to_collection(obj):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    coll.objects.link(obj)
    return obj

def material(name, hex_color, metallic=0, roughness=0.68, emission=None, strength=0):
    rgba=tuple(int(hex_color[i:i+2],16)/255 for i in (1,3,5))+(1,)
    mat=bpy.data.materials.get('AFIF_UP | '+name)
    if mat is None:
        mat=bpy.data.materials.new('AFIF_UP | '+name)
    mat.use_nodes=True
    bsdf=mat.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value=rgba
    bsdf.inputs['Metallic'].default_value=metallic
    bsdf.inputs['Roughness'].default_value=roughness
    if emission:
        col=tuple(int(emission[i:i+2],16)/255 for i in (1,3,5))+(1,)
        bsdf.inputs['Emission Color'].default_value=col
        bsdf.inputs['Emission Strength'].default_value=strength
    return mat

def cube(name, xyz, dimensions, mat, bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=xyz)
    ob=to_collection(bpy.context.object)
    ob.name='AFIF_UP | '+name
    ob.dimensions=dimensions
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel:
        mod=ob.modifiers.new('Soft edges', 'BEVEL')
        mod.width=bevel
        mod.segments=3
        ob.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    ob.data.materials.append(mat)
    return ob

def cylinder(name, xyz, radius, depth, mat, vertices=20, rtop=None):
    if rtop is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=xyz)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=vertices, radius1=radius, radius2=rtop, depth=depth,location=xyz)
    ob=to_collection(bpy.context.object)
    ob.name='AFIF_UP | '+name
    ob.data.materials.append(mat)
    bevel=ob.modifiers.new('Soft edges','BEVEL')
    bevel.width=.015
    bevel.segments=2
    ob.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    return ob

def segment(name, start, end, radius, mat):
    a,b=Vector(start),Vector(end)
    ob=cylinder(name,(a+b)/2,radius,(b-a).length,mat,vertices=12)
    ob.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    return ob

def image_mat(filepath):
    mat=bpy.data.materials.get('AFIF_UP | Photo '+filepath.stem)
    if not mat:
        mat=bpy.data.materials.new('AFIF_UP | Photo '+filepath.stem)
    mat.use_nodes=True
    nodes=mat.node_tree.nodes
    bsdf=nodes.get('Principled BSDF')
    bsdf.inputs['Roughness'].default_value=.84
    tex=nodes.get('AFIF Photo Image') or nodes.new('ShaderNodeTexImage')
    tex.name='AFIF Photo Image'
    img=bpy.data.images.load(str(filepath), check_existing=True)
    img.pack()  # photos remain available after moving the .blend file
    tex.image=img
    mat.node_tree.links.new(tex.outputs['Color'],bsdf.inputs['Base Color'])
    return mat

def wall_photo(name, center, width, height, mat):
    x,y,z=center
    # X/Z surface with front normal facing -Y, proper image UVs.
    verts=[(-width/2,0,-height/2),(width/2,0,-height/2),
           (width/2,0,height/2),(-width/2,0,height/2)]
    mesh=bpy.data.meshes.new('AFIF_UP | '+name+' mesh')
    mesh.from_pydata(verts,[],[(0,1,2,3)])
    mesh.update()
    uv=mesh.uv_layers.new(name='Image UV')
    for poly in mesh.polygons:
        for li,co in zip(poly.loop_indices,[(0,0),(1,0),(1,1),(0,1)]):
            uv.data[li].uv=co
    obj=bpy.data.objects.new('AFIF_UP | '+name,mesh)
    coll.objects.link(obj)
    obj.location=(x,y,z)
    obj.data.materials.append(mat)
    return obj

white=material('Ivory paper','#f8f0e5')
black=material('Graphite','#292c31')
gold=material('Warm brass','#b58b55',metallic=.55)
blue=material('Muted denim','#6486ae')
green=material('Plant green','#729473')
wood=material('Warm wood','#ba8461')
glow=material('Lamp shade cream','#f7dfb6',emission='#ffd58b',strength=.5)

# Existing tile fronts: y=tile bounds_min.y. Offset inwards from camera (-Y).
for tile, photo in zip(tiles, PHOTO_FILES):
    world_corners=[tile.matrix_world @ Vector(c) for c in tile.bound_box]
    front_y=min(p.y for p in world_corners)-.016
    x=(min(p.x for p in world_corners)+max(p.x for p in world_corners))/2
    z=(min(p.z for p in world_corners)+max(p.z for p in world_corners))/2
    w=(max(p.x for p in world_corners)-min(p.x for p in world_corners))-.030
    h=(max(p.z for p in world_corners)-min(p.z for p in world_corners))-.030
    wall_photo(photo.rsplit('.',1)[0],(x,front_y,z),w,h,image_mat(root/'photos'/photo))

# Desk upgrades read the current real desk bounds, not old guessed coordinates.
corners=[desk.matrix_world @ Vector(c) for c in desk.bound_box]
xmin,xmax=min(v.x for v in corners),max(v.x for v in corners)
ymin,ymax=min(v.y for v in corners),max(v.y for v in corners)
top=max(v.z for v in corners)
dx=xmax-xmin
dy=ymax-ymin
X=lambda t: xmin+dx*t
Y=lambda t: ymin+dy*t
Z=lambda t: top+t

# Small warm desk lamp on the left, clear of monitor and keyboard.
base=(X(.09),Y(.23),Z(.025))
cylinder('Lamp | bronze base',base,.105,.05,gold)
segment('Lamp | upright',(base[0],base[1],Z(.05)),(base[0],base[1],Z(.38)),.018,gold)
segment('Lamp | angled arm',(base[0],base[1],Z(.38)),(base[0]+.18,base[1]+.12,Z(.57)),.017,gold)
lamp_xy=(base[0]+.18,base[1]+.12)
cylinder('Lamp | glowing shade',(lamp_xy[0],lamp_xy[1],Z(.54)),.135,.15,glow,rtop=.065)
cylinder('Lamp | inner diffuser',(lamp_xy[0],lamp_xy[1],Z(.463)),.10,.009,glow)
light_data=bpy.data.lights.new('AFIF_UP | Desk lamp warm light',type='POINT')
light_obj=bpy.data.objects.new('AFIF_UP | Desk lamp warm light',light_data)
coll.objects.link(light_obj)
light_obj.location=(lamp_xy[0],lamp_xy[1],Z(.40))
light_data.energy=28
light_data.color=(1.0,.71,.43)
light_data.shadow_soft_size=.34

# Desk notebook and phone, fitted into the clear strip in front of laptop.
notex,notey=X(.55),Y(.12)
cube('Notebook | blue cover',(notex,notey,Z(.021)),(.35,.25,.035),blue,.015)
cube('Notebook | paper',(notex,notey,Z(.043)),(.30,.205,.013),white,.004)
cube('Notebook | spine',(notex-.17,notey,Z(.050)),(.016,.252,.016),gold,.004)

phonex,phoney=X(.89),Y(.18)
cube('Phone | black body',(phonex,phoney,Z(.012)),(.145,.26,.025),black,.015)
cube('Phone | screen',(phonex,phoney,Z(.027)),(.120,.227,.004),blue,.006)

# Small print placed on left side of desk, subtly angled upward.
photo_path=root/'photos'/'01_mountains.jpg'
frame_x,frame_y=X(.13),Y(.74)
cube('Personal mini-photo | frame',(frame_x,frame_y,Z(.26)),(.29,.048,.36),wood,.012)
mini=wall_photo('Personal mini-photo | mountains',(frame_x,frame_y-.028,Z(.26)),.245,.305,image_mat(photo_path))

# Small stationery cup on rear right corner, away from laptop and robot.
penx,peny=X(.56),Y(.91)
cylinder('Pen cup',(penx,peny,Z(.08)),.061,.145,white)
for i,(ox,oy) in enumerate([(-.024,-.012),(.012,.019),(.025,-.014)]):
    segment(f'Pencil {i+1}',(penx+ox,peny+oy,Z(.10)),(penx+ox+.008,peny+oy,Z(.29)),.009,[gold,black,blue][i])

print('AFIF ROOM UPGRADE COMPLETE')
print('9 existing wall tiles now show 6 real photos + 3 graphic placeholders')
print('Desk lamp, notebook, phone, miniature photo, and pencil cup added')
print('No original furniture, frames, walls, carpet, or other models were moved')
print('Photos were packed into Blender image datablocks')
