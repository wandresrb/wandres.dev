dispatcher.register((accion) => {
  if (accion.type === "ANADIR_TAREA") {
    // no proceses hasta que el store de tareas haya actualizado
    dispatcher.waitFor([tokenTareas]);
    storeResumen.recalcular();
  }
});
