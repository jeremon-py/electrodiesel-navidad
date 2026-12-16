// Genera la guirnalda de pino (pino + luces cálidas + esferitas en una sola pieza).
//   navidad/img/guirnalda-recta.svg    → tira horizontal repetible (240 × 60)
//   navidad/img/guirnalda-esquina.svg  → esquina izquierda: viene horizontal,
//                                        dobla en curva y baja por el costado,
//                                        afinándose hasta terminar (160 × 340).
//                                        La derecha es la misma espejada.
// Uso: node herramientas/generar-guirnalda.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SAL = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'navidad', 'img');

let semilla = 7;
const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
const entre = (a, b) => a + azar() * (b - a);
const VERDES = ['#082717', '#0C3520', '#114629', '#175833', '#1E6A3D', '#2B7D49', '#3D9258'];

const DEFS = `<defs>
<radialGradient id="rojo" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FF9090"/><stop offset=".35" stop-color="#D8222A"/><stop offset="1" stop-color="#6E0910"/></radialGradient>
<radialGradient id="oro" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFF6CF"/><stop offset=".4" stop-color="#E2B54E"/><stop offset="1" stop-color="#83590F"/></radialGradient>
<radialGradient id="luz"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#FFF1BF"/><stop offset="1" stop-color="#FFC75A"/></radialGradient>
<radialGradient id="halo"><stop offset="0" stop-color="#FFE29A" stop-opacity=".75"/><stop offset="1" stop-color="#FFE29A" stop-opacity="0"/></radialGradient>
</defs>`;

// Recorre un camino muestreado [{x,y,tx,ty,grosor}] y pone agujas, esferas y luces.
// grosor (0–1) afina la rama: en la punta de la esquina baja a 0.
function guirnalda(camino, { densidad = 10, cadaEsfera = 52, cadaLuz = 58, desfase = 0 } = {}) {
  const agujas = [], esferas = [], luces = [];
  const total = camino.length;
  for (let i = 0; i < total; i++) {
    const p = camino[i];
    if (p.grosor <= 0.02) continue;
    const nx = -p.ty, ny = p.tx;  // normal
    const n = Math.round(densidad * p.grosor + azar());
    for (let k = 0; k < n; k++) {
      const off = entre(-7, 7) * p.grosor;
      const bx = p.x + nx * off, by = p.y + ny * off;
      const lado = azar() < 0.5 ? -1 : 1;
      const ang = entre(20, 70) * Math.PI / 180;
      const largo = entre(10, 19) * (0.45 + 0.55 * p.grosor);
      const dir = azar() < 0.5 ? -1 : 1;
      const dx = (p.tx * Math.cos(ang) * dir + nx * Math.sin(ang) * lado) * largo;
      const dy = (p.ty * Math.cos(ang) * dir + ny * Math.sin(ang) * lado) * largo;
      const capa = azar();
      agujas.push({ x1: bx, y1: by, x2: bx + dx, y2: by + dy, capa,
        color: VERDES[Math.min(VERDES.length - 1, Math.floor(capa * VERDES.length))],
        grosor: entre(.9, 1.5) });
    }
    const s = i + desfase;
    if (p.grosor > .45 && s % cadaEsfera === 0) {
      const lado = (s / cadaEsfera) % 2 ? 1 : -1;
      esferas.push({ x: p.x + nx * 6 * lado, y: p.y + ny * 6 * lado,
        r: (s / cadaEsfera) % 3 === 1 ? 6 : 7.4 * p.grosor + .6, c: (s / cadaEsfera) % 2 ? 'oro' : 'rojo' });
    }
    if (p.grosor > .3 && (s + 22) % cadaLuz === 0) {
      const lado = ((s + 22) / cadaLuz) % 2 ? 1 : -1;
      luces.push({ x: p.x + nx * 5 * lado, y: p.y + ny * 5 * lado });
    }
  }
  agujas.sort((a, b) => a.capa - b.capa);
  const mitad = Math.floor(agujas.length * .9);
  const linea = (a) => `<line x1="${a.x1.toFixed(1)}" y1="${a.y1.toFixed(1)}" x2="${a.x2.toFixed(1)}" y2="${a.y2.toFixed(1)}" stroke="${a.color}" stroke-width="${a.grosor.toFixed(2)}"/>`;
  // esferas entre las capas de agujas, así quedan "metidas" en el pino
  return `<g stroke-linecap="round">${agujas.slice(0, mitad).map(linea).join('')}</g>`
    + esferas.map((e) => `<circle cx="${e.x.toFixed(1)}" cy="${e.y.toFixed(1)}" r="${e.r.toFixed(1)}" fill="url(#${e.c})"/>`).join('')
    + `<g stroke-linecap="round">${agujas.slice(mitad).map(linea).join('')}</g>`
    + luces.map((l) => `<circle cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" r="10" fill="url(#halo)"/><circle cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" r="2.8" fill="url(#luz)"/>`).join('');
}

