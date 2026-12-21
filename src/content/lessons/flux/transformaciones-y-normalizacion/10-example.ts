import { createSelector } from "@reduxjs/toolkit";

const seleccionarLista = api.endpoints.listarPosts.select();

export const seleccionarPostsVisibles = createSelector(
  [seleccionarLista, (estado: RootState) => estado.filtros.autorId],
  (resultado, autorId) => {
    const estado = resultado.data;
    if (!estado) return [];
    return estado.ids
      .map((id) => estado.entities[id]!)
      .filter((p) => autorId === null || p.autorId === autorId);
  },
);
