let Epoca = 0;

function vaciarCola(cola) {
  Epoca++;                                  // empieza un ciclo nuevo
  for (const efecto of cola) actualizar(efecto);
}

function actualizar(nodo) {
  if (nodo.verificadoEn === Epoca) return;  // ya resuelto en este ciclo
  nodo.verificadoEn = Epoca;
  // ... resolucion normal
}
