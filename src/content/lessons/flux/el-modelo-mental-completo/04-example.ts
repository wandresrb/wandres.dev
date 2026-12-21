// La misma tarea en dos capas: el criterio no es el gusto, es la memoria requerida.
export const cargar = createAsyncThunk('items/cargar', async (id: string, api) => {
  const estado = api.getState() as RootState        // memoria: solo el ahora
  if (estado.items.entidades[id]) return null        // corte barato
  return await pedirItem(id, { signal: api.signal }) // cancelacion delegada
})

listener.startListening({
  actionCreator: escribioEnLaBusqueda,
  effect: async (accion, api) => {
    api.cancelActiveListeners()                      // memoria: mi ejecucion anterior
    await api.delay(300)                             // antirrebote sin temporizadores sueltos
    api.dispatch(buscar(accion.payload))
  },
})
