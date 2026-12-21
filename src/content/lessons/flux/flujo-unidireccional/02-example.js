// PROHIBIDO en Flux: la vista escribe directamente en el store
function alPulsar() {
  storeTareas.tareas.push(nueva); // rompe el sentido unico
}

// CORRECTO: la vista solo fabrica un hecho y lo despacha
function alPulsar() {
  dispatcher.dispatch({ type: "ANADIR_TAREA", texto: nueva });
  // el cambio volvera por el circuito: dispatcher, store, y de vuelta a la view
}
