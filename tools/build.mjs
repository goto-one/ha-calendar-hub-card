import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// A dependency-free build: one JavaScript file with all required styles and
// original waste images embedded. No extra resources are needed in HACS.
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const packageJson = JSON.parse(await readFile(path.join(projectRoot, 'package.json'), 'utf8'));
const imageNames = ['bio', 'rest', 'paper', 'yellow-bin', 'yellow-bag', 'glass'];
const moduleNames = ['i18n', 'core', 'theme', 'card', 'editor', 'main'];

const images = {};
for (const name of imageNames) {
  const png = await readFile(path.join(projectRoot, 'assets', 'waste', `${name}.png`));
  images[name] = `data:image/png;base64,${png.toString('base64')}`;
}

const [cardCss, editorCss] = await Promise.all([
  readFile(path.join(projectRoot, 'src', 'styles', 'card.css'), 'utf8'),
  readFile(path.join(projectRoot, 'src', 'styles', 'editor.css'), 'utf8'),
]);
const sources = await Promise.all(
  moduleNames.map((name) => readFile(path.join(projectRoot, 'src', `${name}.js`), 'utf8')),
);

const bundle = [
  `/**\n * HA Calendar Hub Card - v${packageJson.version}\n * Self-contained Home Assistant Lovelace card.\n * Project: https://github.com/goto-one/ha-calendar-hub-card\n * Includes original generated transparent waste-bin artwork.\n */`,
  '(() => {',
  "'use strict';",
  `const VERSION = ${JSON.stringify(packageJson.version)};`,
  `const WASTE_IMAGES = Object.freeze(${JSON.stringify(images)});`,
  `const CARD_CSS = ${JSON.stringify(cardCss)};`,
  `const EDITOR_CSS = ${JSON.stringify(editorCss)};`,
  ...sources,
  '})();',
  '',
].join('\n\n');

await mkdir(path.join(projectRoot, 'dist'), { recursive: true });
for (const file of ['dist/ha-calendar-hub-card.js', 'ha-calendar-hub-card.js']) {
  await writeFile(path.join(projectRoot, file), bundle);
}
console.log(`Built v${packageJson.version}: ${(Buffer.byteLength(bundle) / 1024).toFixed(0)} KiB, ${imageNames.length} embedded PNGs`);
