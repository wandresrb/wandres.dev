// Antes: array de objetos, caro de clonar
const filas = [{ id: 1, total: 12.5, fecha: 1735689600000 }, /* ... */];

// Despues: columnas en arrays de tipos, transferibles
const columnas = {
  id: new Int32Array(n),
  total: new Float64Array(n),
  fecha: new Float64Array(n),
};
// Se transfiere sin copiar: coste constante
trabajador.postMessage(columnas, [columnas.id.buffer, columnas.total.buffer, columnas.fecha.buffer]);
