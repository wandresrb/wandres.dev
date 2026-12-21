import { ceder } from './planificacion.js';

async function importarFilas(filas) {
  let ultimaCesion = performance.now();
  for (const fila of filas) {
    insertarFila(fila);
    if (performance.now() - ultimaCesion > 40) {
      await ceder();
      ultimaCesion = performance.now();
    }
  }
}
