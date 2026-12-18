# v3: magazine-issue redesign (started 14 Dec 2026)
Why: user said v2 (dark + gold) was still generic. Asked to use assets/portrait.png (suit, leather chair, red backdrop).
Concept: the portfolio is a magazine issue. Cover = portrait with masthead behind the head.
Steps: 1 cutout -> 2 cover colourways (show user) -> 3 object renders -> 4 full page -> 5 tests, artifact.
v2 stays untouched in ../v2. Artifact to update: https://claude.ai/artifact/9DhSWgqdQMEJcWHEroQd4f
15 Dec: cover fixed (src/cover.*) and sent to user (shots/cover-options.jpg). Building full issue in cherry (default) + butter.
15 Dec 12:00: object stills = render.py (bpy path tracing) -> assets/obj/*.webp. Final run in background, log render.log (test-quality stills are placeholders until it finishes). sheet.py makes a contact sheet.
Plan for page: sections cover > letter(contents) > story(graphrag) > features(vani cherry? proctor, claims, site+visionx, in brief) > investigation > interview > puzzles > profile+toolkit > letters. Source in src/, build.py writes to v3/dist (never overwrite ../index.html).
- 17 Dec: pushed to GitHub (main = dark+gold v2, branch magazine-redesign = redesign/ WIP snapshot). Render restarted for claims..anomaly (log render2.log) after the first run died at proctor.
- 17 Dec 16:56: workspace restarts on pauses and kills background jobs. Render resumed for visionx..anomaly (render3.log). Done so far: graphrag vani proctor claims site. Page: src/index.html + src/style.css written; app.js, build.py, lab/ask edits, tests still to do.
