// Genera las ilustraciones SVG de la Navidad paraguaya en navidad/img/.
// Uso: node herramientas/generar-svg.mjs
// Todo es vectorial y liviano; las animaciones viven dentro de cada SVG.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'navidad', 'img');
fs.mkdirSync(DIR, { recursive: true });

// Azar con semilla: los dibujos salen siempre iguales
function azar(semilla) {
  let a = semilla >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f = (n) => Math.round(n * 10) / 10;
const svg = (w, h, cuerpo, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${extra}>${cuerpo}</svg>\n`;
const guardar = (nombre, contenido) => {
  fs.writeFileSync(path.join(DIR, nombre), contenido);
  console.log('✓', nombre, (contenido.length / 1024).toFixed(1) + ' KB');
};

// Punto de una curva cuadrática
const quad = (p0, c, p1, t) => [
  (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t ** 2 * p1[0],
  (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t ** 2 * p1[1],
];

// Estrella de 5 puntas
function estrella(cx, cy, r, fill, extra = '') {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push(`${f(cx + rr * Math.cos(ang))},${f(cy + rr * Math.sin(ang))}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}"${extra}/>`;
}

// ---------------------------------------------------------------------
// Flor de coco (inflorescencia del mbokaja): ramitas con granitos amarillos
// ---------------------------------------------------------------------
function florDeCoco({ x, y, escala = 1, angulo = 0, ramas = 8, semilla = 1, espata = true }) {
  const r = azar(semilla);
  const colores = ['#F6C431', '#EDB019', '#F9D65A', '#E3A214', '#FBE07A'];
  let out = `<g transform="translate(${x} ${y}) rotate(${angulo}) scale(${escala})">`;
  if (espata) {
    // la "canoa" de la espata, beige, detrás
    out += `<path d="M-6 0 C 40 -20 120 -10 170 40 C 120 20 50 18 -6 10 Z" fill="#D8BF8A"/>`;
    out += `<path d="M-6 3 C 50 -8 115 0 165 37" fill="none" stroke="#B89A5E" stroke-width="1.4"/>`;
  }
  for (let i = 0; i < ramas; i++) {
    const a = (-15 + (i * 95) / (ramas - 1)) * (Math.PI / 180);
    const largo = 85 + r() * 45;
    const p0 = [0, 0];
    const p1 = [Math.cos(a) * largo, Math.sin(a) * largo + 10];
    const c = [p1[0] * 0.5 - Math.sin(a) * 18, p1[1] * 0.5 - 22];
    out += `<path d="M0 0 Q${f(c[0])} ${f(c[1])} ${f(p1[0])} ${f(p1[1])}" fill="none" stroke="#C98F16" stroke-width="1.6" stroke-linecap="round"/>`;
    const n = 16 + Math.floor(r() * 8);
    for (let k = 0; k < n; k++) {
      const t = 0.18 + (k / n) * 0.84;
      const [px, py] = quad(p0, c, p1, t);
      const lado = k % 2 ? 1 : -1;
      const off = 2.5 + r() * 3;
      const col = colores[Math.floor(r() * colores.length)];
      const rot = (a * 180) / Math.PI + lado * 35;
      out += `<ellipse cx="${f(px + lado * off * Math.sin(a))}" cy="${f(py - lado * off * Math.cos(a))}" rx="${f(2.6 + r())}" ry="${f(1.5 + r() * 0.6)}" fill="${col}" transform="rotate(${f(rot)} ${f(px)} ${f(py)})"/>`;
    }
  }
  return out + '</g>';
}

