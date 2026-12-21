// un doble del puente: cada comando devuelve lo que la prueba diga
const respuestas = new Map();
window.__TAURI_INTERNALS__ = {
  invoke: async (cmd, args) => {
    const r = respuestas.get(cmd);
    if (!r) throw new Error(`comando no simulado: ${cmd}`);
    return typeof r === 'function' ? r(args) : r;
  },
};
