const t0 = Date.now();
const datos = await fetch(URL_ORIGEN); // el reloj avanza al esperar
const esperaOrigen = Date.now() - t0;  // tiempo de pared, no de CPU
