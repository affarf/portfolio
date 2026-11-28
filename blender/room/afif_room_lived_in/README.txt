AFIF'S ROOM — LIVED-IN ADD-ON
==================================
1) BACK UP your latest afif-room.blend (Save As first).
2) Unzip this package. Place the complete 'afif_room_lived_in' directory beside your saved .blend.
3) Open YOUR CURRENT .blend (not a fresh Blender scene).
4) Scripting > Text Editor > Open > afif_room_lived_in/apply_lived_in.py
5) Click Run Script (Alt+P while pointer is over Text Editor).
6) F12 to render, Cmd+S to save.

The script is non-destructive. It only creates/replaces objects in
'AFIF | Lived In Upgrade' and does not move any existing room objects.
Rerunning will replace only its own additions (no duplicate photos/lamp).

Wall grid assignment:
Column 0 top-to-bottom: Mountains, Desert ATV, Miami neon
Column 1 top-to-bottom: Sunset, Wisconsin hockey, Eiffel Tower
Column 2 top-to-bottom: 3 stylized temporary graphic prints

Requires the existing objects:
'ART | photo tile 0-0' through 'ART | photo tile 2-2'
'DESK | black desktop'

Existing object coordinates from afif_scene_layout(2).json are respected.
Photos are packed in the .blend after running, but keep the folder so reruns work.

If images show on the back wall or appear backward, check front-facing UVs in
Material Preview mode or the render; the script's photos point toward -Y.
