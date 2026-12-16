// Ronda 4: rama de los botones, arbolito nuevo, auto de barro y fondo del pesebre
// (con los arbustos de adelante recortados aparte para ponerlos por encima).
// Uso: node herramientas/armar-ronda4.mjs
import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIG = path.join(RAIZ, 'recursos', 'originales');
const SAL = path.join(RAIZ, 'navidad', 'img', 'fotos');
const webp = { quality: 84, alphaQuality: 92, effort: 6 };
const log = (n, i) => console.log('✓', n.padEnd(24), i.width + 'x' + i.height, (i.size / 1024).toFixed(0) + ' KB');

// rama: la original arranca a la izquierda; se espeja para que entre desde la derecha
{
  const b = await sharp(path.join(ORIG, 'rama-botones.webp')).flop().trim({ threshold: 1 }).png().toBuffer();
  log('rama-botones.webp', await sharp(b).resize({ width: 680 }).webp(webp).toFile(path.join(SAL, 'rama-botones.webp')));
}
// arbolito y auto
{
  const a = await sharp(path.join(ORIG, 'arbolito-nuevo.webp')).trim({ threshold: 1 }).png().toBuffer();
  log('arbolito-nuevo.webp', await sharp(a).resize({ height: 440 }).webp(webp).toFile(path.join(SAL, 'arbolito-nuevo.webp')));
  const c = await sharp(path.join(ORIG, 'auto-barro.webp')).trim({ threshold: 1 }).png().toBuffer();
  log('auto-barro.webp', await sharp(c).resize({ width: 300 }).webp(webp).toFile(path.join(SAL, 'auto-barro.webp')));
}
// fondo + arbustos de adelante (máscara a mano siguiendo el borde de cada arbusto)
{
  const src = path.join(ORIG, 'fondo-pesebre.webp'); // 2000×667
  log('fondo-pesebre.webp', await sharp(src).webp({ quality: 78, effort: 6 }).toFile(path.join(SAL, 'fondo-pesebre.webp')));
  const izq = '0,478 100,500 200,528 300,558 400,588 500,614 600,640 690,667 0,667';
  const der = '2000,474 1900,494 1800,518 1700,548 1600,571 1500,594 1400,624 1300,667 2000,667';
  const mascara = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="667"><defs><filter id="b"><feGaussianBlur stdDeviation="5"/></filter></defs><g filter="url(#b)" fill="#fff"><polygon points="${izq}"/><polygon points="${der}"/></g></svg>`);
  const recorte = await sharp(src).ensureAlpha().composite([{ input: mascara, blend: 'dest-in' }]).png().toBuffer();
  log('fondo-arbustos.webp', await sharp(recorte).webp(webp).toFile(path.join(SAL, 'fondo-arbustos.webp')));
}
