// Arma la franja de pino y las esquinas a partir de las ilustraciones de Pixabay
// (misma serie, licencia de contenido de Pixabay: uso comercial sin atribución).
//   recursos/pixabay/marco-pino-1814922.png   → navidad/img/fotos/pino-franja.webp
//   recursos/pixabay/esquina-pino-1814927.png → navidad/img/fotos/pino-esquina.webp
// La franja sale del costado izquierdo del marco (ramas parejas), girado para
// que las ramas apunten hacia abajo, y se arma tramo + espejo para que se
// repita sin corte.
// Uso: node herramientas/armar-pino.mjs
import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIG = path.join(RAIZ, 'recursos', 'pixabay');
const SAL = path.join(RAIZ, 'navidad', 'img', 'fotos');
const webp = { quality: 84, alphaQuality: 92, effort: 6 };

// franja
const columna = await sharp(path.join(ORIG, 'marco-pino-1814922.png'))
  .extract({ left: 0, top: 200, width: 160, height: 900 })
  .rotate(90).png().toBuffer();                    // 900 × 160, ramas hacia abajo
const espejo = await sharp(columna).flop().png().toBuffer();
const tira = await sharp({ create: { width: 1800, height: 160, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([{ input: columna, left: 0, top: 0 }, { input: espejo, left: 900, top: 0 }])
  .png().toBuffer();
let i = await sharp(tira).resize({ height: 120 }).webp(webp).toFile(path.join(SAL, 'pino-franja.webp'));
console.log('✓ pino-franja.webp', i.width + 'x' + i.height, (i.size / 1024).toFixed(0) + ' KB');

// esquina (la original es la de arriba a la derecha)
i = await sharp(path.join(ORIG, 'esquina-pino-1814927.png'))
  .trim({ threshold: 2 }).resize({ width: 520 }).webp(webp).toFile(path.join(SAL, 'pino-esquina.webp'));
console.log('✓ pino-esquina.webp', i.width + 'x' + i.height, (i.size / 1024).toFixed(0) + ' KB');

// rama para los botones flotantes: un tramo del mismo pino, que entra desde la
// derecha y se desvanece hacia la izquierda
{
  const tramo = await sharp(path.join(ORIG, 'marco-pino-1814922.png'))
    .extract({ left: 0, top: 300, width: 160, height: 520 }).png().toBuffer().then((b) => sharp(b).rotate(90).png().toBuffer()); // 520 × 160
  const mascara = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="520" height="160"><defs><linearGradient id="g"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".28" stop-color="#fff"/></linearGradient></defs><rect width="520" height="160" fill="url(#g)"/></svg>`);
  const fundido = await sharp(tramo).composite([{ input: mascara, blend: 'dest-in' }]).png().toBuffer();
  const i = await sharp(fundido)
    .resize({ width: 420 }).webp(webp).toFile(path.join(SAL, 'pino-rama.webp'));
  console.log('✓ pino-rama.webp', i.width + 'x' + i.height, (i.size / 1024).toFixed(0) + ' KB');
}
