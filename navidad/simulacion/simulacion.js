// Simulación del flujo de compra (home → carrito → checkout → confirmación).
// SOLO para la vista previa: no habla con el servidor de la tienda, no crea
// pedidos ni cobra nada. Todo vive en el localStorage del navegador.
// En Rails esto no se usa: el carrito y el checkout reales ya existen.
(function () {
  'use strict';

  var CLAVE_CARRITO = 'ed-sim-carrito';
  var CLAVE_ORDEN = 'ed-sim-ultima-orden';
  // Valores de EJEMPLO (en la tienda salen de la promo de envío gratis y de AEX)
  var ENVIO_GRATIS_DESDE = 500000;
  var COSTO_ENVIO = 25000;

  // ---------- utilidades ----------
  function gs(n) {
    return 'Gs ' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  function aNumero(texto) {
    var m = String(texto || '').match(/[\d.]+/g);
    return m ? parseInt(m[m.length - 1].replace(/\./g, ''), 10) || 0 : 0;
  }
  function leer(clave, porDefecto) {
    try { var v = localStorage.getItem(clave); return v ? JSON.parse(v) : porDefecto; } catch (e) { return porDefecto; }
  }
  function guardar(clave, valor) {
    try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) {}
  }
  function aviso(icono, titulo) {
    if (window.Toast && window.Toast.fire) return window.Toast.fire({ icon: icono, title: titulo });
    var d = document.createElement('div');
    d.textContent = titulo;
    d.style.cssText = 'position:fixed;top:90px;right:16px;z-index:3000;background:#fff;border-left:4px solid ' +
      (icono === 'success' ? '#2e7d32' : '#C4161C') + ';padding:12px 16px;border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.18);font-weight:600';
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 2600);
  }
  function escapar(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  // ---------- carrito ----------
  function carrito() { return leer(CLAVE_CARRITO, null); }
  function items() { return carrito() || []; }
  function guardarItems(lista) { guardar(CLAVE_CARRITO, lista); pintarContador(); }
  function subtotal() {
    return items().reduce(function (t, it) { return t + it.precio * it.cantidad; }, 0);
  }
  function unidades() { return items().length; }

  function agregar(prod, cantidad) {
    var lista = items();
    var ya = lista.find(function (it) { return String(it.id) === String(prod.id); });
    if (ya) ya.cantidad += cantidad;
    else lista.push(Object.assign({}, prod, { cantidad: cantidad }));
    guardarItems(lista);
  }

  function pintarContador() {
    document.querySelectorAll('.cart-count').forEach(function (el) { el.textContent = unidades(); });
  }

  // Los links al carrito real pasan al carrito simulado
  function redirigirLinksCarrito() {
    document.querySelectorAll('a[href$="/site/cart"]').forEach(function (a) { a.setAttribute('href', '/carrito'); });
  }

  // ---------- home: el "+" de cada producto ----------
  function datosDeTarjeta(btn) {
    var tarjeta = btn.closest('.swiper-slide') || btn.closest('.rounded-xl') || btn.parentElement;
    var img = tarjeta.querySelector('img');
    var titulo = tarjeta.querySelector('.product-title');
    var precio = tarjeta.querySelector('.price');
    var link = tarjeta.querySelector('a[href*="/producto/"]');
    return {
      id: btn.getAttribute('data-id'),
      titulo: titulo ? titulo.textContent.trim() : 'Producto',
      precio: precio ? aNumero(precio.textContent) : 0,
      imagen: img ? img.getAttribute('src') : '',
      url: link ? link.getAttribute('href') : '#'
    };
  }

  // Se atrapa el clic ANTES que los scripts de la tienda (fase de captura),
  // así nunca llega un pedido al servidor real.
  window.addEventListener('click', function (e) {
    var t = e.target;
    var btn = t.closest && t.closest('.to-cart');
    if (btn) {
      e.preventDefault(); e.stopPropagation();
      agregar(datosDeTarjeta(btn), 1);
      aviso('success', 'Agregado al carrito');
      return;
    }
    if (document.body.dataset.sim === 'carrito') {
      var mas = t.closest('.sim-mas'), menos = t.closest('.sim-menos'), quitar = t.closest('.sim-quitar');
      if (mas || menos || quitar) {
        e.preventDefault(); e.stopPropagation();
        var id = (mas || menos || quitar).getAttribute('data-id');
        var lista = items();
        var it = lista.find(function (x) { return String(x.id) === String(id); });
        if (!it) return;
        if (quitar) { lista = lista.filter(function (x) { return x !== it; }); aviso('success', 'Se ha eliminado su producto del carrito.'); }
        else if (mas) { it.cantidad++; aviso('success', 'Se ha actualizado su producto al carrito.'); }
        else if (it.cantidad > 1) { it.cantidad--; aviso('success', 'Se ha eliminado su producto al carrito.'); }
        guardarItems(lista);
        pintarCarrito();
      }
    }
  }, true);

  // ---------- página del carrito ----------
  var SVG_TRASH = '<svg xmlns="http://www.w3.org/2000/svg" class="w-4" width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 4H3.33333H14" stroke="currentColor" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.6668 4.00004V13.3334C12.6668 13.687 12.5264 14.0261 12.2763 14.2762C12.0263 14.5262 11.6871 14.6667 11.3335 14.6667H4.66683C4.31321 14.6667 3.97407 14.5262 3.72402 14.2762C3.47397 14.0261 3.3335 13.687 3.3335 13.3334V4.00004M5.3335 4.00004V2.66671C5.3335 2.31309 5.47397 1.97395 5.72402 1.7239C5.97407 1.47385 6.31321 1.33337 6.66683 1.33337H9.3335C9.68712 1.33337 10.0263 1.47385 10.2763 1.7239C10.5264 1.97395 10.6668 2.31309 10.6668 2.66671V4.00004" stroke="currentColor" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.6665 7.33337V11.3334" stroke="currentColor" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.3335 7.33337V11.3334" stroke="currentColor" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_MENOS = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6H9.5" stroke="#171717" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_MAS = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 2.5V9.5" stroke="#171717" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.5 6H9.5" stroke="#171717" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function pintarEnvioGratis(total) {
    var caja = document.getElementById('sim-envio-gratis');
    if (!caja) return;
    if (total >= ENVIO_GRATIS_DESDE) {
      caja.innerHTML = '<p class="free-shipping-progress__message text-success mt-2 fw-bold"><i class="fas fa-shipping-fast"></i> Envío gratis disponible</p>' +
        '<div class="free-shipping-progress__bar progress mt-2"><div class="free-shipping-progress__bar--fill progress-bar progress-bar-striped bg-success" role="progressbar" style="width:100%"></div></div>';
    } else {
      caja.innerHTML = '<p class="free-shipping-progress__message mt-2 fw-bold text-primary"><i class="fas fa-shipping-fast"></i> Envío gratis en pedidos a partir de ' + gs(ENVIO_GRATIS_DESDE) + '</p>' +
        '<div class="free-shipping-progress__bar progress mt-2"><div class="free-shipping-progress__bar--fill progress-bar progress-bar-striped bg-primary" role="progressbar" style="width:' + (total / ENVIO_GRATIS_DESDE * 100) + '%"></div></div>' +
        '<p class="free-shipping-progress__remaining mt-2 text-primary">Agrega ' + gs(ENVIO_GRATIS_DESDE - total) + ' para envío gratis</p>';
    }
  }

  function pintarCarrito() {
    var lista = items();
    var conItems = lista.length > 0;
    document.getElementById('sim-lleno').classList.toggle('d-none', !conItems);
    document.getElementById('sim-vacio').classList.toggle('d-none', conItems);
    document.getElementById('sim-totales').classList.toggle('d-none', !conItems);
    document.getElementById('sim-envio-gratis').classList.toggle('d-none', !conItems);
    var grid = document.getElementById('sim-items');
    grid.innerHTML = lista.map(function (it) {
      return '<div class="cart-item border-top border-gray-f0 first" data-id="' + escapar(it.id) + '">' +
        '<div class="cart-item__check form-check px-0"><input type="checkbox" class="form-check-input sel-cart fs-2xl mx-0" id="sel-' + escapar(it.id) + '"></div>' +
        '<div class="cart-item__image"><a href="' + escapar(it.url) + '"><img class="mix-multiply" width="100" src="' + escapar(it.imagen) + '" alt="Imagen del producto ' + escapar(it.titulo) + '"></a></div>' +
        '<div class="cart-item__details"><label for="sel-' + escapar(it.id) + '" class="fw-bold fs-sm">' + escapar(it.titulo) +
          '<div><button class="btn fw-bold mt-2 sim-quitar" data-id="' + escapar(it.id) + '">' + SVG_TRASH + ' Eliminar</button></div></label></div>' +
        '<div class="cart-item__price text-center align-middle"><div>' + gs(it.precio) + '</div></div>' +
        '<div class="cart-item__quantity text-center align-middle"><div><label class="form-qty">' +
          '<input type="text" class="input-qty" value="' + it.cantidad + '" readonly>' +
          '<button class="btn btn-default sim-menos" data-id="' + escapar(it.id) + '"' + (it.cantidad <= 1 ? ' disabled' : '') + '>' + SVG_MENOS + '</button>' +
          '<button class="btn btn-default sim-mas" data-id="' + escapar(it.id) + '">' + SVG_MAS + '</button></label></div></div>' +
        '<div class="cart-item__total fw-bold text-center align-middle prod_total">' + gs(it.precio * it.cantidad) + '</div>' +
        '</div>';
    }).join('');
    var total = subtotal();
    document.querySelectorAll('.subtotal, .prodTotal').forEach(function (el) { el.textContent = total > 0 ? gs(total) : '-'; });
    pintarEnvioGratis(total);
  }

  function iniciarCarrito() {
    // Primera visita sin haber agregado nada → repuestos de ejemplo precargados
    if (carrito() === null) guardar(CLAVE_CARRITO, (window.ED_SIM_SEMILLA || []).map(function (p) { return Object.assign({ cantidad: 1 }, p); }));
    pintarCarrito();
  }

  // ---------- checkout ----------
  var paso = 1;
  function costoEnvio() {
    var retiro = document.querySelector('input[name="sim_envio"]:checked');
    if (!retiro || retiro.value === 'retiro') return 0;
    return subtotal() >= ENVIO_GRATIS_DESDE ? 0 : COSTO_ENVIO;
  }
  function pintarResumen() {
    var sub = subtotal(), envio = costoEnvio();
    var retiro = (document.querySelector('input[name="sim_envio"]:checked') || {}).value === 'retiro';
    var gratis = !retiro && envio === 0;
    document.getElementById('subtotal').textContent = sub > 0 ? gs(sub) : '-';
    document.getElementById('delivery_cost').textContent = gs(envio);
    document.getElementById('sim-delivery-fila').classList.toggle('is_free', gratis);
    document.getElementById('sim-gratis').classList.toggle('d-none', !gratis);
    document.getElementById('total').textContent = gs(sub + envio);
  }
  function irAPaso(n) {
    paso = Math.max(1, Math.min(3, n));
    document.querySelectorAll('[data-paso]').forEach(function (el) {
      el.style.display = Number(el.getAttribute('data-paso')) === paso ? '' : 'none';
    });
    document.querySelectorAll('.sim-siguiente').forEach(function (b) { b.classList.toggle('sim-oculto', paso >= 3); });
    document.getElementById('sim-finalizar').classList.toggle('sim-oculto', paso !== 3);
    var barra = document.querySelector('.progress-checkout-bar');
    if (barra) barra.style.width = (paso * 25) + '%';
    for (var i = 1; i <= 5; i++) {
      var m = document.querySelector('.marker-' + i);
      if (m) { m.classList.toggle('hecho', i <= paso + 1); m.classList.toggle('active', i === paso + 1); }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function validarPaso() {
    var campos = document.querySelectorAll('[data-paso="' + paso + '"] [required]');
    var ok = true;
    campos.forEach(function (c) {
      if (c.offsetParent === null) return; // oculto (p. ej. dirección cuando se retira)
      var vacio = !String(c.value || '').trim();
      c.classList.toggle('is-invalid', vacio);
      if (vacio) ok = false;
    });
    if (!ok) aviso('error', 'Complete los campos obligatorios');
    return ok;
  }
  function mostrarEnvio() {
    var retiro = (document.querySelector('input[name="sim_envio"]:checked') || {}).value === 'retiro';
    document.getElementById('pickup-container').style.display = retiro ? '' : 'none';
    document.getElementById('delivery-container').style.display = retiro ? 'none' : '';
    pintarResumen();
  }
  function mostrarPago() {
    var metodo = (document.querySelector('input[name="sim_pago"]:checked') || {}).value;
    document.querySelectorAll('.metodo_pago > [data-id]').forEach(function (el) {
      el.style.display = el.getAttribute('data-id') === metodo ? '' : 'none';
    });
  }
  function fechaLarga(d) {
    var meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    var hh = String(d.getHours()).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0');
    return d.getDate() + ' de ' + meses[d.getMonth()] + ' de ' + d.getFullYear() + ' ' + hh + ':' + mm;
  }
  function finalizar() {
    var politicas = document.querySelectorAll('.policies-container input[type="checkbox"]');
    var faltan = false;
    politicas.forEach(function (c) { c.classList.toggle('is-invalid', !c.checked); if (!c.checked) faltan = true; });
    if (faltan) return aviso('error', 'Debe aceptar las políticas para finalizar');
    var metodo = document.querySelector('input[name="sim_pago"]:checked');
    if (!metodo) return aviso('error', 'Seleccione un método de pago');
    var sub = subtotal(), envio = costoEnvio();
    var retiro = (document.querySelector('input[name="sim_envio"]:checked') || {}).value === 'retiro';
    guardar(CLAVE_ORDEN, {
      numero: 48000 + Math.floor(Math.random() * 2000),
      fecha: fechaLarga(new Date()),
      email: document.getElementById('order_email').value,
      metodo: metodo.getAttribute('data-nombre'),
      subtotal: sub,
      descuento: 0,
      envio: envio,
      envioGratis: !retiro && envio === 0,
      total: sub + envio
    });
    guardarItems([]);
    location.href = '/gracias';
  }
  function iniciarCheckout() {
    if (!items().length) { location.replace('/carrito'); return; }
    document.querySelectorAll('input[name="sim_envio"]').forEach(function (r) { r.addEventListener('change', mostrarEnvio); });
    document.querySelectorAll('input[name="sim_pago"]').forEach(function (r) { r.addEventListener('change', mostrarPago); });
    document.querySelectorAll('.sim-siguiente').forEach(function (b) {
      b.addEventListener('click', function () { if (validarPaso()) irAPaso(paso + 1); });
    });
    document.querySelectorAll('[data-ir-paso]').forEach(function (m) {
      m.addEventListener('click', function () {
        var n = Number(m.getAttribute('data-ir-paso'));
        if (n <= paso || validarPaso()) irAPaso(n);
      });
    });
    document.getElementById('sim-finalizar').addEventListener('click', function (e) { e.preventDefault(); finalizar(); });
    document.getElementById('get_giftcard').addEventListener('click', function () {
      aviso('error', 'Giftcard no válida (simulación)');
    });
    document.getElementById('location_id').addEventListener('change', function () {
      var v = this.value;
      document.querySelectorAll('.lugar_retiro > [data-suc]').forEach(function (el) { el.classList.toggle('d-none', el.getAttribute('data-suc') !== v); });
    });
    mostrarEnvio();
    mostrarPago();
    irAPaso(1);
  }

  // ---------- confirmación ----------
  function iniciarGracias() {
    var o = leer(CLAVE_ORDEN, null);
    if (!o) return; // sin compra simulada → queda la orden de ejemplo fija
    function poner(campo, valor) {
      var el = document.querySelector('[data-sim="' + campo + '"]');
      if (el) el.textContent = valor;
    }
    poner('email', o.email);
    poner('numero', o.numero);
    poner('fecha', o.fecha);
    poner('metodo', o.metodo);
    poner('subtotal', gs(o.subtotal));
    poner('descuento', gs(o.descuento));
    poner('envio', gs(o.envio));
    poner('total', gs(o.total));
    var badge = document.querySelector('[data-sim="gratis"]');
    if (badge) badge.classList.toggle('d-none', !o.envioGratis);
  }

  // ---------- arranque ----------
  function arrancar() {
    redirigirLinksCarrito();
    var pagina = document.body.dataset.sim;
    if (pagina === 'carrito') iniciarCarrito();
    if (pagina === 'checkout') iniciarCheckout();
    if (pagina === 'gracias') iniciarGracias();
    pintarContador();
    // la tienda puede volver a escribir el contador al cargar: se repinta
    window.addEventListener('load', function () { pintarContador(); setTimeout(pintarContador, 800); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();
