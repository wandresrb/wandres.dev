// Cargador: trae tus herramientas desde una URL y las instala en globalThis.h
(async () => {
  const URL_HERRAMIENTAS = 'https://ejemplo.com/mis-herramientas.js';
  const codigo = await (await fetch(URL_HERRAMIENTAS)).text();
  (0, eval)(codigo);
  console.log('herramientas disponibles en h:', Object.keys(globalThis.h || {}).join(', '));
})();