// ---------------------------------------------------------------------
// Frutas y cosas del pesebre
// ---------------------------------------------------------------------
let idClip = 0;
function sandia(x, y, s = 1) {
  const id = 'sa' + idClip++;
  let o = `<g transform="translate(${x} ${y}) scale(${s})">`;
  o += `<defs><clipPath id="${id}"><ellipse cx="0" cy="0" rx="46" ry="32"/></clipPath></defs>`;
  o += `<ellipse cx="0" cy="0" rx="46" ry="32" fill="#3E8E3A"/>`;
  o += `<g clip-path="url(#${id})" fill="none" stroke="#1F5C24" stroke-width="7" stroke-linecap="round">`;
  for (let i = -4; i <= 4; i++) {
    const xx = i * 11;
    o += `<path d="M${xx} -34 C ${xx + 6} -16, ${xx - 6} 0, ${xx + 4} 16 S ${xx - 2} 30, ${xx + 3} 36"/>`;
  }
  o += `</g><ellipse cx="-16" cy="-14" rx="16" ry="7" fill="#fff" opacity=".18" transform="rotate(-18 -16 -14)"/>`;
  o += `<ellipse cx="0" cy="0" rx="46" ry="32" fill="none" stroke="#173F1A" stroke-width="1.2" opacity=".5"/>`;
  return o + '</g>';
}
function pina(x, y, s = 1) {
  const id = 'pi' + idClip++;
  let o = `<g transform="translate(${x} ${y}) scale(${s})">`;
  // corona
  const hojas = [[-18, -62, -4], [-8, -74, 0], [2, -80, 3], [12, -72, 6], [22, -58, 4], [-26, -50, -6], [30, -46, 6]];
  for (const [hx, hy, b] of hojas) {
    o += `<path d="M${b - 5} -26 Q ${hx * 0.4} ${hy * 0.6} ${hx} ${hy} Q ${hx * 0.3 + 4} ${hy * 0.5} ${b + 5} -26 Z" fill="${hx % 2 ? '#2F7D3A' : '#3F9A47'}"/>`;
  }
  o += `<defs><clipPath id="${id}"><ellipse cx="0" cy="0" rx="22" ry="30"/></clipPath></defs>`;
  o += `<ellipse cx="0" cy="0" rx="22" ry="30" fill="#E0A33A"/>`;
  o += `<g clip-path="url(#${id})" stroke="#9C6216" stroke-width="1.6" fill="none" opacity=".85">`;
  for (let i = -6; i <= 6; i++) o += `<path d="M${i * 8 - 30} -34 L${i * 8 + 30} 34"/><path d="M${i * 8 + 30} -34 L${i * 8 - 30} 34"/>`;
  o += `</g><ellipse cx="-8" cy="-10" rx="6" ry="12" fill="#fff" opacity=".18"/>`;
  return o + '</g>';
}
function melon(x, y, s = 1) {
  let o = `<g transform="translate(${x} ${y}) scale(${s})">`;
  o += `<ellipse cx="0" cy="0" rx="30" ry="24" fill="#F0CF5A"/>`;
  o += `<g fill="none" stroke="#C9A43A" stroke-width="1.4" opacity=".8"><path d="M-14 -21 Q -22 0 -14 21"/><path d="M0 -24 Q -4 0 0 24"/><path d="M14 -21 Q 20 0 14 21"/></g>`;
  o += `<ellipse cx="-10" cy="-9" rx="10" ry="6" fill="#fff" opacity=".25"/>`;
  return o + '</g>';
}
function naranja(x, y, r = 11) {
  return `<g><circle cx="${x}" cy="${y}" r="${r}" fill="#F08A1C"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#fff" opacity=".22"/><path d="M${x} ${y - r} q 5 -7 11 -4 q -5 6 -11 4z" fill="#3F8C3E"/></g>`;
}
function choclo(x, y, rot = 0, s = 1) {
  let o = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">`;
  o += `<path d="M-40 0 Q -20 -16 22 -10 L 40 0 L 22 10 Q -20 16 -40 0 Z" fill="#7FB04A"/>`;
  o += `<ellipse cx="2" cy="0" rx="34" ry="9" fill="#F5C842"/>`;
  for (let i = -28; i <= 30; i += 6) for (const yy of [-4, 0, 4]) o += `<circle cx="${i}" cy="${yy}" r="2" fill="#E2A92A" opacity=".8"/>`;
  o += `<path d="M-40 0 Q -18 12 18 9 Q -8 4 -40 0 Z" fill="#5E9A3A"/>`;
  return o + '</g>';
}
function cantaro(x, y, s = 1) {
  let o = `<g transform="translate(${x} ${y}) scale(${s})">`;
  o += `<path d="M-10 -46 L10 -46 L8 -36 Q 30 -26 28 -4 Q 24 18 0 20 Q -24 18 -28 -4 Q -30 -26 -8 -36 Z" fill="#B8613A"/>`;
  o += `<path d="M14 -34 Q 34 -34 28 -14" fill="none" stroke="#9C4E2D" stroke-width="5" stroke-linecap="round"/>`;
  o += `<ellipse cx="0" cy="-46" rx="12" ry="3" fill="#7E3D22"/><path d="M-24 -8 Q 0 0 24 -8" stroke="#E8A070" stroke-width="2" fill="none" opacity=".7"/>`;
  o += `<ellipse cx="-12" cy="-16" rx="5" ry="10" fill="#fff" opacity=".15"/>`;
  return o + '</g>';
}

