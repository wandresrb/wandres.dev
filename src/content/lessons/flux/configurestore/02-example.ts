import { configureStore } from "@reduxjs/toolkit";
import contador from "./contadorSlice";
import sesion from "./sesionSlice";

export const store = configureStore({
  reducer: { contador, sesion },
  // devTools, thunk y comprobaciones de desarrollo ya vienen puestos
});

// tipos inferidos del store real: nunca se desincronizan del estado
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
