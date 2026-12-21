const filas = [...lista.children];
const VENTANA = 400; // ms para todo el conjunto, sea cual sea el tamano
const paso = filas.length > 1 ? VENTANA / (filas.length - 1) : 0;

filas.forEach((fila, i) => {
  fila.style.setProperty('--retardo', `${Math.round(i * paso)}ms`);
});
