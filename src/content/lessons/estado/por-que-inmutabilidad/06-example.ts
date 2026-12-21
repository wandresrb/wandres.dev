import { createSelector } from "@reduxjs/toolkit";

const seleccionarVisibles = createSelector(
  [(s: Estado) => s.todos, (s: Estado) => s.filtro],
  (todos, filtro) => todos.filter((t) => t.estado === filtro),
);
// Recalcula solo si `todos` o `filtro` estrenan referencia. Con estado
// mutable la referencia nunca cambia y el selector devuelve basura cacheada.
