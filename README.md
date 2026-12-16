# Electro Diesel · Navidad 2026

Versión navideña de **la home** y de **la confirmación de pedido** de
[electrodiesel.com.py](https://www.electrodiesel.com.py). El resto del sitio
(listados, producto, carrito, checkout) queda igual que siempre.

Este repo es la propuesta de front, armada aparte para no tocar el repo de la
tienda (Rails). Un dev la toma de acá y la implementa en el repo real.

- Vista previa: https://electrodiesel-navidad.vercel.app
- Confirmación navideña: https://electrodiesel-navidad.vercel.app/gracias

## Qué hay

| Carpeta / archivo | Qué es |
| --- | --- |
| `navidad/` | **Lo que se lleva a Rails**: el SCSS, los parciales `.html.erb` y las imágenes. |
| `navidad/navidad.scss` | Todos los estilos. Todo cuelga de `body.navidad`, así que se apaga sacando la clase. |
| `navidad/_navidad_franja.html.erb` | Cinta dorada arriba del header y las bajadas de pino de los costados. |
| `navidad/_navidad_pesebre.html.erb` | Cierre de la home: saludo, pesebre y pasto pegado abajo. Incluye el script que deja las categorías en 7 por fila. |
| `navidad/_navidad_destellos.html.erb` | Destellos dorados que caen al scrollear (home y confirmación). |
| `navidad/_navidad_gracias.html.erb` | Saludo navideño arriba de la tarjeta de la orden en la confirmación. |
| `navidad/img/fotos/` | Imágenes en WebP (solo las que se usan). |
| `navidad/ejemplo/` | La confirmación con una orden de ejemplo, para la vista previa. **No va a Rails.** |
| `navidad/simulacion/` | Carrito y checkout simulados para recorrer la compra en la vista previa. **No va a Rails.** |
| `snapshot/` | Copia de la home y del carrito de producción, base de la vista previa. |
| `server.mjs` | Visor local. |
| `herramientas/` | Scripts: armado de la vista previa y de las imágenes. |
| `recursos/` | Prompts usados para generar las imágenes con ChatGPT. |

## Verlo en local

Requiere Node 18 o más.

```bash
npm install
node server.mjs
```

- http://localhost:4321 → home navideña (`?original` muestra la de producción para comparar)
- http://localhost:4321/carrito y `/checkout` → compra simulada
- http://localhost:4321/gracias → confirmación navideña (`?original` para comparar)

Se recarga solo al guardar cambios en `navidad/`. Para bajar de nuevo la home de
producción: `node server.mjs --refrescar`.

## Cómo implementarlo en Rails

1. **Estilos**: `navidad/navidad.scss` → `app/assets/stylesheets/electrodiesel/components/_navidad.scss`
   e importarlo donde se importan los demás componentes.
2. **Imágenes**: `navidad/img/` → `public/navidad/img/` (el SCSS las busca en `/navidad/img/...`).
3. **Home** (`app/views/site2/index.html.erb`):
   - `@body_class` con `navidad`.
   - La franja dentro de `content_for :before_header_content` (el layout la imprime como
     primer hijo del nav sticky):
     ```erb
     <% content_for :before_header_content do %>
       <%= render 'navidad/navidad_franja' %>
     <% end %>
     ```
   - Al final de la vista: `render 'navidad/navidad_pesebre'` y `render 'navidad/navidad_destellos'`.
     El div del pasto tiene que quedar como último hijo de `<main>` para que frene en el footer.
   - Categorías: 7 por fila en escritorio (`{"800":{"slidesPerView":5},"1000":{"slidesPerView":7}}`).
     Hoy lo hace el script del parcial del pesebre; se puede pasar al atributo
     `breakpoints` del `<swiper-container>` y borrar ese script.
4. **Confirmación de pedido** (`app/views/site2/thank_you.html.erb`):
   - `@body_class` con `navidad navidad-gracias`.
   - La misma franja en `content_for :before_header_content`.
   - `render 'navidad/navidad_gracias'` al principio de la vista y `render 'navidad/navidad_destellos'` al final.
   - La tarjeta de la orden no cambia: el CSS le pone fondo blanco, la cinta y sombra.
5. Los parciales se llaman `_navidad_*.html.erb`; en Rails van en `app/views/navidad/`.

Después de las fiestas alcanza con sacar la clase `navidad` del body (y los renders).

## Publicar la vista previa

```bash
node herramientas/armar-vercel.mjs
npx vercel deploy electrodiesel-navidad --prod
```

`armar-vercel.mjs` arma una carpeta estática con las mismas páginas del visor
(`herramientas/paginas.mjs`). Los links a otras páginas van al sitio real y la
vista previa no se indexa en Google.
