// bien: mutar el objeto compartido
exports.sumar = (a, b) => a + b;
module.exports.PI = 3.14159;

// romper el alias: reasignar exports NO cambia lo exportado
exports = { restar: (a, b) => a - b };   // ← inútil

// exportar algo entero: hay que tocar module.exports
module.exports = function crear() { /* ... */ };
