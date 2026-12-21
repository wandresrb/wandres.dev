import { listenerMiddleware } from "./listener";
import { api } from "./api";

listenerMiddleware.startListening({
  actionCreator: abrirDetalle,
  effect: async (accion, { dispatch }) => {
    dispatch(api.util.prefetch("obtenerPost", accion.payload.id, { ifOlderThan: 30 }));
  },
});
