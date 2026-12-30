import { readFile,writeFile,mkdir } from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const imageNames=['bio','rest','paper','yellow-bin','yellow-bag','glass'];
const images={};
for(const slug of imageNames){
  const png=await readFile(path.join(root,'assets','waste',`${slug}.png`));
  images[slug]=`data:image/png;base64,${png.toString('base64')}`;
}
const order=['core','card','editor','main'];
const src=await Promise.all(order.map(x=>readFile(path.join(root,'src',`${x}.js`),'utf8')));
const script=`/**\n * HA Calendar Hub Card - v0.1.0-alpha.3\n * Self-contained Home Assistant Lovelace card.\n * Project: https://github.com/goto-one/ha-calendar-hub-card\n * Includes original generated transparent waste-bin artwork.\n */\n(()=>{'use strict';\nconst WASTE_IMAGES=Object.freeze(${JSON.stringify(images)});\n${src.join('\n\n')}\n})();\n`;
await mkdir(path.join(root,'dist'),{recursive:true});
await writeFile(path.join(root,'dist','ha-calendar-hub-card.js'),script);
await writeFile(path.join(root,'ha-calendar-hub-card.js'),script);
console.log(`Built ha-calendar-hub-card.js (${(Buffer.byteLength(script)/1024).toFixed(0)} KiB, ${imageNames.length} embedded transparent PNGs)`);
