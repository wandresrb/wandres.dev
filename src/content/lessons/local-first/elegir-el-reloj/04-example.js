// Resumen por cabezas: el estado es el conjunto de vertices sin descendientes
const cambio = {
  hash: "b7a1...",          // contenido direccionado, identidad e integridad a la vez
  padres: ["9f0c...", "3d51..."], // lo que el autor veia al producirlo
  ops: [],
};

// Que me falta se responde recorriendo hacia atras desde las cabezas ajenas
function faltantes(grafo, cabezasRemotas) {
  const pendientes = [...cabezasRemotas], vistos = new Set(), salida = [];
  while (pendientes.length) {
    const h = pendientes.pop();
    if (vistos.has(h) || grafo.has(h)) continue;
    vistos.add(h);
    salida.push(h); // no lo tengo: hay que pedirlo, y con el sus padres
  }
  return salida;
}
