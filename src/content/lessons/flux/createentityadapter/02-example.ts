import { createEntityAdapter, createSlice } from '@reduxjs/toolkit'

interface Tarea { id: string; titulo: string; hecha: boolean; creada: number }

const adaptador = createEntityAdapter<Tarea>({
  selectId: (t) => t.id,                      // clave primaria (por defecto entity.id)
  sortComparer: (a, b) => b.creada - a.creada, // orden estable de ids
})

const slice = createSlice({
  name: 'tareas',
  initialState: adaptador.getInitialState({ cargando: false }), // campo extra
  reducers: {
    anadida: adaptador.addOne,
    sincronizadas: adaptador.upsertMany,
    editada: adaptador.updateOne,   // payload: { id, changes }
    borrada: adaptador.removeOne,
  },
})

// Selectores memoizados y re-basados sobre la rama del store.
export const {
  selectAll: selectTareas,
  selectById: selectTareaPorId,
  selectIds: selectIdsTareas,
  selectTotal: selectNumTareas,
} = adaptador.getSelectors((s: RootState) => s.tareas)
