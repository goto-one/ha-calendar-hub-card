# Waste illustration library – alpha.2

These six waste-bin/bag illustrations were purpose-generated for this project. They are **not copies of third-party internet images**. Original source: `design/waste-source-alpha-v2.png`, a single six-object sprite sheet with a *real RGBA alpha channel*.

Assets: `bio.png`, `rest.png`, `paper.png`, `yellow-bin.png`, `yellow-bag.png`, `glass.png`.

All default illustrations are front-left-facing three-quarter renderings, with a coherent camera angle, lighting, proportions and pictograms printed onto their surfaces. The sack is deliberately a separate yellow-bag option. No background, checkerboard matte, external logo, or artificial rectangular color fill is baked into the PNGs.

The `tools/prepare-waste-assets.py` script crops and re-centers these six sprites into equal-size 480x480 transparent PNG files using Pillow. It also creates `design/waste-transparency-QA-v2.jpg` for visual QA against contrasting theme backgrounds. **Running the card build does not require Python or Pillow**; committed PNGs are directly embedded by `tools/build.mjs` into the release JS.

User supplied images always take precedence when configured; the built-in illustration and then the configured MDI icon provide fallback behavior.
