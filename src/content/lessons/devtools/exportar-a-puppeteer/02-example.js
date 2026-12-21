// Script derivado de una grabacion, convertido en prueba mantenible
import puppeteer from 'puppeteer';

// 1. ESTRUCTURA: acciones reutilizables con nombres del dominio
const acciones = {
  async iniciarSesion(pagina, usuario, clave) {
    await pagina.goto('https://ejemplo.com/entrar', { waitUntil: 'domcontentloaded' });
    await pagina.locator('[data-test="usuario"]').fill(usuario);
    await pagina.locator('[data-test="clave"]').fill(clave);
    await pagina.locator('[data-test="entrar"]').click();
    await pagina.locator('[data-test="panel-principal"]').wait();
  },

  async buscarProducto(pagina, termino) {
    await pagina.locator('[data-test="busqueda"]').fill(termino);
    await pagina.keyboard.press('Enter');
    await pagina.locator('[data-test="resultados"][data-estado="listo"]').wait();
  },

  async anadirAlCarrito(pagina, indice = 0) {
    const botones = await pagina.$$('[data-test="anadir-al-carrito"]');
    if (!botones[indice]) throw new Error('No hay producto en la posicion ' + indice);
    await botones[indice].click();
    await pagina.locator('[data-test="panel-carrito"]').wait();
  }
};

// 2. ASERCIONES sobre el comportamiento, no sobre la existencia
async function afirmar(pagina, descripcion, comprobacion) {
  const ok = await comprobacion();
  if (!ok) {
    // 3. DIAGNOSTICO cuando falla: captura, HTML y errores de consola
    await pagina.screenshot({ path: `fallo-${Date.now()}.png`, fullPage: true });
    const html = await pagina.content();
    const errores = await pagina.evaluate(() => globalThis.__errores ?? []);
    console.error('FALLO:', descripcion);
    console.error('Errores de consola registrados:', errores);
    console.error('HTML guardado, longitud:', html.length);
    throw new Error('Asercion fallida: ' + descripcion);
  }
  console.log('OK:', descripcion);
}

async function ejecutar() {
  const navegador = await puppeteer.launch({ headless: true });
  const pagina = await navegador.newPage();

  // 5. CONTROL DEL ENTORNO: tiempo, azar y errores, antes de que la pagina ejecute nada
  await pagina.evaluateOnNewDocument(() => {
    const AHORA = new Date('2026-08-06T09:00:00Z').getTime();
    const FechaOriginal = Date;
    globalThis.Date = class extends FechaOriginal {
      constructor(...a) { return a.length ? new FechaOriginal(...a) : new FechaOriginal(AHORA); }
      static now() { return AHORA; }
    };
    let semilla = 42;
    Math.random = () => { semilla = (semilla * 1103515245 + 12345) % 2147483648; return semilla / 2147483648; };
    globalThis.__errores = [];
    addEventListener('error', e => globalThis.__errores.push(e.message));
    addEventListener('unhandledrejection', e => globalThis.__errores.push(String(e.reason)));
  });

  // Interceptar la red para que la prueba no dependa del backend
  await pagina.setRequestInterception(true);
  pagina.on('request', (peticion) => {
    if (peticion.url().includes('/api/buscar')) {
      return peticion.respond({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([{ id: 1, nombre: 'Camiseta azul', precio: 19.9 }])
      });
    }
    peticion.continue();
  });

  try {
    // 4. ESTADO CONOCIDO: partir siempre del mismo punto
    await pagina.goto('https://ejemplo.com/');
    await pagina.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });

    await acciones.iniciarSesion(pagina, 'prueba@ejemplo.com', 'clave-de-prueba');
    await acciones.buscarProducto(pagina, 'camiseta');

    await afirmar(pagina, 'la busqueda devuelve al menos un resultado',
      async () => (await pagina.$$('[data-test="producto"]')).length > 0);

    await acciones.anadirAlCarrito(pagina);

    await afirmar(pagina, 'el carrito muestra exactamente un elemento',
      async () => await pagina.$eval('[data-test="lista-carrito"]', el => el.children.length === 1));

    await afirmar(pagina, 'el total no es cero',
      async () => await pagina.$eval('[data-test="total-carrito"]', el => !/^0[,.]00/.test(el.textContent.trim())));

    await afirmar(pagina, 'no se han registrado errores de consola',
      async () => (await pagina.evaluate(() => globalThis.__errores.length)) === 0);

    console.log('Flujo completado sin incidencias.');
  } finally {
    await navegador.close();
  }
}

await ejecutar();
