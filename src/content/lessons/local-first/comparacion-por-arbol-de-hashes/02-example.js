// La posicion de una clave la decide su hash, nunca el orden de llegada
function rutaDe(clave) {
  const h = hash(clave);                       // 32 bytes deterministas
  return [h[0] >> 4, h[0] & 15, h[1] >> 4];    // tres niveles de aridad 16
}

// Descenso comparativo: se abre solo lo que difiere
async function ramasQueDifieren(remoto, prefijo = []) {
  const [mio, suyo] = await Promise.all([nodo(prefijo), remoto.nodo(prefijo)]);
  if (mio.resumen === suyo.resumen) return [];
  if (mio.esHoja) return [{ prefijo, mias: mio.claves, suyas: suyo.claves }];
  const salida = [];
  for (let i = 0; i < mio.hijos.length; i++) {
    if (mio.hijos[i] !== suyo.hijos[i]) {
      salida.push(...await ramasQueDifieren(remoto, [...prefijo, i]));
    }
  }
  return salida;
}
