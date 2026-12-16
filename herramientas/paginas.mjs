// Arma las páginas de la vista previa a partir de los snapshots del sitio real.
// Lo usan el visor local (server.mjs) y el armado para Vercel (armar-vercel.mjs),
// así las dos versiones quedan iguales.
//
//   /          home navideña
//   /carrito   carrito simulado            (diseño normal del sitio)
//   /checkout  checkout simulado           (diseño normal del sitio)
//   /gracias   confirmación de pedido navideña
//
// La simulación (navidad/simulacion/) NO habla con la tienda: no crea pedidos
// ni cobra nada. Solo sirve para recorrer el flujo en la vista previa.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ORIGEN = 'https://www.electrodiesel.com.py';
export const NAV = path.join(RAIZ, 'navidad');
const SNAP = path.join(RAIZ, 'snapshot');

const ANALITICA = /googletagmanager|gtag\(|clarity|fbq|facebook|connect\.facebook|hotjar|dataLayer/;
const SIMULADAS = 'carrito|checkout|gracias';

export function parcial(nombre) {
  // Los parciales se escriben como .html.erb pero sin Ruby: solo comentarios <%# %>
  const src = fs.readFileSync(path.join(NAV, nombre), 'utf8');
  const sinComentarios = src.replace(/<%#[\s\S]*?%>/g, '');
  if (/<%/.test(sinComentarios)) throw new Error(`${nombre} tiene código Ruby; no se puede renderizar`);
  return sinComentarios;
}
const leerNav = (rel) => fs.readFileSync(path.join(NAV, rel), 'utf8');

// modo: 'local' (visor, con recarga) o 'vercel' (estático)
function limpiar(html, modo) {
  html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (s) => (ANALITICA.test(s) ? '' : s));
  html = html.replace(/<noscript>[\s\S]*?<\/noscript>/gi, (s) => (ANALITICA.test(s) ? '' : s));
  // URLs absolutas a producción → relativas (los recursos se traen por proxy)
  html = html.split(ORIGEN + '/').join('/').split('https://electrodiesel.com.py/').join('/');
  // el carrito del header lleva al carrito simulado
  html = html.replace(/href="\/site\/cart"/g, 'href="/carrito"');
  if (modo === 'vercel') {
    // links y formularios → al sitio real, salvo las páginas simuladas
    const pagina = new RegExp(`(<a\\b[^>]*\\shref=")\\/(?!\\/|(?:${SIMULADAS})\\b)`, 'gi');
    html = html.replace(pagina, `$1${ORIGEN}/`);
    html = html.replace(/(<form\b[^>]*\saction=")\/(?!\/)/gi, `$1${ORIGEN}/`);
    html = html.replace('</head>', '<meta name="robots" content="noindex, nofollow">\n</head>');
  }
  return html;
}

function cssNavidad(html, modo) {
  const href = modo === 'local' ? '/__navidad.css' : '/navidad/navidad.css';
  return html.replace('</head>', `<link rel="stylesheet" href="${href}">\n</head>`);
}
function clasesBody(html, clases) {
  return html.replace(/<body class="([^"]*)"/, (m, c) => `<body class="${(c + ' ' + clases).trim()}"`);
}
function franja(html) {
  return html.replace(/(<nav class="navbar navbar-expand-md[^"]*sticky-top[^"]*">)/, `$1\n${parcial('_navidad_franja.html.erb')}`);
}
function simulacion(html, pagina) {
  if (pagina) html = html.replace(/<body /, `<body data-sim="${pagina}" `);
  const semilla = `<script>window.ED_SIM_SEMILLA = ${JSON.stringify(semillaCarrito())};</script>`;
  return html.replace(/<\/body>/i, `${semilla}\n<script src="/navidad/simulacion/simulacion.js"></script>\n</body>`);
}
// El contenido de la vista (yield) va entre <main> y la barra de abajo del celular
function conContenido(html, contenido, titulo) {
  html = html.replace(/<main>[\s\S]*?(<nav class="navbar fixed-bottom)/, (m, nav) => `<main>\n${contenido}\n${nav}`);
  return html.replace(/<title>[^<]*<\/title>/, `<title>${titulo} | Electro Diesel</title>`);
}

// 3 repuestos reales de la home, para el carrito precargado
let semillaCache;
function semillaCarrito() {
  if (semillaCache) return semillaCache;
  const html = fs.readFileSync(path.join(SNAP, 'home.html'), 'utf8');
  const productos = [];
  const vistos = new Set();
  for (const trozo of html.split('<div class="swiper-slide">')) {
    const id = (trozo.match(/to-cart" data-id="(\d+)"/) || [])[1];
    if (!id || vistos.has(id)) continue;
    const titulo = (trozo.match(/class="fw-bold fs-sm product-title">([^<]+)</) || [])[1];
    const precio = (trozo.match(/class="price[^"]*"[^>]*>[\s\S]*?Gs ([\d.]+)/) || [])[1];
    const imagen = (trozo.match(/<img [^>]*src="([^"]+)"/) || [])[1];
    const url = (trozo.match(/href="(\/producto\/[^"]+)"/) || [])[1];
    if (!titulo || !precio || !imagen) continue;
    vistos.add(id);
    productos.push({ id, titulo: titulo.trim(), precio: Number(precio.replace(/\./g, '')), imagen: imagen.replace(ORIGEN, ''), url: url || '#' });
    if (productos.length === 3) break;
  }
  semillaCache = productos;
  return productos;
}

export function armarHome(modo, { original = false, recarga = '' } = {}) {
  let html = limpiar(fs.readFileSync(path.join(SNAP, 'home.html'), 'utf8'), modo);
  if (original) return html;
  html = cssNavidad(html, modo);
  html = clasesBody(html, 'navidad');
  html = franja(html);
  html = html.replace(/<\/main>/i, `${parcial('_navidad_pesebre.html.erb')}\n${parcial('_navidad_destellos.html.erb')}\n</main>`);
  html = simulacion(html, 'home');
  return html.replace(/<\/body>/i, `${recarga}\n</body>`);
}

// Carrito y checkout: diseño NORMAL del sitio (no llevan capa navideña)
export function armarCarrito(modo, { recarga = '' } = {}) {
  let html = limpiar(fs.readFileSync(path.join(SNAP, 'carrito.html'), 'utf8'), modo);
  html = conContenido(html, leerNav('simulacion/carrito.html'), 'Carrito');
  html = simulacion(html, 'carrito');
  return html.replace(/<\/body>/i, `${recarga}\n</body>`);
}
export function armarCheckout(modo, { recarga = '' } = {}) {
  let html = limpiar(fs.readFileSync(path.join(SNAP, 'carrito.html'), 'utf8'), modo);
  html = conContenido(html, leerNav('simulacion/checkout.html'), 'Checkout');
  html = simulacion(html, 'checkout');
  return html.replace(/<\/body>/i, `${recarga}\n</body>`);
}

// Confirmación de pedido: navideña. Muestra la última compra simulada, o la
// orden de ejemplo fija (navidad/ejemplo/) si no se hizo ninguna.
export function armarGracias(modo, { original = false, recarga = '' } = {}) {
  let html = limpiar(fs.readFileSync(path.join(SNAP, 'carrito.html'), 'utf8'), modo);
  const ejemplo = leerNav('ejemplo/gracias-ejemplo.html');
  if (original) {
    html = conContenido(html, ejemplo, 'Gracias por su compra');
    return simulacion(html, 'gracias');
  }
  html = conContenido(html, `${parcial('_navidad_gracias.html.erb')}\n${ejemplo}`, 'Gracias por su compra');
  html = cssNavidad(html, modo);
  html = clasesBody(html, 'navidad navidad-gracias');
  html = franja(html);
  html = html.replace(/<\/main>/i, `${parcial('_navidad_destellos.html.erb')}\n</main>`);
  html = simulacion(html, 'gracias');
  return html.replace(/<\/body>/i, `${recarga}\n</body>`);
}
