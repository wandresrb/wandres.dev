// CommonJS (Node, 2009): sincrono, require y module.exports
const fs = require("fs");
module.exports = function leer(ruta) {
  return fs.readFileSync(ruta, "utf8");
};
