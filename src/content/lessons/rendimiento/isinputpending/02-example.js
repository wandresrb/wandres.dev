function trabajarHastaQueHagaFalta(items) {
  while (items.length) {
    if (navigator.scheduling.isInputPending()) break;   // alguien espera: para
    procesar(items.shift());
  }
  return items.length > 0;   // queda trabajo
}
