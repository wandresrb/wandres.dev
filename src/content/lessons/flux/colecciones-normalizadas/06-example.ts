// Correcto: se construyen una vez, en el modulo.
export const {
  selectAll: seleccionarTareas,
  selectById: seleccionarTareaPorId,
  selectIds: seleccionarIdsTareas,
  selectTotal: seleccionarNumTareas,
} = adaptador.getSelectors((s: RootState) => s.tareas)

// Vista ordenada por criterio del usuario: memoizada y sin duplicar entidades.
export const seleccionarTareasOrdenadas = createSelector(
  [seleccionarTareas, (_: RootState, criterio: Criterio) => criterio],
  (tareas, criterio) => [...tareas].sort(comparadorPara(criterio)),
)
