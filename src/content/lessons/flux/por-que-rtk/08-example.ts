import { createEntityAdapter, createSelector } from "@reduxjs/toolkit";

const adaptador = createEntityAdapter<Post>();
// estado normalizado: ids ordenados mas un diccionario entities por id
const selectores = adaptador.getSelectors();

// derivacion memoizada: solo recalcula si cambian los posts
const seleccionarTitulos = createSelector(
  selectores.selectAll,
  (posts) => posts.map((p) => p.titulo),
);
