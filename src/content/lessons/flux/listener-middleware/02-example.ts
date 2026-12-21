import { createListenerMiddleware, addListener } from "@reduxjs/toolkit";
import type { RootState, AppDispatch } from "./store";
import { login } from "./sesionSlice";
import { registrarAnalitica } from "./analitica";

export const listenerMiddleware = createListenerMiddleware();

// startListening tipado: conoce RootState y AppDispatch en cada effect
const startAppListening = listenerMiddleware.startListening.withTypes<
  RootState,
  AppDispatch
>();

startAppListening({
  actionCreator: login,
  effect: async (action, api) => {
    // corre despues de que el reducer ya aplico el login
    api.dispatch(registrarAnalitica("login", action.payload.id));
  },
});
