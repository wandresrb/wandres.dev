// el patron completo por recurso, repetido tantas veces como endpoints tengas
const traerPedidos = createAsyncThunk('pedidos/traer', async () => api.pedidos())

const slice = createSlice({
  name: 'pedidos',
  initialState: { porId: {}, ids: [], cargando: false, error: null },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(traerPedidos.pending, (s) => { s.cargando = true; s.error = null })
    b.addCase(traerPedidos.fulfilled, (s, a) => { s.cargando = false; guardar(s, a.payload) })
    b.addCase(traerPedidos.rejected, (s, a) => { s.cargando = false; s.error = a.error.message })
  },
})
