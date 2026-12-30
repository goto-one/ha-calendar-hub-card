# Waste illustrations

The six PNG graphics in this folder are generated specifically for the Calendar Hub Card project, rather than copied from third-party websites. The source material was a custom AI-generated concept plate created for this project. The images were cut out and processed to have genuine alpha transparency. Each bin shows an original simple category pictogram on its front.

The bin orientation, size and lighting are intentionally coordinated. The build embeds their bytes as data URLs in `ha-calendar-hub-card.js`; users do not need to copy assets into `/local/`.

`bio.png`, `rest.png`, `paper.png`, `yellow-bin.png`, `yellow-bag.png`, `glass.png`.

A local asset-extraction reference script is under `tools/extract-assets.py`. The source concept plate is supplied at `design/preview-concept.png` and is **not part of the production build**. Running the extraction script requires Python, Pillow, NumPy and OpenCV, but rebuilding the JS does not. Running `npm run build` only uses the six committed PNG files.
