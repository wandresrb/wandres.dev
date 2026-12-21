// Detección de capacidad, antes de comprometer la arquitectura.
const hayOpfs = typeof navigator !== 'undefined'
  && navigator.storage
  && typeof navigator.storage.getDirectory === 'function';

if (!hayOpfs) {
  // Camino alternativo sobre IndexedDB, o degradar a solo memoria.
}
