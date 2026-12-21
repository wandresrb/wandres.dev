export async function GET() {
  const codificador = new TextEncoder();

  const flujo = new ReadableStream({
    async start(control) {
      // TROZO 1: sale inmediatamente. No depende de ningun dato.
      // El escaner de precarga ya puede pedir CSS, fuente e imagen.
      control.enqueue(codificador.encode(`<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="/estilos.css">
  <link rel="preload" as="font" href="/inter.woff2" type="font/woff2" crossorigin>
  <link rel="preconnect" href="https://imagenes.ejemplo.com">
  <title>Catalogo</title>
</head>
<body>
  <header class="cabecera">...</header>
  <main>
    <img src="https://imagenes.ejemplo.com/hero.avif" alt=""
         width="1200" height="600" fetchpriority="high">
    <h1>Catalogo</h1>`));

      // El servidor puede tardar aqui lo que haga falta: el usuario
      // ya esta viendo cabecera, hero y titulo.
      const productos = await consultarCatalogo();

      // TROZO 2: el contenido que dependia de los datos.
      control.enqueue(codificador.encode(renderizarLista(productos)));

      control.enqueue(codificador.encode(`
  </main>
  <script type="module" src="/isla-filtros.js"></script>
</body>
</html>`));
      control.close();
    },
  });

  return new Response(flujo, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      // Le pide al proxy que no acumule la respuesta.
      'x-accel-buffering': 'no',
    },
  });
}
