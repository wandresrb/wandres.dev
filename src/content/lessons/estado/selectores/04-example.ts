import { createSelector } from "reselect";

// Selectores de entrada: extractores baratos, sin transformar nada
const selectItems = (state) => state.items;
const selectFiltro = (state) => state.filtro;

// Selector derivado y memoizado: el result fn corre solo si cambia una entrada
export const selectVisibles = createSelector(
  [selectItems, selectFiltro],
  (items, filtro) => items.filter((i) => i.estado === filtro)
);