// ---------------------------------------------------------------------
// Arbolito de estrellas (hilos de luces en triángulo, como en los patios)
// ---------------------------------------------------------------------
function arbolito({ x, base, alto, ancho, semilla = 7, hilos = 9, esc = 1, filas = 5 }) {
  const r = azar(semilla);
  const ax = x, ay = base - alto;
  let o = `<g class="arbolito">`;
  o += `<ellipse cx="${x}" cy="${ay + alto * 0.55}" rx="${ancho * 0.7}" ry="${alto * 0.6}" fill="url(#halo-arbol)"/>`;
  for (let i = 0; i < hilos; i++) {
    const bx = x - ancho / 2 + (ancho * i) / (hilos - 1);
    o += `<line x1="${ax}" y1="${ay}" x2="${f(bx)}" y2="${base}" stroke="#E9C46A" stroke-width=".8" opacity=".55"/>`;
    const n = Math.round(alto / 9);
    for (let k = 2; k <= n; k++) {
      const t = k / n;
      const px = ax + (bx - ax) * t, py = ay + (base - ay) * t;
      const d = (r() * 2.4).toFixed(2);
      o += `<circle cx="${f(px)}" cy="${f(py)}" r="1.5" fill="#FFE9A8" class="tl" style="animation-delay:-${d}s"/>`;
    }
  }
  // estrellas doradas en filas
  for (let fi = 1; fi <= filas; fi++) {
    const t = fi / (filas + 0.4);
    const yy = ay + alto * t;
    const semi = (ancho / 2) * t;
    const cant = fi + 1;
    for (let k = 0; k < cant; k++) {
      const xx = x - semi + (cant === 1 ? semi : (2 * semi * k) / (cant - 1));
      o += estrella(f(xx), f(yy), (6.5 + fi * 0.6) * esc, '#FFD866', ` class="te" style="animation-delay:-${(r() * 3).toFixed(2)}s"`);
    }
  }
  o += estrella(ax, ay - 4, 13 * Math.max(esc, .75), '#FFE38A', ' class="te-top"');
  return o + '</g>';
}
const estilosLuces = `<style>
.tl{animation:tl 2.4s ease-in-out infinite}
.te{animation:te 3s ease-in-out infinite}
.te-top{filter:drop-shadow(0 0 6px #ffd866)}
@keyframes tl{0%,100%{opacity:1}50%{opacity:.25}}
@keyframes te{0%,100%{opacity:1}50%{opacity:.6}}
@media (prefers-reduced-motion:reduce){.tl,.te{animation:none}}
</style>
<defs><radialGradient id="halo-arbol"><stop offset="0" stop-color="#FFD866" stop-opacity=".28"/><stop offset="1" stop-color="#FFD866" stop-opacity="0"/></radialGradient></defs>`;

// ---------------------------------------------------------------------
// Pasto (tira repetible) con paja seca, como la base del pesebre
// ---------------------------------------------------------------------
function tiraPasto(semilla, ancho, alto) {
  const r = azar(semilla);
  const hojas = (n, colores, hMin, hMax, clase) => {
    let o = `<g class="${clase}">`;
    for (let i = 0; i < n; i++) {
      const x = r() * ancho;
      const h = hMin + r() * (hMax - hMin);
      const w = 1.6 + r() * 2.2;
      const lean = (r() - 0.5) * 16;
      const col = colores[Math.floor(r() * colores.length)];
      for (const dx of [0, -ancho, ancho]) {
        const xx = x + dx;
        if (xx < -20 || xx > ancho + 20) continue;
        o += `<path d="M${f(xx - w)} ${alto} Q${f(xx + lean * 0.35)} ${f(alto - h * 0.6)} ${f(xx + lean)} ${f(alto - h)} Q${f(xx + lean * 0.35 + w * 0.4)} ${f(alto - h * 0.5)} ${f(xx + w)} ${alto} Z" fill="${col}"/>`;
      }
    }
    return o + '</g>';
  };
  let o = `<style>.p2{animation:sway 5s ease-in-out infinite;transform-origin:50% 100%;transform-box:view-box}@keyframes sway{0%,100%{transform:skewX(0)}50%{transform:skewX(-3deg)}}@media (prefers-reduced-motion:reduce){.p2{animation:none}}</style>`;
  o += `<rect x="0" y="${alto - 8}" width="${ancho}" height="8" fill="#1E4D22"/>`;
  o += hojas(70, ['#1F5223', '#245E28', '#1A4A1E'], alto * 0.35, alto * 0.8, 'p1');
  // paja seca
  let paja = '<g stroke-linecap="round">';
  for (let i = 0; i < 26; i++) {
    const x = r() * ancho, y = alto - 2 - r() * 9, l = 10 + r() * 16, a = (r() - 0.5) * 0.7;
    const col = ['#D9B86A', '#C9A452', '#E6CC86'][Math.floor(r() * 3)];
    paja += `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x + Math.cos(a) * l)}" y2="${f(y + Math.sin(a) * l)}" stroke="${col}" stroke-width="1.3"/>`;
  }
  o += paja + '</g>';
  o += hojas(60, ['#2E7A32', '#3A8C3A', '#4FA444', '#337F36'], alto * 0.3, alto * 0.95, 'p2');
  return o;
}

