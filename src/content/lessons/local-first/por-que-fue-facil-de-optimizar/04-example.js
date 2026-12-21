// Un punto de referencia sustituye a toda una cadena de hijos unicos.
// En lugar de un objeto por caracter, un objeto por tramo.
const tramo = {
  idCabeza: "r7:1042",       // identificador del primer nodo de la cadena
  padre: "r3:88",            // padre de la cabeza
  lado: "derecha",           // lado por el que cuelga la cabeza
  valores: "para siempre",   // los trece caracteres consecutivos
};

// Los identificadores interiores no se almacenan: se derivan del offset,
// porque cada replica los asigna de forma secuencial.
function idEnOffset(tramo, offset) {
  const [replica, contador] = tramo.idCabeza.split(":");
  return `${replica}:${Number(contador) + offset}`;
}

// Una insercion concurrente en mitad del tramo lo parte en dos.
// Ahi si aparece una bifurcacion real que ocupa objetos nuevos.
function partir(tramo, offset) {
  return [
    { ...tramo, valores: tramo.valores.slice(0, offset) },
    {
      idCabeza: idEnOffset(tramo, offset),
      padre: idEnOffset(tramo, offset - 1),
      lado: "derecha",
      valores: tramo.valores.slice(offset),
    },
  ];
}
