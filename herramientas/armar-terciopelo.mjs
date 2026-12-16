// Fondo de terciopelo rojo como patrón. La foto (1254×1254) ya empalma sin
// corte en sus bordes (diferencia media < 2 niveles), así que solo se
// comprime en buena calidad y a resolución completa para que se vea nítida.
// Uso: node herramientas/armar-terciopelo.mjs
import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const i = await sharp(path.join(RAIZ, 'recursos', 'originales', 'terciopelo.webp'))
  .removeAlpha().webp({ quality: 90, effort: 6 })
  .toFile(path.join(RAIZ, 'navidad', 'img', 'fotos', 'terciopelo.webp'));
console.log('✓ terciopelo.webp', i.width + 'x' + i.height, (i.size / 1024).toFixed(0) + ' KB');
