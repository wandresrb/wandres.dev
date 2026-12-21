import { configureStore } from "@reduxjs/toolkit";
import contador from "./contadorSlice";

export const store = configureStore({ reducer: { contador } });
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
