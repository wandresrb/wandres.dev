// El registro: cada id apunta a una funcion fabrica, aun sin ejecutar
const modules = {
  "util.js": function (module, exports, require) {
    exports.saludo = "Hola";
  },
  "app.js": function (module, exports, require) {
    const util = require("util.js");   // pide otro modulo por su id
    console.log(util.saludo);
  },
};
