const adaptador = createEntityAdapter<Tarea>({
  selectId: (t) => t.uuid,
  sortComparer: (a, b) => a.titulo.localeCompare(b.titulo),
})

const slice = createSlice({
  name: 'tareas',
  initialState: adaptador.getInitialState({ estado: 'inactivo' as const }),
  reducers: {
    // Sincronizacion con el servidor: fusiona, no destruye campos locales.
    sincronizadas: adaptador.upsertMany,
    // Reemplazo total de la coleccion: descarta lo que ya no viene.
    reemplazadas: adaptador.setAll,
    // Cambio parcial: el payload es { id, changes }, no la entidad entera.
    editada: adaptador.updateOne,
    borrada: adaptador.removeOne,
  },
})
