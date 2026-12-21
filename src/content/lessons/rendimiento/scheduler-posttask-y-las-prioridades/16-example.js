scheduler.postTask(async () => {
  for (const lote of enLotes(registros, 500)) {
    procesarLote(lote);
    await ceder();          // la continuacion hereda la prioridad de esta tarea
  }
}, { priority: 'user-visible' });