// ---------------------------------------------------------------------
// 1) Guirnalda del header: "lluvia" roja + hilo dorado + luces + esferas
//    Esferas rojas, blancas y azules (colores de la bandera)
// ---------------------------------------------------------------------
function guirnaldaHeader() {
  const W = 240, H = 64;
  let o = `<style>
  .lz{animation:lz 1.8s ease-in-out infinite}
  .lz.b{animation-delay:-.9s}
  @keyframes lz{0%,100%{opacity:1}50%{opacity:.35}}
  @media (prefers-reduced-motion:reduce){.lz{animation:none}}
  </style>
  <defs><radialGradient id="g-roja" cx=".35" cy=".3"><stop offset="0" stop-color="#FF6B70"/><stop offset=".6" stop-color="#C4161C"/><stop offset="1" stop-color="#7E0B10"/></radialGradient>
  <radialGradient id="g-azul" cx=".35" cy=".3"><stop offset="0" stop-color="#6E9BFF"/><stop offset=".6" stop-color="#1F4FB8"/><stop offset="1" stop-color="#102C6E"/></radialGradient>
  <radialGradient id="g-blanca" cx=".35" cy=".3"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".7" stop-color="#E8ECF2"/><stop offset="1" stop-color="#A9B3C2"/></radialGradient></defs>`;
  const swag = (x0) => `M${x0} 4 Q${x0 + 60} 44 ${x0 + 120} 4`;
  const swagOro = (x0) => `M${x0} 2 Q${x0 + 60} 34 ${x0 + 120} 2`;
  for (const x0 of [0, 120]) {
    // hilo dorado
    o += `<path d="${swagOro(x0)}" fill="none" stroke="#B8862B" stroke-width="2"/>`;
    o += `<path d="${swagOro(x0)}" fill="none" stroke="#F2CD6B" stroke-width="7" stroke-dasharray=".9 1.9"/>`;
    // lluvia roja
    o += `<path d="${swag(x0)}" fill="none" stroke="#8E0F14" stroke-width="5"/>`;
    o += `<path d="${swag(x0)}" fill="none" stroke="#D8262E" stroke-width="13" stroke-dasharray="1.1 1.5"/>`;
    o += `<path d="${swag(x0)}" fill="none" stroke="#FF8C91" stroke-width="10" stroke-dasharray=".6 4.2" opacity=".85"/>`;
  }
  // luces sobre la lluvia
  const colLuz = ['#FFD54F', '#FFFFFF', '#7CFFB0', '#FF6B70'];
  let n = 0;
  for (const x0 of [0, 120]) {
    for (const t of [0.18, 0.36, 0.64, 0.82]) {
      const [px, py] = quad([x0, 4], [x0 + 60, 44], [x0 + 120, 4], t);
      const col = colLuz[n % 4];
      o += `<g class="lz${n % 2 ? ' b' : ''}"><circle cx="${f(px)}" cy="${f(py + 7)}" r="6" fill="${col}" opacity=".35"/><ellipse cx="${f(px)}" cy="${f(py + 7)}" rx="2.4" ry="3.4" fill="${col}"/></g>`;
      n++;
    }
  }
  // esferas colgando del medio de cada curva
  const esfera = (x, col) => `<line x1="${x}" y1="24" x2="${x}" y2="36" stroke="#B8862B" stroke-width="1.2"/><rect x="${x - 3}" y="34" width="6" height="4" rx="1" fill="#D9AE4C"/><circle cx="${x}" cy="46" r="9" fill="url(#g-${col})"/><ellipse cx="${x - 3}" cy="42.5" rx="2.4" ry="1.5" fill="#fff" opacity=".7"/>`;
  o += esfera(60, 'roja') + esfera(180, 'azul');
  // moño en cada unión
  for (const x of [0, 120, 240]) {
    o += `<g transform="translate(${x} 6)"><path d="M0 0 L-11 -6 Q-13 0 -11 6 Z" fill="#C4161C"/><path d="M0 0 L11 -6 Q13 0 11 6 Z" fill="#C4161C"/><path d="M-1 1 L-6 14 M1 1 L6 14" stroke="#A01217" stroke-width="3" stroke-linecap="round"/><circle r="3" fill="#E0B04B"/></g>`;
  }
  return svg(W, H, o);
}

