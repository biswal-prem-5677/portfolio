# Priyabrata Biswal — portfolio

Live at https://biswal-prem-5677.github.io/portfolio/ once GitHub Pages is on.

My projects in GraphRAG, voice AI, computer vision and analytics, each with a case study
that says how it works, what was measured and where it falls short.

## Publish
Settings → Pages → Deploy from a branch → `main`, `/ (root)` → Save.

Then send one test message from the live site and click the confirmation link
FormSubmit emails you. Until then the form offers visitors their email app instead.

## Edit and rebuild
| Change | File |
| --- | --- |
| Projects | `source/src/data.js` |
| Case studies | `source/src/cases.js` |
| Text and résumé | `source/src/index.html` |
| Look | `source/src/style.css` |

Needs Node, Python, Pillow and Playwright:

    cd source/build && npm install && cd ../.. && python3 source/build.py

`python3 source/e2e.py` runs the browser tests.

© Priyabrata Biswal. All rights reserved.