// ── tira horizontal repetible ──
{
  const L = 240, H = 72, C = 36;
  const camino = [];
  for (let x = 0; x < L; x++) camino.push({ x, y: C + Math.sin(x / L * Math.PI * 2) * 1.5, tx: 1, ty: 0, grosor: 1 });
  semilla = 7;
  // se dibuja tres veces corrida un tramo para que empalme sin corte
  const cuerpo = guirnalda(camino, { desfase: 20 });
  fs.writeFileSync(path.join(SAL, 'guirnalda-recta.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${H}" viewBox="0 0 ${L} ${H}">${DEFS}`
    + `<g transform="translate(-${L} 0)">${cuerpo}</g>${cuerpo}<g transform="translate(${L} 0)">${cuerpo}</g></svg>`);
}

// ── esquina izquierda: horizontal → curva → baja por el costado ──
{
  const W = 180, H = 360, C = 36, R = 74, X = 28;   // X: eje de la bajada
  const camino = [];
  // tramo horizontal (entra desde la derecha, se funde con la tira)
  for (let x = W + 10; x >= X + R; x--) camino.push({ x, y: C, tx: -1, ty: 0, grosor: 1 });
  // curva de 90°
  const pasos = Math.round(Math.PI / 2 * R);
  for (let i = 1; i <= pasos; i++) {
    const a = -Math.PI / 2 - (i / pasos) * Math.PI / 2;     // de arriba hacia la izquierda
    const cx = X + R, cy = C + R;
    camino.push({ x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, tx: Math.sin(a) * -1 * -1 * -1, ty: Math.cos(a) * -1, grosor: 1 });
  }
  // bajada, que se afina hasta terminar en punta
  const largo = H - (C + R) - 14;
  for (let i = 1; i <= largo; i++) {
    const t = i / largo;
    camino.push({ x: X + Math.sin(i / 40) * 1.2, y: C + R + i, tx: 0, ty: 1, grosor: Math.max(0, 1 - Math.pow(t, 1.6)) });
  }
  // tangentes de la curva calculadas por diferencias (más simple y exacto)
  for (let i = 1; i < camino.length - 1; i++) {
    const dx = camino[i + 1].x - camino[i - 1].x, dy = camino[i + 1].y - camino[i - 1].y;
    const m = Math.hypot(dx, dy) || 1;
    camino[i].tx = dx / m; camino[i].ty = dy / m;
  }
  semilla = 11;
  fs.writeFileSync(path.join(SAL, 'guirnalda-esquina.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}${guirnalda(camino, { desfase: 9 })}</svg>`);
}

const viejo = path.join(SAL, 'guirnalda-costado.svg');
if (fs.existsSync(viejo)) fs.unlinkSync(viejo);
console.log('✓ guirnalda-recta.svg y guirnalda-esquina.svg');
