// La regla de la pila: fusionar tantos niveles como ceros por la derecha
function anadirTrozo(pila, cv, trozosTotales) {
  let actual = cv;
  while (trozosTotales % 2 === 0) {          // subarbol completo a la izquierda
    actual = cvDePadre(pila.pop(), actual);
    trozosTotales = Math.floor(trozosTotales / 2);
  }
  pila.push(actual);                          // memoria acotada por el logaritmo
}