// ---------------------------------------------------------------------
// 2) Guirnalda lateral (vertical, repetible)
// ---------------------------------------------------------------------
function guirnaldaLateral() {
  const W = 44, H = 220;
  let o = `<defs><radialGradient id="r" cx=".35" cy=".3"><stop offset="0" stop-color="#FF6B70"/><stop offset=".6" stop-color="#C4161C"/><stop offset="1" stop-color="#7E0B10"/></radialGradient>
  <radialGradient id="a" cx=".35" cy=".3"><stop offset="0" stop-color="#6E9BFF"/><stop offset=".6" stop-color="#1F4FB8"/><stop offset="1" stop-color="#102C6E"/></radialGradient>
  <radialGradient id="b" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#E8ECF2"/><stop offset="1" stop-color="#A9B3C2"/></radialGradient></defs>
  <style>.lz{animation:lz 2s ease-in-out infinite}.lz.b{animation-delay:-1s}@keyframes lz{0%,100%{opacity:1}50%{opacity:.35}}@media (prefers-reduced-motion:reduce){.lz{animation:none}}</style>`;
  const p = `M14 0 Q34 55 14 110 Q-6 165 14 220`;
  const po = `M24 0 Q2 55 24 110 Q46 165 24 220`;
  o += `<path d="${po}" fill="none" stroke="#B8862B" stroke-width="2"/><path d="${po}" fill="none" stroke="#F2CD6B" stroke-width="7" stroke-dasharray=".9 1.9"/>`;
  o += `<path d="${p}" fill="none" stroke="#8E0F14" stroke-width="5"/><path d="${p}" fill="none" stroke="#D8262E" stroke-width="13" stroke-dasharray="1.1 1.5"/><path d="${p}" fill="none" stroke="#FF8C91" stroke-width="10" stroke-dasharray=".6 4.2" opacity=".85"/>`;
  const bola = (x, y, id) => `<circle cx="${x}" cy="${y}" r="7.5" fill="url(#${id})"/><ellipse cx="${x - 2.5}" cy="${y - 3}" rx="2" ry="1.3" fill="#fff" opacity=".7"/><rect x="${x - 2.5}" y="${y - 10}" width="5" height="3.5" rx="1" fill="#D9AE4C"/>`;
  o += bola(30, 62, 'a') + bola(10, 168, 'b');
  const luces = [[18, 25, '#FFD54F'], [22, 92, '#7CFFB0'], [12, 135, '#FFFFFF'], [8, 200, '#FF6B70']];
  luces.forEach(([x, y, c], i) => { o += `<g class="lz${i % 2 ? ' b' : ''}"><circle cx="${x}" cy="${y}" r="6" fill="${c}" opacity=".35"/><circle cx="${x}" cy="${y}" r="2.8" fill="${c}"/></g>`; });
  return svg(W, H, o);
}

// ---------------------------------------------------------------------
// 3) Flor de coco colgando de la esquina del header
// ---------------------------------------------------------------------
function cocoEsquina() {
  let o = florDeCoco({ x: 4, y: 6, escala: 0.62, angulo: 28, ramas: 9, semilla: 11 });
  o += florDeCoco({ x: 0, y: 14, escala: 0.48, angulo: 62, ramas: 6, semilla: 23, espata: false });
  return svg(150, 140, o);
}

// ---------------------------------------------------------------------
// 4) Tira de pasto para el borde de abajo del viewport
// ---------------------------------------------------------------------
const pasto = () => svg(320, 46, tiraPasto(5, 320, 46));

// ---------------------------------------------------------------------
// 5) Esquina de abajo: arbolito + frutas + flor de coco sobre el pasto
// ---------------------------------------------------------------------
function esquina() {
  let o = estilosLuces;
  o += arbolito({ x: 62, base: 150, alto: 132, ancho: 92, semilla: 3, hilos: 8, esc: .55, filas: 4 });
  o += florDeCoco({ x: 118, y: 118, escala: 0.34, angulo: -70, ramas: 7, semilla: 4, espata: true });
  o += sandia(142, 136, 0.5);
  o += pina(190, 132, 0.56);
  o += melon(226, 142, 0.5);
  o += naranja(110, 146, 7) + naranja(250, 150, 6);
  return svg(270, 160, o);
}

