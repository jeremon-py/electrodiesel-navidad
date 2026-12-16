// Pasa los PNG generados (recursos/originales) a WebP livianos en navidad/img/fotos.
// Uso: node herramientas/optimizar-fotos.mjs
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIG = path.join(RAIZ, 'recursos', 'originales');
const SAL = path.join(RAIZ, 'navidad', 'img', 'fotos');
fs.mkdirSync(SAL, { recursive: true });

// nombre: [ancho, alto, recortar bordes transparentes]
const PIEZAS = {
  'pesebre': [1800, null, true],
  'arbolito': [560, null, true],
  'flor-de-coco': [640, null, true],
  'bolita-roja': [220, null, false],
  'bolita-azul': [220, null, false],
  'bolita-blanca': [220, null, false],
  'guirnalda-horizontal': [null, 170, false],
  'guirnalda-vertical': [130, null, false],
  'pasto': [null, 130, false],
  'ofrendas': [620, null, true],
  'horizonte-palmeras': [1920, null, false],
  'estrella-belen': [320, null, true],
  // ronda 2
  'guirnalda-luces': [null, 160, false],
  'guirnalda-esquina': [520, null, true],
  'pasto-solo': [null, 160, false],
  'barro-cantaro-animales': [640, null, true],
  'flor-de-coco-chica': [380, null, true],
  'adorno-campana': [240, null, true],
  'adorno-estrella': [240, null, true],
  'adorno-mono': [340, null, true],
  // ronda 3: juego de guirnalda (mismo pino, esferas y luces)
  'guirnalda-recta': [null, 160, false],
  'esquina-izquierda': [720, null, true],
  'guirnalda-costado': [110, null, false],
  'cinta-dorada': [null, 70, false],
};

let total = 0;
for (const [nombre, [w, h, recortar]] of Object.entries(PIEZAS)) {
  const ent = path.join(ORIG, nombre + '.png');
  if (!fs.existsSync(ent)) { console.log('· falta', nombre); continue; }
  let img = sharp(ent);
  if (recortar) img = sharp(await img.trim({ threshold: 2 }).png().toBuffer());
  img = img.resize({ width: w || undefined, height: h || undefined, withoutEnlargement: true });
  const sal = path.join(SAL, nombre + '.webp');
  const info = await img.webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(sal);
  total += info.size;
  console.log('✓', (nombre + '.webp').padEnd(26), `${info.width}x${info.height}`, (info.size / 1024).toFixed(0) + ' KB');
}
console.log('Total', (total / 1024).toFixed(0) + ' KB');
