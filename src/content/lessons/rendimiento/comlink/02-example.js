// analisis.worker.js
import * as Comlink from 'comlink';

const api = {
  ordenar(claves) {
    const indices = Int32Array.from(claves.keys());
    indices.sort((a, b) => claves[a] - claves[b]);
    return Comlink.transfer(indices, [indices.buffer]);
  },

  async agregar(filas, campo) {
    const totales = new Map();
    for (const f of filas) {
      totales.set(f[campo], (totales.get(f[campo]) ?? 0) + f.importe);
    }
    return Object.fromEntries(totales);   // Map tambien se clona, pero un objeto plano es mas barato
  },
};

Comlink.expose(api);
