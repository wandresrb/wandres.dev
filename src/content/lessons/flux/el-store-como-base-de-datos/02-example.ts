// Antes: un slice que es una tabla, con su ciclo de vida a mano.
const pedidosSlice = createSlice({
  name: 'pedidos',
  initialState: { lista: [], cargando: false, error: null, ultimaCarga: 0 },
  extraReducers: (b) => {
    b.addCase(cargarPedidos.pending, (e) => { e.cargando = true })
    b.addCase(cargarPedidos.fulfilled, (e, a) => {
      e.cargando = false
      e.lista = a.payload
      e.ultimaCarga = Date.now()
    })
    b.addCase(cargarPedidos.rejected, (e, a) => {
      e.cargando = false
      e.error = a.error.message ?? null
    })
  },
})

// Despues: la cache declara la dependencia y el resto es suyo.
const api = createApi({
  baseQuery,
  tagTypes: ['Pedido'],
  endpoints: (b) => ({
    pedidos: b.query({
      query: () => '/pedidos',
      providesTags: ['Pedido'],
    }),
    crearPedido: b.mutation({
      query: (cuerpo) => ({ url: '/pedidos', method: 'POST', body: cuerpo }),
      invalidatesTags: ['Pedido'],
    }),
  }),
})
