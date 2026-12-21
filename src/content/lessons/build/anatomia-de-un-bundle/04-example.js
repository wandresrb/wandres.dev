const cache = {};

function require(id) {
  if (cache[id]) return cache[id].exports;       // ya ejecutado: devuelve lo cacheado
  const module = { exports: {} };
  cache[id] = module;                            // cachea ANTES de ejecutar: clave para ciclos
  modules[id](module, module.exports, require);  // ejecuta la fabrica del modulo
  return module.exports;
}

require("app.js");   // una sola llamada al entry dispara toda la ejecucion
