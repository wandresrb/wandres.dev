// suma.cjs  →  module.exports = { sumar, PI }
import pkg from "./suma.cjs";     // pkg === module.exports entero
const { sumar } = pkg;

// named import: funciona SI Node detecta 'sumar' estáticamente
import { sumar } from "./suma.cjs";
