// Todo esto es CommonJS valido, y ninguna herramienta puede analizarlo estaticamente
if (process.env.MODO === 'completo') {
  exports.extra = require('./extra.cjs');
}
for (const nombre of Object.keys(tabla)) {
  exports[nombre] = crearManejador(nombre);
}
module.exports = new Proxy({}, { get: (_, k) => generar(k) });
