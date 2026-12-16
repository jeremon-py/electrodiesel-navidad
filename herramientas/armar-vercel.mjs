// Arma una versión estática de la home navideña para mostrarla en Vercel
// (vista previa para revisar; el sitio real sigue siendo Rails).
//   · las mismas páginas que el visor local (herramientas/paginas.mjs):
//     home y confirmación navideñas, carrito y checkout simulados
//   · CSS compilado e imágenes de navidad/
//   · vercel.json: los recursos del sitio (CSS, JS, fuentes, fotos) se traen de
//     producción; los links a páginas van directo a electrodiesel.com.py
//   · noindex: que Google no la tome como un duplicado del sitio
// Uso: node herramientas/armar-vercel.mjs   → carpeta electrodiesel-navidad/
//      npx vercel deploy electrodiesel-navidad --prod
import fs from 'node:fs';
import path from 'node:path';
import sass from 'sass';
import { RAIZ, ORIGEN, NAV, armarHome, armarCarrito, armarCheckout, armarGracias } from './paginas.mjs';

const OUT = path.join(RAIZ, 'electrodiesel-navidad'); // el nombre de la carpeta es el del proyecto en Vercel

// se vacía todo menos .vercel (el vínculo con el proyecto)
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f !== '.vercel') fs.rmSync(path.join(OUT, f), { recursive: true, force: true });

const escribir = (ruta, html) => {
  fs.mkdirSync(path.dirname(path.join(OUT, ruta)), { recursive: true });
  fs.writeFileSync(path.join(OUT, ruta), html);
};
escribir('index.html', armarHome('vercel'));
escribir('carrito/index.html', armarCarrito('vercel'));   // compra simulada
escribir('checkout/index.html', armarCheckout('vercel')); // compra simulada
escribir('gracias/index.html', armarGracias('vercel'));

fs.mkdirSync(path.join(OUT, 'navidad'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'navidad', 'navidad.css'),
  sass.compile(path.join(NAV, 'navidad.scss'), { style: 'compressed' }).css);
fs.cpSync(path.join(NAV, 'img'), path.join(OUT, 'navidad', 'img'), { recursive: true });
fs.cpSync(path.join(NAV, 'simulacion', 'simulacion.js'), path.join(OUT, 'navidad', 'simulacion', 'simulacion.js'));

// Links a otras páginas → al sitio real. Todo lo demás (CSS, JS, fotos) se
// trae de producción con un rewrite.
const paginas = ['producto', 'productos', 'users', 'site', 'promociones', 'admin', 'pages', 'categorias'];
fs.writeFileSync(path.join(OUT, 'vercel.json'), JSON.stringify({
  redirects: paginas.flatMap((p) => [
    { source: `/${p}`, destination: `${ORIGEN}/${p}`, permanent: false },
    { source: `/${p}/:resto*`, destination: `${ORIGEN}/${p}/:resto*`, permanent: false },
  ]),
  rewrites: [{ source: '/:ruta*', destination: `${ORIGEN}/:ruta*` }],
  headers: [{ source: '/(.*)', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }],
}, null, 2));
console.log('✓ electrodiesel-navidad/ listo:', fs.readdirSync(OUT).join(', '));
