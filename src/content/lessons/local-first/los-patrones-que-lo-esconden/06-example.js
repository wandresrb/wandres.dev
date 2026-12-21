// Aplicar primero, confirmar despues
function marcarHecha(tarea) {
  const anterior = clonar(estado);            // guarda para poder revertir
  aplicarEnLocal(estado, { id: tarea.id, hecha: true });
  pintar(estado);                             // el usuario ya lo ve

  enviar({ tipo: 'marcarHecha', id: tarea.id })
    .then((confirmado) => reconciliar(estado, confirmado))
    .catch(() => {
      estado = anterior;                      // deuda: hay que revertir
      pintar(estado);
      avisarDelFallo(tarea);
    });
}
