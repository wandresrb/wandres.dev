// Diagnostico de CORS: comprueba la preflight y la peticion real por separado
(async (url, metodo = 'POST') => {
  const origen = location.origin;
  console.log('Origen que se va a enviar:', origen);

  // 1. La comprobacion previa, imitada a mano. Sale como peticion simple
  //    porque OPTIONS no es simple, asi que la lanzamos con no-cors para
  //    poder al menos ver si el servidor responde algo.
  try {
    const pre = await fetch(url, {
      method: 'OPTIONS',
      headers: { 'Access-Control-Request-Method': metodo }
    });
    console.log('OPTIONS respondio', pre.status, pre.statusText);
    for (const [k, v] of pre.headers) console.log('  ', k, '=', v);
  } catch (e) {
    console.warn('La comprobacion previa fallo. Mira la entrada OPTIONS en el panel de red.');
  }

  // 2. La peticion real como la hace la aplicacion.
  try {
    const r = await fetch(url, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prueba: true })
    });
    console.log('La peticion real paso:', r.status);
    console.log('Cabeceras legibles desde JS:', [...r.headers.keys()]);
  } catch (e) {
    console.error('Bloqueada. Abre el panel de incidencias para el modo de fallo exacto.');
  }
})('https://httpbin.org/post');
