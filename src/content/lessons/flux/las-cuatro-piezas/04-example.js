import { Dispatcher } from "flux";
export const dispatcher = new Dispatcher();

// cada store se registra y recibe TODAS las actions
const tokenTareas = dispatcher.register((accion) => {
  switch (accion.type) {
    case "ANADIR_TAREA":
      storeTareas.anadir(accion.texto);
      storeTareas.emitirCambio();
      break;
  }
});
