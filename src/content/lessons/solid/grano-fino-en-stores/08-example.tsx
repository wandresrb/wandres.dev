// No hay padre que repinte al hijo: no hay nada que memoizar
function Lista() {
  return <For each={estado.filas}>{(fila) => <Fila dato={fila} />}</For>;
}
// Cambiar fila.n actualiza solo el binding de esa fila; ni Lista ni las demás Fila corren