// ---------------------------------------------------------------------
// 6) Pesebre paraguayo (escena grande para antes del footer)
// ---------------------------------------------------------------------
function pesebre() {
  const W = 1200, H = 470, suelo = 432;
  const r = azar(99);
  let o = estilosLuces;
  o += `<defs>
    <radialGradient id="luz-pesebre" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#FFD98A" stop-opacity=".55"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient>
    <radialGradient id="luz-estrella"><stop offset="0" stop-color="#FFF6D6" stop-opacity=".95"/><stop offset=".25" stop-color="#FFE08A" stop-opacity=".45"/><stop offset="1" stop-color="#FFE08A" stop-opacity="0"/></radialGradient>
    <linearGradient id="interior" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A170C"/><stop offset="1" stop-color="#5A3517"/></linearGradient>
    <linearGradient id="techo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C99B4E"/><stop offset="1" stop-color="#8C6326"/></linearGradient>
    <radialGradient id="halo"><stop offset=".55" stop-color="#FFE08A" stop-opacity=".9"/><stop offset="1" stop-color="#FFE08A" stop-opacity="0"/></radialGradient>
  </defs>
  <style>.brillo{animation:brillo 4s ease-in-out infinite;transform-origin:600px 46px}@keyframes brillo{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.8;transform:scale(1.08)}}@media (prefers-reduced-motion:reduce){.brillo{animation:none}}</style>`;

  // Estrella de Belén
  o += `<g class="brillo"><circle cx="600" cy="46" r="70" fill="url(#luz-estrella)"/>`;
  o += `<path d="M600 6 L605 40 L640 46 L605 52 L600 86 L595 52 L560 46 L595 40 Z" fill="#FFF3C4"/>`;
  o += `<path d="M600 30 L603 43 L616 46 L603 49 L600 62 L597 49 L584 46 L597 43 Z" fill="#fff"/></g>`;

  // plantas de fondo (hojas grandes, tipo banano / taro)
  const hoja = (x, y, l, ang, col) => `<path transform="translate(${x} ${y}) rotate(${ang})" d="M0 0 Q ${l * 0.35} ${-l * 0.32} ${l} 0 Q ${l * 0.35} ${l * 0.32} 0 0 Z" fill="${col}"/><path transform="translate(${x} ${y}) rotate(${ang})" d="M0 0 L${l * 0.95} 0" stroke="#1C4A22" stroke-width="1.5" opacity=".6"/>`;
  const mata = (x, y, esc, semilla) => {
    const rr = azar(semilla); let m = '';
    for (let i = 0; i < 9; i++) m += hoja(x, y, (70 + rr() * 60) * esc, -170 + i * 20 + rr() * 10, ['#2C6B34', '#3A8040', '#24592B', '#46914A'][i % 4]);
    return m;
  };
  o += mata(165, 418, 1.15, 1) + mata(260, 425, 0.8, 2) + mata(965, 422, 0.9, 3);

  // ranchito: fondo, postes y techo de paja
  o += `<ellipse cx="600" cy="330" rx="330" ry="170" fill="url(#luz-pesebre)"/>`;
  o += `<path d="M372 190 L828 190 L828 ${suelo} L372 ${suelo} Z" fill="url(#interior)" opacity=".85"/>`;
  const poste = (x) => `<rect x="${x - 9}" y="170" width="18" height="${suelo - 170}" fill="#6B4320"/><rect x="${x - 9}" y="170" width="5" height="${suelo - 170}" fill="#8A5A2C"/><path d="M${x - 9} 260 l18 6 M${x - 9} 340 l18 -5" stroke="#4E2F14" stroke-width="1.5"/>`;
  o += poste(380) + poste(820);
  o += `<rect x="360" y="176" width="480" height="12" rx="4" fill="#7A4D24"/>`;
  // techo
  o += `<path d="M300 210 L600 96 L900 210 L870 222 L600 126 L330 222 Z" fill="url(#techo)"/>`;
  let paja = '<g stroke-linecap="round">';
  for (let i = 0; i < 260; i++) {
    const lado = r() < 0.5 ? -1 : 1;
    const t = r();
    const x0 = 600 + lado * t * 290;
    const y0 = 100 + t * 108;
    const l = 22 + r() * 30;
    const ang = lado < 0 ? 2.75 + (r() - 0.5) * 0.25 : 0.39 + (r() - 0.5) * 0.25;
    const col = ['#D9B36A', '#B98A3E', '#E8CB8A', '#9E7330', '#CFA458'][Math.floor(r() * 5)];
    paja += `<line x1="${f(x0)}" y1="${f(y0)}" x2="${f(x0 + Math.cos(ang) * l * (lado < 0 ? -1 : 1) * -1)}" y2="${f(y0 + Math.sin(Math.abs(ang)) * l * 0.55 + l * 0.25)}" stroke="${col}" stroke-width="${f(1.2 + r() * 1.4)}"/>`;
  }
  // flecos del alero
  for (let x = 300; x <= 900; x += 5) {
    const y = x < 600 ? 210 + (x - 300) * 0.04 : 222 - (x - 600) * 0.04;
    paja += `<line x1="${x}" y1="${f(y - 6)}" x2="${f(x + (r() - 0.5) * 6)}" y2="${f(y + 8 + r() * 14)}" stroke="${['#C99B4E', '#E2C27E', '#A57A36'][x % 3]}" stroke-width="2"/>`;
  }
  o += paja + '</g>';
  o += `<path d="M596 92 L604 92 L604 104 L596 104 Z" fill="#6B4320"/>`;

  // flor de coco sobre el techo (como en los pesebres de verdad)
  o += florDeCoco({ x: 430, y: 150, escala: 1.05, angulo: -20, ramas: 11, semilla: 41 });
  o += florDeCoco({ x: 470, y: 140, escala: 0.8, angulo: 8, ramas: 8, semilla: 42, espata: false });

  // Buey (de fondo)
  o += `<g transform="translate(548 300)">
    <path d="M-60 40 Q -70 0 -30 -8 L 20 -6 Q 46 0 40 40 Z" fill="#7A4A2A"/>
    <path d="M14 -20 Q 40 -24 46 0 Q 50 24 34 30 Q 18 34 10 18 Q 2 0 14 -20 Z" fill="#9A6038"/>
    <ellipse cx="34" cy="24" rx="12" ry="8" fill="#E2B591"/>
    <path d="M14 -18 Q 0 -34 -8 -26 Q 2 -24 8 -12 Z M44 -16 Q 58 -32 66 -22 Q 56 -22 46 -8 Z" fill="#EFE3C8"/>
    <ellipse cx="6" cy="-4" rx="9" ry="4" fill="#7A4A2A" transform="rotate(-25 6 -4)"/>
    <ellipse cx="52" cy="-2" rx="9" ry="4" fill="#7A4A2A" transform="rotate(25 52 -2)"/>
    <circle cx="24" cy="4" r="2.2" fill="#2A170C"/><circle cx="40" cy="5" r="2.2" fill="#2A170C"/>
  </g>`;

  // Pesebre con paja y el Niño
  o += `<g transform="translate(600 392)">
    <ellipse cx="0" cy="-26" rx="58" ry="40" fill="url(#halo)" opacity=".7"/>
    <path d="M-52 -14 L52 -14 L40 22 L-40 22 Z" fill="#7A4D24"/>
    <path d="M-52 -14 L52 -14 L48 -4 L-48 -4 Z" fill="#9A6634"/>
    <path d="M-36 22 L-44 40 M36 22 L44 40" stroke="#5E3A1A" stroke-width="6" stroke-linecap="round"/>
    <path d="M-56 -14 Q -40 -30 -20 -20 Q 0 -34 22 -20 Q 40 -30 56 -14 Z" fill="#E2C27E"/>`;
  for (let i = 0; i < 26; i++) {
    const x = -54 + r() * 108, y = -16 - r() * 8, a = (r() - 0.5) * 1.4;
    o += `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x + Math.cos(a) * 14)}" y2="${f(y + Math.sin(a) * 6)}" stroke="${['#D9B36A', '#C99B4E', '#F0D898'][i % 3]}" stroke-width="1.6" stroke-linecap="round"/>`;
  }
  o += `<ellipse cx="4" cy="-26" rx="30" ry="12" fill="#FBF7EE"/>
    <path d="M-20 -30 Q 4 -20 30 -28" stroke="#E4DCCB" stroke-width="2" fill="none"/>
    <circle cx="-26" cy="-30" r="10" fill="#E7B48C"/>
    <circle cx="-26" cy="-30" r="15" fill="none" stroke="#FFD866" stroke-width="2.4" opacity=".9"/>
    <path d="M-34 -34 Q -26 -44 -18 -34" fill="#5A3517"/>
  </g>`;

  // María (arrodillada, manto azul)
  o += `<g transform="translate(500 410)">
    <path d="M-44 22 Q -50 -40 -12 -92 Q 10 -108 28 -88 Q 50 -50 44 22 Z" fill="#2D5FA8"/>
    <path d="M-30 22 Q -26 -30 -4 -66 Q 14 -70 24 -50 Q 34 -16 30 22 Z" fill="#C0394B"/>
    <path d="M-44 22 Q -50 -40 -12 -92 Q -24 -40 -22 22 Z" fill="#244E8C"/>
    <circle cx="8" cy="-82" r="14" fill="#E7B48C"/>
    <path d="M-10 -80 Q -6 -104 12 -100 Q 30 -96 26 -76 Q 22 -96 8 -96 Q -4 -96 -10 -80 Z" fill="#2D5FA8"/>
    <path d="M-6 -78 Q 6 -92 22 -80" fill="#3B2414"/>
    <path d="M22 -44 Q 34 -56 30 -66 Q 24 -60 16 -50 Z" fill="#E7B48C"/>
    <g fill="#F2E6C4">${[[-24, -20], [-14, 4], [-30, 8], [-6, -40], [32, -6]].map(([x, y]) => estrella(x, y, 3, '#F2E6C4')).join('')}</g>
  </g>`;

  // José (de pie, sombrero de paja y bastón)
  o += `<g transform="translate(712 412)">
    <path d="M34 20 L44 -150" stroke="#5E3A1A" stroke-width="5" stroke-linecap="round"/>
    <path d="M44 -150 Q 54 -160 48 -170" stroke="#5E3A1A" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M-34 20 Q -38 -60 -18 -104 Q 0 -116 20 -104 Q 38 -60 34 20 Z" fill="#8A5530"/>
    <path d="M-10 20 Q -14 -50 0 -100 Q 14 -50 10 20 Z" fill="#D9C7A1"/>
    <path d="M-34 20 Q -38 -60 -18 -104 Q -26 -50 -20 20 Z" fill="#6E4224"/>
    <path d="M18 -80 Q 34 -72 40 -60 Q 30 -62 22 -66 Z" fill="#E7B48C"/>
    <circle cx="0" cy="-118" r="14" fill="#E7B48C"/>
    <path d="M-13 -116 Q -12 -96 0 -94 Q 12 -96 13 -116 Q 6 -108 0 -108 Q -6 -108 -13 -116 Z" fill="#3B2414"/>
    <ellipse cx="0" cy="-128" rx="30" ry="6" fill="#D8B45C"/>
    <path d="M-15 -128 Q -14 -146 0 -146 Q 14 -146 15 -128 Z" fill="#E2C27E"/>
    <path d="M-15 -132 L15 -132" stroke="#A0322E" stroke-width="3"/>
  </g>`;

  // Ovejita
  o += `<g transform="translate(430 412)">`;
  for (const [x, y, rr] of [[-18, -10, 12], [-4, -16, 13], [12, -12, 12], [-10, 0, 12], [8, 0, 12], [22, -4, 10]]) o += `<circle cx="${x}" cy="${y}" r="${rr}" fill="#F7F4EC"/>`;
  o += `<ellipse cx="-30" cy="-16" rx="9" ry="11" fill="#3A332E"/><ellipse cx="-38" cy="-20" rx="5" ry="3" fill="#3A332E" transform="rotate(-20 -38 -20)"/><path d="M-12 10 L-12 22 M10 10 L10 22" stroke="#3A332E" stroke-width="4" stroke-linecap="round"/></g>`;

  // Gallina
  o += `<g transform="translate(780 418)"><ellipse cx="0" cy="-8" rx="17" ry="13" fill="#F4EEE2"/><circle cx="14" cy="-22" r="8" fill="#F4EEE2"/><path d="M12 -30 q 3 -7 6 0 q 3 -6 5 2 z" fill="#D2232A"/><path d="M21 -22 l7 2 l-7 2 z" fill="#E8A23A"/><path d="M14 -16 q 3 5 0 7" fill="#D2232A"/><path d="M-16 -12 q -12 -10 -8 -22 q 6 8 12 10 z" fill="#E9E0CC"/><path d="M-4 4 L-4 12 M4 4 L4 12" stroke="#E8A23A" stroke-width="2.4"/></g>`;

  // Cántaro y canasta de frutas
  o += cantaro(850, 424, 0.95);

  // Arbolito de estrellas a la derecha
  o += arbolito({ x: 1060, base: 428, alto: 300, ancho: 190, semilla: 8, hilos: 13 });

  // Suelo: pasto y paja
  o += `<path d="M0 ${suelo} Q 300 ${suelo - 14} 600 ${suelo - 6} Q 900 ${suelo + 2} 1200 ${suelo - 10} L1200 ${H} L0 ${H} Z" fill="#2B6A2F"/>`;
  let base = '<g stroke-linecap="round">';
  for (let i = 0; i < 160; i++) {
    const x = 300 + r() * 600, y = suelo - 6 + r() * 16, l = 10 + r() * 18, a = (r() - 0.5) * 0.8;
    base += `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x + Math.cos(a) * l)}" y2="${f(y + Math.sin(a) * l * 0.4)}" stroke="${['#D9B36A', '#E8CB8A', '#C49A4C'][i % 3]}" stroke-width="1.5"/>`;
  }
  o += base + '</g>';
  for (let i = 0; i < 220; i++) {
    const x = r() * W, h = 8 + r() * 20, lean = (r() - 0.5) * 10, y = suelo + 4 + r() * 22;
    o += `<path d="M${f(x - 2)} ${f(y)} Q${f(x + lean * 0.3)} ${f(y - h * 0.6)} ${f(x + lean)} ${f(y - h)} Q${f(x + lean * 0.3 + 1)} ${f(y - h * 0.5)} ${f(x + 2)} ${f(y)} Z" fill="${['#2E7A32', '#3A8C3A', '#4FA444', '#24602A'][i % 4]}"/>`;
  }

  // Frutas al frente (las ofrendas: sandía, piña, melón, naranjas, choclo)
  o += sandia(285, 440, 1) + pina(355, 438, 0.9);
  o += naranja(410, 452, 12) + naranja(432, 458, 11);
  o += melon(905, 446, 0.95) + choclo(820, 456, -8, 0.95) + choclo(845, 462, 6, 0.9);
  o += naranja(960, 456, 11) + naranja(980, 462, 10);
  o += sandia(1010, 452, 0.6);

  return svg(W, H, o, ' role="img" aria-label="Pesebre paraguayo con flor de coco, frutas y arbolito de estrellas"');
}

// ---------------------------------------------------------------------
// 7) Cielo estrellado (tile repetible para el fondo)
// ---------------------------------------------------------------------
function cielo() {
  const W = 420, H = 420; const r = azar(2026);
  let o = `<style>.e{animation:e 3.5s ease-in-out infinite}@keyframes e{0%,100%{opacity:1}50%{opacity:.25}}@media (prefers-reduced-motion:reduce){.e{animation:none}}</style>`;
  for (let i = 0; i < 70; i++) {
    const x = r() * W, y = r() * H, rr = r() < 0.85 ? 0.6 + r() * 0.7 : 1.4 + r() * 0.6;
    const anim = r() < 0.35 ? ` class="e" style="animation-delay:-${(r() * 3.5).toFixed(2)}s"` : '';
    o += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="#fff" opacity="${(0.45 + r() * 0.55).toFixed(2)}"${anim}/>`;
  }
  return svg(W, H, o);
}

guardar('cielo.svg', cielo());
