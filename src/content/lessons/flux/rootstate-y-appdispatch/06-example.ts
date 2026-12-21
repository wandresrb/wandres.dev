import { combineReducers, configureStore } from "@reduxjs/toolkit";
import todos from "../features/todos/todosSlice";
import filtros from "../features/filtros/filtrosSlice";

const rootReducer = combineReducers({ todos, filtros });

// la forma del estado depende del reducer, no de la instancia del store
export type RootState = ReturnType<typeof rootReducer>;

export function setupStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore["dispatch"];
