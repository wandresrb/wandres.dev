// El azar y el reloj se resuelven en prepare, no en el reducer.
const slice = createSlice({
  name: 'notas',
  initialState,
  reducers: {
    crear: {
      reducer: (state, accion) => { state.items.push(accion.payload) },
      prepare: (texto: string) => ({
        payload: { id: nanoid(), texto, creadaEn: Date.now() },
      }),
    },
  },
})
