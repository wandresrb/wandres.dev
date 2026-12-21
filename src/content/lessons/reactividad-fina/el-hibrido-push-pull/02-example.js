const LIMPIO = 0, QUIZA = 1, SUCIO = 2;

function escribir(fuente, valor) {
  if (fuente.iguales(fuente.valor, valor)) return;
  fuente.valor = valor;
  marcar(fuente, SUCIO);       // empuja marcas, no calculos
}

function marcar(nodo, estado) {
  for (const obs of nodo.observadores) {
    if (obs.estado >= estado) continue;      // ya esta al menos asi de sucio
    const antes = obs.estado;
    obs.estado = estado;
    if (obs.efecto) planificar(obs);         // los efectos hay que ejecutarlos
    if (antes === LIMPIO) marcar(obs, QUIZA); // los nietos, solo quiza
  }
}
