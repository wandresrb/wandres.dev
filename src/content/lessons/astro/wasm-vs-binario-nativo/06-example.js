// esquema del cargador: primero lo nativo, si no el fallback universal
let compiler;
try {
  compiler = require('@astrojs/compiler-' + platform); // addon .node
} catch {
  compiler = await loadWasm(); // fallback universal
}
