// En lugar de mandar 50.000 objetos y recibir 50.000 objetos
const clave = new Float64Array(filas.map((f) => f.total));
const orden = await trabajador.ordenar(clave);      // devuelve Int32Array de indices
const ordenadas = Array.from(orden, (i) => filas[i]);  // reordenar en el hilo, es barato
