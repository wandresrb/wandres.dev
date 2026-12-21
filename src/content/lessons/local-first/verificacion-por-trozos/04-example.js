// Verificar un fragmento subiendo por el camino hasta la raiz
function verificaFragmento(trozo, indice, hermanos, raizConocida) {
  let actual = cvDeTrozo(trozo, indice);
  let pos = indice;
  for (const hermano of hermanos) {          // de la hoja hacia arriba
    actual = pos % 2 === 0
      ? cvDePadre(actual, hermano)           // yo soy el izquierdo
      : cvDePadre(hermano, actual);          // yo soy el derecho
    pos = Math.floor(pos / 2);
  }
  return iguales(salidaRaiz(actual), raizConocida);
}
