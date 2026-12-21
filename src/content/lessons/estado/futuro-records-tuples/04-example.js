// Con igualdad por valor, un Map indexa por CONTENIDO, no por identidad.
const cache = new Map();
cache.set(#{ x: 1, y: 2 }, "resultado");
cache.get(#{ x: 1, y: 2 });   // "resultado" -> misma clave por valor
// Hoy, con objetos normales, esto devuelve undefined: distinta identidad.
