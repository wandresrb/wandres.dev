// CommonJS: nada de esto es decidible sin ejecutar el modulo
const nombre = calcularNombre()
const plugin = require('./plugins/' + nombre)   // especificador calculado

if (process.env.MODO === 'debug') {
  module.exports.trazar = require('./trazar')    // export condicional
}
module.exports = Object.assign({}, base, extra)  // exports rellenados en runtime
