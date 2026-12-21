// una action es dato plano: un tipo y una carga util
const accionAnadirTarea = {
  type: "ANADIR_TAREA",
  texto: "estudiar flux",
};

// las "action creators" fabrican y despachan la action
function anadirTarea(texto) {
  dispatcher.dispatch({ type: "ANADIR_TAREA", texto });
}
