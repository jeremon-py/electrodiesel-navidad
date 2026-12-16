// Rama para los botones flotantes: un tramo de la guirnalda recta que entra
// desde la derecha y se desvanece hacia la izquierda.
// Uso: node herramientas/armar-rama.mjs
import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const tira = await sharp(path.join(RAIZ, 'recursos', 'originales', 'guirnalda-recta.png')).resize({ height: 160 }).png().toBuffer();
const tramo = await sharp(tira).extract({ left: 0, top: 0, width: 900, height: 160 }).png().toBuffer();
const mascara = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="160"><defs><linearGradient id="g"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff"/></linearGradient></defs><rect width="900" height="160" fill="url(#g)"/></svg>');
const fundido = await sharp(tramo).composite([{ input: mascara, blend: 'dest-in' }]).png().toBuffer();
const i = await sharp(fundido).resize({ width: 680 }).webp({ quality: 84, alphaQuality: 92, effort: 6 })
  .toFile(path.join(RAIZ, 'navidad', 'img', 'fotos', 'guirnalda-rama.webp'));
console.log('✓ guirnalda-rama.webp', i.width + 'x' + i.height, (i.size / 1024).toFixed(0) + ' KB');
