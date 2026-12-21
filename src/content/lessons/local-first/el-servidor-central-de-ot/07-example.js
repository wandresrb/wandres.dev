// La poda que abarata el servidor es la que impide la reconciliacion posterior
function podar(historial, revisionesConfirmadas) {
  const minima = Math.min(...Object.values(revisionesConfirmadas));
  return historial.filter((entrada) => entrada.revision >= minima);
  // Todo lo anterior a minima se descarta: ninguna operacion futura
  // podra venir referida a un contexto que ya no existe... salvo la de
  // una replica que estuvo hablando por fuera y nadie contabilizo.
}
