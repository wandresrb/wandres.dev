// Modelo ingenuo: la operacion viaja con una posicion numerica
function aplicar(texto, op) {
  return op.tipo === "insertar"
    ? texto.slice(0, op.pos) + op.valor + texto.slice(op.pos)
    : texto.slice(0, op.pos) + texto.slice(op.pos + 1);
}

const inicial = "HOLA";
const deAna = { tipo: "insertar", pos: 2, valor: "X" };
const deBeto = { tipo: "borrar", pos: 0 };

console.log("ana  aplica la suya y luego la de beto:", aplicar(aplicar(inicial, deAna), deBeto));
console.log("beto aplica la suya y luego la de ana :", aplicar(aplicar(inicial, deBeto), deAna));
