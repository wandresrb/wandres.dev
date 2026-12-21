import { createSelector } from '@reduxjs/toolkit' // reselect va incluido

const selectTodos = (s: RootState) => s.todos.entidades
const selectFiltro = (s: RootState) => s.todos.filtro

// Entradas + funcion de resultado. La funcion de resultado solo se
// re-ejecuta si selectTodos o selectFiltro cambian de REFERENCIA.
export const selectVisibles = createSelector(
  [selectTodos, selectFiltro],
  (todos, filtro) => Object.values(todos).filter((t) => t.estado === filtro),
)

// Una entrada puede leer argumentos ademas del estado (props del componente).
export const selectPorPrioridad = createSelector(
  [selectTodos, (_s: RootState, min: number) => min],
  (todos, min) => Object.values(todos).filter((t) => t.prioridad >= min),
)
