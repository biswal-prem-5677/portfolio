# Magazine redesign (work in progress)

The portfolio rebuilt as a magazine issue, with the cover built around the portrait.
The live site is still the dark and gold version in the repository root.

Status
- Done: the cover, and the project data, case studies, search and demos carried over from the live version.
- Rendering: the 3D object stills. Three of eleven are final; the rest are previews until the render finishes.
- Not written yet: the full page (`index.html`, `style.css`, `app.js`) and `build.py`.

What is here
- `src/cover.*`: the cover, with the masthead behind his head, cover lines, seal and résumé barcode.
- `src/data.js`, `cases.js`, `ask.js`, `lab.js`: project data, case studies, the "ask my work" search and the five demos.
- `render.py`: makes the object stills with Blender (`pip install bpy`) and writes `assets/obj/*.webp`.
- `cut.py`: cuts the portrait out of its background. It needs `rembg` and the original portrait, which is not stored here.
- `preview.py`, `sheet.py`: screenshot helpers.
