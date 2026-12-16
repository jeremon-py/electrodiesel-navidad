// Visor local de la home navideña de Electro Diesel.
// Toma una copia de la home de producción (snapshot/home.html), le saca los
// scripts de analítica (para no ensuciar las métricas reales) y le inyecta la
// capa navideña de la carpeta navidad/. Recarga sola al guardar cambios.
//
// Uso:  node server.mjs            → http://localhost:4321  (home)
//                                     /carrito y /checkout (compra simulada, diseño normal)
//                                     /gracias  (confirmación de pedido navideña)
//       node server.mjs --refrescar → vuelve a bajar la home de producción

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sass from 'sass';
import { armarHome, armarCarrito, armarCheckout, armarGracias } from './herramientas/paginas.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ORIGEN = 'https://www.electrodiesel.com.py';
const PUERTO = Number(process.env.PORT || 4321);
const SNAPSHOT = path.join(DIR, 'snapshot', 'home.html');
const NAV = path.join(DIR, 'navidad');

async function bajarSnapshot() {
  const res = await fetch(ORIGEN + '/', { headers: { 'User-Agent': 'Mozilla/5.0 (preview local)' } });
  if (!res.ok) throw new Error('No se pudo bajar la home: ' + res.status);
  fs.mkdirSync(path.dirname(SNAPSHOT), { recursive: true });
  fs.writeFileSync(SNAPSHOT, await res.text());
  console.log('Snapshot actualizado desde', ORIGEN);
}

function compilarCss() {
  return sass.compile(path.join(NAV, 'navidad.scss'), { style: 'expanded' }).css;
}

// Recarga automática al guardar
const RECARGA = `<script>(function(){var e=new EventSource('/__recarga');e.onmessage=function(m){if(m.data==='css'){var l=document.querySelector('link[href^="/__navidad.css"]');l.href='/__navidad.css?'+Date.now();}else{location.reload();}};})();</script>`;
const clientes = new Set();
let espera;
fs.watch(NAV, { recursive: true }, (_ev, archivo) => {
  clearTimeout(espera);
  espera = setTimeout(() => {
    const tipo = /\.s?css$/.test(archivo || '') ? 'css' : 'html';
    for (const c of clientes) c.write(`data: ${tipo}\n\n`);
  }, 120);
});

const cacheRecursos = new Map();
async function proxy(req, res) {
  if (req.method !== 'GET') { res.writeHead(405); return res.end(); }
  let r = cacheRecursos.get(req.url);
  if (!r) {
    const up = await fetch(ORIGEN + req.url, { headers: { 'User-Agent': 'Mozilla/5.0 (preview local)', Accept: req.headers.accept || '*/*' }, redirect: 'manual' });
    const tipo = up.headers.get('content-type') || 'application/octet-stream';
    if (tipo.includes('text/html') || (up.status >= 300 && up.status < 400)) {
      res.writeHead(302, { Location: ORIGEN + req.url });
      return res.end();
    }
    r = { status: up.status, tipo, cuerpo: Buffer.from(await up.arrayBuffer()) };
    if (up.ok) cacheRecursos.set(req.url, r);
  }
  res.writeHead(r.status, { 'Content-Type': r.tipo, 'Cache-Control': 'max-age=3600' });
  res.end(r.cuerpo);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    const paginas = { '/': armarHome, '/index.html': armarHome, '/carrito': armarCarrito, '/checkout': armarCheckout, '/gracias': armarGracias };
    const armar = paginas[url.pathname.replace(/(.)\/$/, '$1')];
    if (armar) {
      const html = armar('local', { original: url.searchParams.has('original'), recarga: RECARGA });
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(html);
    }
    if (url.pathname === '/__navidad.css') {
      const css = compilarCss();
      res.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(css);
    }
    if (url.pathname === '/__recarga') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
      res.write(': ok\n\n');
      clientes.add(res);
      return req.on('close', () => clientes.delete(res));
    }
    if (url.pathname.startsWith('/navidad/')) {
      const f = path.join(NAV, path.normalize(url.pathname.slice('/navidad/'.length)));
      if (!f.startsWith(NAV) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
      const tipos = { '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.js': 'text/javascript', '.html': 'text/html; charset=utf-8' };
      res.writeHead(200, { 'Content-Type': tipos[path.extname(f)] || 'application/octet-stream' });
      return fs.createReadStream(f).pipe(res);
    }
    // Recursos (CSS, JS, fuentes, imágenes) → se traen del sitio real.
    // Páginas HTML (otros links de la home) → redirigen al sitio real.
    return proxy(req, res).catch((err) => {
      console.error('proxy', req.url, err.message);
      if (!res.headersSent) res.writeHead(502);
      res.end();
    });
  } catch (err) {
    console.error(err);
    if (res.headersSent) return res.end();
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Error en el visor:\n\n' + err.message);
  }
});

if (process.argv.includes('--refrescar') || !fs.existsSync(SNAPSHOT)) await bajarSnapshot();
server.listen(PUERTO, () => console.log(`Home navideña en http://localhost:${PUERTO}`));
