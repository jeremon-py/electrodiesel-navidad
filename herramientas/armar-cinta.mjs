// Cinta bordada dorada para la franja de arriba del header.
// Se recorta la banda (sin el fondo) y se arma un módulo con su espejo, así
// se repite sin corte visible: las uniones caen en el centro de una flor.
// Uso: node herramientas/armar-cinta.mjs
import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(RAIZ, 'recursos', 'originales', 'cinta-bordada.webp'); // 2000×667, banda en y 259–406
const X0 = 145, X1 = 1170, Y0 = 259, ALTO = 148;
const tramo = await sharp(src).extract({ left: X0, top: Y0, width: X1 - X0, height: ALTO }).png().toBuffer();
const espejo = await sharp(tramo).flop().png().toBuffer();
const W = (X1 - X0) * 2;
const modulo = await sharp({ create: { width: W, height: ALTO, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([{ input: tramo, left: 0, top: 0 }, { input: espejo, left: X1 - X0, top: 0 }]).png().toBuffer();
const i = await sharp(modulo).resize({ height: 72 }).webp({ quality: 86, alphaQuality: 95, effort: 6 })
  .toFile(path.join(RAIZ, 'navidad', 'img', 'fotos', 'cinta-bordada.webp'));
console.log('✓ cinta-bordada.webp', i.width + 'x' + i.height, (i.size / 1024).toFixed(0) + ' KB');
