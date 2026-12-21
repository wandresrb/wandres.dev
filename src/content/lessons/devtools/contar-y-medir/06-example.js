console.time('parseo');
const datos = JSON.parse(texto);
console.timeLog('parseo', 'json listo');
const normalizados = datos.items.map(normalizar);
console.timeEnd('parseo');
