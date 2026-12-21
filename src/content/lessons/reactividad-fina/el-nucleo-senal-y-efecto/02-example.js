let Observador = null;   // la computacion en ejecucion, o null

function seguir(fuente) {
  if (!Observador) return;                      // lectura fuera de ambito reactivo
  Observador.fuentes.add(fuente);               // arista hacia atras
  fuente.observadores.add(Observador);          // arista hacia adelante
}

function desatar(nodo) {
  for (const f of nodo.fuentes) f.observadores.delete(nodo);
  nodo.fuentes.clear();
}
