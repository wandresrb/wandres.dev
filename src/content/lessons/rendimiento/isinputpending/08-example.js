import { ceder } from './planificacion.js';

const hayEntrada = typeof navigator.scheduling?.isInputPending === 'function'
  ? (opciones) => navigator.scheduling.isInputPending(opciones)
  : () => false;

export async function recorrerReactivo(items, trabajo, {
  presupuestoMs = 50,
  senal,
} = {}) {
  let inicio = performance.now();
  let i = 0;
  for (const item of items) {
    if (senal?.aborted) return { completado: false, procesados: i };
    trabajo(item, i);
    i++;
    // Cede si alguien espera, o si llevamos demasiado tiempo sin pintar
    if (hayEntrada() || performance.now() - inicio >= presupuestoMs) {
      await ceder();
      inicio = performance.now();
    }
  }
  return { completado: true, procesados: i };
}
