// Adornos del pie (izquierda): arbolito y auto de barro, recortados de la pieza
// arbolito + auto + jarrón y animalitos (el jarrón y los animalitos no se usan).
// Salen como dos imágenes para poder dar a cada una su tamaño en el CSS.
// Uso: node herramientas/armar-pie.mjs
import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(RAIZ, 'recursos', 'originales', 'pie-arbolito-auto-barro.webp'); // 2000×715
const out = (n) => path.join(RAIZ, 'navidad', 'img', 'fotos', n);
// huecos: x 471–473 (entre arbolito y auto) y x 1266–1279 (entre auto y animalitos)
const piezas = [
  { nombre: 'pie-arbolito.webp', left: 0, width: 472, alto: 400 },

];
for (const p of piezas) {
  const buf = await sharp(src).extract({ left: p.left, top: 0, width: p.width, height: 715 }).png().toBuffer();
  const rec = await sharp(buf).trim({ threshold: 1 }).png().toBuffer();
  const i = await sharp(rec).resize(p.alto ? { height: p.alto } : { width: p.ancho })
    .webp({ quality: 84, alphaQuality: 92, effort: 6 }).toFile(out(p.nombre));
  console.log('✓', p.nombre, i.width + 'x' + i.height, (i.size / 1024).toFixed(0) + ' KB');
}

// Regalos (cubierta, llave y bidón envueltos) que van al lado del arbolito, espejados (el bidón queda pegado al árbol)
{
  const src2 = path.join(RAIZ, 'recursos', 'originales', 'regalos-repuestos.webp');
  const rec = await sharp(src2).trim({ threshold: 1 }).png().toBuffer();
  const i = await sharp(rec).flop().resize({ height: 300 }).webp({ quality: 84, alphaQuality: 92, effort: 6 }).toFile(out('pie-regalos.webp'));
  console.log('✓ pie-regalos.webp', i.width + 'x' + i.height, (i.size / 1024).toFixed(0) + ' KB');
}
