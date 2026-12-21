// Transformar una insercion contra un borrado concurrente que la precede
function transformarInsercionContraBorrado(ins, del) {
  if (del.indice < ins.indice) return { ...ins, indice: ins.indice - 1 };
  return ins; // el borrado ocurria detras y no desplaza nada
}

const tuya = { tipo: "ins", indice: 3, valor: "X" };
const mia  = { tipo: "del", indice: 1 };

transformarInsercionContraBorrado(tuya, mia); // indice 2, que es lo que querias
