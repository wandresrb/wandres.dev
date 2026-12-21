import { ceder } from './planificacion.js';

/**
 * Recorre 'items' llamando a 'trabajo' en cada uno, cediendo el hilo
 * cada vez que se agota el presupuesto de tiempo del trozo.
 */
export async function recorrerCediendo(items, trabajo, {
  presupuestoMs = 40,
  senal,
} = {}) {
  let inicioTrozo = performance.now();
  let i = 0;
  for (const item of items) {
    if (senal?.aborted) return { completado: false, procesados: i };
    trabajo(item, i);
    i++;
    if (performance.now() - inicioTrozo >= presupuestoMs) {
      await ceder();
      inicioTrozo = performance.now();
    }
  }
  return { completado: true, procesados: i };
}
