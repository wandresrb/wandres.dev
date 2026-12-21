import { configureStore } from "@reduxjs/toolkit";
import todos from "../features/todos/todosSlice";
import filtros from "../features/filtros/filtrosSlice";

export const store = configureStore({
  reducer: { todos, filtros },
});

// los tres alias de los que vivira todo el proyecto
export type AppStore = typeof store;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
