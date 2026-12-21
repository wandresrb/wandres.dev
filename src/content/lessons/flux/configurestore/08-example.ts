import { configureStore, createListenerMiddleware } from "@reduxjs/toolkit";
import { login } from "./sesionSlice";
import { cargarPreferencias } from "./prefsThunks";

export const escucha = createListenerMiddleware();

escucha.startListening({
  actionCreator: login.fulfilled,
  effect: async (accion, api) => {
    api.cancelActiveListeners(); // estilo takeLatest: cancela ejecuciones previas
    await api.delay(300);
    api.dispatch(cargarPreferencias(accion.payload.id));
  },
});

export const store = configureStore({
  reducer: raiz,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["socket/mensajeRecibido"],
        ignoredPaths: ["socket.conexion"],
      },
    }).prepend(escucha.middleware), // el listener ve las acciones primero
});
