// Este codigo funciona pegado en la consola y produce el bug clasico
function crearContadores() {
  const salida = [];
  for (var i = 0; i < 3; i++) {
    salida.push(function () { return i; });
  }
  return salida;
}
const fns = crearContadores();
console.log(fns.map(f => f()));   // [3, 3, 3], no [0, 1, 2]
